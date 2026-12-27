import { notFound } from "next/navigation";
import { Hero, heroProps } from "@/components/hero/Hero";
import { FeatureGrid } from "@/components/sections/FeatureGrid";
import { FinalCta } from "@/components/sections/FinalCta";
import { JourneyPanel } from "@/components/sections/JourneyPanel";
import { ProcedureGrid } from "@/components/sections/ProcedureGrid";
import { procedureItems } from "@/components/sections/procedureItems";
import { ServiceGroupNav } from "@/components/sections/ServiceGroupNav";
import { Icon } from "@/components/ui/Icon";
import { Media } from "@/components/ui/Media";
import { SectionHeading } from "@/components/ui/SectionHeading";
import type { ServiceGroupKey } from "@/content/practice";
import { getContent } from "@/lib/content";
import { bookingAction } from "@/lib/contact";
import { isLocale } from "@/lib/i18n";
import { topLevelMetadata } from "@/lib/metadata";
import { pageHref } from "@/lib/routes";
import styles from "./page.module.css";

export const generateMetadata = topLevelMetadata("services");

export default async function ServicesPage({ params }: PageProps<"/[locale]/services">) {
  const { locale } = await params;
  if (!isLocale(locale)) notFound();
  const { practice, site } = getContent();
  const { expectations, serviceGroups, servicesNote, serviceGroupsHeading, whyServicesHeading, servicesJourneyHeading } = practice;
  const { ui } = site;
  const booking = bookingAction(locale);
  const groupOrder = Object.keys(serviceGroups) as ServiceGroupKey[];

  return (
    <>
      <Hero {...heroProps("services", locale)} />

      <ServiceGroupNav
        id="service-groups-title"
        title={serviceGroupsHeading.title[locale]}
        subtitle={serviceGroupsHeading.lead[locale]}
        items={groupOrder.map((key) => ({
          key,
          icon: serviceGroups[key].icon,
          image: <Media slot={serviceGroups[key].image} locale={locale} sizes="(min-width: 1200px) 20vw, (min-width: 640px) 50vw, 100vw" />,
          title: serviceGroups[key].title[locale],
          short: serviceGroups[key].short[locale],
        }))}
      />

      {groupOrder.map((key, i) => (
        <section key={key} id={`group-${key}`} className="section" aria-labelledby={`group-${key}-title`}>
          <div className="orb-layer" aria-hidden="true"><div className={`orb ${i ? "orb--green orb--cr" : "orb--teal orb--cl"}`} /></div>
          <div className="container">
            <SectionHeading id={`group-${key}-title`} title={serviceGroups[key].title[locale]} subtitle={serviceGroups[key].intro[locale]} />
            <ProcedureGrid
              items={procedureItems(locale, (_, group) => group === key)}
              booking={{ href: booking.href, external: booking.external, label: ui.bookConsultation[locale] }}
              labels={{ open: ui.learnMore[locale], close: ui.close[locale] }}
              listingHref={pageHref(locale, "services")}
            />
          </div>
        </section>
      ))}

      <div className="container">
        <p className={`glass glass--teal ${styles.note}`} data-reveal>
          <span className="icon-badge icon-badge--round">
            <Icon name="info" size={18} />
          </span>
          <span>{servicesNote[locale]}</span>
        </p>
      </div>

      <FeatureGrid
        id="why-services-title"
        orb="green"
        title={whyServicesHeading.title[locale]}
        subtitle={whyServicesHeading.lead[locale]}
        features={expectations.map((e) => ({ icon: e.icon, title: e.title[locale], text: e.text[locale] }))}
      />

      <JourneyPanel
        locale={locale}
        id="approach"
        title={servicesJourneyHeading.title[locale]}
        subtitle={servicesJourneyHeading.lead[locale]}
      />

      <FinalCta locale={locale} />
    </>
  );
}
