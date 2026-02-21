export interface SourcePost {
  title?: string;
  content: string;
  url?: string;
  date: string;
  engagement: number;
  sentiment?: "positive" | "negative" | "neutral";
}

export interface SourceResult {
  source: string;
  available: boolean;
  posts: SourcePost[];
  totalVolume: number;
  overallSentiment: string;
  trendDirection: "rising" | "stable" | "declining";
  rawData?: unknown;
}

export interface SourceScore {
  score: number;
  sentiment: string;
  trending: boolean;
  summary: string;
  signalCount: number;
}

export interface ValidationDimension {
  name: string;
  score: number;
  weight: number;
  detail: string;
}

export interface Recommendation {
  type: "feature" | "idea" | "tool" | "pivot";
  title: string;
  confidence: number;
  description: string;
  sources: string[];
}

export interface AudienceInsights {
  primaryDemographic: string;
  topPainPoints: string[];
  contentGaps: string[];
}

export interface ValidationReport {
  overallScore: number;
  confidence: "Low" | "Medium" | "High";
  sources: Record<string, SourceScore>;
  dimensions: ValidationDimension[];
  verdict: string;
  recommendations: Recommendation[];
  audienceInsights: AudienceInsights;
}

export interface Scan {
  id: string;
  user_id?: string;
  idea: string;
  audience: string;
  timeframe: number;
  status: "pending" | "scanning" | "completed" | "failed";
  progress: number;
  current_source?: string;
  report?: ValidationReport;
  created_at: string;
  completed_at?: string;
}

export type PlanTier = "free" | "pro" | "teams";

export interface UserProfile {
  id: string;
  email: string;
  plan: PlanTier;
  scans_this_month: number;
  stripe_customer_id?: string;
  created_at: string;
}

export const PLAN_LIMITS: Record<PlanTier, number> = {
  free: 2,
  pro: 20,
  teams: 999999,
};

export const SOURCE_NAMES: Record<string, string> = {
  reddit: "Reddit",
  hackernews: "Hacker News",
  google_trends: "Google Trends",
  twitter: "X / Twitter",
  linkedin: "LinkedIn",
  producthunt: "Product Hunt",
  quora: "Quora",
  news: "News & Blogs",
};

export const DIMENSION_WEIGHTS: Record<string, number> = {
  "Market Demand": 0.25,
  Competition: 0.15,
  Timing: 0.2,
  "Audience Reach": 0.15,
  "Willingness to Pay": 0.15,
  "Viral Potential": 0.1,
};
