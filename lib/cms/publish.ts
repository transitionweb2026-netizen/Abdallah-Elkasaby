/**
 * Browser-side client for the `publish-site` Edge Function (see
 * supabase/functions/publish-site/index.ts) — the "Publish Live Site"
 * button's only way to trigger a new Vercel deployment. No secret lives
 * here: the function itself holds VERCEL_DEPLOY_HOOK_URL and checks
 * `cms_is_admin()` using the caller's own session.
 */
import { supabaseUrl } from "./config";

export async function triggerPublish(accessToken: string): Promise<void> {
  const response = await fetch(`${supabaseUrl}/functions/v1/publish-site`, {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}`, "Content-Type": "application/json" },
    body: JSON.stringify({ action: "publish" }),
  });
  const data = (await response.json().catch(() => null)) as { error?: string } | null;
  if (!response.ok) throw new Error(data?.error ?? `The publish service did not respond (HTTP ${response.status}).`);
}
