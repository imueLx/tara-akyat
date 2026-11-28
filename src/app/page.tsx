import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";

import { PageShell } from "@/components/layout/page-primitives";
import { HomePlannerQueryBridge } from "@/components/mountains/home-planner-query-bridge";
import { HomePlannerShell } from "@/components/mountains/home-planner-shell";
import { FaqSection } from "@/components/seo/faq-section";
import { JsonLdScript } from "@/components/seo/json-ld-script";
import { getMountainBySlug, getMountains, getRegions } from "@/lib/mountains";
import {
  SITE_ALTERNATE_NAME,
  SITE_DESCRIPTION,
  SITE_LOGO_PATH,
  SITE_NAME,
  absoluteUrl,
  getDateQueryParamRobots,
  getHomeMetaDescription,
  getHomePageTitle,
  getHomeSearchKeywords,
} from "@/lib/seo";

const mountains = getMountains();
const regionNames = getRegions();
const mountainCount = mountains.length;
const featuredMountains = ["mt-ulap", "mt-pulag", "mt-apo", "mt-daraitan"].flatMap((slug) => {
  const mountain = getMountainBySlug(slug);
  return mountain ? [mountain] : [];
});
const homeTitle = getHomePageTitle();
const homeDescription = getHomeMetaDescription(mountainCount, regionNames);
const homeKeywords = getHomeSearchKeywords();
const plannerMountains = mountains.map((mountain) => ({
  id: mountain.id,
  name: mountain.name,
  slug: mountain.slug,
  region: mountain.region,
  province: mountain.province,
  lat: mountain.lat,
  lon: mountain.lon,
  image_url: mountain.image_url,
  image_verified: mountain.image_verified,
  difficulty_source_url: mountain.difficulty_source_url,
  difficulty_score: mountain.difficulty_score,
  elevation_m: mountain.elevation_m,
  best_months: mountain.best_months,
  summary: mountain.summary,
}));

export async function generateMetadata({ searchParams }: Pick<PageProps<"/">, "searchParams">): Promise<Metadata> {
  const resolvedSearchParams = await searchParams;
  const dateParam = typeof resolvedSearchParams.date === "string" ? resolvedSearchParams.date : undefined;
  const dateQueryRobots = getDateQueryParamRobots(dateParam);

  return {
    title: homeTitle,
    description: homeDescription,
    keywords: homeKeywords,
    alternates: {
      canonical: "/",
    },
    ...(dateQueryRobots ? { robots: dateQueryRobots } : {}),
    openGraph: {
      siteName: SITE_NAME,
      title: `${homeTitle} | ${SITE_NAME}`,
      description: homeDescription,
      url: "/",
    },
    twitter: {
      card: "summary_large_image",
      title: `${homeTitle} | ${SITE_NAME}`,
      description: homeDescription,
    },
  };
}

