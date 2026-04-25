"use client";

import {
  AreaChart, Area, BarChart, Bar, LineChart, Line,
  XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend
} from "recharts";
import { TrendingUp, Star, MessageSquare, Eye, Download } from "lucide-react";
import { mockAnalytics } from "@/lib/mock-data";
import StatsCard from "@/components/ui/StatsCard";

const engagementData = [
  { period: "Jan", profileViews: 820, clicks: 142, calls: 38 },
  { period: "Feb", profileViews: 940, clicks: 185, calls: 52 },
  { period: "Mar", profileViews: 1100, clicks: 210, calls: 61 },
  { period: "Apr", profileViews: 1250, clicks: 248, calls: 73 },
  { period: "May", profileViews: 1480, clicks: 312, calls: 95 },
  { period: "Jun", profileViews: 1820, clicks: 405, calls: 118 },
  { period: "Jul", profileViews: 2100, clicks: 478, calls: 142 },
];

const sentimentData = [
  { name: "Positive", value: 78, color: "#22c55e" },
  { name: "Neutral", value: 14, color: "#94a3b8" },
  { name: "Negative", value: 6, color: "#ef4444" },
  { name: "Spam", value: 2, color: "#f97316" },
];

export default function AnalyticsPage() {
  const latest = mockAnalytics[mockAnalytics.length - 1];
  const prev = mockAnalytics[mockAnalytics.length - 2];

  const ratingChange = +(latest.averageRating - prev.averageRating).toFixed(1);
  const reviewChange = Math.round(((latest.newReviews - prev.newReviews) / prev.newReviews) * 100);

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-gray-900">Analytics</h1>
          <p className="text-gray-500 text-sm mt-1">January – July 2024</p>
        </div>
        <button className="flex items-center gap-2 border border-gray-200 text-gray-700 font-semibold px-5 py-2.5 rounded-xl text-sm hover:bg-gray-50 transition-colors">
          <Download className="w-4 h-4" /> Export Report
        </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="New Reviews (Jul)"
          value={latest.newReviews}
          change={reviewChange}
          changeLabel="vs June"
          icon={<Star className="w-6 h-6 text-yellow-500" />}
          iconBg="bg-yellow-50"
        />
        <StatsCard
          title="Avg Rating"
          value={`${latest.averageRating}★`}
          change={ratingChange > 0 ? 2 : 0}
          changeLabel={`${ratingChange >= 0 ? "+" : ""}${ratingChange} points`}
          icon={<TrendingUp className="w-6 h-6 text-green-500" />}
          iconBg="bg-green-50"
        />
        <StatsCard
          title="Response Rate"
          value={`${latest.responseRate}%`}
          change={3}
          changeLabel="vs last month"
          icon={<MessageSquare className="w-6 h-6 text-blue-500" />}
          iconBg="bg-blue-50"
        />
        <StatsCard
          title="Profile Views"
          value={latest.profileViews.toLocaleString()}
          change={15}
          changeLabel="vs last month"
          icon={<Eye className="w-6 h-6 text-purple-500" />}
          iconBg="bg-purple-50"
        />
      </div>

      {/* Review Growth Chart */}
      <div className="bg-white rounded-2xl border border-gray-100 p-6">
        <h2 className="font-bold text-gray-900 mb-6">Review Growth & Average Rating</h2>
        <ResponsiveContainer width="100%" height={280}>
          <AreaChart data={mockAnalytics}>
            <defs>
              <linearGradient id="reviewGrad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.15} />
                <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="reviews" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <YAxis yAxisId="rating" orientation="right" domain={[3, 5]} tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
            <Tooltip
              contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb", boxShadow: "0 4px 24px rgba(0,0,0,0.08)" }}
            />
            <Legend />
            <Area
              yAxisId="reviews"
              type="monotone"
              dataKey="newReviews"
              name="New Reviews"
              stroke="#3b82f6"
              fill="url(#reviewGrad)"
              strokeWidth={2}
            />
            <Line
              yAxisId="rating"
              type="monotone"
              dataKey="averageRating"
              name="Avg Rating"
              stroke="#f59e0b"
              strokeWidth={2}
              dot={{ fill: "#f59e0b", r: 4 }}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>

      {/* Two column */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Engagement */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-6">Profile Engagement</h2>
          <ResponsiveContainer width="100%" height={240}>
            <BarChart data={engagementData.slice(-5)}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
              <XAxis dataKey="period" tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 12, fill: "#94a3b8" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: "12px", border: "1px solid #e5e7eb" }} />
              <Legend />
              <Bar dataKey="profileViews" name="Profile Views" fill="#bfdbfe" radius={[4, 4, 0, 0]} />
              <Bar dataKey="clicks" name="Clicks" fill="#3b82f6" radius={[4, 4, 0, 0]} />
              <Bar dataKey="calls" name="Calls" fill="#7c3aed" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Sentiment & Response Rate */}
        <div className="bg-white rounded-2xl border border-gray-100 p-6">
          <h2 className="font-bold text-gray-900 mb-6">Review Sentiment Breakdown</h2>

          <div className="space-y-3 mb-6">
            {sentimentData.map((item) => (
              <div key={item.name}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-700 font-medium">{item.name}</span>
                  <span className="font-bold text-gray-900">{item.value}%</span>
                </div>
                <div className="w-full bg-gray-100 rounded-full h-2.5">
                  <div
                    className="h-2.5 rounded-full transition-all duration-700"
                    style={{ width: `${item.value}%`, backgroundColor: item.color }}
                  />
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-gray-100 pt-4">
            <h3 className="font-semibold text-gray-800 text-sm mb-3">Response Rate Trend</h3>
            <ResponsiveContainer width="100%" height={100}>
              <LineChart data={mockAnalytics}>
                <XAxis dataKey="period" hide />
                <Tooltip contentStyle={{ borderRadius: "8px", fontSize: "12px" }} />
                <Line
                  type="monotone"
                  dataKey="responseRate"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={false}
                  name="Response Rate %"
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Monthly report */}
      <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-white">
        <div className="flex items-start justify-between">
          <div>
            <h2 className="font-black text-xl mb-1">July 2024 Summary</h2>
            <p className="text-blue-100 text-sm">AI-generated monthly performance report</p>
          </div>
          <button className="flex items-center gap-1.5 bg-white/20 hover:bg-white/30 border border-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
            <Download className="w-4 h-4" /> Download PDF
          </button>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mt-5">
          {[
            { label: "New Reviews", value: "48", change: "+13%" },
            { label: "Avg Rating", value: "4.7★", change: "stable" },
            { label: "AI Replies Sent", value: "47", change: "+20%" },
            { label: "Profile Views", value: "2,100", change: "+15%" },
          ].map((item) => (
            <div key={item.label} className="bg-white/10 rounded-xl p-3">
              <p className="text-2xl font-black">{item.value}</p>
              <p className="text-blue-100 text-xs mt-0.5">{item.label}</p>
              <p className="text-green-300 text-xs font-semibold mt-1">{item.change}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
