"use client";

import { useState } from "react";
import { PUBLISHING_DISABLED_MESSAGE, PUBLISHING_ENABLED } from "@/lib/cms/publish-config";
import { triggerPublish } from "@/lib/cms/publish";
import { useAdmin } from "./AdminProvider";

const DEPLOYMENTS_URL = "https://vercel.com/transition202/abdallah-elkasaby/deployments";

/**
 * Triggers a new Vercel deployment (rebuilds the static export with the
 * latest published Supabase content) through the publish-site Edge
 * Function. See docs/deploy/publish-pipeline.md.
 */
export function PublishButton() {
  const { session, isAdmin, mode } = useAdmin();

  if (mode !== "supabase" || !isAdmin) return null;

  if (!PUBLISHING_ENABLED) {
    return (
      <span title={PUBLISHING_DISABLED_MESSAGE}>
        <button type="button" className="btn" disabled aria-disabled="true">
          Publishing unavailable
        </button>
      </span>
    );
  }

  return session ? <ActivePublishButton accessToken={session.access_token} /> : null;
}

function ActivePublishButton({ accessToken }: { accessToken: string }) {
  const [state, setState] = useState<"idle" | "busy" | "done" | "error">("idle");
  const [error, setError] = useState<string | null>(null);

  const onClick = async () => {
    if (!confirm("Publish the live site? This rebuilds the public website from the current content on Vercel. It takes a minute or two.")) return;
    setState("busy");
    setError(null);
    try {
      await triggerPublish(accessToken);
      setState("done");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not start the publish.");
      setState("error");
    }
  };

  return (
    <div style={{ display: "inline-flex", alignItems: "center", gap: "0.5rem" }}>
      {error && <span className="field-error">{error}</span>}
      <button type="button" className="btn btn--primary" onClick={onClick} disabled={state === "busy"}>
        {state === "busy" ? "Starting…" : "Publish Live Site"}
      </button>
      {state === "done" && (
        <span className="field-hint">
          Triggered — building on Vercel now.{" "}
          <a href={DEPLOYMENTS_URL} target="_blank" rel="noopener noreferrer">
            Watch progress
          </a>
        </span>
      )}
    </div>
  );
}
