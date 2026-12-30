import { createClient } from "npm:@supabase/supabase-js@2.121.0";

const json = (status: number, body: Record<string, unknown>) =>
  new Response(JSON.stringify(body), {
    status,
    headers: { "Content-Type": "application/json", "Cache-Control": "no-store" },
  });

Deno.serve(async (req: Request) => {
  if (req.method !== "POST") return json(405, { success: false, error: "Method not allowed" });

  const supabaseUrl = Deno.env.get("SUPABASE_URL");
  const secretKeysRaw = Deno.env.get("SUPABASE_SECRET_KEYS");
  if (!supabaseUrl || !secretKeysRaw) {
    return json(503, { success: false, error: "Deletion processor is not configured." });
  }

  let secretKey: string;
  try {
    secretKey = JSON.parse(secretKeysRaw).default;
  } catch {
    return json(503, { success: false, error: "Deletion processor is not configured." });
  }
  if (!secretKey) return json(503, { success: false, error: "Deletion processor is not configured." });

  const admin = createClient(supabaseUrl, secretKey, {
    auth: { persistSession: false, autoRefreshToken: false, detectSessionInUrl: false },
  });

  const cronToken = req.headers.get("x-cron-token") || "";
  if (!cronToken || cronToken.length < 32) {
    return json(401, { success: false, error: "Unauthorized." });
  }
  const { data: authorized, error: authorizationError } = await admin.rpc(
    "verify_account_deletion_cron_token",
    { p_token: cronToken },
  );
  if (authorizationError || authorized !== true) {
    return json(401, { success: false, error: "Unauthorized." });
  }

  const { data: jobs, error: claimError } = await admin.rpc(
    "claim_due_account_deletions",
    { p_limit: 10 },
  );
  if (claimError) return json(500, { success: false, error: "Due deletions could not be claimed." });

  let deleted = 0;
  let retried = 0;
  const failures: string[] = [];

  for (const job of jobs || []) {
    const userId = String(job.user_id);
    const attempt = Math.max(1, Number(job.attempt || 1));

    try {
      const { data: profile, error: profileError } = await admin
        .from("profiles")
        .select("avatar_path, banner_path")
        .eq("id", userId)
        .maybeSingle();
      if (profileError) throw new Error("Profile data could not be read.");

      const ownedObjects: Array<{ bucket_id: string; name: string }> = [];
      for (let offset = 0; ; offset += 500) {
        const { data, error } = await admin
          .schema("storage")
          .from("objects")
          .select("bucket_id, name")
          .or(`owner_id.eq.${userId},owner.eq.${userId}`)
          .range(offset, offset + 499);
        if (error) throw new Error("Owned storage objects could not be listed.");
        ownedObjects.push(...(data || []));
        if (!data || data.length < 500) break;
      }

      const objectsByBucket = new Map<string, Set<string>>();
      for (const object of ownedObjects) {
        if (!object.bucket_id || !object.name) continue;
        if (!objectsByBucket.has(object.bucket_id)) objectsByBucket.set(object.bucket_id, new Set());
        objectsByBucket.get(object.bucket_id)!.add(object.name);
      }

      for (const path of [profile?.avatar_path, profile?.banner_path]) {
        if (typeof path === "string" && path.trim()) {
          if (!objectsByBucket.has("avatars")) objectsByBucket.set("avatars", new Set());
          objectsByBucket.get("avatars")!.add(path);
        }
      }

      for (const [bucket, pathSet] of objectsByBucket) {
        const paths = [...pathSet];
        for (let index = 0; index < paths.length; index += 100) {
          const { error } = await admin.storage.from(bucket).remove(paths.slice(index, index + 100));
          if (error) throw new Error("Storage cleanup failed for bucket " + bucket + ".");
        }
        const { data: remaining, error: remainingError } = await admin
          .schema("storage")
          .from("objects")
          .select("id")
          .eq("bucket_id", bucket)
          .in("name", paths)
          .limit(1);
        if (remainingError || (remaining || []).length) {
          throw new Error("Storage cleanup could not be verified for bucket " + bucket + ".");
        }
      }

      const { error: profileDeleteError } = await admin.from("profiles").delete().eq("id", userId);
      if (profileDeleteError) throw new Error("Profile cleanup failed.");

      const { data: authUser, error: authLookupError } = await admin.auth.admin.getUserById(userId);
      const alreadyDeleted = Boolean(authLookupError && (
        authLookupError.status === 404 ||
        authLookupError.code === "user_not_found"
      ));
      if (authLookupError && !alreadyDeleted) throw new Error("Auth user status could not be checked.");

      if (authUser?.user) {
        const { error: deleteUserError } = await admin.auth.admin.deleteUser(userId);
        if (deleteUserError) throw new Error("Auth user deletion failed.");
      }

      const { error: tombstoneError } = await admin.from("account_lifecycle").update({
        status: "deleted",
        disabled_at: null,
        deletion_requested_at: null,
        deletion_scheduled_for: null,
        deletion_processing_started_at: null,
        deletion_next_attempt_at: null,
        deletion_last_error: null,
        updated_at: new Date().toISOString(),
      }).eq("user_id", userId).eq("status", "deletion_processing");
      if (tombstoneError) throw new Error("Deletion completion could not be recorded.");

      deleted += 1;
    } catch (error) {
      const delayMinutes = Math.min(1440, 5 * (2 ** Math.min(attempt - 1, 8)));
      const message = error instanceof Error ? error.message.slice(0, 500) : "Unknown deletion error.";
      const { error: retryError } = await admin.from("account_lifecycle").update({
        status: "pending_deletion",
        deletion_processing_started_at: null,
        deletion_next_attempt_at: new Date(Date.now() + delayMinutes * 60_000).toISOString(),
        deletion_last_error: message,
        updated_at: new Date().toISOString(),
      }).eq("user_id", userId).eq("status", "deletion_processing");

      retried += 1;
      failures.push(retryError ? "A failed job could not be returned to the retry queue." : message);
    }
  }

  return json(200, {
    success: true,
    claimed: (jobs || []).length,
    deleted,
    retried,
    failures,
  });
});
