import Anthropic from "@anthropic-ai/sdk";
import type { ValidationReport, SourceResult } from "@/types/report";
import { SYNTHESIS_SYSTEM_PROMPT, buildUserPrompt } from "./prompts";

const MODEL = "claude-sonnet-4-5-20250929";

export async function synthesizeReport(
  idea: string,
  audience: string,
  timeframe: number,
  sourceResults: SourceResult[]
): Promise<ValidationReport> {
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) throw new Error("ANTHROPIC_API_KEY not configured");

  const client = new Anthropic({ apiKey });

  // Build source data map
  const sourceData: Record<string, unknown> = {};
  for (const result of sourceResults) {
    sourceData[result.source] = {
      available: result.available,
      totalVolume: result.totalVolume,
      overallSentiment: result.overallSentiment,
      trendDirection: result.trendDirection,
      posts: result.posts.slice(0, 15), // Send top 15 per source to stay in token budget
    };
  }

  const userPrompt = buildUserPrompt(idea, audience, timeframe, sourceData);

  const response = await client.messages.create({
    model: MODEL,
    max_tokens: 4096,
    system: SYNTHESIS_SYSTEM_PROMPT,
    messages: [{ role: "user", content: userPrompt }],
  });

  // Extract text from response
  const textBlock = response.content.find((block) => block.type === "text");
  if (!textBlock || textBlock.type !== "text") {
    throw new Error("No text response from Claude");
  }

  // Parse JSON response - handle potential markdown fences
  let jsonStr = textBlock.text.trim();
  if (jsonStr.startsWith("```")) {
    jsonStr = jsonStr.replace(/^```(?:json)?\n?/, "").replace(/\n?```$/, "");
  }

  const report: ValidationReport = JSON.parse(jsonStr);

  // Validate required fields
  if (
    typeof report.overallScore !== "number" ||
    !report.confidence ||
    !report.dimensions ||
    !report.verdict ||
    !report.recommendations ||
    !report.audienceInsights
  ) {
    throw new Error("Invalid report structure from Claude");
  }

  // Ensure dimensions have correct weights
  const expectedDimensions = [
    { name: "Market Demand", weight: 0.25 },
    { name: "Competition", weight: 0.15 },
    { name: "Timing", weight: 0.2 },
    { name: "Audience Reach", weight: 0.15 },
    { name: "Willingness to Pay", weight: 0.15 },
    { name: "Viral Potential", weight: 0.1 },
  ];

  report.dimensions = report.dimensions.map((dim, i) => ({
    ...dim,
    name: expectedDimensions[i]?.name || dim.name,
    weight: expectedDimensions[i]?.weight || dim.weight,
  }));

  // Recalculate overall score as weighted average
  report.overallScore = Math.round(
    report.dimensions.reduce((sum, d) => sum + d.score * d.weight, 0)
  );

  return report;
}
