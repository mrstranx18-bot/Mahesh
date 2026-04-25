import { Users, DollarSign, Star, Bot, TrendingUp, Activity, AlertCircle } from "lucide-react";
import {
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, BarChart, Bar
} from "recharts";

const signupData = [
  { date: "Jan", users: 340, revenue: 9800 },
  { date: "Feb", users: 420, revenue: 12600 },
  { date: "Mar", users: 580, revenue: 16200 },
  { date: "Apr", users: 690, revenue: 19400 },
  { date: "May", users: 820, revenue: 24200 },
  { date: "Jun", users: 1040, revenue: 31800 },
  { date: "Jul", users: 1240, revenue: 38400 },
];

const recentEvents = [
  { type: "signup", text: "New user: hello@greenleaf.com — Pro plan", time: "2 min ago", color: "text-green-400" },
  { type: "payment", text: "Payment received: $79 from WilliamsAuto", time: "14 min ago", color: "text-blue-400" },
  { type: "alert", text: "High spam activity detected for userId_4829", time: "32 min ago", color: "text-orange-400" },
  { type: "cancel", text: "Subscription cancelled: starter_user_1823", time: "1 hr ago", color: "text-red-400" },
  { type: "upgrade", text: "User upgraded: free → pro (patel_law)", time: "2 hr ago", color: "text-purple-400" },
  { type: "signup", text: "New user: info@sunsetgrill.com — Starter plan", time: "3 hr ago", color: "text-green-400" },
];

export default function AdminPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Admin Overview</h1>
        <p className="text-gray-400 text-sm mt-1">Platform-wide statistics and health</p>
      </div>

      {/* KPI Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Total Users", value: "12,483", change: "+8.2%", icon: Users, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "MRR", value: "$38,420", change: "+12.5%", icon: DollarSign, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "Reviews Managed", value: "4.2M", change: "+18%", icon: Star, color: "text-yellow-400", bg: "bg-yellow-500/10" },
          { label: "AI Actions Today", value: "84,291", change: "+22%", icon: Bot, color: "text-purple-400", bg: "bg-purple-500/10" },
        ].map(({ label, value, change, icon: Icon, color, bg }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className={`w-10 h-10 rounded-xl ${bg} flex items-center justify-center mb-4`}>
              <Icon className={`w-5 h-5 ${color}`} />
            </div>
            <p className="text-gray-400 text-xs mb-1">{label}</p>
            <p className="text-2xl font-black text-white">{value}</p>
            <p className="text-green-400 text-xs font-semibold mt-1">{change} this month</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-5">User Growth</h3>
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={signupData}>
              <defs>
                <linearGradient id="userGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "12px", color: "#fff" }} />
              <Area type="monotone" dataKey="users" stroke="#3b82f6" fill="url(#userGrad)" strokeWidth={2} name="Users" />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-5">Monthly Revenue (MRR)</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={signupData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "12px", color: "#fff" }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, "Revenue"]}
              />
              <Bar dataKey="revenue" fill="#7c3aed" radius={[4, 4, 0, 0]} name="Revenue" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Plan distribution + activity */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-5">Plan Distribution</h3>
          <div className="space-y-4">
            {[
              { plan: "Enterprise", count: 842, pct: 6.7, color: "bg-purple-500" },
              { plan: "Pro", count: 4218, pct: 33.8, color: "bg-blue-500" },
              { plan: "Starter", count: 5614, pct: 45.0, color: "bg-cyan-500" },
              { plan: "Free", count: 1809, pct: 14.5, color: "bg-gray-600" },
            ].map(({ plan, count, pct, color }) => (
              <div key={plan}>
                <div className="flex justify-between text-sm mb-1.5">
                  <span className="text-gray-300 font-medium">{plan}</span>
                  <span className="text-gray-400">{count.toLocaleString()} ({pct}%)</span>
                </div>
                <div className="w-full bg-gray-800 rounded-full h-2">
                  <div className={`h-2 rounded-full ${color}`} style={{ width: `${pct}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-4 flex items-center gap-2">
            <Activity className="w-4 h-4 text-green-400" />
            Live Activity
          </h3>
          <div className="space-y-3">
            {recentEvents.map((event, i) => (
              <div key={i} className="flex items-start gap-3">
                <div className="w-2 h-2 rounded-full bg-gray-600 mt-2 flex-shrink-0" />
                <div className="flex-1 min-w-0">
                  <p className={`text-sm ${event.color}`}>{event.text}</p>
                  <p className="text-gray-600 text-xs mt-0.5">{event.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Alerts */}
      <div className="bg-orange-500/10 border border-orange-500/30 rounded-2xl p-4 flex items-start gap-3">
        <AlertCircle className="w-5 h-5 text-orange-400 flex-shrink-0 mt-0.5" />
        <div>
          <p className="text-orange-300 font-semibold text-sm">2 accounts flagged for unusual AI activity</p>
          <p className="text-orange-400 text-xs mt-0.5">Review these accounts to ensure compliance with Google's Terms of Service.</p>
        </div>
        <button className="ml-auto text-orange-400 hover:text-orange-300 text-sm font-semibold flex-shrink-0">Review</button>
      </div>
    </div>
  );
}
