/**
 * Triggers a new Vercel deployment for this site, so the admin dashboard's
 * "Publish Live Site" button can rebuild the static export with the latest
 * published Supabase content, without any secret ever reaching the browser.
 * The dashboard is a static export with no server of its own (see
 * next.config.ts) — this function is that trigger's only safe home.
 *
 * Auth: the caller's own Supabase session (forwarded Authorization header)
 * is used to check `cms_is_admin()` via RLS/RPC — only admins may publish.
 *
 * Secret (set with `supabase secrets set`, never committed, never sent to
 * the browser): VERCEL_DEPLOY_HOOK_URL — a Deploy Hook created in the
 * Vercel project's Settings → Git → Deploy Hooks for the `main` branch.
 * Posting to it starts a new deployment from the latest commit on `main`,
 * which re-runs `npm run build` and therefore pulls the latest published
 * content from Supabase (see scripts/prebuild.mjs).
 *
 * Deploy: supabase functions deploy publish-site
 */
import { createClient } from "npm:@supabase/supabase-js@2";

const CORS_HEADERS = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "authorization, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
};

function json(body: unknown, status = 200): Response {
  return new Response(JSON.stringify(body), { status, headers: { ...CORS_HEADERS, "Content-Type": "application/json" } });
}

Deno.serve(async (req) => {
  if (req.method === "OPTIONS") return new Response(null, { headers: CORS_HEADERS });
  if (req.method !== "POST") return json({ error: "Method not allowed." }, 405);

  const authHeader = req.headers.get("Authorization");
  if (!authHeader) return json({ error: "Sign in required." }, 401);

  const supabase = createClient(Deno.env.get("SUPABASE_URL")!, Deno.env.get("SUPABASE_ANON_KEY")!, {
    global: { headers: { Authorization: authHeader } },
  });

  const { data: isAdmin, error: authError } = await supabase.rpc("cms_is_admin");
  if (authError) return json({ error: "Could not verify your session." }, 401);
  if (!isAdmin) return json({ error: "Only administrators can publish the live site." }, 403);

  const hookUrl = Deno.env.get("VERCEL_DEPLOY_HOOK_URL");
  if (!hookUrl) {
    return json(
      { error: "Publishing isn't set up yet (VERCEL_DEPLOY_HOOK_URL is missing). Ask the developer to finish the deployment setup." },
      503,
    );
  }

  try {
    const response = await fetch(hookUrl, { method: "POST" });
    if (!response.ok) return json({ error: `Vercel rejected the deploy request (HTTP ${response.status}).` }, 502);
    return json({ ok: true });
  } catch (err) {
    return json({ error: err instanceof Error ? err.message : "Unexpected error." }, 500);
  }
});
