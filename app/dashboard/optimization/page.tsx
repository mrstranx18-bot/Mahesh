"use client";

import { useState } from "react";
import {
  Zap, CheckCircle, ArrowRight, RefreshCw, Lightbulb,
  Tag, List, HelpCircle, FileText, TrendingUp
} from "lucide-react";
import { mockBusiness } from "@/lib/mock-data";
import Badge from "@/components/ui/Badge";

const optimizationSections = [
  {
    id: "description",
    icon: FileText,
    title: "Business Description",
    color: "from-blue-500 to-cyan-500",
    score: 65,
    current: mockBusiness.description,
    suggested: "The Corner Coffee House is San Francisco's premier artisan coffee destination, where hand-selected single-origin beans meet expert roasting. Located in the heart of downtown, we craft specialty espresso drinks, cold brews, and seasonal lattes using in-house roasted beans. Whether you're working remotely, catching up with friends, or grabbing your morning ritual, our warm, community-focused atmosphere is the perfect backdrop. Explore our rotating seasonal menu, freshly baked pastries, and plant-based milk options. We're committed to ethical sourcing, sustainability, and serving the best cup of coffee in the Bay Area.",
    keywords: ["artisan coffee San Francisco", "specialty espresso downtown", "best coffee shop SF"],
  },
  {
    id: "keywords",
    icon: Tag,
    title: "SEO Keywords",
    color: "from-purple-500 to-violet-500",
    score: 50,
    current: mockBusiness.keywords.join(", "),
    suggested: "artisan coffee San Francisco, specialty espresso downtown SF, best coffee shop near me, cold brew San Francisco, coffee shop open early, remote work cafe downtown, single origin coffee, pour over coffee SF, barista crafted drinks, sustainable coffee shop",
  },
  {
    id: "services",
    icon: List,
    title: "Services & Products",
    color: "from-green-500 to-emerald-500",
    score: 40,
    current: "Espresso drinks, Drip coffee",
    suggested: "Espresso & Espresso Drinks, Cold Brew & Iced Coffee, Pour Over Coffee, Seasonal Specialty Lattes, Plant-Based Milk Options, Freshly Baked Pastries, Breakfast Sandwiches, Coffee Subscriptions, Whole Bean Coffee Retail, Private Event Space",
  },
  {
    id: "faqs",
    icon: HelpCircle,
    title: "FAQs",
    color: "from-orange-500 to-amber-500",
    score: 0,
    current: "No FAQs added",
    suggested: JSON.stringify([
      { q: "Do you offer oat milk and other plant-based options?", a: "Yes! We offer oat milk, almond milk, soy milk, and coconut milk as alternatives in all our drinks at no extra charge." },
      { q: "Is there parking nearby?", a: "Street parking is available on Main St and there's a public parking garage on 2nd Ave, 1 block away. We're also bike-friendly with a rack outside." },
      { q: "Do you have Wi-Fi?", a: "Yes, free high-speed Wi-Fi is available. Ask a barista for the current password. We're a great spot for remote work!" },
    ]),
  },
];

function ScoreRing({ score }: { score: number }) {
  const color = score >= 70 ? "text-green-500" : score >= 40 ? "text-yellow-500" : "text-red-500";
  return (
    <div className="flex items-center justify-center">
      <div className="relative w-16 h-16">
        <svg className="w-16 h-16 -rotate-90" viewBox="0 0 64 64">
          <circle cx="32" cy="32" r="28" fill="none" stroke="#e5e7eb" strokeWidth="6" />
          <circle
            cx="32" cy="32" r="28"
            fill="none"
            stroke="currentColor"
            strokeWidth="6"
            strokeDasharray={`${(score / 100) * 175.9} 175.9`}
            className={color}
            strokeLinecap="round"
          />
        </svg>
        <span className={`absolute inset-0 flex items-center justify-center text-sm font-black ${color}`}>
          {score}
        </span>
      </div>
    </div>
  );
}

