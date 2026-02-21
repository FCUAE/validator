import { inngest } from "./client";
import { getScan, updateScanProgress, completeScan, failScan } from "@/lib/db/queries";
import { fetchReddit } from "@/lib/sources/reddit";
import { fetchHackerNews } from "@/lib/sources/hackernews";
import { fetchGoogleTrends } from "@/lib/sources/google-trends";
import { fetchTwitter } from "@/lib/sources/twitter-search";
import { fetchLinkedIn } from "@/lib/sources/linkedin-search";
import { fetchProductHunt } from "@/lib/sources/producthunt";
import { fetchQuora } from "@/lib/sources/quora-search";
import { fetchNews } from "@/lib/sources/news";
import { synthesizeReport } from "@/lib/ai/synthesize";
import type { SourceResult } from "@/types/report";

const SOURCE_ADAPTERS = [
  { id: "reddit", name: "Reddit", fetch: fetchReddit },
  { id: "hackernews", name: "Hacker News", fetch: fetchHackerNews },
  { id: "google_trends", name: "Google Trends", fetch: fetchGoogleTrends },
  { id: "twitter", name: "X / Twitter", fetch: fetchTwitter },
  { id: "linkedin", name: "LinkedIn", fetch: fetchLinkedIn },
  { id: "producthunt", name: "Product Hunt", fetch: fetchProductHunt },
  { id: "quora", name: "Quora", fetch: fetchQuora },
  { id: "news", name: "News & Blogs", fetch: fetchNews },
];

export const runScan = inngest.createFunction(
  {
    id: "run-validation-scan",
    name: "Run Validation Scan",
    retries: 1,
  },
  { event: "scan/run" },
  async ({ event, step }) => {
    const scanId = event.data.scanId as string;

    // Step 1: Fetch scan details
    const scan = await step.run("fetch-scan-details", async () => {
      const s = await getScan(scanId);
      if (!s) throw new Error(`Scan ${scanId} not found`);
      return s;
    });

    // Step 2: Update status to scanning
    await step.run("mark-scanning", async () => {
      await updateScanProgress(scanId, 5, "Initializing...");
    });

    // Step 3: Run all source adapters in parallel
    const sourceResults = await step.run("fetch-all-sources", async () => {
      const results: SourceResult[] = [];
      const totalSources = SOURCE_ADAPTERS.length;

      const settled = await Promise.allSettled(
        SOURCE_ADAPTERS.map(async (adapter, index) => {
          try {
            // Update progress for each source
            const progress = Math.round(10 + (index / totalSources) * 60);
            await updateScanProgress(scanId, progress, adapter.name);

            const result = await adapter.fetch(
              scan.idea,
              scan.audience,
              scan.timeframe
            );
            return result;
          } catch {
            return {
              source: adapter.id,
              available: false,
              posts: [],
              totalVolume: 0,
              overallSentiment: "unknown",
              trendDirection: "stable" as const,
            };
          }
        })
      );

      for (const result of settled) {
        if (result.status === "fulfilled") {
          results.push(result.value);
        }
      }

      return results;
    });

    // Step 4: Update progress - sources complete
    await step.run("mark-sources-complete", async () => {
      await updateScanProgress(scanId, 75, "Analyzing with AI...");
    });

    // Step 5: AI Synthesis
    const report = await step.run("ai-synthesis", async () => {
      return synthesizeReport(
        scan.idea,
        scan.audience,
        scan.timeframe,
        sourceResults
      );
    });

    // Step 6: Store completed report
    await step.run("store-report", async () => {
      await completeScan(scanId, report);
    });

    return { scanId, overallScore: report.overallScore };
  }
);
