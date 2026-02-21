"use client";

import { useEffect, useState } from "react";
import { motion } from "framer-motion";
import type { Scan, UserProfile, PLAN_LIMITS } from "@/types/report";
import { getScoreColor, formatDate } from "@/lib/utils";

export default function DashboardPage() {
  const [scans, setScans] = useState<Scan[]>([]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // In production, this would use Supabase Auth to get the current user
    // For now, show a demo dashboard
    setLoading(false);
  }, []);

  const planLimits = { free: 2, pro: 20, teams: 999999 };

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
        <div className="flex items-center gap-4">
          <a
            href="/"
            className="text-sm px-4 py-2 bg-brand-600 text-white rounded-lg hover:bg-brand-500 transition-all"
          >
            New Scan
          </a>
        </div>
      </nav>

      <div className="max-w-5xl mx-auto px-6 py-10">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold text-white">Dashboard</h1>
            <p className="text-sm text-gray-400 mt-1">
              Your validation scan history
            </p>
          </div>

          {/* Plan Badge */}
          <div className="flex items-center gap-3">
            <div className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
              <span className="text-xs text-gray-400">Plan: </span>
              <span className="text-xs text-brand-400 font-medium uppercase">
                {profile?.plan || "free"}
              </span>
            </div>
            <div className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg">
              <span className="text-xs text-gray-400">Scans: </span>
              <span className="text-xs text-white font-medium">
                {profile?.scans_this_month || 0}/
                {planLimits[profile?.plan || "free"]}
              </span>
            </div>
          </div>
        </div>

        {loading ? (
          <div className="flex items-center justify-center py-20">
            <div className="w-8 h-8 border-2 border-brand-500 border-t-transparent rounded-full animate-spin" />
          </div>
        ) : scans.length === 0 ? (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="text-center py-20"
          >
            <div className="w-16 h-16 rounded-full bg-white/5 flex items-center justify-center mx-auto mb-4">
              <svg
                className="w-8 h-8 text-gray-600"
                fill="none"
                viewBox="0 0 24 24"
                stroke="currentColor"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={1.5}
                  d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2"
                />
              </svg>
            </div>
            <h3 className="text-lg font-medium text-white mb-2">
              No scans yet
            </h3>
            <p className="text-sm text-gray-500 mb-6">
              Run your first validation scan to see results here.
            </p>
            <a
              href="/"
              className="inline-flex px-6 py-3 bg-brand-600 text-white text-sm font-medium rounded-xl hover:bg-brand-500 transition-all"
            >
              Run Your First Scan
            </a>
          </motion.div>
        ) : (
          <div className="space-y-3">
            {scans.map((scan, index) => (
              <motion.a
                key={scan.id}
                href={`/scan/${scan.id}`}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="block p-4 bg-white/[0.02] border border-white/10 rounded-xl hover:bg-white/[0.05] transition-all"
              >
                <div className="flex items-center justify-between">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium text-white truncate">
                      {scan.idea}
                    </h3>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500">
                        {formatDate(scan.created_at)}
                      </span>
                      <span className="text-xs text-gray-500">
                        {scan.timeframe} days
                      </span>
                      <span
                        className={`text-xs px-2 py-0.5 rounded-full ${
                          scan.status === "completed"
                            ? "bg-green-500/10 text-green-400"
                            : scan.status === "scanning"
                            ? "bg-blue-500/10 text-blue-400"
                            : scan.status === "failed"
                            ? "bg-red-500/10 text-red-400"
                            : "bg-gray-500/10 text-gray-400"
                        }`}
                      >
                        {scan.status}
                      </span>
                    </div>
                  </div>

                  {scan.report && (
                    <div className="flex items-center gap-3 ml-4">
                      <span
                        className={`text-2xl font-bold ${getScoreColor(
                          scan.report.overallScore
                        )}`}
                      >
                        {scan.report.overallScore}
                      </span>
                      <svg
                        className="w-5 h-5 text-gray-600"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M9 5l7 7-7 7"
                        />
                      </svg>
                    </div>
                  )}
                </div>
              </motion.a>
            ))}
          </div>
        )}

        {/* Upgrade CTA for free users */}
        {(!profile || profile.plan === "free") && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.5 }}
            className="mt-12 p-6 bg-gradient-to-r from-brand-600/10 to-purple-600/10 border border-brand-500/20 rounded-xl text-center"
          >
            <h3 className="text-lg font-semibold text-white mb-2">
              Upgrade to Pro
            </h3>
            <p className="text-sm text-gray-400 mb-4">
              Get 20 scans/month, scan history, PDF export, and idea comparison.
            </p>
            <button className="px-6 py-2.5 bg-brand-600 text-white text-sm font-medium rounded-lg hover:bg-brand-500 transition-all">
              Upgrade for $29/mo
            </button>
          </motion.div>
        )}
      </div>
    </main>
  );
}
