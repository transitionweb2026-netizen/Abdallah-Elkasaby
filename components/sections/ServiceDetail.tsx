import { CalendarDays, Check } from "lucide-react";
import Link from "next/link";
import styles from "./ServiceDetail.module.css";

export type ServiceDetailContent = {
  group: string;
  title: string;
  summary: string;
  body: string;
  points: string[];
};

type ServiceDetailProps = {
  item: ServiceDetailContent;
  booking: { href: string; external: boolean; label: string };
  /**
   * "modal": the card's popup — group chip, title (h2, `titleId`) and lead.
   * "page": the standalone service page, whose hero already shows those.
   */
  variant: "modal" | "page";
  titleId?: string;
  secondary?: { href: string; label: string };
};

/**
 * One service's detail content — shared by the card modal (ProcedureGrid)
 * and the service's standalone page, so both always show the same thing.
 */
export function ServiceDetail({ item, booking, variant, titleId, secondary }: ServiceDetailProps) {
  return (
    <div className={`${styles.detail} ${variant === "page" ? styles.page : ""}`}>
      {variant === "modal" && (
        <>
          <span className="chip">{item.group}</span>
          <h2 id={titleId} className={styles.title}>
            {item.title}
          </h2>
          <p className={styles.lead}>{item.summary}</p>
        </>
      )}
      <p className={variant === "page" ? styles.bodyLarge : "text-muted"}>{item.body}</p>
      {item.points.length > 0 && (
        <ul className={styles.points}>
          {item.points.map((point) => (
            <li key={point}>
              <span className="icon-badge icon-badge--round icon-badge--green">
                <Check size={14} strokeWidth={2.6} aria-hidden="true" />
              </span>
              {point}
            </li>
          ))}
        </ul>
      )}
      <div className={styles.actions}>
        {booking.external ? (
          <a href={booking.href} className="btn btn--primary" target="_blank" rel="noopener noreferrer">
            <CalendarDays size={18} aria-hidden="true" />
            {booking.label}
          </a>
        ) : (
          <Link href={booking.href} className="btn btn--primary">
            <CalendarDays size={18} aria-hidden="true" />
            {booking.label}
          </Link>
        )}
        {secondary && (
          <Link href={secondary.href} className="btn btn--ghost">
            {secondary.label}
          </Link>
        )}
      </div>
    </div>
  );
}
