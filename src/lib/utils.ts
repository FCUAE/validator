import { type ClassValue, clsx } from "clsx";

export function cn(...inputs: ClassValue[]) {
  return inputs.filter(Boolean).join(" ");
}

export function getScoreColor(score: number): string {
  if (score >= 75) return "text-green-400";
  if (score >= 50) return "text-yellow-400";
  if (score >= 25) return "text-orange-400";
  return "text-red-400";
}

export function getScoreGradient(score: number): string {
  if (score >= 75) return "from-green-500 to-emerald-400";
  if (score >= 50) return "from-yellow-500 to-amber-400";
  if (score >= 25) return "from-orange-500 to-amber-500";
  return "from-red-500 to-rose-400";
}

export function getScoreRingColor(score: number): string {
  if (score >= 75) return "#22c55e";
  if (score >= 50) return "#eab308";
  if (score >= 25) return "#f97316";
  return "#ef4444";
}

export function getConfidenceBadgeColor(
  confidence: "Low" | "Medium" | "High"
): string {
  switch (confidence) {
    case "High":
      return "bg-green-500/20 text-green-400 border-green-500/30";
    case "Medium":
      return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    case "Low":
      return "bg-red-500/20 text-red-400 border-red-500/30";
  }
}

export function getSentimentColor(sentiment: string): string {
  const s = sentiment.toLowerCase();
  if (s.includes("positive") || s.includes("rising")) return "text-green-400";
  if (s.includes("negative") || s.includes("declining")) return "text-red-400";
  return "text-yellow-400";
}

export function formatDate(dateStr: string): string {
  return new Date(dateStr).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function truncate(str: string, maxLen: number): string {
  if (str.length <= maxLen) return str;
  return str.slice(0, maxLen - 3) + "...";
}

export function generateCacheKey(
  idea: string,
  audience: string,
  timeframe: number
): string {
  const normalized = `${idea.toLowerCase().trim()}|${audience.toLowerCase().trim()}|${timeframe}`;
  let hash = 0;
  for (let i = 0; i < normalized.length; i++) {
    const char = normalized.charCodeAt(i);
    hash = (hash << 5) - hash + char;
    hash |= 0;
  }
  return `scan_cache_${Math.abs(hash).toString(36)}`;
}
