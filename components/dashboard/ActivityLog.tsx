import { Bot, Star, MessageSquare, Zap, AlertTriangle } from "lucide-react";
import type { AIActivity } from "@/types";
import { formatDistanceToNow } from "date-fns";

const activityConfig = {
  review_generated: { icon: Star, color: "text-yellow-500", bg: "bg-yellow-50", label: "Review Generated" },
  reply_sent: { icon: MessageSquare, color: "text-blue-500", bg: "bg-blue-50", label: "Reply Sent" },
  profile_optimized: { icon: Zap, color: "text-purple-500", bg: "bg-purple-50", label: "Profile Optimized" },
  spam_detected: { icon: AlertTriangle, color: "text-orange-500", bg: "bg-orange-50", label: "Spam Detected" },
};

interface ActivityLogProps {
  activities: AIActivity[];
}

export default function ActivityLog({ activities }: ActivityLogProps) {
  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-6">
      <div className="flex items-center gap-2 mb-5">
        <Bot className="w-5 h-5 text-blue-600" />
        <h3 className="font-semibold text-gray-900">AI Activity Log</h3>
      </div>

      <div className="space-y-3">
        {activities.map((activity) => {
          const config = activityConfig[activity.type];
          const Icon = config.icon;

          return (
            <div key={activity.id} className="flex items-start gap-3">
              <div className={`w-8 h-8 rounded-full ${config.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                <Icon className={`w-4 h-4 ${config.color}`} />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm text-gray-700 leading-snug">{activity.description}</p>
                <p className="text-xs text-gray-400 mt-0.5">
                  {formatDistanceToNow(activity.createdAt, { addSuffix: true })}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
