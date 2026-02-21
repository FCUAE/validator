"use client";

import { motion } from "framer-motion";
import InputForm from "@/components/input-form";

export default function Home() {
  return (
    <main className="min-h-screen flex flex-col">
      {/* Nav */}
      <nav className="flex items-center justify-between px-6 py-4 border-b border-white/5">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-brand-700 flex items-center justify-center">
            <span className="text-white font-bold text-sm">V</span>
          </div>
          <span className="text-lg font-semibold text-white">ValidateIQ</span>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="/dashboard"
            className="text-sm text-gray-400 hover:text-white transition-colors"
          >
            Dashboard
          </a>
          <a
            href="/dashboard"
            className="text-sm px-4 py-2 bg-white/5 border border-white/10 rounded-lg text-gray-300 hover:bg-white/10 transition-all"
          >
            Sign In
          </a>
        </div>
      </nav>

      {/* Hero */}
      <div className="flex-1 flex flex-col items-center justify-center px-6 py-16">
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-12 max-w-3xl"
        >
          {/* Badge */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            className="inline-flex items-center gap-2 px-3 py-1 mb-6 rounded-full bg-brand-500/10 border border-brand-500/20"
          >
            <div className="w-2 h-2 rounded-full bg-brand-400 animate-pulse" />
            <span className="text-xs text-brand-400">
              AI-Powered Market Validation
            </span>
          </motion.div>

          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-white mb-4 leading-tight">
            Validate your startup idea{" "}
            <span className="bg-gradient-to-r from-brand-400 to-purple-400 bg-clip-text text-transparent">
              in 60 seconds
            </span>
          </h1>

          <p className="text-lg text-gray-400 max-w-xl mx-auto">
            Scan real-time sentiment and demand signals across 8 platforms.
            Get a data-backed validation report with scores, recommendations,
            and audience insights.
          </p>
        </motion.div>

        <InputForm />

        {/* Social Proof */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.8 }}
          className="mt-16 flex flex-col items-center"
        >
          <div className="flex items-center gap-4 mb-3">
            {["Reddit", "Hacker News", "X/Twitter", "LinkedIn", "Google Trends", "Product Hunt", "Quora", "News"].map(
              (source, i) => (
                <span
                  key={source}
                  className="text-xs text-gray-600 hover:text-gray-400 transition-colors"
                  style={{ animationDelay: `${i * 0.1}s` }}
                >
                  {source}
                </span>
              )
            )}
          </div>
          <p className="text-xs text-gray-600">
            Scans 8 platforms simultaneously for comprehensive validation
          </p>
        </motion.div>
      </div>

      {/* Features Grid */}
      <section className="px-6 py-16 border-t border-white/5">
        <div className="max-w-5xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-10">
            What you get in your report
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[
              {
                icon: "📊",
                title: "Validation Score",
                desc: "A composite 0-100 score based on 6 weighted dimensions of market validation.",
              },
              {
                icon: "🔍",
                title: "Source Breakdown",
                desc: "Per-platform analysis with scores, sentiment, trending status, and AI summaries.",
              },
              {
                icon: "💡",
                title: "AI Recommendations",
                desc: "4-6 actionable suggestions for features, pivots, and opportunities your market wants.",
              },
              {
                icon: "🎯",
                title: "Audience Intelligence",
                desc: "Know your users: demographics, pain points, and content gaps they need filled.",
              },
              {
                icon: "⚡",
                title: "Real-Time Data",
                desc: "Fresh signals from the last 7, 30, or 90 days — not stale research reports.",
              },
              {
                icon: "🤖",
                title: "AI Verdict",
                desc: "A plain-English conclusion with key strengths, risks, and what to do next.",
              },
            ].map((feature, i) => (
              <motion.div
                key={feature.title}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                transition={{ delay: i * 0.1 }}
                viewport={{ once: true }}
                className="p-5 bg-white/[0.02] border border-white/5 rounded-xl hover:bg-white/[0.04] transition-all"
              >
                <span className="text-2xl mb-3 block">{feature.icon}</span>
                <h3 className="text-base font-semibold text-white mb-1">
                  {feature.title}
                </h3>
                <p className="text-sm text-gray-500">{feature.desc}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-16 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <h2 className="text-2xl font-bold text-white text-center mb-10">
            Simple pricing
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
            {[
              {
                name: "Free",
                price: "$0",
                scans: "2 scans/month",
                features: [
                  "Full validation report",
                  "All 8 platforms",
                  "AI recommendations",
                ],
                cta: "Get Started",
                highlight: false,
              },
              {
                name: "Pro",
                price: "$29",
                scans: "20 scans/month",
                features: [
                  "Everything in Free",
                  "Scan history",
                  "PDF export",
                  "Re-scan tracking",
                  "Compare ideas",
                ],
                cta: "Upgrade to Pro",
                highlight: true,
              },
              {
                name: "Teams",
                price: "$79",
                scans: "Unlimited scans",
                features: [
                  "Everything in Pro",
                  "Team workspace",
                  "Shared reports",
                  "API access",
                ],
                cta: "Contact Us",
                highlight: false,
              },
            ].map((plan) => (
              <div
                key={plan.name}
                className={`p-6 rounded-xl border ${
                  plan.highlight
                    ? "bg-brand-600/10 border-brand-500/30 shadow-lg shadow-brand-600/10"
                    : "bg-white/[0.02] border-white/10"
                }`}
              >
                <h3 className="text-lg font-semibold text-white mb-1">
                  {plan.name}
                </h3>
                <div className="flex items-baseline gap-1 mb-1">
                  <span className="text-3xl font-bold text-white">
                    {plan.price}
                  </span>
                  {plan.price !== "$0" && (
                    <span className="text-sm text-gray-400">/mo</span>
                  )}
                </div>
                <p className="text-sm text-gray-500 mb-4">{plan.scans}</p>
                <ul className="space-y-2 mb-6">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-400">
                      <svg
                        className="w-4 h-4 text-brand-400 flex-shrink-0"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 13l4 4L19 7"
                        />
                      </svg>
                      {f}
                    </li>
                  ))}
                </ul>
                <button
                  className={`w-full py-2.5 rounded-lg text-sm font-medium transition-all ${
                    plan.highlight
                      ? "bg-brand-600 text-white hover:bg-brand-500"
                      : "bg-white/5 text-gray-300 border border-white/10 hover:bg-white/10"
                  }`}
                >
                  {plan.cta}
                </button>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="px-6 py-8 border-t border-white/5 text-center">
        <p className="text-xs text-gray-600">
          ValidateIQ — AI-powered startup idea validation.
        </p>
      </footer>
    </main>
  );
}
