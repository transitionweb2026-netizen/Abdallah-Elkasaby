import type { MetadataRoute } from "next";
import { getContent } from "@/lib/content";
import { defaultLocale, locales } from "@/lib/i18n";
import { articlePath, localeHref, pageKeys, pagePaths, servicePath, videoPath } from "@/lib/routes";
import { hasProductionUrl, siteUrl } from "@/lib/site-url";

export const dynamic = "force-static";

/**
 * Every page (including each service, article and published video) in both languages, with reciprocal hreflang alternates.
 * `getContent().articles` only ever contains published CMS content merged
 * over the bundled defaults — a draft can never reach the sitemap.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  // Without a production domain the URLs would be wrong, so publish an empty sitemap.
  if (!hasProductionUrl) return [];

  const { articles, practice, videos } = getContent();
  const paths = [
    ...pageKeys.map((key) => pagePaths[key]),
    ...practice.services.map((s) => servicePath(s.slug)),
    ...articles.map((a) => articlePath(a.slug)),
    // Only published videos have a watch page.
    ...videos.filter((v) => v.source).map((v) => videoPath(v.id)),
  ];
  return paths.flatMap((path) => {
    const languages = {
      ...Object.fromEntries(locales.map((locale) => [locale, `${siteUrl}${localeHref(locale, path)}`])),
      "x-default": `${siteUrl}${localeHref(defaultLocale, path)}`,
    };
    return locales.map((locale) => ({
      url: `${siteUrl}${localeHref(locale, path)}`,
      alternates: { languages },
      changeFrequency: "monthly" as const,
      priority: path === "" ? 1 : path.includes("/") ? 0.6 : 0.8,
    }));
  });
}
