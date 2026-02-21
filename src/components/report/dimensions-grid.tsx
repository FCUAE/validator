"use client";

import { motion } from "framer-motion";
import type { ValidationDimension } from "@/types/report";
import { getScoreColor } from "@/lib/utils";

interface DimensionsGridProps {
  dimensions: ValidationDimension[];
}

const DIMENSION_ICONS: Record<string, string> = {
  "Market Demand": "📊",
  Competition: "⚔️",
  Timing: "⏰",
  "Audience Reach": "🎯",
  "Willingness to Pay": "💰",
  "Viral Potential": "🚀",
};

export default function DimensionsGrid({ dimensions }: DimensionsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
      {dimensions.map((dim, index) => (
        <motion.div
          key={dim.name}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
          className="p-4 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all"
        >
          <div className="flex items-center justify-between mb-3">
            <div className="flex items-center gap-2">
              <span className="text-lg">
                {DIMENSION_ICONS[dim.name] || "📈"}
              </span>
              <span className="text-sm font-medium text-gray-300">
                {dim.name}
              </span>
            </div>
            <span className={`text-lg font-bold ${getScoreColor(dim.score)}`}>
              {dim.score}
            </span>
          </div>

          {/* Progress Bar */}
          <div className="w-full h-2 bg-white/5 rounded-full overflow-hidden mb-2">
            <motion.div
              className="h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${dim.score}%` }}
              transition={{ duration: 1, delay: index * 0.1, ease: "easeOut" }}
              style={{
                background:
                  dim.score >= 75
                    ? "linear-gradient(90deg, #22c55e, #4ade80)"
                    : dim.score >= 50
                    ? "linear-gradient(90deg, #eab308, #facc15)"
                    : dim.score >= 25
                    ? "linear-gradient(90deg, #f97316, #fb923c)"
                    : "linear-gradient(90deg, #ef4444, #f87171)",
              }}
            />
          </div>

          <p className="text-xs text-gray-500">{dim.detail}</p>

          <div className="mt-2 flex items-center justify-between">
            <span className="text-xs text-gray-600">
              Weight: {Math.round(dim.weight * 100)}%
            </span>
            <span className="text-xs text-gray-600">
              Contribution: {Math.round(dim.score * dim.weight)}pts
            </span>
          </div>
        </motion.div>
      ))}
    </div>
  );
}
