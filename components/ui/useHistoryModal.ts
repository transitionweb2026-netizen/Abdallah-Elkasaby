"use client";

import { useRouter } from "next/navigation";
import { useCallback, useEffect, useMemo, useRef, useState, type MouseEvent } from "react";

/** History-state key marking an entry that one of these modals pushed. */
const STATE_KEY = "__aeModal";

type ModalEntry = { id: string; href: string };

const normalize = (path: string) => `/${path.replace(/^\/+|\/+$/g, "")}/`;

function markerOf(state: unknown): string | null {
  if (!state || typeof state !== "object") return null;
  const marker = (state as Record<string, unknown>)[STATE_KEY];
  return typeof marker === "string" ? marker : null;
}

/** A plain primary click (or Enter) on a link — anything else keeps the browser's default (new tab, download…). */
function isPlainClick(event: MouseEvent<HTMLAnchorElement>) {
  return (
    !event.defaultPrevented &&
    event.button === 0 &&
    !event.metaKey &&
    !event.ctrlKey &&
    !event.shiftKey &&
    !event.altKey &&
    (!event.currentTarget.target || event.currentTarget.target === "_self")
  );
}

/**
 * Opens an item's detail in a modal *and* gives it the item's real URL.
 *
 * A plain click on a card link pushes the item's standalone page URL
 * (`history.pushState`, which the App Router mirrors into `usePathname`)
 * and opens the modal over the current page. Back closes it, Forward
 * reopens it, and closing it any other way steps back through the entry
 * it pushed — so the address bar always matches what is on screen, while
 * a refresh or a shared link loads the full standalone page.
 *
 * `scope` keeps several independent grids on one page (and different kinds
 * of modal) from reacting to each other's history entries.
 */
export function useHistoryModal(scope: string, entries: ModalEntry[], listingHref: string) {
  const router = useRouter();
  const [activeId, setActiveId] = useState<string | null>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  const byId = useMemo(() => new Map(entries.map((entry) => [entry.id, entry])), [entries]);

  /** The item this scope should show for the current history entry, if any. */
  const idForCurrentEntry = useCallback(() => {
    const marker = markerOf(window.history.state);
    if (!marker?.startsWith(`${scope}:`)) return null;
    const entry = byId.get(marker.slice(scope.length + 1));
    return entry && normalize(window.location.pathname) === normalize(entry.href) ? entry.id : null;
  }, [byId, scope]);

  useEffect(() => {
    const sync = () => setActiveId(idForCurrentEntry());
    window.addEventListener("popstate", sync);
    // Also on mount: returning (Back) to an entry a modal pushed before the
    // visitor navigated away from inside it re-opens that modal.
    const frame = requestAnimationFrame(sync);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("popstate", sync);
    };
  }, [idForCurrentEntry]);

  /** `onClick` for a card link: opens the modal on a plain click, otherwise lets the link work normally. */
  const onLinkClick = useCallback(
    (id: string) => (event: MouseEvent<HTMLAnchorElement>) => {
      const entry = byId.get(id);
      if (!entry || !isPlainClick(event)) return;
      event.preventDefault();
      openerRef.current = event.currentTarget;
      window.history.pushState({ [STATE_KEY]: `${scope}:${id}` }, "", entry.href);
      setActiveId(id);
    },
    [byId, scope],
  );

  /** Close button, Escape and backdrop: step back through the entry this modal pushed. */
  const close = useCallback(() => {
    if (activeId && idForCurrentEntry() === activeId) {
      window.history.back();
    } else {
      setActiveId(null);
      router.replace(listingHref, { scroll: false });
    }
  }, [activeId, idForCurrentEntry, listingHref, router]);

  /** After the closing animation: focus goes back to the card that opened the modal. */
  const restoreFocus = useCallback(() => {
    const opener = openerRef.current;
    if (opener?.isConnected) opener.focus({ preventScroll: true });
  }, []);

  return { activeId, onLinkClick, close, restoreFocus };
}
