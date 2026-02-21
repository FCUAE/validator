import type { SourceResult } from "@/types/report";
import {
  createEmptyResult,
  analyzeSentiment,
  calculateOverallSentiment,
  inferTrendDirection,
  fetchWithTimeout,
} from "./types";

const SUBREDDITS = ["startups", "entrepreneur", "SaaS", "smallbusiness", "Entrepreneurship"];

export async function fetchReddit(
  query: string,
  _audience: string,
  timeframeDays: number
): Promise<SourceResult> {
  try {
    const timeFilter =
      timeframeDays <= 7 ? "week" : timeframeDays <= 30 ? "month" : "year";

    const allPosts: SourceResult["posts"] = [];

    const searches = [
      // General search
      `https://www.reddit.com/search.json?q=${encodeURIComponent(query)}&sort=relevance&t=${timeFilter}&limit=25`,
      // Subreddit-specific searches
      ...SUBREDDITS.slice(0, 3).map(
        (sub) =>
          `https://www.reddit.com/r/${sub}/search.json?q=${encodeURIComponent(query)}&sort=relevance&t=${timeFilter}&restrict_sr=on&limit=10`
      ),
    ];

    const results = await Promise.allSettled(
      searches.map(async (url) => {
        const response = await fetchWithTimeout(url, {
          headers: { "User-Agent": "ValidateIQ/1.0" },
        });
        if (!response.ok) return [];
        const data = await response.json();
        return data?.data?.children || [];
      })
    );

    for (const result of results) {
      if (result.status !== "fulfilled") continue;
      for (const child of result.value) {
        const post = child?.data;
        if (!post) continue;

        const content = `${post.title || ""} ${post.selftext || ""}`.trim();
        if (!content) continue;

        const sentiment = analyzeSentiment(content);
        const engagement = Math.min(
          100,
          Math.round(
            ((post.score || 0) + (post.num_comments || 0) * 2) / 10
          )
        );

        allPosts.push({
          title: post.title,
          content: content.slice(0, 500),
          url: post.permalink
            ? `https://reddit.com${post.permalink}`
            : undefined,
          date: new Date((post.created_utc || Date.now() / 1000) * 1000).toISOString(),
          engagement,
          sentiment,
        });
      }
    }

    // Deduplicate by title
    const seen = new Set<string>();
    const uniquePosts = allPosts.filter((p) => {
      const key = p.title || p.content.slice(0, 50);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const sentiments = uniquePosts
      .map((p) => p.sentiment)
      .filter((s): s is "positive" | "negative" | "neutral" => !!s);

    return {
      source: "reddit",
      available: true,
      posts: uniquePosts.slice(0, 30),
      totalVolume: uniquePosts.length,
      overallSentiment: calculateOverallSentiment(sentiments),
      trendDirection: inferTrendDirection(uniquePosts),
    };
  } catch {
    return createEmptyResult("reddit");
  }
}
