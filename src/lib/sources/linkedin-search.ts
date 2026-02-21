import type { SourceResult } from "@/types/report";
import {
  createEmptyResult,
  analyzeSentiment,
  calculateOverallSentiment,
  inferTrendDirection,
  serperSearch,
} from "./types";

export async function fetchLinkedIn(
  query: string,
  audience: string,
  _timeframeDays: number
): Promise<SourceResult> {
  try {
    const [postsResults, jobsResults] = await Promise.allSettled([
      serperSearch(`${query} ${audience}`, {
        siteFilter: "linkedin.com/posts",
        num: 10,
      }),
      serperSearch(query, {
        siteFilter: "linkedin.com/jobs",
        num: 10,
      }),
    ]);

    const posts: SourceResult["posts"] = [];
    const seen = new Set<string>();

    for (const result of [postsResults, jobsResults]) {
      if (result.status !== "fulfilled") continue;
      for (const item of result.value.organic || []) {
        if (seen.has(item.link)) continue;
        seen.add(item.link);

        const content = `${item.title} ${item.snippet}`;
        const sentiment = analyzeSentiment(content);
        const isJob = item.link.includes("/jobs");

        posts.push({
          title: item.title,
          content: item.snippet || "",
          url: item.link,
          date: item.date || new Date().toISOString(),
          engagement: isJob ? 60 : Math.floor(Math.random() * 30 + 40),
          sentiment,
        });
      }
    }

    const sentiments = posts
      .map((p) => p.sentiment)
      .filter((s): s is "positive" | "negative" | "neutral" => !!s);

    return {
      source: "linkedin",
      available: posts.length > 0,
      posts: posts.slice(0, 20),
      totalVolume: posts.length,
      overallSentiment: calculateOverallSentiment(sentiments),
      trendDirection: inferTrendDirection(posts),
    };
  } catch {
    return createEmptyResult("linkedin");
  }
}
