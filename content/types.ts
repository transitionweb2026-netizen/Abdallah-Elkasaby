/**
 * The canonical shape of every piece of content on the site, assembled from
 * the existing `content/*.ts` files (their real exported values — nothing
 * here is redefined). This is what `lib/content.ts` hands to pages once the
 * CMS snapshot (if any) has been merged over it; it is also the shape the
 * CMS's own document/catalog bindings in `lib/cms/model.ts` read and write.
 */
import {
  approach,
  expectations,
  journey,
  serviceGroups,
  serviceGroupsHeading,
  services,
  servicesJourneyHeading,
  servicesNote,
  specialties,
  whyServicesHeading,
} from "./practice";
import {
  certificates,
  certificatesHeading,
  credentials,
  credentialsHeading,
  biography,
  portrait,
  timeline,
  timelineHeading,
} from "./about";
import { articles, articlesHeading, relatedArticlesHeading } from "./articles";
import { faqGroups, faqHeading, faqTeaserHeading } from "./faq";
import { home } from "./home";
import { pages } from "./pages";
import { galleryHeading, policyHeading, resultCases, resultsDisclaimer } from "./results";
import { reviews, reviewsHeading } from "./reviews";
import { contact, contactChannelsHeading, contactPrepareHeading, doctor, footer, navLabels, settings, socials, ui } from "./site";
import { clinics } from "./clinics";
import { videos, videosLibraryHeading } from "./videos";

export type ContentTree = {
  site: {
    doctor: typeof doctor;
    contact: typeof contact;
    clinics: typeof clinics;
    socials: typeof socials;
    settings: typeof settings;
    navLabels: typeof navLabels;
    ui: typeof ui;
    footer: typeof footer;
    contactChannelsHeading: typeof contactChannelsHeading;
    contactPrepareHeading: typeof contactPrepareHeading;
  };
  pages: typeof pages;
  home: Omit<typeof home, "finalCta">;
  global: {
    finalCta: typeof home.finalCta;
  };
  practice: {
    specialties: typeof specialties;
    serviceGroups: typeof serviceGroups;
    services: typeof services;
    servicesNote: typeof servicesNote;
    journey: typeof journey;
    expectations: typeof expectations;
    approach: typeof approach;
    serviceGroupsHeading: typeof serviceGroupsHeading;
    whyServicesHeading: typeof whyServicesHeading;
    servicesJourneyHeading: typeof servicesJourneyHeading;
  };
  about: {
    portrait: typeof portrait;
    biography: typeof biography;
    credentials: typeof credentials;
    timeline: typeof timeline;
    certificates: typeof certificates;
    credentialsHeading: typeof credentialsHeading;
    timelineHeading: typeof timelineHeading;
    certificatesHeading: typeof certificatesHeading;
  };
  results: {
    cases: typeof resultCases;
    disclaimer: typeof resultsDisclaimer;
    galleryHeading: typeof galleryHeading;
    policyHeading: typeof policyHeading;
  };
  reviews: typeof reviews;
  reviewsIntro: typeof reviewsHeading;
  faq: typeof faqGroups;
  faqIntro: typeof faqHeading;
  faqTeaser: typeof faqTeaserHeading;
  articles: typeof articles;
  articlesIntro: typeof articlesHeading;
  articlesRelated: typeof relatedArticlesHeading;
  videos: typeof videos;
  videosLibrary: typeof videosLibraryHeading;
};

/** The site's own bundled content, reassembled into the tree shape above. */
export function defaultContentTree(): ContentTree {
  const { finalCta, ...homeRest } = home;
  return {
    site: { doctor, contact, clinics, socials, settings, navLabels, ui, footer, contactChannelsHeading, contactPrepareHeading },
    pages,
    home: homeRest,
    global: { finalCta },
    practice: { specialties, serviceGroups, services, servicesNote, journey, expectations, approach, serviceGroupsHeading, whyServicesHeading, servicesJourneyHeading },
    about: { portrait, biography, credentials, timeline, certificates, credentialsHeading, timelineHeading, certificatesHeading },
    results: { cases: resultCases, disclaimer: resultsDisclaimer, galleryHeading, policyHeading },
    reviews,
    reviewsIntro: reviewsHeading,
    faq: faqGroups,
    faqIntro: faqHeading,
    faqTeaser: faqTeaserHeading,
    articles,
    articlesIntro: articlesHeading,
    articlesRelated: relatedArticlesHeading,
    videos,
    videosLibrary: videosLibraryHeading,
  };
}
