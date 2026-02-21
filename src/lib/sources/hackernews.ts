import type { SourceResult } from "@/types/report";
import {
  createEmptyResult,
  analyzeSentiment,
  calculateOverallSentiment,
  inferTrendDirection,
  fetchWithTimeout,
} from "./types";

interface HNHit {
  title?: string;
  story_text?: string;
  comment_text?: string;
  url?: string;
  objectID: string;
  created_at: string;
  points?: number;
  num_comments?: number;
}

interface HNSearchResponse {
  hits: HNHit[];
  nbHits: number;
}

export async function fetchHackerNews(
  query: string,
  _audience: string,
  timeframeDays: number
): Promise<SourceResult> {
  try {
    const startDate = Math.floor(
      (Date.now() - timeframeDays * 24 * 60 * 60 * 1000) / 1000
    );

    const [storiesRes, commentsRes] = await Promise.allSettled([
      fetchWithTimeout(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=story&numericFilters=created_at_i>${startDate}&hitsPerPage=20`
      ),
      fetchWithTimeout(
        `https://hn.algolia.com/api/v1/search?query=${encodeURIComponent(query)}&tags=comment&numericFilters=created_at_i>${startDate}&hitsPerPage=15`
      ),
    ]);

    const posts: SourceResult["posts"] = [];

    if (storiesRes.status === "fulfilled" && storiesRes.value.ok) {
      const data: HNSearchResponse = await storiesRes.value.json();
      for (const hit of data.hits) {
        const content =
          hit.title || hit.story_text || "";
        if (!content) continue;

        const sentiment = analyzeSentiment(content);
        const engagement = Math.min(
          100,
          Math.round(((hit.points || 0) + (hit.num_comments || 0) * 3) / 10)
        );

        posts.push({
          title: hit.title,
          content: content.slice(0, 500),
          url: hit.url || `https://news.ycombinator.com/item?id=${hit.objectID}`,
          date: hit.created_at,
          engagement,
          sentiment,
        });
      }
    }

    if (commentsRes.status === "fulfilled" && commentsRes.value.ok) {
      const data: HNSearchResponse = await commentsRes.value.json();
      for (const hit of data.hits) {
        const content = hit.comment_text || "";
        if (!content) continue;

        // Strip HTML tags
        const cleanContent = content.replace(/<[^>]*>/g, " ").trim();
        const sentiment = analyzeSentiment(cleanContent);

        posts.push({
          content: cleanContent.slice(0, 500),
          url: `https://news.ycombinator.com/item?id=${hit.objectID}`,
          date: hit.created_at,
          engagement: Math.min(100, (hit.points || 1) * 5),
          sentiment,
        });
      }
    }

    const sentiments = posts
      .map((p) => p.sentiment)
      .filter((s): s is "positive" | "negative" | "neutral" => !!s);

    return {
      source: "hackernews",
      available: posts.length > 0,
      posts: posts.slice(0, 25),
      totalVolume: posts.length,
      overallSentiment: calculateOverallSentiment(sentiments),
      trendDirection: inferTrendDirection(posts),
    };
  } catch {
    return createEmptyResult("hackernews");
  }
}
