import "jsr:@supabase/functions-js/edge-runtime.d.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2";

const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
const serviceRoleKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
const supabaseAdmin = createClient(supabaseUrl, serviceRoleKey);

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, "Content-Type": "application/json" },
  });
}

function listingPhotoPath(url: string | null) {
  if (!url) return null;
  try {
    const marker = "/storage/v1/object/public/listing-photos/";
    const path = new URL(url).pathname;
    const index = path.indexOf(marker);
    return index < 0 ? null : decodeURIComponent(path.slice(index + marker.length));
  } catch {
    return null;
  }
}

async function listStorageFiles(bucket: string, folder: string, depth = 0): Promise<string[]> {
  if (depth > 8) throw new Error("Storage folder nesting is unexpectedly deep.");
  const paths: string[] = [];
  for (let offset = 0; ; offset += 100) {
    const { data: entries, error } = await supabaseAdmin.storage
      .from(bucket)
      .list(folder, { limit: 100, offset });
    if (error) throw error;
    for (const entry of entries || []) {
      const path = `${folder}/${entry.name}`;
      if (entry.id) paths.push(path);
      else paths.push(...await listStorageFiles(bucket, path, depth + 1));
    }
    if (!entries || entries.length < 100) break;
  }
  return paths;
}

async function removeStorageFiles(bucket: string, paths: string[]) {
  let failed = false;
  for (let start = 0; start < paths.length; start += 100) {
    try {
      const { error } = await supabaseAdmin.storage.from(bucket).remove(paths.slice(start, start + 100));
      if (error) throw error;
    } catch (error) {
      failed = true;
      console.error(`Storage cleanup failed for ${bucket}:`, error);
    }
  }
  return failed;
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
  if (req.method !== "POST") return json({ error: "Method not allowed" }, 405);

  const token = (req.headers.get("Authorization") || "").replace(/^Bearer\s+/i, "");
  if (!token) return json({ error: "Sign in to continue." }, 401);

  const { data: authData, error: authError } = await supabaseAdmin.auth.getUser(token);
  if (authError || !authData.user) return json({ error: "Your session is invalid or expired. Sign in again." }, 401);

  let requestBody: unknown = {};
  const bodyText = await req.text();
  if (bodyText.trim()) {
    try {
      requestBody = JSON.parse(bodyText);
    } catch {
      return json({ error: "Request body must be valid JSON." }, 400);
    }
    if (!requestBody || typeof requestBody !== "object" || Array.isArray(requestBody)) {
      return json({ error: "Request body must be a JSON object." }, 400);
    }
  }

  const rawTargetUserId = Reflect.get(requestBody, "targetUserId");
  const hasExplicitTarget = rawTargetUserId !== undefined;
  if (hasExplicitTarget && (typeof rawTargetUserId !== "string" || !rawTargetUserId.trim())) {
    return json({ error: "A valid account ID is required." }, 400);
  }
  const targetUserId = hasExplicitTarget ? rawTargetUserId.trim() : authData.user.id;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i.test(targetUserId)) {
    return json({ error: "A valid account ID is required." }, 400);
  }
  if (hasExplicitTarget && targetUserId === authData.user.id) {
    return json({ error: "Use account settings to delete your own account." }, 409);
  }

  if (targetUserId !== authData.user.id) {
    const { data: actor, error: actorError } = await supabaseAdmin
      .from("profiles")
      .select("role")
      .eq("id", authData.user.id)
      .maybeSingle();
    if (actorError) {
      console.error("Could not verify admin profile:", actorError);
      return json({ error: "Could not verify administrator access. Please retry." }, 500);
    }
    if (actor?.role !== "admin") return json({ error: "Administrator access is required." }, 403);
  }

  const { data: target, error: targetError } = await supabaseAdmin
    .from("profiles")
    .select("id")
    .eq("id", targetUserId)
    .maybeSingle();
  if (targetError) {
    console.error("Could not load target account:", targetError);
    return json({ error: "Could not load the account. Please retry." }, 500);
  }
  if (!target) return json({ error: "This account no longer exists." }, 404);

  const { data: listings, error: listingsError } = await supabaseAdmin
    .from("listings")
    .select("id, listing_photos(url)")
    .eq("seller_id", targetUserId);
  if (listingsError) {
    console.error("Could not load account listings before deletion:", listingsError);
    return json({ error: "Could not prepare account deletion. No data was changed." }, 500);
  }

  const photoPaths = (listings || [])
    .flatMap((listing) => (listing.listing_photos || []).map((photo) => listingPhotoPath(photo.url)))
    .filter((path): path is string => Boolean(path));
  let verificationPaths: string[];
  try {
    verificationPaths = await listStorageFiles("verification-docs", targetUserId);
  } catch (error) {
    console.error("Could not prepare verification document cleanup:", error);
    return json({ error: "Could not prepare account deletion. No data was changed." }, 500);
  }
  const videoPaths: string[] = [];
  for (const listing of listings || []) {
    for (let offset = 0; ; offset += 100) {
      const { data: files, error } = await supabaseAdmin.storage
        .from("listing-videos")
        .list(String(listing.id), { limit: 100, offset });
      if (error) {
        console.error("Could not prepare listing video cleanup:", error);
        return json({ error: "Could not prepare account deletion. No data was changed." }, 500);
      }
      videoPaths.push(...(files || []).filter((file) => file.id).map((file) => `${listing.id}/${file.name}`));
      if (!files || files.length < 100) break;
    }
  }

  const { error: deleteError } = await supabaseAdmin.auth.admin.deleteUser(targetUserId);
  if (deleteError) {
    console.error("Account deletion failed:", deleteError);
    return json({ error: "The account could not be deleted. No account data was changed." }, 500);
  }

  const storageCleanupWarnings: string[] = [];
  if (await removeStorageFiles("listing-photos", photoPaths)) storageCleanupWarnings.push("listing photos");
  if (await removeStorageFiles("listing-videos", videoPaths)) storageCleanupWarnings.push("listing videos");
  if (await removeStorageFiles("verification-docs", verificationPaths)) storageCleanupWarnings.push("verification documents");

  return json({ success: true, storageCleanupWarnings });
});
