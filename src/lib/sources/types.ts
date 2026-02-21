import type { SourceResult } from "@/types/report";

export interface SourceAdapter {
  name: string;
  id: string;
  fetch(
    query: string,
    audience: string,
    timeframeDays: number
  ): Promise<SourceResult>;
}

export interface SerperSearchResult {
  title: string;
  link: string;
  snippet: string;
  date?: string;
}

export interface SerperResponse {
  organic?: SerperSearchResult[];
  news?: SerperSearchResult[];
  searchParameters?: {
    q: string;
  };
}

export function createEmptyResult(source: string): SourceResult {
  return {
    source,
    available: false,
    posts: [],
    totalVolume: 0,
    overallSentiment: "unknown",
    trendDirection: "stable",
  };
}

export function analyzeSentiment(text: string): "positive" | "negative" | "neutral" {
  const positiveWords = [
    "great", "love", "amazing", "excellent", "awesome", "useful",
    "helpful", "revolutionary", "innovative", "perfect", "brilliant",
    "exciting", "fantastic", "wonderful", "best", "good", "like",
    "enjoy", "recommend", "valuable", "powerful", "easy", "solved",
  ];
  const negativeWords = [
    "bad", "hate", "terrible", "awful", "useless", "waste",
    "horrible", "disappointing", "broken", "fail", "worst",
    "scam", "overpriced", "avoid", "difficult", "annoying",
    "frustrating", "problem", "issue", "complicated", "expensive",
  ];

  const lower = text.toLowerCase();
  let score = 0;
  for (const w of positiveWords) {
    if (lower.includes(w)) score++;
  }
  for (const w of negativeWords) {
    if (lower.includes(w)) score--;
  }

  if (score > 0) return "positive";
  if (score < 0) return "negative";
  return "neutral";
}

export function calculateOverallSentiment(
  sentiments: ("positive" | "negative" | "neutral")[]
): string {
  if (sentiments.length === 0) return "neutral";
  const counts = { positive: 0, negative: 0, neutral: 0 };
  for (const s of sentiments) counts[s]++;

  if (counts.positive > counts.negative && counts.positive > counts.neutral)
    return "Positive";
  if (counts.negative > counts.positive && counts.negative > counts.neutral)
    return "Negative";
  if (counts.positive > 0 && counts.negative > 0) return "Mixed";
  return "Neutral";
}

export function inferTrendDirection(
  posts: { date: string }[]
): "rising" | "stable" | "declining" {
  if (posts.length < 3) return "stable";

  const sorted = [...posts].sort(
    (a, b) => new Date(a.date).getTime() - new Date(b.date).getTime()
  );
  const midpoint = Math.floor(sorted.length / 2);
  const firstHalf = sorted.slice(0, midpoint).length;
  const secondHalf = sorted.slice(midpoint).length;

  if (secondHalf > firstHalf * 1.3) return "rising";
  if (firstHalf > secondHalf * 1.3) return "declining";
  return "stable";
}

export async function fetchWithTimeout(
  url: string,
  options: RequestInit = {},
  timeoutMs = 15000
): Promise<Response> {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const response = await fetch(url, {
      ...options,
      signal: controller.signal,
    });
    return response;
  } finally {
    clearTimeout(timer);
  }
}

export async function serperSearch(
  query: string,
  options: { siteFilter?: string; type?: "search" | "news"; num?: number } = {}
): Promise<SerperResponse> {
  const apiKey = process.env.SERPER_API_KEY;
  if (!apiKey) throw new Error("SERPER_API_KEY not configured");

  const searchQuery = options.siteFilter
    ? `site:${options.siteFilter} ${query}`
    : query;

  const endpoint =
    options.type === "news"
      ? "https://google.serper.dev/news"
      : "https://google.serper.dev/search";

  const response = await fetchWithTimeout(endpoint, {
    method: "POST",
    headers: {
      "X-API-KEY": apiKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: searchQuery,
      num: options.num || 10,
    }),
  });

  if (!response.ok) throw new Error(`Serper API error: ${response.status}`);
  return response.json();
}
