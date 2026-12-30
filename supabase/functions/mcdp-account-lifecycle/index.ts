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
  if (
    !["status", "verify", "disable", "restore", "delete"].includes(String(action)) ||
    (action !== "verify" && action !== "status" && body.confirmation !== (action === "disable" ? "DISABLE" : action === "restore" ? "RESTORE" : "DELETE"))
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
      .select("status, disabled_at")
      .eq("user_id", userId)
      .maybeSingle();
    if (lifecycleError) return json(500, { success: false, error: "Account status could not be checked." });
    return json(200, {
      success: true,
      status: lifecycle?.status === "disabled" ? "disabled" : "active",
      disabled_at: lifecycle?.disabled_at || null,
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
    const { error: lifecycleError } = await admin.from("account_lifecycle").upsert({
      user_id: userId,
      status: "disabled",
      disabled_at: new Date().toISOString(),
      updated_at: new Date().toISOString(),
    });
    if (lifecycleError) return json(500, { success: false, error: "The account could not be disabled." });
    const { error: revokeError } = await admin.auth.admin.signOut(token, "global");
    if (revokeError) {
      await admin.from("account_lifecycle").upsert({
        user_id: userId, status: "active", disabled_at: null, updated_at: new Date().toISOString(),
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
    const { error: restoreError } = await admin.from("account_lifecycle").upsert({
      user_id: userId,
      status: "active",
      disabled_at: null,
      updated_at: new Date().toISOString(),
    });
    if (restoreError) return json(500, { success: false, error: "The account could not be restored. Try again." });
    return json(200, { success: true, status: "active", message: "Your account has been restored." });
  }

  const { data: profile, error: profileError } = await admin
    .from("profiles")
    .select("avatar_path")
    .eq("id", userId)
    .maybeSingle();
  if (profileError) return json(500, { success: false, error: "The account profile could not be prepared for deletion." });
  if (profile?.avatar_path) {
    const { error: storageError } = await admin.storage.from("avatars").remove([profile.avatar_path]);
    if (storageError) return json(500, { success: false, error: "The account avatar could not be deleted. No account deletion was performed." });
  }

  const { error: revokeError } = await admin.auth.admin.signOut(token, "global");
  if (revokeError) return json(500, { success: false, error: "Account sessions could not be revoked. No account deletion was performed." });

  const { error: deleteError } = await admin.auth.admin.deleteUser(userId, false);
  if (deleteError) return json(500, { success: false, error: "The account could not be deleted. Please contact an administrator." });

  // profiles.id is not backed by an ON DELETE CASCADE foreign key in this project.
  // Remove the profile explicitly only after Auth confirms the user was deleted.
  const { error: profileDeleteError } = await admin.from("profiles").delete().eq("id", userId);
  if (profileDeleteError) {
    return json(500, {
      success: false,
      error: "The Auth account was deleted, but its profile cleanup needs administrator attention.",
    });
  }

  return json(200, { success: true, status: "deleted", message: "Account permanently deleted." });
});
