import type { SourceResult } from "@/types/report";
import { createEmptyResult, fetchWithTimeout } from "./types";

export async function fetchGoogleTrends(
  query: string,
  _audience: string,
  timeframeDays: number
): Promise<SourceResult> {
  try {
    // Use Serper API to get Google Trends-like data via search
    const apiKey = process.env.SERPER_API_KEY;
    if (!apiKey) return createEmptyResult("google_trends");

    const timeParam =
      timeframeDays <= 7 ? "qdr:w" : timeframeDays <= 30 ? "qdr:m" : "qdr:y";

    // Fetch regular search results and related searches to gauge trend
    const [mainRes, relatedRes] = await Promise.allSettled([
      fetchWithTimeout("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: query,
          num: 10,
          tbs: timeParam,
        }),
      }),
      fetchWithTimeout("https://google.serper.dev/search", {
        method: "POST",
        headers: {
          "X-API-KEY": apiKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: `${query} trend growth market`,
          num: 10,
          tbs: timeParam,
        }),
      }),
    ]);

    const posts: SourceResult["posts"] = [];
    let totalResults = 0;

    for (const res of [mainRes, relatedRes]) {
      if (res.status !== "fulfilled" || !res.value.ok) continue;
      const data = await res.value.json();

      totalResults += data.organic?.length || 0;

      for (const item of data.organic || []) {
        posts.push({
          title: item.title,
          content: item.snippet || "",
          url: item.link,
          date: item.date || new Date().toISOString(),
          engagement: Math.min(100, (item.position ? 100 - item.position * 8 : 50)),
          sentiment: "neutral",
        });
      }

      // Include related searches as signals
      for (const item of data.relatedSearches || []) {
        posts.push({
          title: item.query,
          content: `Related search: ${item.query}`,
          date: new Date().toISOString(),
          engagement: 30,
          sentiment: "neutral",
        });
      }
    }

    // Determine trend direction based on result freshness
    const trendDirection: SourceResult["trendDirection"] =
      totalResults > 15 ? "rising" : totalResults > 5 ? "stable" : "declining";

    return {
      source: "google_trends",
      available: posts.length > 0,
      posts: posts.slice(0, 20),
      totalVolume: totalResults,
      overallSentiment: totalResults > 10 ? "Growing Interest" : "Moderate Interest",
      trendDirection,
    };
  } catch {
    return createEmptyResult("google_trends");
  }
}
