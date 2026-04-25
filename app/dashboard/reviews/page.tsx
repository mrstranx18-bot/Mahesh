"use client";

import { useState } from "react";
import { Star, Filter, Plus, RefreshCw, CheckCircle, XCircle, Clock } from "lucide-react";
import ReviewCard from "@/components/dashboard/ReviewCard";
import Badge from "@/components/ui/Badge";
import { mockReviews } from "@/lib/mock-data";

const tabs = ["All", "Positive", "Neutral", "Negative", "Spam"];

const generatedSuggestions = [
  {
    id: "sug_001",
    rating: 5,
    text: "Stopped in for my usual morning espresso and was pleasantly surprised by the new seasonal blend. The barista took extra time to explain the flavor notes — jasmine and dark cherry. My new favorite coffee shop in the neighborhood!",
    status: "pending",
  },
  {
    id: "sug_002",
    rating: 4,
    text: "Reliably good coffee every visit. The atmosphere is cozy and the Wi-Fi is solid, making it my default work-from-cafe spot on Thursdays. The only reason I'm not giving 5 stars is that seating can be tight on busy mornings.",
    status: "pending",
  },
  {
    id: "sug_003",
    rating: 5,
    text: "Ordered the matcha latte and a butter croissant — both exceptional. The staff were warm and efficient even during the morning rush. This place has a real community feel that's rare to find these days.",
    status: "pending",
  },
];

export default function ReviewsPage() {
  const [activeTab, setActiveTab] = useState("All");
  const [suggestions, setSuggestions] = useState(generatedSuggestions);
  const [generating, setGenerating] = useState(false);

  const filtered = activeTab === "All"
    ? mockReviews
    : activeTab === "Spam"
    ? mockReviews.filter((r) => r.isSpam)
    : mockReviews.filter((r) => r.sentiment === activeTab.toLowerCase() && !r.isSpam);

  const handleGenerate = async () => {
    setGenerating(true);
    await new Promise((r) => setTimeout(r, 1500));
    setGenerating(false);
  };

  const approveSuggestion = (id: string) =>
    setSuggestions((s) => s.map((sg) => sg.id === id ? { ...sg, status: "approved" } : sg));

  const rejectSuggestion = (id: string) =>
    setSuggestions((s) => s.filter((sg) => sg.id !== id));

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Reviews</h1>
          <p className="text-gray-500 text-sm mt-1">Manage and generate review suggestions</p>
        </div>
        <button
          onClick={handleGenerate}
          disabled={generating}
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:shadow-lg transition-all disabled:opacity-60"
        >
          {generating ? (
            <RefreshCw className="w-4 h-4 animate-spin" />
          ) : (
            <Plus className="w-4 h-4" />
          )}
          {generating ? "Generating..." : "Generate Review Suggestions"}
        </button>
      </div>

      {/* Usage bar */}
      <div className="bg-white rounded-2xl border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Monthly review suggestions used</span>
          <span className="text-sm font-bold text-gray-900">14 / 50</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-2">
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full" style={{ width: "28%" }} />
        </div>
        <p className="text-xs text-gray-400 mt-2">36 suggestions remaining this month · Resets July 1</p>
      </div>

      {/* AI Suggestions */}
      {suggestions.length > 0 && (
        <div>
          <div className="flex items-center gap-2 mb-4">
            <h2 className="font-bold text-gray-900">AI Review Suggestions</h2>
            <Badge variant="info">{suggestions.filter((s) => s.status === "pending").length} pending approval</Badge>
          </div>
          <div className="space-y-4">
            {suggestions.map((sug) => (
              <div
                key={sug.id}
                className={`bg-white rounded-2xl border p-5 ${
                  sug.status === "approved" ? "border-green-200 bg-green-50/30" : "border-blue-200 bg-blue-50/30"
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-1 mb-1">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-4 h-4 ${i < sug.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                      ))}
                    </div>
                    <Badge variant="info">AI Generated · Pending Approval</Badge>
                  </div>
                  {sug.status === "approved" && (
                    <Badge variant="success"><CheckCircle className="w-3 h-3 mr-1" /> Approved</Badge>
                  )}
                </div>
                <p className="text-gray-700 text-sm leading-relaxed mb-4">{sug.text}</p>
                {sug.status === "pending" && (
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => approveSuggestion(sug.id)}
                      className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-green-700 transition-colors"
                    >
                      <CheckCircle className="w-3.5 h-3.5" /> Approve & Share
                    </button>
                    <button
                      onClick={() => rejectSuggestion(sug.id)}
                      className="flex items-center gap-1.5 text-gray-500 hover:text-red-600 text-xs font-medium px-3 py-2 rounded-xl hover:bg-red-50 transition-colors border border-gray-200"
                    >
                      <XCircle className="w-3.5 h-3.5" /> Reject
                    </button>
                    <span className="text-xs text-gray-400 flex items-center gap-1 ml-auto">
                      <Clock className="w-3 h-3" /> Awaiting approval
                    </span>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Filter tabs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="flex gap-1 bg-gray-100 rounded-xl p-1 flex-wrap">
            {tabs.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-1.5 rounded-lg text-sm font-medium transition-all ${
                  activeTab === tab ? "bg-white text-gray-900 shadow-sm" : "text-gray-500 hover:text-gray-700"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
          <button className="flex items-center gap-1.5 text-gray-500 hover:text-gray-700 text-sm border border-gray-200 px-3 py-1.5 rounded-xl hover:bg-gray-50 transition-colors">
            <Filter className="w-4 h-4" /> Filter
          </button>
        </div>

        <div className="space-y-4">
          {filtered.length > 0 ? (
            filtered.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))
          ) : (
            <div className="text-center py-12 text-gray-400">
              <Star className="w-12 h-12 mx-auto mb-3 opacity-30" />
              <p className="font-medium">No reviews in this category</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
