import {
  Star, MessageSquare, TrendingUp, Bot, Zap,
  ChevronRight, AlertCircle, CheckCircle, ExternalLink
} from "lucide-react";
import Link from "next/link";
import StatsCard from "@/components/ui/StatsCard";
import ActivityLog from "@/components/dashboard/ActivityLog";
import ReviewCard from "@/components/dashboard/ReviewCard";
import { mockBusiness, mockReviews, mockActivities } from "@/lib/mock-data";

export default function DashboardPage() {
  const pendingReplies = mockReviews.filter((r) => !r.replied);
  const recentReviews = mockReviews.slice(0, 3);

  return (
    <div className="space-y-6">
      {/* Page header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Dashboard</h1>
          <p className="text-gray-500 text-sm mt-1">
            {mockBusiness.name} · {mockBusiness.category}
          </p>
        </div>
        <Link
          href="/dashboard/optimization"
          className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold px-5 py-2.5 rounded-xl text-sm hover:shadow-lg hover:shadow-blue-500/25 transition-all"
        >
          <Zap className="w-4 h-4" /> Optimize Profile
        </Link>
      </div>

      {/* Alerts */}
      {pendingReplies.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 flex items-center gap-3">
          <AlertCircle className="w-5 h-5 text-amber-500 flex-shrink-0" />
          <div className="flex-1">
            <p className="text-amber-800 font-semibold text-sm">
              {pendingReplies.length} review{pendingReplies.length > 1 ? "s" : ""} waiting for a reply
            </p>
            <p className="text-amber-700 text-xs mt-0.5">
              AI auto-reply is active — these were flagged for manual review.
            </p>
          </div>
          <Link href="/dashboard/replies" className="text-amber-700 font-semibold text-sm hover:text-amber-900 flex items-center gap-1">
            Review <ChevronRight className="w-4 h-4" />
          </Link>
        </div>
      )}

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Reviews"
          value={mockBusiness.totalReviews}
          change={18}
          changeLabel="vs last month"
          icon={<Star className="w-6 h-6 text-yellow-500" />}
          iconBg="bg-yellow-50"
        />
        <StatsCard
          title="Average Rating"
          value={`${mockBusiness.rating}★`}
          change={2}
          changeLabel="vs last month"
          icon={<TrendingUp className="w-6 h-6 text-green-500" />}
          iconBg="bg-green-50"
        />
        <StatsCard
          title="Response Rate"
          value="98%"
          change={5}
          changeLabel="vs last month"
          icon={<MessageSquare className="w-6 h-6 text-blue-500" />}
          iconBg="bg-blue-50"
        />
        <StatsCard
          title="AI Actions"
          value="47"
          change={12}
          changeLabel="this month"
          icon={<Bot className="w-6 h-6 text-purple-500" />}
          iconBg="bg-purple-50"
        />
      </div>

      {/* Business health */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="font-bold text-gray-900">Google Business Profile Health</h2>
            <p className="text-gray-500 text-sm mt-0.5">{mockBusiness.name}</p>
          </div>
          <a
            href="#"
            className="text-blue-600 text-sm font-medium flex items-center gap-1 hover:text-blue-700"
          >
            Open in Google <ExternalLink className="w-3.5 h-3.5" />
          </a>
        </div>

        <div className="flex items-center justify-between mb-2">
          <span className="text-gray-600 text-sm">Profile Score</span>
          <span className="font-bold text-gray-900">{mockBusiness.profileScore}/100</span>
        </div>
        <div className="w-full bg-gray-100 rounded-full h-3 mb-4">
          <div
            className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
            style={{ width: `${mockBusiness.profileScore}%` }}
          />
        </div>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
          {[
            { label: "Description", status: "done" },
            { label: "Photos", status: "done" },
            { label: "Keywords", status: "partial" },
            { label: "FAQs", status: "missing" },
          ].map(({ label, status }) => (
            <div
              key={label}
              className={`flex items-center gap-2 text-sm px-3 py-2 rounded-xl ${
                status === "done" ? "bg-green-50 text-green-700" :
                status === "partial" ? "bg-yellow-50 text-yellow-700" :
                "bg-red-50 text-red-700"
              }`}
            >
              {status === "done" ? (
                <CheckCircle className="w-3.5 h-3.5 flex-shrink-0" />
              ) : status === "partial" ? (
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              ) : (
                <AlertCircle className="w-3.5 h-3.5 flex-shrink-0" />
              )}
              {label}
            </div>
          ))}
        </div>
      </div>

      {/* Main grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent reviews */}
        <div className="lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="font-bold text-gray-900">Recent Reviews</h2>
            <Link href="/dashboard/reviews" className="text-blue-600 text-sm font-medium hover:text-blue-700 flex items-center gap-1">
              View all <ChevronRight className="w-4 h-4" />
            </Link>
          </div>
          <div className="space-y-4">
            {recentReviews.map((review) => (
              <ReviewCard key={review.id} review={review} />
            ))}
          </div>
        </div>

        {/* Activity log */}
        <div>
          <ActivityLog activities={mockActivities} />

          {/* Quick actions */}
          <div className="mt-6 bg-white rounded-2xl border border-gray-100 p-5">
            <h3 className="font-semibold text-gray-900 mb-4">Quick Actions</h3>
            <div className="space-y-2">
              {[
                { label: "Generate Review Suggestions", href: "/dashboard/reviews", icon: Star, color: "text-yellow-500" },
                { label: "View Pending Replies", href: "/dashboard/replies", icon: MessageSquare, color: "text-blue-500" },
                { label: "Optimize Profile", href: "/dashboard/optimization", icon: Zap, color: "text-purple-500" },
                { label: "View Analytics", href: "/dashboard/analytics", icon: TrendingUp, color: "text-green-500" },
              ].map(({ label, href, icon: Icon, color }) => (
                <Link
                  key={label}
                  href={href}
                  className="flex items-center gap-3 p-3 rounded-xl hover:bg-gray-50 transition-colors"
                >
                  <Icon className={`w-4 h-4 ${color}`} />
                  <span className="text-sm text-gray-700 font-medium">{label}</span>
                  <ChevronRight className="w-4 h-4 text-gray-400 ml-auto" />
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
