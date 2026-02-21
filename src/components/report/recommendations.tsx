"use client";

import { motion } from "framer-motion";
import type { Recommendation } from "@/types/report";
import { getScoreColor } from "@/lib/utils";

interface RecommendationsProps {
  recommendations: Recommendation[];
}

const TYPE_CONFIG: Record<
  string,
  { color: string; bg: string; border: string }
> = {
  feature: {
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
  },
  idea: {
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
  },
  tool: {
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
  },
  pivot: {
    color: "text-orange-400",
    bg: "bg-orange-500/10",
    border: "border-orange-500/20",
  },
};

export default function Recommendations({
  recommendations,
}: RecommendationsProps) {
  const sorted = [...recommendations].sort(
    (a, b) => b.confidence - a.confidence
  );

  return (
    <div className="space-y-4">
      {sorted.map((rec, index) => {
        const typeConfig = TYPE_CONFIG[rec.type] || TYPE_CONFIG.idea;

        return (
          <motion.div
            key={`${rec.type}-${index}`}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.1 }}
            className="p-5 bg-white/[0.03] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all"
          >
            <div className="flex items-start justify-between gap-4 mb-3">
              <div className="flex items-center gap-3">
                {/* Rank badge */}
                <div className="w-8 h-8 rounded-full bg-white/5 flex items-center justify-center text-sm font-bold text-gray-400">
                  #{index + 1}
                </div>

                <div>
                  <h4 className="text-base font-semibold text-white">
                    {rec.title}
                  </h4>
                  <span
                    className={`inline-block text-xs px-2 py-0.5 rounded-full border mt-1 ${typeConfig.bg} ${typeConfig.border} ${typeConfig.color}`}
                  >
                    {rec.type.charAt(0).toUpperCase() + rec.type.slice(1)}
                  </span>
                </div>
              </div>

              {/* Confidence Score */}
              <div className="flex flex-col items-end">
                <span
                  className={`text-xl font-bold ${getScoreColor(rec.confidence)}`}
                >
                  {rec.confidence}
                </span>
                <span className="text-xs text-gray-500">confidence</span>
              </div>
            </div>

            <p className="text-sm text-gray-400 leading-relaxed mb-3">
              {rec.description}
            </p>

            {/* Source Attribution */}
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs text-gray-500">Sources:</span>
              {rec.sources.map((source) => (
                <span
                  key={source}
                  className="text-xs px-2 py-0.5 bg-white/5 border border-white/10 rounded-full text-gray-400"
                >
                  {source}
                </span>
              ))}
            </div>
          </motion.div>
        );
      })}
    </div>
  );
}
