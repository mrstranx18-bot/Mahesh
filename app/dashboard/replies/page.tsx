"use client";

import { useState } from "react";
import { MessageSquare, Bot, RefreshCw, Send, CheckCircle, Toggle } from "lucide-react";
import { Star, AlertTriangle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import { mockReviews } from "@/lib/mock-data";

export default function RepliesPage() {
  const [autoReplyEnabled, setAutoReplyEnabled] = useState(true);
  const [selectedReview, setSelectedReview] = useState<string | null>(null);
  const [generatingFor, setGeneratingFor] = useState<string | null>(null);
  const [replies, setReplies] = useState<Record<string, string>>({});

  const unreplied = mockReviews.filter((r) => !r.replied);
  const replied = mockReviews.filter((r) => r.replied);

  const generateReply = async (reviewId: string, text: string, rating: number) => {
    setGeneratingFor(reviewId);
    await new Promise((r) => setTimeout(r, 1200));

    const sampleReplies: Record<number, string> = {
      5: `Thank you so much for the wonderful feedback! We're absolutely thrilled to hear about your experience at The Corner Coffee House. Comments like yours inspire our entire team. We look forward to seeing you again soon! — The Corner Coffee House Team`,
      4: `Thank you for taking the time to share your experience with us! We're glad you enjoyed your visit and appreciate your kind words. We're always working to make things even better. See you next time! — The Corner Coffee House Team`,
      3: `Thank you for your feedback! We appreciate you sharing both what you enjoyed and where we can improve. Your insights help us serve our community better. We'd love for you to give us another chance — The Corner Coffee House Team`,
      2: `We're truly sorry your experience didn't meet expectations. Please know that what you described doesn't reflect the standard we hold ourselves to. We'd love the opportunity to make it right — please reach out to us at hello@cornercoffeehouse.com. — The Corner Coffee House Team`,
      1: `We sincerely apologize for your experience. This is not what we strive for, and we take your feedback seriously. Our manager would like to speak with you personally — please contact us at hello@cornercoffeehouse.com so we can address this directly. — The Corner Coffee House Team`,
    };

    setReplies((r) => ({ ...r, [reviewId]: sampleReplies[rating] ?? sampleReplies[3] }));
    setGeneratingFor(null);
    setSelectedReview(reviewId);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Review Replies</h1>
          <p className="text-gray-500 text-sm mt-1">AI automatically responds to every review</p>
        </div>

        {/* Auto-reply toggle */}
        <div className="flex items-center gap-3 bg-white border border-gray-200 rounded-2xl px-5 py-3">
          <Bot className="w-5 h-5 text-blue-600" />
          <div>
            <p className="text-sm font-semibold text-gray-900">Auto-Reply</p>
            <p className="text-xs text-gray-400">AI handles all replies</p>
          </div>
          <button
            onClick={() => setAutoReplyEnabled(!autoReplyEnabled)}
            className={`relative w-12 h-6 rounded-full transition-colors ml-4 ${
              autoReplyEnabled ? "bg-blue-600" : "bg-gray-200"
            }`}
          >
            <div
              className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${
                autoReplyEnabled ? "translate-x-7" : "translate-x-1"
              }`}
            />
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Total Reviews", value: mockReviews.length, color: "text-gray-900" },
          { label: "Replied", value: replied.length, color: "text-green-600" },
          { label: "Pending", value: unreplied.length, color: "text-orange-500" },
        ].map(({ label, value, color }) => (
          <div key={label} className="bg-white rounded-2xl border border-gray-100 p-4 text-center">
            <p className={`text-3xl font-black ${color}`}>{value}</p>
            <p className="text-gray-500 text-sm mt-1">{label}</p>
          </div>
        ))}
      </div>

      {/* Pending replies */}
      {unreplied.length > 0 && (
        <div>
          <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
            <AlertTriangle className="w-4 h-4 text-orange-500" />
            Awaiting Reply ({unreplied.length})
          </h2>
          <div className="space-y-4">
            {unreplied.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl border border-orange-100 p-5 shadow-sm">
                <div className="flex items-start gap-3 mb-4">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                    {review.authorName[0]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <p className="font-semibold text-gray-900 text-sm">{review.authorName}</p>
                      <div className="flex items-center gap-0.5">
                        {Array.from({ length: 5 }).map((_, i) => (
                          <Star key={i} className={`w-3.5 h-3.5 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                        ))}
                      </div>
                      {review.isSpam && <Badge variant="warning">Spam</Badge>}
                    </div>
                    <p className="text-gray-600 text-sm mt-1 leading-relaxed">{review.text}</p>
                  </div>
                </div>

                {/* AI Reply */}
                {replies[review.id] && (
                  <div className="mb-4 bg-blue-50 border border-blue-100 rounded-xl p-4">
                    <div className="flex items-center gap-2 mb-2">
                      <Bot className="w-4 h-4 text-blue-600" />
                      <span className="text-xs font-semibold text-blue-600">AI Generated Reply</span>
                    </div>
                    <textarea
                      value={replies[review.id]}
                      onChange={(e) => setReplies((r) => ({ ...r, [review.id]: e.target.value }))}
                      rows={3}
                      className="w-full text-sm text-gray-700 bg-transparent border-none outline-none resize-none"
                    />
                  </div>
                )}

                <div className="flex items-center gap-3">
                  <button
                    onClick={() => generateReply(review.id, review.text, review.rating)}
                    disabled={generatingFor === review.id}
                    className="flex items-center gap-1.5 text-blue-600 border border-blue-200 hover:bg-blue-50 text-xs font-semibold px-4 py-2 rounded-xl transition-colors disabled:opacity-60"
                  >
                    {generatingFor === review.id ? (
                      <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Bot className="w-3.5 h-3.5" />
                    )}
                    {generatingFor === review.id ? "Generating..." : "Generate AI Reply"}
                  </button>

                  {replies[review.id] && (
                    <button className="flex items-center gap-1.5 bg-green-600 text-white text-xs font-semibold px-4 py-2 rounded-xl hover:bg-green-700 transition-colors">
                      <Send className="w-3.5 h-3.5" /> Send Reply
                    </button>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Replied reviews */}
      <div>
        <h2 className="font-bold text-gray-900 mb-4 flex items-center gap-2">
          <CheckCircle className="w-4 h-4 text-green-500" />
          Replied ({replied.length})
        </h2>
        <div className="space-y-3">
          {replied.map((review) => (
            <div key={review.id} className="bg-white rounded-2xl border border-gray-100 p-5">
              <div className="flex items-center gap-3 mb-2">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-gray-600 font-bold text-xs flex-shrink-0">
                  {review.authorName[0]}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap">
                    <p className="font-medium text-gray-900 text-sm">{review.authorName}</p>
                    <div className="flex items-center gap-0.5">
                      {Array.from({ length: 5 }).map((_, i) => (
                        <Star key={i} className={`w-3 h-3 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200"}`} />
                      ))}
                    </div>
                    <Badge variant="success"><CheckCircle className="w-3 h-3 mr-0.5" /> Replied</Badge>
                    {review.isSpam && <Badge variant="warning">Spam</Badge>}
                  </div>
                </div>
              </div>
              <p className="text-gray-600 text-sm pl-11 mb-2 line-clamp-2">{review.text}</p>
              {review.replyText && (
                <div className="ml-11 bg-gray-50 rounded-xl px-3 py-2">
                  <div className="flex items-center gap-1.5 mb-1">
                    <Bot className="w-3.5 h-3.5 text-blue-500" />
                    <span className="text-xs text-blue-600 font-medium">Owner reply</span>
                  </div>
                  <p className="text-xs text-gray-600 line-clamp-2">{review.replyText}</p>
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
