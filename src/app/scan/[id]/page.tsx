"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import ScanProgress from "@/components/scan-progress";
import ScoreRing from "@/components/report/score-ring";
import DimensionsGrid from "@/components/report/dimensions-grid";
import AiVerdict from "@/components/report/ai-verdict";
import SourceBreakdown from "@/components/report/source-breakdown";
import Recommendations from "@/components/report/recommendations";
import AudienceIntel from "@/components/report/audience-intel";
import type { ValidationReport } from "@/types/report";
import { getConfidenceBadgeColor } from "@/lib/utils";

type Tab = "overview" | "sources" | "recommendations" | "audience";

export default function ScanPage() {
  const params = useParams();
  const scanId = params.id as string;
  const [report, setReport] = useState<ValidationReport | null>(null);
  const [scanMeta, setScanMeta] = useState<{
    idea: string;
    audience: string;
    timeframe: number;
    created_at: string;
  } | null>(null);
  const [showReport, setShowReport] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("overview");

  const handleScanComplete = useCallback(async () => {
    try {
      const res = await fetch(`/api/scan/${scanId}/report`);
      if (res.ok) {
        const data = await res.json();
        setReport(data.report);
        setScanMeta({
          idea: data.idea,
          audience: data.audience,
          timeframe: data.timeframe,
          created_at: data.created_at,
        });
        setShowReport(true);
      }
    } catch {
      // retry on next tick
    }
  }, [scanId]);

  // Check if scan is already completed on mount
  useEffect(() => {
    const checkExisting = async () => {
      try {
        const res = await fetch(`/api/scan/${scanId}/report`);
        if (res.ok) {
          const data = await res.json();
          if (data.report) {
            setReport(data.report);
            setScanMeta({
              idea: data.idea,
              audience: data.audience,
              timeframe: data.timeframe,
              created_at: data.created_at,
            });
            setShowReport(true);
          }
        }
      } catch {
        // Not ready yet, will show progress
      }
    };
    checkExisting();
  }, [scanId]);

  const tabs: { id: Tab; label: string }[] = [
    { id: "overview", label: "Overview" },
    { id: "sources", label: "Sources" },
    { id: "recommendations", label: "Recommendations" },
    { id: "audience", label: "Audience" },
  ];

  return (
    <main className="min-h-screen">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <a href="/" className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <span className="text-white font-bold text-sm">V</span>
          </div>
          <span className="text-lg font-semibold text-white">ValidateIQ</span>
        </a>
        <a
          href="/"
          className="text-sm px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 hover:bg-white/10 transition-all"
        >
          New Scan
        </a>
      </nav>

      <AnimatePresence mode="wait">
        {!showReport ? (
          <motion.div
            key="progress"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0, y: -20 }}
            className="flex flex-col items-center justify-center px-6 py-20"
          >
            <h2 className="text-2xl font-bold text-white mb-2">
              Validating your idea...
            </h2>
            <p className="text-sm text-gray-400 mb-10">
              Scanning 8 platforms for market signals
            </p>
            <ScanProgress scanId={scanId} onComplete={handleScanComplete} />
          </motion.div>
        ) : report ? (
          <motion.div
            key="report"
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="max-w-5xl mx-auto px-6 py-10"
          >
            {/* Report Header */}
            <div className="text-center mb-10">
              <h1 className="text-2xl font-bold text-white mb-2">
                Validation Report
              </h1>
              {scanMeta && (
                <p className="text-sm text-gray-400 max-w-lg mx-auto">
                  {scanMeta.idea}
                </p>
              )}
            </div>

            {/* Hero Score */}
            <div className="flex flex-col items-center mb-10">
              <ScoreRing score={report.overallScore} size={220} strokeWidth={12} />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
                className="mt-4"
              >
                <span
                  className={`px-3 py-1 rounded-full text-sm border ${getConfidenceBadgeColor(report.confidence)}`}
                >
                  {report.confidence} Confidence
                </span>
              </motion.div>
            </div>

            {/* Tab Navigation */}
            <div className="flex items-center gap-1 p-1 bg-white/[0.03] border border-white/10 rounded-xl mb-8">
              {tabs.map((tab) => (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                    activeTab === tab.id
                      ? "bg-brand-600 text-white shadow-md"
                      : "text-gray-400 hover:text-white hover:bg-white/5"
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab Content */}
            <AnimatePresence mode="wait">
              {activeTab === "overview" && (
                <motion.div
                  key="overview"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  className="space-y-8"
                >
                  <DimensionsGrid dimensions={report.dimensions} />
                  <AiVerdict
                    verdict={report.verdict}
                    confidence={report.confidence}
                  />
                </motion.div>
              )}

              {activeTab === "sources" && (
                <motion.div
                  key="sources"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <SourceBreakdown sources={report.sources} />
                </motion.div>
              )}

              {activeTab === "recommendations" && (
                <motion.div
                  key="recommendations"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <Recommendations
                    recommendations={report.recommendations}
                  />
                </motion.div>
              )}

              {activeTab === "audience" && (
                <motion.div
                  key="audience"
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                >
                  <AudienceIntel insights={report.audienceInsights} />
                </motion.div>
              )}
            </AnimatePresence>

            {/* Footer Actions */}
            <div className="mt-12 flex items-center justify-center gap-4">
              <a
                href="/"
                className="px-6 py-3 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-500 transition-all"
              >
                Run Another Scan
              </a>
              <a
                href="/dashboard"
                className="px-6 py-3 bg-white/5 border border-white/10 text-gray-300 text-sm font-medium rounded-xl hover:bg-white/10 transition-all"
              >
                Save to Dashboard
              </a>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </main>
  );
}
