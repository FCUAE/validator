"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import type { SourceScore } from "@/types/report";
import { SOURCE_NAMES } from "@/types/report";
import { getScoreColor, getSentimentColor } from "@/lib/utils";

interface SourceBreakdownProps {
  sources: Record<string, SourceScore>;
}

const SOURCE_COLORS: Record<string, string> = {
  reddit: "bg-orange-500/20 text-orange-400",
  hackernews: "bg-orange-600/20 text-orange-300",
  google_trends: "bg-blue-500/20 text-blue-400",
  twitter: "bg-gray-500/20 text-gray-300",
  linkedin: "bg-blue-600/20 text-blue-300",
  producthunt: "bg-red-500/20 text-red-400",
  quora: "bg-red-600/20 text-red-300",
  news: "bg-green-500/20 text-green-400",
};

export default function SourceBreakdown({ sources }: SourceBreakdownProps) {
  const [expanded, setExpanded] = useState<string | null>(null);

  const sortedSources = Object.entries(sources).sort(
    ([, a], [, b]) => b.score - a.score
  );

  return (
    <div className="space-y-3">
      {sortedSources.map(([sourceId, source], index) => (
        <motion.div
          key={sourceId}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.05 }}
          className="border border-white/10 rounded-xl overflow-hidden"
        >
          <button
            onClick={() =>
              setExpanded(expanded === sourceId ? null : sourceId)
            }
            className="w-full p-4 flex items-center gap-4 hover:bg-white/[0.02] transition-all"
          >
            {/* Source Badge */}
            <div
              className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold ${
                SOURCE_COLORS[sourceId] || "bg-brand-500/20 text-brand-400"
              }`}
            >
              {(SOURCE_NAMES[sourceId] || sourceId).charAt(0)}
            </div>

            {/* Source Info */}
            <div className="flex-1 text-left">
              <h4 className="text-sm font-medium text-white">
                {SOURCE_NAMES[sourceId] || sourceId}
              </h4>
              <div className="flex items-center gap-3 mt-1">
                <span
                  className={`text-xs ${getSentimentColor(source.sentiment)}`}
                >
                  {source.sentiment}
                </span>
                {source.trending && (
                  <span className="text-xs text-green-400 flex items-center gap-1">
                    <svg
                      className="w-3 h-3"
                      fill="none"
                      viewBox="0 0 24 24"
                      stroke="currentColor"
                    >
                      <path
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        strokeWidth={2}
                        d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6"
                      />
                    </svg>
                    Trending
                  </span>
                )}
                <span className="text-xs text-gray-500">
                  {source.signalCount} signals
                </span>
              </div>
            </div>

            {/* Score */}
            <div className="flex items-center gap-3">
              <span
                className={`text-2xl font-bold ${getScoreColor(source.score)}`}
              >
                {source.score}
              </span>
              <svg
                className={`w-5 h-5 text-gray-500 transition-transform ${
                  expanded === sourceId ? "rotate-180" : ""
                }`}
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M19 9l-7 7-7-7"
                />
              </svg>
            </div>
          </button>

          {/* Expanded Content */}
          <AnimatePresence>
            {expanded === sourceId && (
              <motion.div
                initial={{ height: 0, opacity: 0 }}
                animate={{ height: "auto", opacity: 1 }}
                exit={{ height: 0, opacity: 0 }}
                transition={{ duration: 0.2 }}
                className="overflow-hidden"
              >
                <div className="px-4 pb-4 pt-0">
                  <div className="p-3 bg-white/[0.02] rounded-lg">
                    <p className="text-sm text-gray-400">{source.summary}</p>
                  </div>

                  {/* Score bar */}
                  <div className="mt-3">
                    <div className="flex items-center justify-between text-xs text-gray-500 mb-1">
                      <span>Platform Score</span>
                      <span>{source.score}/100</span>
                    </div>
                    <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden">
                      <motion.div
                        className="h-full rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${source.score}%` }}
                        transition={{ duration: 0.5 }}
                        style={{
                          background:
                            source.score >= 50
                              ? "linear-gradient(90deg, #6366f1, #a78bfa)"
                              : "linear-gradient(90deg, #f97316, #fb923c)",
                        }}
                      />
                    </div>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      ))}
    </div>
  );
}
