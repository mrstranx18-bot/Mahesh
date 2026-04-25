"use client";

import { useState } from "react";
import { Search, Filter, MoreVertical, CheckCircle, XCircle, Crown, Users } from "lucide-react";
import Badge from "@/components/ui/Badge";

const users = [
  { id: "usr_001", name: "Alex Johnson", email: "alex@coffeehouse.com", plan: "pro", status: "active", reviews: 312, joined: "Jan 15, 2024", lastActive: "Today" },
  { id: "usr_002", name: "Sarah Chen", email: "sarah@greenleaf.com", plan: "starter", status: "active", reviews: 87, joined: "Feb 3, 2024", lastActive: "Yesterday" },
  { id: "usr_003", name: "Marcus Williams", email: "marcus@williamsauto.com", plan: "pro", status: "active", reviews: 203, joined: "Mar 10, 2024", lastActive: "Today" },
  { id: "usr_004", name: "Priya Patel", email: "priya@patellaw.com", plan: "enterprise", status: "active", reviews: 441, joined: "Jan 5, 2024", lastActive: "2 hours ago" },
  { id: "usr_005", name: "Emma Rodriguez", email: "emma@sunsetgrill.com", plan: "free", status: "active", reviews: 12, joined: "Jul 10, 2024", lastActive: "3 days ago" },
  { id: "usr_006", name: "James Park", email: "james@techrepair.com", plan: "starter", status: "suspended", reviews: 56, joined: "Apr 22, 2024", lastActive: "Jun 30, 2024" },
  { id: "usr_007", name: "Olivia Turner", email: "olivia@blossomflowers.com", plan: "pro", status: "active", reviews: 189, joined: "May 1, 2024", lastActive: "Today" },
  { id: "usr_008", name: "Carlos Martinez", email: "carlos@carlosrestaurant.com", plan: "pro", status: "trialing", reviews: 23, joined: "Jul 15, 2024", lastActive: "Today" },
];

const planColors: Record<string, string> = {
  free: "default",
  starter: "info",
  pro: "purple",
  enterprise: "success",
};

export default function AdminUsersPage() {
  const [search, setSearch] = useState("");
  const [planFilter, setPlanFilter] = useState("all");

  const filtered = users.filter((u) => {
    const matchesSearch = u.name.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase());
    const matchesPlan = planFilter === "all" || u.plan === planFilter;
    return matchesSearch && matchesPlan;
  });

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-black text-white">Users</h1>
          <p className="text-gray-400 text-sm mt-1">{users.length} total users</p>
        </div>
        <button className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold px-4 py-2.5 rounded-xl text-sm transition-colors">
          <Users className="w-4 h-4" /> Export Users
        </button>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-500" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search users..."
            className="w-full pl-10 pr-4 py-2.5 bg-gray-900 border border-gray-700 rounded-xl text-gray-300 text-sm focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
          />
        </div>
        <select
          value={planFilter}
          onChange={(e) => setPlanFilter(e.target.value)}
          className="bg-gray-900 border border-gray-700 rounded-xl text-gray-300 text-sm px-4 py-2.5 focus:ring-2 focus:ring-blue-500 outline-none"
        >
          <option value="all">All Plans</option>
          <option value="free">Free</option>
          <option value="starter">Starter</option>
          <option value="pro">Pro</option>
          <option value="enterprise">Enterprise</option>
        </select>
      </div>

      {/* Table */}
      <div className="bg-gray-900 border border-gray-800 rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-gray-800 bg-gray-950/50">
                <th className="text-left px-5 py-3.5 text-gray-400 font-semibold">User</th>
                <th className="text-left px-4 py-3.5 text-gray-400 font-semibold">Plan</th>
                <th className="text-left px-4 py-3.5 text-gray-400 font-semibold">Status</th>
                <th className="text-left px-4 py-3.5 text-gray-400 font-semibold">Reviews</th>
                <th className="text-left px-4 py-3.5 text-gray-400 font-semibold">Joined</th>
                <th className="text-left px-4 py-3.5 text-gray-400 font-semibold">Last Active</th>
                <th className="px-4 py-3.5" />
              </tr>
            </thead>
            <tbody>
              {filtered.map((user, i) => (
                <tr
                  key={user.id}
                  className={`border-b border-gray-800/50 hover:bg-gray-800/30 transition-colors ${
                    i === filtered.length - 1 ? "border-0" : ""
                  }`}
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                        {user.name[0]}
                      </div>
                      <div>
                        <p className="text-white font-semibold">{user.name}</p>
                        <p className="text-gray-500 text-xs">{user.email}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      {user.plan === "enterprise" && <Crown className="w-3.5 h-3.5 text-yellow-400" />}
                      <Badge variant={planColors[user.plan] as any}>
                        {user.plan.charAt(0).toUpperCase() + user.plan.slice(1)}
                      </Badge>
                    </div>
                  </td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-1.5">
                      <div className={`w-1.5 h-1.5 rounded-full ${
                        user.status === "active" ? "bg-green-400" :
                        user.status === "suspended" ? "bg-red-400" :
                        "bg-yellow-400"
                      }`} />
                      <span className={`text-xs capitalize font-medium ${
                        user.status === "active" ? "text-green-400" :
                        user.status === "suspended" ? "text-red-400" :
                        "text-yellow-400"
                      }`}>
                        {user.status}
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-4 text-gray-300 font-medium">{user.reviews}</td>
                  <td className="px-4 py-4 text-gray-400 text-xs">{user.joined}</td>
                  <td className="px-4 py-4 text-gray-400 text-xs">{user.lastActive}</td>
                  <td className="px-4 py-4">
                    <div className="flex items-center gap-2">
                      <button className="p-1.5 text-gray-500 hover:text-white hover:bg-gray-700 rounded-lg transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
