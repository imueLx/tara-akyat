import { NextRequest } from "next/server";
import { afterEach, describe, expect, it, vi } from "vitest";

import { GET } from "@/app/api/weather/check/route";
import { addDays, formatISODate } from "@/lib/date";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("GET /api/weather/check", () => {
  it("returns 400 for invalid params", async () => {
    const request = new NextRequest("http://localhost/api/weather/check?lat=a&lon=1&date=2026-03-22");
    const response = await GET(request);
    expect(response.status).toBe(400);
  });

  it("returns 400 (not 502) for a malformed date without calling upstream", async () => {
    const fetchSpy = vi.spyOn(global, "fetch");
    const request = new NextRequest("http://localhost/api/weather/check?lat=16.6&lon=120.9&date=2026-13-40");
    const response = await GET(request);
    const body = (await response.json()) as { error: string };

    expect(response.status).toBe(400);
    expect(body.error).toContain("date");
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("returns forecast recommendation for valid date", async () => {
    const targetDate = formatISODate(addDays(new Date(), 1));

    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            daily: {
              time: [targetDate],
              weather_code: [1],
              precipitation_sum: [0],
              precipitation_probability_max: [10],
              wind_speed_10m_max: [15],
              temperature_2m_max: [27],
              apparent_temperature_max: [29],
            },
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            hourly: {
              time: [`${targetDate}T04:00`, `${targetDate}T10:00`, `${targetDate}T16:00`],
              precipitation: [0, 0, 0],
              precipitation_probability: [0, 0, 0],
            },
          }),
        ),
      );

    const request = new NextRequest(`http://localhost/api/weather/check?lat=16.6&lon=120.9&date=${targetDate}`);
    const response = await GET(request);
    const body = (await response.json()) as {
      mode: string;
      checkedAt: string;
      recommendation: string | null;
      actionable: boolean;
      reliability: { selectedLabel: string };
    };

    expect(response.status).toBe(200);
    expect(response.headers.get("Server-Timing")).toMatch(/app;dur=/);
    expect(body.mode).toBe("forecast");
    expect(Number.isNaN(Date.parse(body.checkedAt))).toBe(false);
    expect(body.recommendation).toBe("Good");
    expect(body.actionable).toBe(true);
    expect(body.reliability.selectedLabel).toBeTruthy();
  });

  it("returns planning outlook for dates beyond forecast range but within 30 days", async () => {
    const farDate = formatISODate(addDays(new Date(), 23));

    vi.spyOn(global, "fetch")
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            daily: {
              time: ["2024-04-01", "2025-04-01"],
              precipitation_sum: [2, 1],
            },
          }),
        ),
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            daily: {
              time: ["2024-01-01", "2025-01-01"],
              precipitation_sum: [2, 1],
            },
          }),
        ),
      );

    const request = new NextRequest(`http://localhost/api/weather/check?lat=14.6&lon=121.0&date=${farDate}`);
    const response = await GET(request);
    const body = (await response.json()) as {
      mode: string;
      checkedAt: string;
      actionable: boolean;
      climate: unknown;
      reasons: string[];
      reliability: { selectedLabel: string };
    };

    expect(response.status).toBe(200);
    expect(body.mode).toBe("climate");
    expect(Number.isNaN(Date.parse(body.checkedAt))).toBe(false);
    expect(body.actionable).toBe(false);
    expect(body.climate).toBeTruthy();
    expect(body.reliability.selectedLabel).toBe("23-day");
    expect(body.reasons[0]).toContain("outside reliable daily forecast range");
  });

  it("returns 504 when upstream provider times out", async () => {
    const timeoutError = new Error("The operation was aborted.");
    timeoutError.name = "AbortError";
    vi.spyOn(global, "fetch").mockRejectedValue(timeoutError);

    const targetDate = formatISODate(addDays(new Date(), 1));
    const request = new NextRequest(`http://localhost/api/weather/check?lat=16.6&lon=120.9&date=${targetDate}`);
    const response = await GET(request);
    const body = (await response.json()) as { error: string };

    expect(response.status).toBe(504);
    expect(body.error).toContain("taking too long");
  });
});
