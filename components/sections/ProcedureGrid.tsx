"use client";

import { ArrowUpRight } from "lucide-react";
import { useId, type CSSProperties, type ReactNode } from "react";
import { Modal } from "../ui/Modal";
import { useHistoryModal } from "../ui/useHistoryModal";
import { ServiceDetail } from "./ServiceDetail";
import styles from "./ProcedureGrid.module.css";

export type ProcedureItem = {
  id: string;
  /** The service's standalone page — the card's link and the URL its modal shows. */
  href: string;
  group: string;
  title: string;
  summary: string;
  body: string;
  points: string[];
  /** Server-rendered images: card thumbnail and modal header. */
  image: ReactNode;
  modalImage: ReactNode;
};

type ProcedureGridProps = {
  items: ProcedureItem[];
  booking: { href: string; external: boolean; label: string };
  labels: { open: string; close: string; details?: string };
  /** The page this grid is on — where closing the modal returns to if it wasn't opened by a click here. */
  listingHref: string;
  /** Services page URL; when given, the modal also links to it. */
  detailsBase?: string;
  columns?: 3 | 4;
};

/**
 * Image-led procedure cards (4:3 photo fading into the glass, title,
 * summary, arrow badge). Each card is a real link to the service's own
 * page; a plain click opens the same detail in a modal and shows that
 * page's URL (see useHistoryModal), so ctrl/middle-click, crawlers, a
 * refresh or a shared link all reach the full standalone page.
 */
export function ProcedureGrid({ items, booking, labels, listingHref, detailsBase, columns = 4 }: ProcedureGridProps) {
  const { activeId, onLinkClick, close, restoreFocus } = useHistoryModal("service", items, listingHref);
  const active = items.find((item) => item.id === activeId) ?? null;
  const titleId = `${useId()}-title`;

  return (
    <>
      <ul className={`${styles.grid} ${columns === 3 ? styles.three : ""}`}>
        {items.map((item, i) => (
          <li key={item.id} id={item.id} className={styles.cell} data-reveal style={{ "--d": i % 4 } as CSSProperties}>
            <article className={`glass glass-hover icon-trigger ${styles.card}`}>
              <a href={item.href} className={styles.button} onClick={onLinkClick(item.id)} aria-haspopup="dialog">
                <span className={styles.media}>
                  {item.image}
                  <span className="img-fade" aria-hidden="true" />
                  <span className={`chip ${styles.group}`}>{item.group}</span>
                </span>
                <span className={styles.body}>
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.summary}>{item.summary}</span>
                  <span className={styles.arrow} aria-hidden="true">
                    <ArrowUpRight size={20} className="icon-directional" />
                  </span>
                  <span className="visually-hidden">{labels.open}</span>
                </span>
              </a>
            </article>
          </li>
        ))}
      </ul>

      <Modal open={!!active} onClose={close} onClosed={restoreFocus} label={active?.title ?? ""} labelledBy={titleId} closeLabel={labels.close}>
        {active && (
          <>
            <div className={styles.modalMedia}>
              {active.modalImage}
              <span className="img-fade" aria-hidden="true" />
            </div>
            <ServiceDetail
              item={active}
              booking={booking}
              variant="modal"
              titleId={titleId}
              secondary={detailsBase && labels.details ? { href: detailsBase, label: labels.details } : undefined}
            />
          </>
        )}
      </Modal>
    </>
  );
}
