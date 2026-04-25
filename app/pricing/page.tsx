"use client";

import { useState } from "react";
import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { CheckCircle, X, Star, Zap, Crown, Building } from "lucide-react";

const plans = [
  {
    id: "free",
    name: "Free",
    icon: Star,
    color: "from-gray-500 to-gray-600",
    monthly: 0,
    yearly: 0,
    description: "Perfect for trying out ReviewBoost AI.",
    features: [
      "5 review suggestions/month",
      "Manual reply templates",
      "Basic profile score",
      "1 business location",
      "Email support",
    ],
    notIncluded: [
      "AI auto-replies",
      "Profile optimization engine",
      "Analytics dashboard",
      "Spam detection",
      "Multi-location",
    ],
    cta: "Start Free",
    highlighted: false,
  },
  {
    id: "starter",
    name: "Starter",
    icon: Zap,
    color: "from-blue-500 to-cyan-500",
    monthly: 29,
    yearly: 23,
    description: "For growing businesses building their reputation.",
    badge: "Most Popular",
    features: [
      "20 review suggestions/month",
      "AI auto-reply automation",
      "Basic sentiment analysis",
      "Profile completeness score",
      "1 business location",
      "Monthly analytics report",
      "Priority email support",
    ],
    notIncluded: [
      "Advanced profile optimization",
      "Multi-location management",
      "Custom AI tone",
      "Competitor insights",
    ],
    cta: "Start Free Trial",
    highlighted: false,
  },
  {
    id: "pro",
    name: "Pro",
    icon: Crown,
    color: "from-blue-600 to-purple-600",
    monthly: 79,
    yearly: 63,
    description: "Full automation for serious businesses.",
    badge: "Best Value",
    features: [
      "100 review suggestions/month",
      "Full AI automation (reviews + replies)",
      "Advanced NLP sentiment + spam detection",
      "Complete profile optimization engine",
      "Up to 3 business locations",
      "Weekly analytics + PDF reports",
      "Custom AI tone configuration",
      "Priority chat & email support",
    ],
    notIncluded: ["Unlimited locations", "White-label options", "API access"],
    cta: "Start Free Trial",
    highlighted: true,
  },
  {
    id: "enterprise",
    name: "Enterprise",
    icon: Building,
    color: "from-purple-600 to-pink-600",
    monthly: 199,
    yearly: 159,
    description: "For agencies and multi-location chains.",
    features: [
      "Unlimited review suggestions",
      "Full AI automation suite",
      "Unlimited business locations",
      "White-label dashboard",
      "API access",
      "Competitor insights",
      "Custom integrations",
      "Dedicated account manager",
      "SLA guarantee (99.9% uptime)",
      "Custom AI training",
    ],
    notIncluded: [],
    cta: "Contact Sales",
    highlighted: false,
  },
];

const comparisonRows = [
  { feature: "Review suggestions/month", free: "5", starter: "20", pro: "100", enterprise: "Unlimited" },
  { feature: "AI auto-reply", free: false, starter: true, pro: true, enterprise: true },
  { feature: "Sentiment analysis", free: false, starter: "Basic", pro: "Advanced", enterprise: "Advanced" },
  { feature: "Spam detection", free: false, starter: false, pro: true, enterprise: true },
  { feature: "Profile optimization", free: "Score only", starter: "Score only", pro: true, enterprise: true },
  { feature: "Business locations", free: "1", starter: "1", pro: "3", enterprise: "Unlimited" },
  { feature: "Analytics reports", free: false, starter: "Monthly", pro: "Weekly + PDF", enterprise: "Custom" },
  { feature: "Custom AI tone", free: false, starter: false, pro: true, enterprise: true },
  { feature: "API access", free: false, starter: false, pro: false, enterprise: true },
  { feature: "White-label", free: false, starter: false, pro: false, enterprise: true },
];

function CellValue({ value }: { value: boolean | string }) {
  if (value === true) return <CheckCircle className="w-5 h-5 text-green-500 mx-auto" />;
  if (value === false) return <X className="w-5 h-5 text-gray-300 mx-auto" />;
  return <span className="text-gray-700 text-sm font-medium">{value}</span>;
}

