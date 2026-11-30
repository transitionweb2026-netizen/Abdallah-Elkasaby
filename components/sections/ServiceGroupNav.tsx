import { ArrowUpRight } from "lucide-react";
import type { CSSProperties, ReactNode } from "react";
import type { IconName } from "../ui/Icon";
import { Icon } from "../ui/Icon";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./ServiceGroupNav.module.css";

export type ServiceGroupNavItem = { key: string; icon: IconName; image: ReactNode; title: string; short: string };

/**
 * One photo card per service group — the page's own table of contents. Each
 * card is a same-page anchor link to that group's section further down
 * (plain <a href="#…">; the site already enables smooth, header-aware
 * scrolling for every in-page anchor, so no client-side scroll handling is
 * needed).
 */
export function ServiceGroupNav({ id, title, subtitle, items }: { id: string; title: string; subtitle?: string; items: ServiceGroupNavItem[] }) {
  return (
    <section className="section" aria-labelledby={id}>
      <div className="orb-layer" aria-hidden="true"><div className="orb orb--teal orb--cl" /></div>
      <div className="container">
        <SectionHeading id={id} title={title} subtitle={subtitle} />
        <ul className={styles.grid}>
          {items.map((item, i) => (
            <li key={item.key} className={styles.cell} data-reveal style={{ "--d": i } as CSSProperties}>
              <a href={`#group-${item.key}`} className={`glass glass-hover icon-trigger ${styles.card}`}>
                <span className={styles.media}>
                  {item.image}
                  <span className="img-fade" aria-hidden="true" />
                  <span className={`icon-badge icon-badge--round ${styles.badge}`}>
                    <Icon name={item.icon} size={22} strokeWidth={1.6} />
                  </span>
                </span>
                <span className={styles.body}>
                  <span className={styles.title}>{item.title}</span>
                  <span className={styles.short}>{item.short}</span>
                  <span className={styles.arrow} aria-hidden="true">
                    <ArrowUpRight size={20} className="icon-directional" />
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
