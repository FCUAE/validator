"use client";

import { useEffect, useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { SOURCE_NAMES } from "@/types/report";

interface ScanStatus {
  id: string;
  status: "pending" | "scanning" | "completed" | "failed";
  progress: number;
  current_source?: string;
  idea: string;
  audience: string;
}

interface ScanProgressProps {
  scanId: string;
  onComplete: () => void;
}

const SOURCE_ORDER = [
  "reddit",
  "hackernews",
  "google_trends",
  "twitter",
  "linkedin",
  "producthunt",
  "quora",
  "news",
];

export default function ScanProgress({ scanId, onComplete }: ScanProgressProps) {
  const [status, setStatus] = useState<ScanStatus | null>(null);
  const [completedSources, setCompletedSources] = useState<Set<string>>(
    new Set()
  );
  const [currentSourceIndex, setCurrentSourceIndex] = useState(0);

  useEffect(() => {
    let intervalId: NodeJS.Timeout;

    const poll = async () => {
      try {
        const res = await fetch(`/api/scan/${scanId}`);
        if (!res.ok) return;

        const data: ScanStatus = await res.json();
        setStatus(data);

        // Simulate source completion based on progress
        const sourcesComplete = Math.floor(
          (data.progress / 75) * SOURCE_ORDER.length
        );
        const newCompleted = new Set(
          SOURCE_ORDER.slice(0, Math.min(sourcesComplete, SOURCE_ORDER.length))
        );
        setCompletedSources(newCompleted);
        setCurrentSourceIndex(Math.min(sourcesComplete, SOURCE_ORDER.length - 1));

        if (data.status === "completed") {
          setCompletedSources(new Set(SOURCE_ORDER));
          clearInterval(intervalId);
          setTimeout(onComplete, 1500);
        }

        if (data.status === "failed") {
          clearInterval(intervalId);
        }
      } catch {
        // Retry on next poll
      }
    };

    poll();
    intervalId = setInterval(poll, 2000);

    return () => clearInterval(intervalId);
  }, [scanId, onComplete]);

  const getSourceStatus = (sourceId: string) => {
    if (completedSources.has(sourceId)) return "complete";
    if (SOURCE_ORDER[currentSourceIndex] === sourceId) return "scanning";
    return "pending";
  };

  return (
    <div className="w-full max-w-lg mx-auto">
      {/* Progress Ring */}
      <motion.div
        initial={{ opacity: 0, scale: 0.8 }}
        animate={{ opacity: 1, scale: 1 }}
        className="flex flex-col items-center mb-8"
      >
        <div className="relative w-32 h-32 mb-4">
          <svg className="w-full h-full -rotate-90" viewBox="0 0 100 100">
            <circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="rgba(255,255,255,0.05)"
              strokeWidth="6"
            />
            <motion.circle
              cx="50"
              cy="50"
              r="45"
              fill="none"
              stroke="url(#progressGradient)"
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={283}
              initial={{ strokeDashoffset: 283 }}
              animate={{
                strokeDashoffset: 283 - (283 * (status?.progress || 0)) / 100,
              }}
              transition={{ duration: 0.5, ease: "easeOut" }}
            />
            <defs>
              <linearGradient
                id="progressGradient"
                x1="0%"
                y1="0%"
                x2="100%"
                y2="0%"
              >
                <stop offset="0%" stopColor="#6366f1" />
                <stop offset="100%" stopColor="#a78bfa" />
              </linearGradient>
            </defs>
          </svg>
          <div className="absolute inset-0 flex items-center justify-center">
            <span className="text-3xl font-bold text-white">
              {status?.progress || 0}%
            </span>
          </div>
        </div>

        <AnimatePresence mode="wait">
          <motion.p
            key={status?.current_source || "init"}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            className="text-sm text-gray-400"
          >
            {status?.status === "completed"
              ? "Scan complete!"
              : status?.status === "failed"
              ? "Scan failed. Please try again."
              : status?.current_source || "Initializing scan..."}
          </motion.p>
        </AnimatePresence>
      </motion.div>

      {/* Source Status List */}
      <div className="space-y-2">
        {SOURCE_ORDER.map((sourceId, index) => {
          const sourceStatus = getSourceStatus(sourceId);
          return (
            <motion.div
              key={sourceId}
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ delay: index * 0.05 }}
              className={`flex items-center gap-3 px-4 py-3 rounded-lg border transition-all ${
                sourceStatus === "complete"
                  ? "bg-green-500/5 border-green-500/20"
                  : sourceStatus === "scanning"
                  ? "bg-brand-500/5 border-brand-500/20"
                  : "bg-white/[0.02] border-white/5"
              }`}
            >
              {/* Status Indicator */}
              <div className="w-6 h-6 flex items-center justify-center">
                {sourceStatus === "complete" ? (
                  <motion.svg
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="w-5 h-5 text-green-400"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                    strokeWidth={2}
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      d="M5 13l4 4L19 7"
                    />
                  </motion.svg>
                ) : sourceStatus === "scanning" ? (
                  <div className="w-4 h-4 border-2 border-brand-400 border-t-transparent rounded-full animate-spin" />
                ) : (
                  <div className="w-3 h-3 rounded-full bg-white/10" />
                )}
              </div>

              {/* Source Name */}
              <span
                className={`text-sm flex-1 ${
                  sourceStatus === "complete"
                    ? "text-green-400"
                    : sourceStatus === "scanning"
                    ? "text-brand-400"
                    : "text-gray-500"
                }`}
              >
                {SOURCE_NAMES[sourceId] || sourceId}
              </span>

              {/* Status Label */}
              <span
                className={`text-xs ${
                  sourceStatus === "complete"
                    ? "text-green-500"
                    : sourceStatus === "scanning"
                    ? "text-brand-400"
                    : "text-gray-600"
                }`}
              >
                {sourceStatus === "complete"
                  ? "Done"
                  : sourceStatus === "scanning"
                  ? "Scanning..."
                  : "Pending"}
              </span>
            </motion.div>
          );
        })}
      </div>

      {/* AI Analysis indicator */}
      {(status?.progress || 0) >= 75 && status?.status !== "completed" && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="mt-4 flex items-center gap-3 px-4 py-3 rounded-lg bg-purple-500/5 border border-purple-500/20"
        >
          <div className="w-4 h-4 border-2 border-purple-400 border-t-transparent rounded-full animate-spin" />
          <span className="text-sm text-purple-400">
            AI analyzing cross-platform data...
          </span>
        </motion.div>
      )}
    </div>
  );
}
