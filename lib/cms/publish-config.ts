/**
 * Enabled once the Vercel publish pipeline was wired up and verified end to
 * end: the `publish-site` Edge Function deployed with its
 * `VERCEL_DEPLOY_HOOK_URL` secret set (from the Vercel project's Settings →
 * Git → Deploy Hooks, for the `main` branch), and a real test publish
 * confirmed to produce a successful Vercel deployment. Set this back to
 * `false` if the pipeline ever needs to be taken offline for rework.
 */
export const PUBLISHING_ENABLED = true;

export const PUBLISHING_DISABLED_MESSAGE =
  "Publishing is temporarily disabled while the deployment pipeline is reworked.";