export default function Home() {
  const faqs = [
    {
      question: "How do I check hiking weather for a Philippine mountain?",
      answer: `Choose a mountain and hike date to compare rain, wind, and forecast reliability for ${mountainCount} Philippine mountains across ${regionNames.join(", ")}.`,
    },
    {
      question: "Uulan ba sa bundok bukas?",
      answer: "Piliin ang bundok at hike date para makita ang rain chance, expected rain, at forecast confidence for that location. Mountain weather can change quickly, kaya i-check ulit bago bumiyahe.",
    },
    {
      question: "Safe ba mag-hike sa date na pinili ko?",
      answer: "The planner highlights weather risks like rain and wind, but it is not an official safety clearance. Check local advisories, access, and trail conditions before your hike.",
    },
    {
      question: "What are the best months to hike in the Philippines?",
      answer: "The best months vary by mountain, region, and season. Each mountain guide includes its typical hiking months; check the forecast for your specific date as well.",
    },
  ] as const;

  return (
    <PageShell className="pb-10">
      <JsonLdScript
        id="home-json-ld"
        data={{
          "@context": "https://schema.org",
          "@graph": [
            {
              "@type": "Organization",
              "@id": absoluteUrl("/#organization"),
              name: SITE_NAME,
              alternateName: SITE_ALTERNATE_NAME,
              description: SITE_DESCRIPTION,
              url: absoluteUrl("/"),
              logo: {
                "@type": "ImageObject",
                url: absoluteUrl(SITE_LOGO_PATH),
                width: 512,
                height: 512,
              },
            },
            {
              "@type": "WebSite",
              "@id": absoluteUrl("/#website"),
              name: SITE_NAME,
              alternateName: SITE_ALTERNATE_NAME,
              description: homeDescription,
              inLanguage: "en-PH",
              url: absoluteUrl("/"),
              about: [
                absoluteUrl("/about"),
                absoluteUrl("/methodology"),
                absoluteUrl("/sources"),
              ],
              publisher: {
                "@id": absoluteUrl("/#organization"),
              },
            },
            {
              "@type": "WebPage",
              "@id": absoluteUrl("/#webpage"),
              name: homeTitle,
              description: homeDescription,
              url: absoluteUrl("/"),
              isPartOf: {
                "@id": absoluteUrl("/#website"),
              },
              about: [
                {
                  "@type": "Thing",
                  name: "Hiking weather",
                },
                {
                  "@type": "Thing",
                  name: "Philippine mountains",
                },
              ],
            },
            {
              "@type": "WebApplication",
              "@id": absoluteUrl("/#app"),
              name: SITE_NAME,
              description: SITE_DESCRIPTION,
              url: absoluteUrl("/"),
              applicationCategory: "TravelApplication",
              operatingSystem: "Web",
              offers: {
                "@type": "Offer",
                price: "0",
                priceCurrency: "PHP",
              },
              featureList: [
                "Date-based hiking weather checks",
                "Forecast reliability guidance",
                "Philippine mountain guide pages",
              ],
            },
            {
              "@type": "FAQPage",
              mainEntity: faqs.map((faq) => ({
                "@type": "Question",
                name: faq.question,
                acceptedAnswer: {
                  "@type": "Answer",
                  text: faq.answer,
                },
              })),
            },
          ],
        }}
      />

      <Suspense fallback={<HomePlannerShell mountainCount={plannerMountains.length} />}>
        <HomePlannerQueryBridge mountains={plannerMountains} />
      </Suspense>

      <section className="mt-8 border-t border-border pt-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="text-[11px] font-medium uppercase tracking-[0.18em] text-muted-foreground">Mountain guides</p>
            <h2 className="mt-1 text-lg font-semibold tracking-tight text-foreground sm:text-xl">Popular Philippine hikes</h2>
          </div>
          <div className="flex flex-wrap gap-x-4 gap-y-2">
            <Link href="/difficulty/beginner" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">
              Beginner hikes
            </Link>
            <Link href="/mountains" className="text-sm font-semibold text-sky-700 transition hover:text-sky-800">
              Browse all {mountainCount} mountains
            </Link>
          </div>
        </div>
        <div className="mt-4 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
          {featuredMountains.map((mountain) => (
            <Link
              key={mountain.id}
              href={`/mountains/${mountain.slug}`}
              className="group rounded-xl border-b border-border px-3 py-3 transition hover:bg-card/70 sm:rounded-xl sm:border sm:border-transparent sm:hover:border-border"
            >
              <p className="text-xs text-muted-foreground">
                {mountain.province}, {mountain.region}
              </p>
              <h3 className="mt-1 text-base font-semibold tracking-tight text-foreground group-hover:text-sky-700">{mountain.name}</h3>
              <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">{mountain.summary}</p>
            </Link>
          ))}
        </div>
      </section>

      <FaqSection
        title="Hiking weather questions"
        faqs={faqs}
      />
    </PageShell>
  );
}
