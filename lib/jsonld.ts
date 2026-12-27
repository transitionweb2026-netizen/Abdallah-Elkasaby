import { siteUrl } from "./site-url";

/** Absolute URL on the production origin for a site path (`/en/about/`) or an already-absolute URL. */
export function absoluteUrl(pathOrUrl: string): string {
  return /^https?:\/\//.test(pathOrUrl) ? pathOrUrl : `${siteUrl}${pathOrUrl.startsWith("/") ? "" : "/"}${pathOrUrl}`;
}

/**
 * schema.org BreadcrumbList mirroring a page's visible breadcrumb trail.
 * The last crumb (the current page) may have no link, as Google allows.
 */
export function breadcrumbJsonLd(crumbs: { name: string; href?: string }[]) {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: crumbs.map((crumb, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: crumb.name,
      ...(crumb.href ? { item: absoluteUrl(crumb.href) } : {}),
    })),
  };
}

/** Serialises JSON-LD for a `<script type="application/ld+json">`, escaping `<` so content can never close the tag. */
export function jsonLdHtml(data: unknown): { __html: string } {
  return { __html: JSON.stringify(data).replace(/</g, "\\u003c") };
}
