"use client";

import { motion } from "framer-motion";

interface AiVerdictProps {
  verdict: string;
  confidence: "Low" | "Medium" | "High";
}

export default function AiVerdict({ verdict, confidence }: AiVerdictProps) {
  const confidenceConfig = {
    Low: {
      color: "text-red-400",
      bg: "bg-red-500/10",
      border: "border-red-500/20",
      icon: "⚠️",
    },
    Medium: {
      color: "text-yellow-400",
      bg: "bg-yellow-500/10",
      border: "border-yellow-500/20",
      icon: "📊",
    },
    High: {
      color: "text-green-400",
      bg: "bg-green-500/10",
      border: "border-green-500/20",
      icon: "✅",
    },
  };

  const config = confidenceConfig[confidence];

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.5 }}
      className="p-6 bg-white/[0.03] border border-white/10 rounded-xl"
    >
      <div className="flex items-center gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-brand-600/20 flex items-center justify-center text-lg">
          🤖
        </div>
        <div>
          <h3 className="text-lg font-semibold text-white">AI Verdict</h3>
          <div className="flex items-center gap-2">
            <span
              className={`text-xs px-2 py-0.5 rounded-full border ${config.bg} ${config.border} ${config.color}`}
            >
              {config.icon} {confidence} Confidence
            </span>
          </div>
        </div>
      </div>

      <p className="text-gray-300 leading-relaxed whitespace-pre-line">
        {verdict}
      </p>
    </motion.div>
  );
}
