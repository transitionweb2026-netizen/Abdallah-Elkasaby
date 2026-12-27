import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Hero } from "@/components/hero/Hero";
import { FinalCta } from "@/components/sections/FinalCta";
import { VideoPlayer } from "@/components/videos/VideoLibrary";
import styles from "@/components/videos/VideoLibrary.module.css";
import mediaVariants from "@/content/media-variants.cms.generated.json";
import { getContent } from "@/lib/content";
import { bookingAction } from "@/lib/contact";
import { isLocale } from "@/lib/i18n";
import { absoluteUrl, jsonLdHtml } from "@/lib/jsonld";
import { pageMetadata } from "@/lib/metadata";
import { pageHref, videoHref, videoPath } from "@/lib/routes";

// One watch page per published video × language (a "coming soon" topic has
// no video yet, so it gets no page). The library's lightbox shows this URL.
export const dynamicParams = false;

const published = () => getContent().videos.filter((v) => v.source);

export function generateStaticParams() {
  return published().map((video) => ({ slug: video.id }));
}

export async function generateMetadata({ params }: PageProps<"/[locale]/videos/[slug]">): Promise<Metadata> {
  const { locale, slug } = await params;
  const video = published().find((v) => v.id === slug);
  if (!isLocale(locale) || !video) return {};
  return pageMetadata({ locale, path: videoPath(slug), title: video.title[locale], description: video.summary[locale] });
}

/** Upload time of a synced CMS video file, recorded by `npm run cms:sync` (never guessed). */
function uploadedAt(src: string): string | null {
  const id = src.match(/\/cms-([0-9a-f-]{36})\.(?:mp4|webm)$/)?.[1];
  const variant = id ? (mediaVariants as Record<string, { uploadedAt?: string }>)[id] : undefined;
  return variant?.uploadedAt ?? null;
}

export default async function VideoPage({ params }: PageProps<"/[locale]/videos/[slug]">) {
  const { locale, slug } = await params;
  const video = published().find((v) => v.id === slug);
  if (!isLocale(locale) || !video?.source) notFound();

  const { navLabels, ui } = getContent().site;
  const booking = bookingAction(locale);
  const title = video.title[locale];
  const poster = typeof video.poster === "object" ? video.poster.src : undefined;
  const uploadDate = video.source.type === "file" ? uploadedAt(video.source.src) : null;

  // VideoObject only with real data: Google requires uploadDate, so without a known one it is left out.
  const jsonLd =
    video.source.type === "file" && uploadDate && poster
      ? {
          "@context": "https://schema.org",
          "@type": "VideoObject",
          name: title,
          description: video.summary[locale],
          thumbnailUrl: absoluteUrl(poster),
          uploadDate,
          contentUrl: absoluteUrl(video.source.src),
          url: absoluteUrl(videoHref(locale, slug)),
          inLanguage: locale,
        }
      : null;

  return (
    <>
      {jsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={jsonLdHtml(jsonLd)} />}
      <Hero
        locale={locale}
        eyebrow={video.topic[locale]}
        title={[title]}
        lead={video.summary[locale]}
        primary={{ href: booking.href, external: booking.external, label: ui.bookConsultation[locale] }}
        secondary={{ href: pageHref(locale, "videos"), label: navLabels.videos[locale], icon: "playCircle" }}
        image={video.poster}
        breadcrumb={[{ label: navLabels.videos[locale], href: pageHref(locale, "videos") }, { label: title }]}
      />
      <section className="section" aria-label={title}>
        <div className="container">
          <div className={styles.pageStage}>
            <VideoPlayer source={video.source} title={title} autoPlay={false} poster={poster} />
          </div>
        </div>
      </section>
      <FinalCta locale={locale} />
    </>
  );
}
