"use client";

import { motion } from "framer-motion";
import type { AudienceInsights } from "@/types/report";

interface AudienceIntelProps {
  insights: AudienceInsights;
}

export default function AudienceIntel({ insights }: AudienceIntelProps) {
  return (
    <div className="space-y-6">
      {/* Primary Demographic */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="p-5 bg-white/[0.03] border border-white/10 rounded-xl"
      >
        <div className="flex items-center gap-3 mb-3">
          <div className="w-10 h-10 rounded-lg bg-brand-600/20 flex items-center justify-center text-lg">
            👥
          </div>
          <h3 className="text-lg font-semibold text-white">
            Primary Demographic
          </h3>
        </div>
        <p className="text-gray-300">{insights.primaryDemographic}</p>
      </motion.div>

      {/* Pain Points */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="p-5 bg-white/[0.03] border border-white/10 rounded-xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-red-600/20 flex items-center justify-center text-lg">
            🔥
          </div>
          <h3 className="text-lg font-semibold text-white">
            Top Pain Points
          </h3>
        </div>
        <div className="space-y-3">
          {insights.topPainPoints.map((point, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.2 + index * 0.05 }}
              className="flex items-start gap-3"
            >
              <div className="w-6 h-6 rounded-full bg-red-500/10 border border-red-500/20 flex items-center justify-center flex-shrink-0 mt-0.5">
                <span className="text-xs text-red-400 font-bold">
                  {index + 1}
                </span>
              </div>
              <p className="text-sm text-gray-300">{point}</p>
            </motion.div>
          ))}
        </div>
      </motion.div>

      {/* Content Gaps */}
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="p-5 bg-white/[0.03] border border-white/10 rounded-xl"
      >
        <div className="flex items-center gap-3 mb-4">
          <div className="w-10 h-10 rounded-lg bg-yellow-600/20 flex items-center justify-center text-lg">
            💡
          </div>
          <div>
            <h3 className="text-lg font-semibold text-white">Content Gaps</h3>
            <p className="text-xs text-gray-500">
              Topics your audience is searching for but not finding
            </p>
          </div>
        </div>
        <div className="space-y-2">
          {insights.contentGaps.map((gap, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: 0.3 + index * 0.05 }}
              className="flex items-center gap-3 p-3 bg-yellow-500/5 border border-yellow-500/10 rounded-lg"
            >
              <svg
                className="w-4 h-4 text-yellow-500 flex-shrink-0"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z"
                />
              </svg>
              <span className="text-sm text-gray-300">{gap}</span>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </div>
  );
}