export default function OptimizationPage() {
  const [expanded, setExpanded] = useState<string | null>("description");
  const [accepted, setAccepted] = useState<Set<string>>(new Set());
  const [analyzing, setAnalyzing] = useState(false);

  const overallScore = mockBusiness.profileScore;

  const analyze = async () => {
    setAnalyzing(true);
    await new Promise((r) => setTimeout(r, 2000));
    setAnalyzing(false);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Profile Optimization</h1>
          <p className="text-gray-500 text-sm mt-1">AI-powered suggestions to rank higher on Google</p>
        </div>
        <button
          onClick={analyze}
          disabled={analyzing}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:shadow-lg transition-all disabled:opacity-60"
        >
          {analyzing ? <RefreshCw className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
          {analyzing ? "Analyzing..." : "Re-analyze Profile"}
        </button>
      </div>

      {/* Overall Score */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-blue-200 text-sm font-medium mb-1">Profile Completeness Score</p>
            <p className="text-5xl font-black">{overallScore}<span className="text-2xl text-blue-200">/100</span></p>
            <p className="text-blue-100 mt-2 text-sm">
              Your profile is <strong>below average</strong>. Complete all suggestions to reach 95+.
            </p>
          </div>
          <div className="text-right">
            <div className="flex items-center gap-2 bg-white/10 rounded-xl px-4 py-2 mb-2">
              <TrendingUp className="w-4 h-4 text-green-300" />
              <span className="text-sm">+22 potential score gain</span>
            </div>
            <p className="text-blue-200 text-xs">4 optimizations available</p>
          </div>
        </div>

        <div className="mt-4 w-full bg-white/20 rounded-full h-3">
          <div
            className="bg-white h-3 rounded-full transition-all duration-700"
            style={{ width: `${overallScore}%` }}
          />
        </div>
      </div>

      {/* Optimization Cards */}
      <div className="space-y-4">
        {optimizationSections.map((section) => {
          const Icon = section.icon;
          const isAccepted = accepted.has(section.id);
          const isOpen = expanded === section.id;

          let parsedFaqs: Array<{ q: string; a: string }> | null = null;
          if (section.id === "faqs") {
            try { parsedFaqs = JSON.parse(section.suggested); } catch {}
          }

          return (
            <div
              key={section.id}
              className={`bg-white rounded-2xl border transition-all ${
                isAccepted ? "border-green-200" : "border-gray-100"
              }`}
            >
              <button
                onClick={() => setExpanded(isOpen ? null : section.id)}
                className="w-full flex items-center gap-4 p-5 text-left"
              >
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${section.color} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <h3 className="font-bold text-gray-900">{section.title}</h3>
                    {isAccepted && <Badge variant="success"><CheckCircle className="w-3 h-3 mr-0.5" /> Applied</Badge>}
                    {!isAccepted && section.score < 50 && <Badge variant="danger">Needs attention</Badge>}
                  </div>
                  <p className="text-gray-500 text-sm">Current score: {section.score}/100</p>
                </div>
                <ScoreRing score={section.score} />
                <ArrowRight className={`w-4 h-4 text-gray-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
              </button>

              {isOpen && (
                <div className="px-5 pb-5 border-t border-gray-50 pt-4">
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-4 mb-5">
                    <div className="bg-gray-50 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <span className="text-xs font-semibold text-gray-500 uppercase">Current</span>
                      </div>
                      {section.id === "faqs" ? (
                        <p className="text-sm text-gray-500 italic">{section.current}</p>
                      ) : (
                        <p className="text-sm text-gray-700 leading-relaxed">{section.current}</p>
                      )}
                    </div>
                    <div className="bg-blue-50 border border-blue-100 rounded-xl p-4">
                      <div className="flex items-center gap-2 mb-2">
                        <Lightbulb className="w-3.5 h-3.5 text-blue-600" />
                        <span className="text-xs font-semibold text-blue-600 uppercase">AI Suggested</span>
                      </div>
                      {parsedFaqs ? (
                        <div className="space-y-3">
                          {parsedFaqs.map((faq, i) => (
                            <div key={i} className="text-sm">
                              <p className="font-semibold text-gray-900">{faq.q}</p>
                              <p className="text-gray-600 mt-0.5">{faq.a}</p>
                            </div>
                          ))}
                        </div>
                      ) : (
                        <p className="text-sm text-gray-700 leading-relaxed">{section.suggested}</p>
                      )}
                    </div>
                  </div>

                  {section.keywords && (
                    <div className="mb-4">
                      <p className="text-xs font-semibold text-gray-500 uppercase mb-2">Target Keywords</p>
                      <div className="flex flex-wrap gap-1.5">
                        {section.keywords.map((kw) => (
                          <span key={kw} className="bg-blue-100 text-blue-700 text-xs px-2.5 py-1 rounded-full font-medium">
                            {kw}
                          </span>
                        ))}
                      </div>
                    </div>
                  )}

                  <div className="flex items-center gap-3">
                    {!isAccepted ? (
                      <>
                        <button
                          onClick={() => setAccepted((a) => new Set([...a, section.id]))}
                          className="flex items-center gap-1.5 bg-blue-600 text-white text-sm font-semibold px-5 py-2.5 rounded-xl hover:bg-blue-700 transition-colors"
                        >
                          <CheckCircle className="w-4 h-4" /> Apply Suggestion
                        </button>
                        <button className="text-gray-500 text-sm hover:text-gray-700 border border-gray-200 px-4 py-2.5 rounded-xl hover:bg-gray-50 transition-colors">
                          Customize
                        </button>
                      </>
                    ) : (
                      <div className="flex items-center gap-2 text-green-600 font-semibold text-sm">
                        <CheckCircle className="w-4 h-4" />
                        Suggestion applied to your profile
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
