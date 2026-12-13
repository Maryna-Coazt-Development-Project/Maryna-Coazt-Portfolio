import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const SITE_KEY = "76e6cee4-57be-475a-92a4-229ca21eb5c4";
const ALLOWED_ORIGINS = new Set([
  "https://maryna-coazt-development-project.github.io",
  "http://localhost:4321",
  "http://127.0.0.1:4321",
]);
const ALLOWED_HOSTNAMES = new Set([
  "maryna-coazt-development-project.github.io",
  "localhost",
  "127.0.0.1",
]);

const corsHeaders = (origin: string) => ({
  "Access-Control-Allow-Origin": origin,
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (!ALLOWED_ORIGINS.has(origin)) {
    return new Response(JSON.stringify({ success: false, error: "origin_not_allowed" }), {
      status: 403,
      headers: { "Content-Type": "application/json" },
    });
  }

  if (req.method === "OPTIONS") {
    return new Response("ok", { headers: corsHeaders(origin) });
  }
  if (req.method !== "POST") {
    return new Response(JSON.stringify({ success: false, error: "method_not_allowed" }), {
      status: 405,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  }

  const secret = Deno.env.get("HCAPTCHA_SECRET");
  if (!secret) {
    return new Response(JSON.stringify({ success: false, error: "captcha_verification_unavailable" }), {
      status: 503,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  }

  let token = "";
  try {
    const body = await req.json();
    token = typeof body?.token === "string" ? body.token.trim() : "";
  } catch {
    return new Response(JSON.stringify({ success: false, error: "invalid_request" }), {
      status: 400,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  }
  if (!token || token.length > 4096) {
    return new Response(JSON.stringify({ success: false, error: "captcha_token_required" }), {
      status: 400,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  }

  const form = new URLSearchParams();
  form.set("secret", secret);
  form.set("response", token);
  form.set("sitekey", SITE_KEY);
  const forwardedFor = req.headers.get("x-forwarded-for");
  if (forwardedFor) form.set("remoteip", forwardedFor.split(",")[0].trim());

  try {
    const response = await fetch("https://api.hcaptcha.com/siteverify", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: form,
      signal: AbortSignal.timeout(5000),
    });
    if (!response.ok) throw new Error("hCaptcha verification service error");
    const result = await response.json();
    const hostname = String(result?.hostname || "").toLowerCase();
    const valid = result?.success === true && ALLOWED_HOSTNAMES.has(hostname);
    return new Response(JSON.stringify({ success: valid }), {
      status: valid ? 200 : 403,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  } catch {
    return new Response(JSON.stringify({ success: false, error: "captcha_verification_unavailable" }), {
      status: 503,
      headers: { ...corsHeaders(origin), "Content-Type": "application/json" },
    });
  }
});
