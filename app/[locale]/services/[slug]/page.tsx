import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/hero/Hero";
import { FinalCta } from "@/components/sections/FinalCta";
import { ProcedureGrid } from "@/components/sections/ProcedureGrid";
import { procedureItems } from "@/components/sections/procedureItems";
import { ServiceDetail } from "@/components/sections/ServiceDetail";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { getContent } from "@/lib/content";
import { bookingAction } from "@/lib/contact";
import { isLocale } from "@/lib/i18n";
import { absoluteUrl, jsonLdHtml } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { pageHref, serviceHref, servicePath } from "@/lib/routes";
import styles from "./page.module.css";

// Every service × language is generated at build time from the CMS-merged
// list, so a published service always has its own page (and card modal URL).
export const dynamicParams = false;

export function generateStaticParams() {
  return getContent().practice.services.map((service) => ({ slug: service.slug }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/services/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const service = getContent().practice.services.find((s) => s.slug === slug);
  if (!isLocale(locale) || !service) return {};
  return pageMetadata({ locale, path: servicePath(slug), title: service.title[locale], description: service.summary[locale] });
}

export default async function ServicePage({ params }: PageProps<"/[locale]/services/[slug]">) {
  const { locale, slug } = await params;
  const { practice, site, home } = getContent();
  const service = practice.services.find((s) => s.slug === slug);
  if (!isLocale(locale) || !service) notFound();

  const { navLabels, ui, doctor } = site;
  const group = practice.serviceGroups[service.group];
  const booking = bookingAction(locale);
  const bookingProps = { href: booking.href, external: booking.external, label: ui.bookConsultation[locale] };
  const related = procedureItems(locale, (s, g) => g === service.group && s !== service.slug);
  const href = serviceHref(locale, slug);

  // Only facts already on the page: name, description, the page itself and the doctor who offers it.
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "MedicalProcedure",
    name: service.title[locale],
    description: service.summary[locale],
    url: absoluteUrl(href),
    inLanguage: locale,
    ...(typeof service.image === "object" ? { image: absoluteUrl(service.image.src) } : {}),
    provider: { "@type": "Physician", name: doctor.name[locale], url: absoluteUrl(pageHref(locale, "home")) },
  };

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />
      <Hero
        locale={locale}
        eyebrow={group?.short[locale] ?? navLabels.services[locale]}
        title={[service.title[locale]]}
        lead={service.summary[locale]}
        primary={bookingProps}
        secondary={{ href: pageHref(locale, "services"), label: home.services.cta[locale], icon: "stethoscope" }}
        image={service.image}
        breadcrumb={[{ label: navLabels.services[locale], href: pageHref(locale, "services") }, { label: service.title[locale] }]}
      />

      <section className="section">
        <div className="orb-layer" aria-hidden="true"><div className="orb orb--teal orb--cl" /></div>
        <div className="container">
          <article className={`glass glass--strong ${styles.card}`} aria-labelledby="page-title" data-reveal>
            <ServiceDetail
              item={{ group: group?.short[locale] ?? "", title: service.title[locale], summary: service.summary[locale], body: service.body[locale], points: service.points.map((p) => p[locale]) }}
              booking={bookingProps}
              variant="page"
            />
          </article>
        </div>
      </section>

      {group && related.length > 0 && (
        <section className="section" aria-labelledby="related-services-title">
          <div className="orb-layer" aria-hidden="true"><div className="orb orb--green orb--cr" /></div>
          <div className="container">
            <SectionHeading id="related-services-title" title={group.title[locale]} subtitle={group.intro[locale]} />
            <ProcedureGrid items={related} booking={bookingProps} labels={{ open: ui.learnMore[locale], close: ui.close[locale] }} listingHref={href} columns={3} />
          </div>
        </section>
      )}

      <FinalCta locale={locale} />
    </>
  );
}
