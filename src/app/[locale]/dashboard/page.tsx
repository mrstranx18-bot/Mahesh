"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { CreditCard, MessageSquare, Megaphone, Home } from "lucide-react";
import { formatCurrency, getStatusColor, formatDate } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function OwnerDashboard() {
  const params = useParams();
  const locale = params.locale as string;

  const me = useQuery(api.users.getMe);
  const myMaintenance = useQuery(api.maintenance.getMyMaintenance);
  const myComplaints = useQuery(api.complaints.listMine);
  const announcements = useQuery(
    api.announcements.listBySociety,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );

  const pendingBills = myMaintenance?.filter((b) => b.status !== "paid") ?? [];
  const openComplaints = myComplaints?.filter((c) => c.status === "open") ?? [];
  const latestPayment = myMaintenance?.find((b) => b.status === "paid");

  return (
    <div>
      <TopBar title="My Dashboard" />
      <div className="p-6">
        <div className="mb-6">
          <h2 className="text-lg font-semibold">Welcome back, {me?.name}!</h2>
          {me?.societyId && <p className="text-sm text-muted-foreground mt-0.5">Managing your home from here</p>}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            {
              label: "Pending Dues",
              value: pendingBills.length > 0 ? formatCurrency(pendingBills.reduce((sum, b) => sum + b.amount, 0)) : "All Clear",
              icon: <CreditCard size={20} className="text-red-500" />,
              href: `/${locale}/dashboard/maintenance`,
              color: pendingBills.length > 0 ? "bg-red-50" : "bg-green-50",
            },
            {
              label: "Open Complaints",
              value: openComplaints.length,
              icon: <MessageSquare size={20} className="text-orange-500" />,
              href: `/${locale}/dashboard/complaints`,
              color: "bg-orange-50",
            },
            {
              label: "Announcements",
              value: announcements?.length ?? 0,
              icon: <Megaphone size={20} className="text-blue-500" />,
              href: `/${locale}/dashboard/announcements`,
              color: "bg-blue-50",
            },
            {
              label: "Last Payment",
              value: latestPayment ? formatCurrency(latestPayment.amount) : "—",
              icon: <Home size={20} className="text-green-500" />,
              href: `/${locale}/dashboard/payments`,
              color: "bg-green-50",
            },
          ].map((stat) => (
            <Link key={stat.label} href={stat.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer h-full">
                <CardContent className="p-4">
                  <div className={`w-10 h-10 rounded-lg ${stat.color} flex items-center justify-center mb-3`}>
                    {stat.icon}
                  </div>
                  <p className="text-xs text-muted-foreground">{stat.label}</p>
                  <p className="text-xl font-bold mt-0.5">{stat.value}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Maintenance History</span>
                <Link href={`/${locale}/dashboard/maintenance`} className="text-xs text-blue-600 font-normal">View all</Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {myMaintenance?.slice(0, 5).map((bill) => (
                <div key={bill._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="text-sm font-medium">{bill.month}</p>
                    <p className="text-xs text-muted-foreground">{formatCurrency(bill.amount)}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(bill.status)}`}>
                    {bill.status}
                  </span>
                </div>
              ))}
              {!myMaintenance?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No maintenance bills yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span>Recent Announcements</span>
                <Link href={`/${locale}/dashboard/announcements`} className="text-xs text-blue-600 font-normal">View all</Link>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {announcements?.slice(0, 4).map((ann) => (
                <div key={ann._id} className="py-2 border-b border-gray-50 last:border-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${ann.category === "urgent" ? "bg-red-100 text-red-700" : "bg-gray-100 text-gray-700"}`}>
                      {ann.category}
                    </span>
                  </div>
                  <p className="text-sm font-medium">{ann.title}</p>
                  <p className="text-xs text-muted-foreground mt-0.5 line-clamp-1">{ann.body}</p>
                </div>
              ))}
              {!announcements?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No announcements</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
