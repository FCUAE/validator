import type { SourceResult } from "@/types/report";
import {
  createEmptyResult,
  analyzeSentiment,
  calculateOverallSentiment,
  fetchWithTimeout,
} from "./types";

interface PHNode {
  id: string;
  name: string;
  tagline: string;
  description?: string;
  url: string;
  votesCount: number;
  commentsCount: number;
  createdAt: string;
}

interface PHResponse {
  data?: {
    posts?: {
      edges: { node: PHNode }[];
    };
  };
}

export async function fetchProductHunt(
  query: string,
  _audience: string,
  _timeframeDays: number
): Promise<SourceResult> {
  try {
    // Try Product Hunt API first, fall back to Serper search
    const phToken = process.env.PRODUCTHUNT_TOKEN;

    if (phToken) {
      return await fetchFromPHApi(query, phToken);
    }

    // Fallback: search via Serper
    return await fetchFromSerper(query);
  } catch {
    return createEmptyResult("producthunt");
  }
}

async function fetchFromPHApi(
  query: string,
  token: string
): Promise<SourceResult> {
  const response = await fetchWithTimeout(
    "https://api.producthunt.com/v2/api/graphql",
    {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `{
          posts(order: VOTES, first: 15, topic: "${query.replace(/"/g, '\\"')}") {
            edges {
              node {
                id
                name
                tagline
                description
                url
                votesCount
                commentsCount
                createdAt
              }
            }
          }
        }`,
      }),
    }
  );

  if (!response.ok) throw new Error("PH API error");
  const data: PHResponse = await response.json();
  const edges = data.data?.posts?.edges || [];

  const posts: SourceResult["posts"] = edges.map(({ node }) => {
    const content = `${node.name}: ${node.tagline}. ${node.description || ""}`;
    return {
      title: node.name,
      content: content.slice(0, 500),
      url: node.url,
      date: node.createdAt,
      engagement: Math.min(100, Math.round(node.votesCount / 5)),
      sentiment: analyzeSentiment(content),
    };
  });

  const sentiments = posts
    .map((p) => p.sentiment)
    .filter((s): s is "positive" | "negative" | "neutral" => !!s);

  return {
    source: "producthunt",
    available: posts.length > 0,
    posts,
    totalVolume: posts.length,
    overallSentiment: calculateOverallSentiment(sentiments),
    trendDirection: posts.length > 5 ? "rising" : "stable",
  };
}

async function fetchFromSerper(query: string): Promise<SourceResult> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) return createEmptyResult("producthunt");

  const response = await fetchWithTimeout("https://google.serper.dev/search", {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: `site:producthunt.com ${query}`,
      num: 15,
    }),
  });

  if (!response.ok) return createEmptyResult("producthunt");
  const data = await response.json();

  const posts: SourceResult["posts"] = (data.organic || []).map(
    (item: { title: string; snippet: string; link: string; date?: string }) => {
      const content = `${item.title} ${item.snippet}`;
      return {
        title: item.title,
        content: item.snippet || "",
        url: item.link,
        date: item.date || new Date().toISOString(),
        engagement: 50,
        sentiment: analyzeSentiment(content),
      };
    }
  );

  const sentiments = posts
    .map((p) => p.sentiment)
    .filter((s): s is "positive" | "negative" | "neutral" => !!s);

  return {
    source: "producthunt",
    available: posts.length > 0,
    posts,
    totalVolume: posts.length,
    overallSentiment: calculateOverallSentiment(sentiments),
    trendDirection: "stable",
  };
}
