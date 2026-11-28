import { describe, expect, it } from "vitest";

import { getMountains } from "@/lib/mountains";
import {
  getDateQueryParamRobots,
  getDifficultyPageDescription,
  getDifficultyPageTitle,
  getDifficultySearchKeywords,
  getHomeMetaDescription,
  getHomePageTitle,
  getHomeSearchKeywords,
  getMountainImageAlt,
  getMountainMetaDescription,
  getMountainPageTitle,
  getMountainSearchKeywords,
  isBeginnerMountain,
} from "@/lib/seo";

describe("seo helpers", () => {
  const mtUlap = getMountains().find((mountain) => mountain.slug === "mt-ulap");
  const mtTimbak = getMountains().find((mountain) => mountain.slug === "mt-timbak");

  it("builds descriptive mountain image alt text", () => {
    expect(
      getMountainImageAlt({
        name: "Mt. Ulap",
        province: "Benguet",
        region: "Luzon",
      }),
    ).toBe("Mt. Ulap hiking trail in Benguet, Luzon");
  });

  it("returns noindex robots for valid date query params", () => {
    expect(getDateQueryParamRobots("2026-04-30")).toEqual({ index: false, follow: true });
  });

  it("returns undefined robots for missing or invalid date query params", () => {
    expect(getDateQueryParamRobots(undefined)).toBeUndefined();
    expect(getDateQueryParamRobots("not-a-date")).toBeUndefined();
  });

  it("builds planning-focused mountain titles and descriptions", () => {
    expect(mtUlap).toBeDefined();
    if (!mtUlap) {
      return;
    }

    expect(getMountainPageTitle(mtUlap)).toContain("Mt. Ulap Hiking Guide");
    expect(getMountainPageTitle(mtUlap)).toContain("Best Months");
    expect(getMountainMetaDescription(mtUlap)).toContain("beginner hikes");
    expect(getMountainSearchKeywords(mtUlap)).toContain("safe ba mag-hike sa Mt. Ulap");
    expect(isBeginnerMountain(mtUlap)).toBe(true);
  });

  it("keeps a year-crossing best-month window accurate in search metadata", () => {
    expect(mtTimbak).toBeDefined();
    if (!mtTimbak) {
      return;
    }

    expect(getMountainPageTitle(mtTimbak)).toContain("December to February");
    expect(getMountainMetaDescription(mtTimbak)).toContain("Best months to hike: December to February.");
  });

  it("builds beginner hub metadata around search intent", () => {
    expect(getDifficultyPageTitle("beginner", "Beginner", 16)).toContain("Beginner Hikes in the Philippines");
    expect(getDifficultyPageDescription("beginner", "Beginner", 16).toLowerCase()).toContain("hiking for beginners");
    expect(getDifficultySearchKeywords("beginner", "Beginner")).toContain("hiking for beginners Philippines");
  });

  it("keeps home metadata concise and focused on hiking weather", () => {
    const title = getHomePageTitle();
    const description = getHomeMetaDescription(47, ["Luzon", "Visayas", "Mindanao"]);

    expect(title).toContain("Philippines Hiking Weather Planner");
    expect(title.length).toBeLessThanOrEqual(60);
    expect(description).toContain("47 Philippine mountains");
    expect(description.length).toBeLessThanOrEqual(160);
    expect(getHomeSearchKeywords()).toContain("hiking weather by date");
    expect(getHomeSearchKeywords()).toContain("uulan ba sa bundok bukas");
  });
});
