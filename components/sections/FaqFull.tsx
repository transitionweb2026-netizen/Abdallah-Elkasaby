import { getContent } from "@/lib/content";
import type { Locale } from "@/lib/i18n";
import { Accordion } from "../ui/Accordion";
import { SectionHeading } from "../ui/SectionHeading";
import styles from "./FaqFull.module.css";

/** Every FAQ question, in one continuous list (no per-topic separation). */
export function FaqFull({ locale }: { locale: Locale }) {
  const { faq: faqGroups, site } = getContent();
  const { ui } = site;
  const items = faqGroups.flatMap((group) => group.items.map((item) => ({ question: item.q[locale], answer: item.a[locale] })));
  return (
    <section id="faq" className="section" aria-labelledby="faq-title">
      <div className="orb-layer" aria-hidden="true"><div className="orb orb--teal orb--cl" /></div>
      <div className="orb-layer" aria-hidden="true"><div className="orb orb--green orb--br" /></div>
      <div className="container">
        <SectionHeading
          id="faq-title"
          title={locale === "ar" ? "إجابات عن أكثر الأسئلة شيوعًا" : "Answers to common questions"}
          subtitle={ui.medicalDisclaimer[locale]}
        />
        <div className={styles.list} data-reveal>
          <Accordion items={items} />
        </div>
      </div>
    </section>
  );
}
