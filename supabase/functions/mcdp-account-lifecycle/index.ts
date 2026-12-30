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

  const transitionLifecycle = async (transitionAction: string) => {
    const { data, error } = await admin.rpc("transition_account_lifecycle", {
      p_user_id: userId,
      p_action: transitionAction,
    });
    return { data, error };
  };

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
    const { data: transition, error: transitionError } = await transitionLifecycle("disable");
    if (transitionError) return json(500, { success: false, error: "The account could not be disabled." });
    if (!transition?.success) return json(409, { success: false, error: transition?.error || "This account cannot be disabled in its current state." });

    const { error: revokeError } = await admin.auth.admin.signOut(token, "global");
    if (revokeError) {
      const { data: rollback, error: rollbackError } = await transitionLifecycle("restore");
      if (rollbackError || !rollback?.success) {
        return json(500, { success: false, error: "The account was disabled, but session revocation and automatic restoration failed. Contact support before signing in again." });
      }
      return json(500, { success: false, error: "Session revocation failed. The account was returned to active status; try again." });
    }
    return json(200, {
      success: true,
      status: "disabled",
      message: "Your account is disabled. Sign in again whenever you are ready to restore it.",
    });
  }

  if (action === "restore") {
    const { data: transition, error: transitionError } = await transitionLifecycle("restore");
    if (transitionError) return json(500, { success: false, error: "The account could not be restored. Try again." });
    if (!transition?.success) return json(409, { success: false, error: transition?.error || "Only a disabled account can be restored." });
    return json(200, { success: true, status: "active", message: "Your account has been restored." });
  }

  if (action === "request_delete") {
    const { data: transition, error: transitionError } = await transitionLifecycle("request_delete");
    if (transitionError) return json(500, { success: false, error: "The deletion request could not be saved. No deletion was scheduled." });
    if (!transition?.success) return json(409, { success: false, error: transition?.error || "The account cannot be deleted in its current state." });
    return json(200, {
      success: true,
      status: "pending_deletion",
      deletion_requested_at: transition.deletion_requested_at,
      deletion_scheduled_for: transition.deletion_scheduled_for,
      message: "Your account deletion request is recorded. You can cancel it before the deadline.",
    });
  }

  if (action === "cancel_delete") {
    const { data: transition, error: transitionError } = await transitionLifecycle("cancel_delete");
    if (transitionError) return json(500, { success: false, error: "The deletion request could not be cancelled. Try again." });
    if (!transition?.success) {
      const message = transition?.error || "The deletion request could not be cancelled.";
      return json(message.includes("seven-day cancellation period") || message.includes("processing has already started") ? 410 : 409, {
        success: false,
        error: message,
      });
    }
    return json(200, { success: true, status: "active", message: "Your account deletion request has been cancelled." });
  }

  return json(400, { success: false, error: "Unsupported account lifecycle action." });
});