export default function PricingPage() {
  const [yearly, setYearly] = useState(true);

  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />

      {/* Header */}
      <section className="hero-bg pt-32 pb-20">
        <div className="max-w-4xl mx-auto px-4 text-center">
          <h1 className="text-5xl font-black text-white mb-4">
            Simple, Transparent Pricing
          </h1>
          <p className="text-gray-300 text-lg mb-10">
            Start free. Upgrade when you're ready. Cancel anytime.
          </p>

          {/* Toggle */}
          <div className="inline-flex items-center gap-4 bg-white/10 border border-white/20 rounded-full p-1.5 backdrop-blur-sm">
            <button
              onClick={() => setYearly(false)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all ${
                !yearly ? "bg-white text-gray-900 shadow" : "text-gray-300 hover:text-white"
              }`}
            >
              Monthly
            </button>
            <button
              onClick={() => setYearly(true)}
              className={`px-5 py-2 rounded-full text-sm font-semibold transition-all flex items-center gap-2 ${
                yearly ? "bg-white text-gray-900 shadow" : "text-gray-300 hover:text-white"
              }`}
            >
              Yearly
              <span className="bg-green-500 text-white text-xs px-2 py-0.5 rounded-full">Save 20%</span>
            </button>
          </div>
        </div>
      </section>

      {/* Plan Cards */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-6 pb-24">
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-6">
          {plans.map((plan) => {
            const Icon = plan.icon;
            const price = yearly ? plan.yearly : plan.monthly;

            return (
              <div
                key={plan.id}
                className={`relative rounded-3xl p-6 flex flex-col ${
                  plan.highlighted
                    ? "bg-gradient-to-b from-blue-600 to-purple-700 text-white shadow-2xl shadow-blue-500/30 scale-105"
                    : "bg-white border border-gray-200 text-gray-900"
                }`}
              >
                {plan.badge && (
                  <div className={`absolute -top-3 left-1/2 -translate-x-1/2 px-4 py-1 rounded-full text-xs font-bold ${
                    plan.highlighted ? "bg-yellow-400 text-yellow-900" : "bg-blue-600 text-white"
                  }`}>
                    {plan.badge}
                  </div>
                )}

                <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${plan.color} flex items-center justify-center mb-4`}>
                  <Icon className="w-6 h-6 text-white" />
                </div>

                <h3 className={`text-xl font-black mb-1 ${plan.highlighted ? "text-white" : "text-gray-900"}`}>
                  {plan.name}
                </h3>
                <p className={`text-sm mb-4 ${plan.highlighted ? "text-blue-100" : "text-gray-500"}`}>
                  {plan.description}
                </p>

                <div className="mb-6">
                  <span className="text-4xl font-black">${price}</span>
                  <span className={`text-sm ml-1 ${plan.highlighted ? "text-blue-200" : "text-gray-400"}`}>
                    /{yearly ? "mo, billed yearly" : "month"}
                  </span>
                </div>

                <Link
                  href={plan.id === "enterprise" ? "/contact" : "/auth/signup"}
                  className={`block text-center py-3 rounded-2xl font-bold text-sm mb-6 transition-all ${
                    plan.highlighted
                      ? "bg-white text-blue-700 hover:shadow-lg"
                      : "bg-gradient-to-r from-blue-600 to-purple-600 text-white hover:shadow-lg hover:shadow-blue-500/25"
                  }`}
                >
                  {plan.cta}
                </Link>

                <div className="space-y-2 flex-1">
                  {plan.features.map((f) => (
                    <div key={f} className="flex items-start gap-2 text-sm">
                      <CheckCircle className={`w-4 h-4 flex-shrink-0 mt-0.5 ${plan.highlighted ? "text-green-300" : "text-green-500"}`} />
                      <span className={plan.highlighted ? "text-blue-100" : "text-gray-700"}>{f}</span>
                    </div>
                  ))}
                  {plan.notIncluded.map((f) => (
                    <div key={f} className="flex items-start gap-2 text-sm opacity-50">
                      <X className="w-4 h-4 flex-shrink-0 mt-0.5" />
                      <span>{f}</span>
                    </div>
                  ))}
                </div>
              </div>
            );
          })}
        </div>

        {/* Comparison Table */}
        <div className="mt-20">
          <h2 className="text-3xl font-black text-gray-900 text-center mb-10">Feature Comparison</h2>
          <div className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm">
            <table className="w-full text-sm">
              <thead>
                <tr className="bg-gray-50 border-b border-gray-200">
                  <th className="text-left px-6 py-4 font-semibold text-gray-500">Feature</th>
                  {["Free", "Starter", "Pro", "Enterprise"].map((h) => (
                    <th key={h} className="text-center px-4 py-4 font-bold text-gray-900">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {comparisonRows.map((row, i) => (
                  <tr key={row.feature} className={i % 2 === 0 ? "bg-white" : "bg-gray-50/50"}>
                    <td className="px-6 py-3 text-gray-700 font-medium">{row.feature}</td>
                    <td className="px-4 py-3 text-center"><CellValue value={row.free} /></td>
                    <td className="px-4 py-3 text-center"><CellValue value={row.starter} /></td>
                    <td className="px-4 py-3 text-center bg-blue-50/50"><CellValue value={row.pro} /></td>
                    <td className="px-4 py-3 text-center"><CellValue value={row.enterprise} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* FAQ */}
        <div className="mt-20 max-w-3xl mx-auto">
          <h2 className="text-3xl font-black text-gray-900 text-center mb-10">Frequently Asked Questions</h2>
          <div className="space-y-4">
            {[
              {
                q: "Is ReviewBoost AI compliant with Google's policies?",
                a: "Yes. All review suggestions require user approval before posting. We never auto-post reviews without explicit user action. Our approach follows Google's Terms of Service.",
              },
              {
                q: "Can I cancel anytime?",
                a: "Absolutely. There are no long-term contracts. Cancel your subscription at any time from your account settings and you'll retain access until the end of your billing period.",
              },
              {
                q: "How does the AI generate reviews?",
                a: "Our AI uses OpenAI's GPT-4 to create unique, category-appropriate review suggestions based on your business type, rating range, and existing reviews to ensure diversity.",
              },
              {
                q: "Do I need technical skills to set up?",
                a: "No. Setup takes about 5 minutes: sign up, connect Google, toggle AI on. Everything else is automated. No coding required.",
              },
            ].map(({ q, a }) => (
              <div key={q} className="bg-white border border-gray-200 rounded-2xl p-6">
                <h3 className="font-bold text-gray-900 mb-2">{q}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{a}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
