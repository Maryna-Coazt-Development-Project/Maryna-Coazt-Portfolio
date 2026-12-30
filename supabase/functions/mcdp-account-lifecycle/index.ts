import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const allowedOrigin = "https://maryna-coazt-development-project.github.io";
const corsHeaders = {
  "Access-Control-Allow-Origin": allowedOrigin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
};
const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });

Deno.serve(async (req: Request) => {
  if (req.method === "OPTIONS") return new Response("ok", { headers: corsHeaders });
  if (req.method !== "POST") return json(405, { success: false, error: "Method not allowed" });
  if (req.headers.get("origin") !== allowedOrigin) {
    return json(403, { success: false, error: "Origin not allowed" });
  }

  const authorization = req.headers.get("Authorization") || "";
  const token = authorization.startsWith("Bearer ") ? authorization.slice(7) : "";
  if (!token) return json(401, { success: false, error: "Sign in again to continue." });

  let body: { action?: unknown; confirmation?: unknown };
  try {
    body = await req.json();
  } catch {
    return json(400, { success: false, error: "Invalid request body." });
  }
  const action = body.action;
  const confirmations: Record<string, string> = {
    disable: "DISABLE",
    restore: "RESTORE",
    request_delete: "DELETE",
    cancel_delete: "CANCEL_DELETE",
  };
  if (
    !["status", "verify", ...Object.keys(confirmations)].includes(String(action)) ||
    (action !== "verify" && action !== "status" && body.confirmation !== confirmations[String(action)])
  ) {
    return json(400, { success: false, error: "The requested confirmation is invalid." });
  }

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const publishableKeysRaw = Deno.env.get("SUPABASE_PUBLISHABLE_KEYS");
  const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !publishableKeysRaw || !secretKeysRaw) {
    return json(503, { success: false, error: "Account lifecycle service is not configured." });
  }

  let publishableKey: string;
  let secretKey: string;
  try {
    publishableKey = JSON.parse(publishableKeysRaw).default;
    secretKey = JSON.parse(secretKeysRaw).default;
  } catch {
    return json(503, { success: false, error: "Account lifecycle service is not configured." });
  }
  if (!publishableKey || !secretKey) {
    return json(503, { success: false, error: "Account lifecycle service is not configured." });
  }

  const userClient = createClient(supabaseUrl, publishableKey, {
    global: { headers: { Authorization: `Bearer ${token}` } },
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });
  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const { data: userData, error: userError } = await userClient.auth.getUser(token);
  if (userError || !userData.user) return json(401, { success: false, error: "Your session is no longer valid." });

  const { data: claimsData, error: claimsError } = await userClient.auth.getClaims(token);
  if (claimsError || !claimsData?.claims) {
    return json(401, { success: false, error: "Your session could not be verified." });
  }
  const claims = claimsData.claims as Record<string, unknown>;
  const userId = userData.user.id;

  if (action === "status") {
    const { data: lifecycle, error: lifecycleError } = await admin
      .from("account_lifecycle")
      .select("status, disabled_at, deletion_requested_at, deletion_scheduled_for, deletion_processing_started_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (lifecycleError) return json(500, { success: false, error: "Account status could not be checked." });
    return json(200, {
      success: true,
      status: lifecycle?.status || "active",
      disabled_at: lifecycle?.disabled_at || null,
      deletion_requested_at: lifecycle?.deletion_requested_at || null,
      deletion_scheduled_for: lifecycle?.deletion_scheduled_for || null,
      deletion_processing_started_at: lifecycle?.deletion_processing_started_at || null,
    });
  }

  const authTime = Number(claims.auth_time);
  const now = Math.floor(Date.now() / 1000);
  if (!Number.isFinite(authTime) || now - authTime > 300 || authTime > now + 30) {
    return json(403, { success: false, error: "Please verify your identity again before continuing." });
  }

  const { data: factorsData, error: factorsError } = await userClient.auth.mfa.listFactors();
  if (factorsError) return json(403, { success: false, error: "Additional account verification could not be checked." });
  const hasVerifiedTotp = (factorsData?.totp || []).some((factor) => factor.status === "verified");
  if (hasVerifiedTotp && claims.aal !== "aal2") {
    return json(403, { success: false, error: "Complete authenticator verification before continuing." });
  }

  if (action === "verify") {
    return json(200, {
      success: true,
      status: "verified",
      verified_until: new Date((authTime + 300) * 1000).toISOString(),
    });
  }

  if (action === "disable") {
    const { data: current, error: currentError } = await admin.from("account_lifecycle").select("status").eq("user_id", userId).maybeSingle();
    if (currentError) return json(500, { success: false, error: "The current account status could not be checked." });
    if ((current?.status || "active") !== "active") return json(409, { success: false, error: "This account cannot be disabled in its current state." });
    const { error: lifecycleError } = await admin.from("account_lifecycle").upsert({
      user_id: userId,
      status: "disabled",
      disabled_at: new Date().toISOString(),
      deletion_requested_at: null,
      deletion_scheduled_for: null,
      updated_at: new Date().toISOString(),
    });
    if (lifecycleError) return json(500, { success: false, error: "The account could not be disabled." });
    const { error: revokeError } = await admin.auth.admin.signOut(token, "global");
    if (revokeError) {
      await admin.from("account_lifecycle").upsert({
        user_id: userId, status: "active", disabled_at: null, deletion_requested_at: null, deletion_scheduled_for: null, updated_at: new Date().toISOString(),
      });
      return json(500, { success: false, error: "Session revocation failed. The account was returned to active status; try again." });
    }
    return json(200, {
      success: true,
      status: "disabled",
      message: "Your account is disabled. Sign in again whenever you are ready to restore it.",
    });
  }

  if (action === "restore") {
    const { data: current, error: currentError } = await admin.from("account_lifecycle").select("status").eq("user_id", userId).maybeSingle();
    if (currentError) return json(500, { success: false, error: "The current account status could not be checked." });
    if (current?.status !== "disabled") return json(409, { success: false, error: "Only a disabled account can be restored." });
    const { error: restoreError } = await admin.from("account_lifecycle").upsert({
      user_id: userId,
      status: "active",
      disabled_at: null,
      deletion_requested_at: null,
      deletion_scheduled_for: null,
      updated_at: new Date().toISOString(),
    });
    if (restoreError) return json(500, { success: false, error: "The account could not be restored. Try again." });
    return json(200, { success: true, status: "active", message: "Your account has been restored." });
  }

  if (action === "request_delete") {
    const { data: current, error: currentError } = await admin
      .from("account_lifecycle")
      .select("status")
      .eq("user_id", userId)
      .maybeSingle();
    if (currentError) return json(500, { success: false, error: "The current account status could not be checked." });
    if (current?.status === "pending_deletion") {
      return json(409, { success: false, error: "A deletion request is already pending." });
    }
    if (current?.status === "disabled") {
      return json(409, { success: false, error: "Restore your disabled account before requesting deletion." });
    }
    if (current?.status === "deletion_processing" || current?.status === "deleted") {
      return json(409, { success: false, error: "This account is already being permanently deleted." });
    }
    const requestedAt = new Date();
    const scheduledFor = new Date(requestedAt.getTime() + 7 * 24 * 60 * 60 * 1000);
    const { error: requestError } = await admin.from("account_lifecycle").upsert({
      user_id: userId,
      status: "pending_deletion",
      disabled_at: null,
      deletion_requested_at: requestedAt.toISOString(),
      deletion_scheduled_for: scheduledFor.toISOString(),
      updated_at: requestedAt.toISOString(),
    });
    if (requestError) return json(500, { success: false, error: "The deletion request could not be saved. No deletion was scheduled." });
    return json(200, {
      success: true,
      status: "pending_deletion",
      deletion_requested_at: requestedAt.toISOString(),
      deletion_scheduled_for: scheduledFor.toISOString(),
      message: "Your account deletion request is recorded. You can cancel it before the deadline.",
    });
  }

  if (action === "cancel_delete") {
    const { data: current, error: currentError } = await admin
      .from("account_lifecycle")
      .select("status, deletion_scheduled_for, deletion_processing_started_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (currentError) return json(500, { success: false, error: "The deletion request could not be checked." });
    if (current?.status !== "pending_deletion" || !current.deletion_scheduled_for) {
      return json(409, { success: false, error: "There is no pending deletion request to cancel." });
    }
    if (new Date(current.deletion_scheduled_for).getTime() <= Date.now()) {
      return json(410, { success: false, error: "The seven-day cancellation period has ended. The deletion is awaiting processing." });
    }
    const { data: cancelled, error: cancelError } = await admin.from("account_lifecycle").update({
      status: "active",
      disabled_at: null,
      deletion_requested_at: null,
      deletion_scheduled_for: null,
      deletion_processing_started_at: null,
      deletion_next_attempt_at: null,
      deletion_last_error: null,
      updated_at: new Date().toISOString(),
    })
      .eq("user_id", userId)
      .eq("status", "pending_deletion")
      .is("deletion_processing_started_at", null)
      .gt("deletion_scheduled_for", new Date().toISOString())
      .select("user_id")
      .maybeSingle();
    if (cancelError) return json(500, { success: false, error: "The deletion request could not be cancelled. Try again." });
    if (!cancelled) return json(409, { success: false, error: "The cancellation period has ended or deletion processing has already started." });
    return json(200, { success: true, status: "active", message: "Your account deletion request has been cancelled." });
  }

  return json(400, { success: false, error: "Unsupported account lifecycle action." });
});
