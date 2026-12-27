"use client";

import { Clock3, Play } from "lucide-react";
import { useId, useMemo, type CSSProperties, type ReactNode } from "react";
import type { VideoSource } from "@/content/videos";
import { Modal } from "../ui/Modal";
import { useHistoryModal } from "../ui/useHistoryModal";
import styles from "./VideoLibrary.module.css";

export type LibraryItem = {
  id: string;
  /** The video's own watch page (only for a published video) — the card's link and the lightbox URL. */
  href: string | null;
  topic: string;
  title: string;
  summary: string;
  source: VideoSource | null;
  /** Server-rendered portrait poster. */
  poster: ReactNode;
};

type VideoLibraryProps = {
  items: LibraryItem[];
  text: { play: string; comingSoon: string; close: string };
  /** The videos page — where closing the lightbox returns to if it wasn't opened by a click here. */
  listingHref: string;
};

/** The player, created only when it is rendered (on click in the lightbox, or on the watch page). */
export function VideoPlayer({ source, title, autoPlay = true, poster }: { source: VideoSource; title: string; autoPlay?: boolean; poster?: string }) {
  return source.type === "youtube" ? (
    <iframe
      src={`https://www.youtube-nocookie.com/embed/${source.id}?${autoPlay ? "autoplay=1&" : ""}rel=0`}
      title={title}
      allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
      allowFullScreen
      className={styles.player}
    />
  ) : (
    <video src={source.src} controls autoPlay={autoPlay} playsInline preload={autoPlay ? "auto" : "metadata"} poster={poster} className={styles.player} aria-label={title} />
  );
}

/**
 * Nine portrait video cards in three vertical stacks on wide screens (a
 * single stack on phones). A published video's card is a real link to its
 * watch page; a plain click plays it right here in a lightbox that shows
 * that page's URL (Back/Escape/close remove the player, so playback stops).
 * A topic without a published source shows "Coming soon" and its card is
 * disabled, rather than opening an empty player.
 */
export function VideoLibrary({ items, text, listingHref }: VideoLibraryProps) {
  const linked = useMemo(() => items.flatMap((item) => (item.href && item.source ? [{ id: item.id, href: item.href }] : [])), [items]);
  const { activeId, onLinkClick, close, restoreFocus } = useHistoryModal("video", linked, listingHref);
  const active = items.find((i) => i.id === activeId) ?? null;
  const titleId = `${useId()}-title`;

  return (
    <>
      <ul className={styles.grid}>
        {items.map((item, i) => {
          const card = (
            <>
              <div className={styles.thumb}>
                {item.poster}
                <span className="img-fade" aria-hidden="true" />
                <span className={`chip ${styles.topic}`}>{item.topic}</span>
                <div className={styles.center}>
                  {item.source ? (
                    <span className={styles.play} aria-hidden="true">
                      <Play size={22} fill="currentColor" />
                    </span>
                  ) : (
                    <span className={`glass ${styles.soon}`}>
                      <Clock3 size={14} aria-hidden="true" />
                      {text.comingSoon}
                    </span>
                  )}
                </div>
              </div>
              <div className={styles.cardBody}>
                <h3 className="title-card">{item.title}</h3>
                <p className={styles.cardText}>{item.summary}</p>
              </div>
              <span className="visually-hidden">{item.source ? `${text.play}: ${item.title}` : `${item.title} — ${text.comingSoon}`}</span>
            </>
          );
          return (
            <li key={item.id} data-reveal style={{ "--d": i % 3 } as CSSProperties}>
              <article className={`glass glass-hover ${i % 2 ? "glass--mint" : ""} ${styles.card}`}>
                {item.href && item.source ? (
                  <a href={item.href} className={styles.button} onClick={onLinkClick(item.id)} aria-haspopup="dialog">
                    {card}
                  </a>
                ) : (
                  <button type="button" className={styles.button} disabled>
                    {card}
                  </button>
                )}
              </article>
            </li>
          );
        })}
      </ul>

      <Modal open={!!active} onClose={close} onClosed={restoreFocus} label={active?.title ?? ""} labelledBy={titleId} closeLabel={text.close} size="lg">
        {active?.source && (
          <div className={styles.modalBody}>
            <div className={styles.modalStage}>
              <VideoPlayer source={active.source} title={active.title} />
            </div>
            <h2 id={titleId} className="title-card">
              {active.title}
            </h2>
            <p className="text-muted">{active.summary}</p>
          </div>
        )}
      </Modal>
    </>
  );
}
