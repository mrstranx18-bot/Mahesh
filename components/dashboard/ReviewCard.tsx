"use client";

import { useState } from "react";
import { Star, MessageSquare, AlertTriangle, Bot, CheckCircle, ChevronDown, ChevronUp } from "lucide-react";
import Badge from "@/components/ui/Badge";
import type { Review } from "@/types";
import { formatDistanceToNow } from "date-fns";

interface ReviewCardProps {
  review: Review;
  showReplyButton?: boolean;
}

export default function ReviewCard({ review, showReplyButton = true }: ReviewCardProps) {
  const [expanded, setExpanded] = useState(false);

  const sentimentVariant =
    review.sentiment === "positive" ? "success" :
    review.sentiment === "negative" ? "danger" : "default";

  return (
    <div className={`bg-white rounded-2xl border p-5 card-hover ${review.isSpam ? "border-orange-200 bg-orange-50/30" : "border-gray-100"}`}>
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3">
          {review.authorPhoto ? (
            <img src={review.authorPhoto} alt={review.authorName} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm">
              {review.authorName[0]}
            </div>
          )}
          <div>
            <p className="font-semibold text-gray-900 text-sm">{review.authorName}</p>
            <p className="text-gray-400 text-xs">{formatDistanceToNow(review.createdAt, { addSuffix: true })}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-wrap justify-end">
          {review.isSpam && (
            <Badge variant="warning">
              <AlertTriangle className="w-3 h-3 mr-1" /> Spam
            </Badge>
          )}
          <Badge variant={sentimentVariant}>{review.sentiment}</Badge>
          {review.replied && <Badge variant="success"><CheckCircle className="w-3 h-3 mr-1" /> Replied</Badge>}
        </div>
      </div>

      {/* Stars */}
      <div className="flex items-center gap-1 mb-3">
        {Array.from({ length: 5 }).map((_, i) => (
          <Star
            key={i}
            className={`w-4 h-4 ${i < review.rating ? "text-yellow-400 fill-yellow-400" : "text-gray-200 fill-gray-200"}`}
          />
        ))}
        <span className="text-sm text-gray-500 ml-1">{review.rating}/5</span>
      </div>

      {/* Review text */}
      <p className="text-gray-700 text-sm leading-relaxed mb-3">{review.text}</p>

      {/* Reply */}
      {review.replied && review.replyText && (
        <div className="mt-3">
          <button
            onClick={() => setExpanded(!expanded)}
            className="flex items-center gap-1.5 text-xs text-blue-600 font-medium hover:text-blue-700 transition-colors"
          >
            <Bot className="w-3.5 h-3.5" />
            AI Reply
            {expanded ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
          </button>

          {expanded && (
            <div className="mt-2 bg-blue-50 border border-blue-100 rounded-xl p-3">
              <p className="text-sm text-gray-700">{review.replyText}</p>
            </div>
          )}
        </div>
      )}

      {/* Action */}
      {showReplyButton && !review.replied && (
        <button className="mt-3 flex items-center gap-1.5 text-xs font-medium text-blue-600 hover:text-blue-700 transition-colors">
          <MessageSquare className="w-3.5 h-3.5" />
          Generate AI Reply
        </button>
      )}
    </div>
  );
}
