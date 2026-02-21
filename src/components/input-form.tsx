"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useRouter } from "next/navigation";
import { SOURCE_NAMES } from "@/types/report";

const TIMEFRAMES = [
  { value: 7, label: "7 days" },
  { value: 30, label: "30 days" },
  { value: 90, label: "90 days" },
];

const SOURCE_ICONS: Record<string, string> = {
  reddit: "R",
  hackernews: "Y",
  google_trends: "G",
  twitter: "X",
  linkedin: "in",
  producthunt: "PH",
  quora: "Q",
  news: "N",
};

export default function InputForm() {
  const router = useRouter();
  const [idea, setIdea] = useState("");
  const [audience, setAudience] = useState("");
  const [timeframe, setTimeframe] = useState(30);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!idea.trim() || !audience.trim()) return;

    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/scan", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idea: idea.trim(), audience: audience.trim(), timeframe }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Failed to start scan");
        setLoading(false);
        return;
      }

      router.push(`/scan/${data.scanId}`);
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <motion.form
      onSubmit={handleSubmit}
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay: 0.2 }}
      className="w-full max-w-2xl mx-auto space-y-6"
    >
      {/* Idea Input */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Describe your startup idea
        </label>
        <div className="relative">
          <textarea
            value={idea}
            onChange={(e) => setIdea(e.target.value.slice(0, 500))}
            placeholder='e.g. "Virtual residency program for startup founders with mentorship, co-founder matching, and investor access."'
            rows={4}
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50 resize-none transition-all"
            required
          />
          <span className="absolute bottom-3 right-3 text-xs text-gray-500">
            {idea.length}/500
          </span>
        </div>
      </div>

      {/* Audience Input */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Target audience
        </label>
        <div className="relative">
          <input
            type="text"
            value={audience}
            onChange={(e) => setAudience(e.target.value.slice(0, 200))}
            placeholder='e.g. "First-time startup founders, solo founders, remote tech entrepreneurs"'
            className="w-full px-4 py-3 bg-white/5 border border-white/10 rounded-xl text-white placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-brand-500/50 focus:border-brand-500/50 transition-all"
            required
          />
          <span className="absolute top-1/2 -translate-y-1/2 right-3 text-xs text-gray-500">
            {audience.length}/200
          </span>
        </div>
      </div>

      {/* Timeframe Selector */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Analysis timeframe
        </label>
        <div className="flex gap-3">
          {TIMEFRAMES.map((tf) => (
            <button
              key={tf.value}
              type="button"
              onClick={() => setTimeframe(tf.value)}
              className={`flex-1 py-2.5 px-4 rounded-lg text-sm font-medium transition-all ${
                timeframe === tf.value
                  ? "bg-brand-600 text-white shadow-lg shadow-brand-600/25"
                  : "bg-white/5 text-gray-400 hover:bg-white/10 border border-white/10"
              }`}
            >
              {tf.label}
            </button>
          ))}
        </div>
      </div>

      {/* Source Grid */}
      <div>
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Platforms to scan
        </label>
        <div className="grid grid-cols-4 gap-2">
          {Object.entries(SOURCE_NAMES).map(([id, name]) => (
            <div
              key={id}
              className="flex items-center gap-2 px-3 py-2 bg-white/5 border border-white/10 rounded-lg"
            >
              <div className="w-7 h-7 rounded-md bg-brand-600/20 flex items-center justify-center text-xs font-bold text-brand-400">
                {SOURCE_ICONS[id] || "?"}
              </div>
              <span className="text-xs text-gray-400 truncate">{name}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Error Message */}
      {error && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="p-3 bg-red-500/10 border border-red-500/20 rounded-lg text-sm text-red-400"
        >
          {error}
        </motion.div>
      )}

      {/* Submit Button */}
      <motion.button
        type="submit"
        disabled={loading || !idea.trim() || !audience.trim()}
        whileHover={{ scale: 1.02 }}
        whileTap={{ scale: 0.98 }}
        className="w-full py-4 bg-gradient-to-r from-brand-600 to-brand-500 text-white font-semibold rounded-xl shadow-lg shadow-brand-600/25 hover:shadow-brand-600/40 transition-all disabled:opacity-50 disabled:cursor-not-allowed disabled:hover:shadow-brand-600/25"
      >
        {loading ? (
          <span className="flex items-center justify-center gap-2">
            <svg className="animate-spin h-5 w-5" viewBox="0 0 24 24">
              <circle
                className="opacity-25"
                cx="12"
                cy="12"
                r="10"
                stroke="currentColor"
                strokeWidth="4"
                fill="none"
              />
              <path
                className="opacity-75"
                fill="currentColor"
                d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
              />
            </svg>
            Starting scan...
          </span>
        ) : (
          "Run Validation Scan"
        )}
      </motion.button>

      <p className="text-center text-xs text-gray-500">
        No sign-up required for your first scan. Results in under 60 seconds.
      </p>
    </motion.form>
  );
}
