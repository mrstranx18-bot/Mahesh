import { DollarSign, TrendingUp, Users, CreditCard, AlertCircle } from "lucide-react";
import Badge from "@/components/ui/Badge";
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from "recharts";

const subscriptions = [
  { id: "sub_001", user: "Alex Johnson", plan: "pro", amount: 79, status: "active", period: "Jul 1 – Aug 1", method: "Visa 4242" },
  { id: "sub_002", user: "Priya Patel", plan: "enterprise", amount: 199, status: "active", period: "Jul 1 – Aug 1", method: "Mastercard 7891" },
  { id: "sub_003", user: "Marcus Williams", plan: "pro", amount: 79, status: "active", period: "Jul 5 – Aug 5", method: "Visa 3344" },
  { id: "sub_004", user: "Olivia Turner", plan: "pro", amount: 79, status: "active", period: "Jul 10 – Aug 10", method: "Visa 5566" },
  { id: "sub_005", user: "Sarah Chen", plan: "starter", amount: 29, status: "active", period: "Jul 3 – Aug 3", method: "PayPal" },
  { id: "sub_006", user: "James Park", plan: "starter", amount: 29, status: "cancelled", period: "Jun 22 – Jul 22", method: "Visa 9988" },
  { id: "sub_007", user: "Carlos Martinez", plan: "pro", amount: 79, status: "trialing", period: "Jul 15 – Jul 29", method: "—" },
  { id: "sub_008", user: "Emma Rodriguez", plan: "free", amount: 0, status: "active", period: "—", method: "—" },
];

const mrrData = [
  { month: "Jan", mrr: 9800 },
  { month: "Feb", mrr: 12600 },
  { month: "Mar", mrr: 16200 },
  { month: "Apr", mrr: 19400 },
  { month: "May", mrr: 24200 },
  { month: "Jun", mrr: 31800 },
  { month: "Jul", mrr: 38420 },
];

const planRevenue = [
  { name: "Enterprise", value: 167316, color: "#7c3aed" },
  { name: "Pro", value: 333222, color: "#3b82f6" },
  { name: "Starter", value: 162806, color: "#06b6d4" },
];

const statusColor: Record<string, string> = {
  active: "success",
  cancelled: "danger",
  trialing: "warning",
};

export default function AdminSubscriptionsPage() {
  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-white">Subscriptions</h1>
        <p className="text-gray-400 text-sm mt-1">Revenue and subscription management</p>
      </div>

      {/* KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "MRR", value: "$38,420", icon: DollarSign, color: "text-green-400", bg: "bg-green-500/10" },
          { label: "ARR", value: "$461,040", icon: TrendingUp, color: "text-blue-400", bg: "bg-blue-500/10" },
          { label: "Paying Users", value: "10,674", icon: Users, color: "text-purple-400", bg: "bg-purple-500/10" },
          { label: "Avg Revenue/User", value: "$35.80", icon: CreditCard, color: "text-yellow-400", bg: "bg-yellow-500/10" },
        ].map(({ label, value, icon: Icon, color, bg }) => (
          <div key={label} className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
            <div className={`w-9 h-9 rounded-xl ${bg} flex items-center justify-center mb-3`}>
              <Icon className={`w-4.5 h-4.5 ${color}`} />
            </div>
            <p className="text-gray-400 text-xs">{label}</p>
            <p className="text-2xl font-black text-white mt-0.5">{value}</p>
          </div>
        ))}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <div className="lg:col-span-2 bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-5">MRR Growth</h3>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={mrrData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis dataKey="month" tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: "#64748b" }} axisLine={false} tickLine={false} tickFormatter={(v) => `$${(v / 1000).toFixed(0)}k`} />
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "12px", color: "#fff" }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, "MRR"]}
              />
              <Bar dataKey="mrr" fill="#3b82f6" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-gray-900 border border-gray-800 rounded-2xl p-5">
          <h3 className="text-white font-bold mb-4">Revenue by Plan</h3>
          <ResponsiveContainer width="100%" height={160}>
            <PieChart>
              <Pie data={planRevenue} cx="50%" cy="50%" innerRadius={45} outerRadius={70} dataKey="value">
                {planRevenue.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{ backgroundColor: "#1e293b", border: "1px solid #334155", borderRadius: "8px", color: "#fff" }}
                formatter={(v: number) => [`$${v.toLocaleString()}`, ""]}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-2 mt-2">
            {planRevenue.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-2">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-400">{item.name}</span>
                </div>
                <span className="text-gray-300 font-semibold">${(item.value / 1000).toFixed(0)}k</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Subscriptions table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="px-5 py-4 border-b border-gray-800">
          <h3 className="text-white font-bold">Recent Subscriptions</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-950/30">
                <th className="text-left px-5 py-3 text-gray-400 font-semibold">User</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Plan</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Amount</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Status</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Period</th>
                <th className="text-left px-4 py-3 text-gray-400 font-semibold">Method</th>
              </tr>
            </thead>
            <tbody>
              {subscriptions.map((sub) => (
                <tr key={sub.id} className="border-b border-gray-800/50 hover:bg-gray-800/20 transition-colors">
                  <td className="px-5 py-3.5 text-gray-200 font-medium">{sub.user}</td>
                  <td className="px-4 py-3.5">
                    <span className="text-gray-300 capitalize font-medium">{sub.plan}</span>
                  </td>
                  <td className="px-4 py-3.5 text-white font-bold">
                    {sub.amount === 0 ? "—" : `$${sub.amount}/mo`}
                  </td>
                  <td className="px-4 py-3.5">
                    <Badge variant={statusColor[sub.status] as any}>{sub.status}</Badge>
                  </td>
                  <td className="px-4 py-3.5 text-gray-400 text-xs">{sub.period}</td>
                  <td className="px-4 py-3.5 text-gray-400 text-xs">{sub.method}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
