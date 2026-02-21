import type { SourceResult } from "@/types/report";
import {
  createEmptyResult,
  analyzeSentiment,
  calculateOverallSentiment,
  inferTrendDirection,
  serperSearch,
  fetchWithTimeout,
} from "./types";

export async function fetchNews(
  query: string,
  audience: string,
  _timeframeDays: number
): Promise<SourceResult> {
  try {
    const posts: SourceResult["posts"] = [];

    // Try Serper news search
    const [newsResults, blogResults] = await Promise.allSettled([
      serperSearch(query, { type: "news", num: 15 }),
      serperSearch(`${query} ${audience} startup`, { type: "news", num: 10 }),
    ]);

    const seen = new Set<string>();

    for (const result of [newsResults, blogResults]) {
      if (result.status !== "fulfilled") continue;
      const items = result.value.news || result.value.organic || [];
      for (const item of items) {
        if (seen.has(item.link)) continue;
        seen.add(item.link);

        const content = `${item.title} ${item.snippet}`;
        const sentiment = analyzeSentiment(content);

        posts.push({
          title: item.title,
          content: item.snippet || "",
          url: item.link,
          date: item.date || new Date().toISOString(),
          engagement: 50,
          sentiment,
        });
      }
    }

    // Also try NewsAPI if key is available
    const newsApiKey = process.env.NEWS_API_KEY;
    if (newsApiKey) {
      try {
        const res = await fetchWithTimeout(
          `https://newsapi.org/v2/everything?q=${encodeURIComponent(query)}&sortBy=relevancy&pageSize=10&apiKey=${newsApiKey}`
        );
        if (res.ok) {
          const data = await res.json();
          for (const article of data.articles || []) {
            if (seen.has(article.url)) continue;
            seen.add(article.url);

            const content = `${article.title} ${article.description || ""}`;
            posts.push({
              title: article.title,
              content: (article.description || "").slice(0, 500),
              url: article.url,
              date: article.publishedAt || new Date().toISOString(),
              engagement: 40,
              sentiment: analyzeSentiment(content),
            });
          }
        }
      } catch {
        // NewsAPI is a bonus, don't fail the whole adapter
      }
    }

    const sentiments = posts
      .map((p) => p.sentiment)
      .filter((s): s is "positive" | "negative" | "neutral" => !!s);

    return {
      source: "news",
      available: posts.length > 0,
      posts: posts.slice(0, 25),
      totalVolume: posts.length,
      overallSentiment: calculateOverallSentiment(sentiments),
      trendDirection: inferTrendDirection(posts),
    };
  } catch {
    return createEmptyResult("news");
  }
}
