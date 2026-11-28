import { describe, expect, it } from "vitest";

import { formatCompactMountainMonthWindow, formatMountainMonthWindow } from "@/lib/mountain-page-content";

describe("mountain month windows", () => {
  it("formats months that run across the year boundary without implying a full year", () => {
    expect(formatMountainMonthWindow(["January", "February", "December"])).toBe("December to February");
    expect(formatCompactMountainMonthWindow(["January", "February", "December"])).toBe("Dec - Feb");
  });

  it("uses a range only for consecutive months and lists separated months", () => {
    expect(formatMountainMonthWindow(["March", "April", "May"])).toBe("March to May");
    expect(formatMountainMonthWindow(["January", "May", "October"])).toBe("January, May, October");
  });

  it("uses year-round for a complete year or an empty month set", () => {
    expect(formatMountainMonthWindow([])).toBe("Year-round");
    expect(formatMountainMonthWindow([
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ])).toBe("Year-round");
  });
});
