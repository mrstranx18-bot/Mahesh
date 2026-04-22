"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { Home, Users, MessageSquare, CreditCard, Megaphone } from "lucide-react";
import { formatCurrency, getCurrentMonth, formatMonth } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function AdminDashboard() {
  const params = useParams();
  const locale = params.locale as string;

  const me = useQuery(api.users.getMe);
  const society = useQuery(
    api.societies.get,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const stats = useQuery(
    api.societies.getSocietyStats,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const currentMonth = getCurrentMonth();
  const maintenanceSummary = useQuery(
    api.maintenance.getSocietyMaintenanceSummary,
    me?.societyId ? { societyId: me.societyId, month: currentMonth } : "skip",
  );
  const announcements = useQuery(
    api.announcements.listBySociety,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );

  if (!me) return <div className="p-6 animate-pulse"><div className="h-8 bg-gray-100 rounded w-48 mb-4" /><div className="h-32 bg-gray-100 rounded" /></div>;

  return (
    <div>
      <TopBar title={society?.name ?? "Admin Dashboard"} />
      <div className="p-6">
        <p className="text-sm text-muted-foreground mb-6">
          {formatMonth(currentMonth)} Overview
        </p>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Units", value: stats?.totalUnits ?? 0, icon: <Home size={20} className="text-blue-500" />, href: `/${locale}/admin/units` },
            { label: "Members", value: stats?.totalMembers ?? 0, icon: <Users size={20} className="text-green-500" />, href: `/${locale}/admin/members` },
            { label: "Open Complaints", value: stats?.openComplaints ?? 0, icon: <MessageSquare size={20} className="text-orange-500" />, href: `/${locale}/admin/complaints` },
            { label: "Pending Bills", value: stats?.pendingMaintenance ?? 0, icon: <CreditCard size={20} className="text-red-500" />, href: `/${locale}/admin/maintenance` },
          ].map((s) => (
            <Link key={s.label} href={s.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-4 flex items-center gap-3">
                  {s.icon}
                  <div>
                    <p className="text-2xl font-bold">{s.value}</p>
                    <p className="text-xs text-muted-foreground">{s.label}</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard size={18} />
                Maintenance — {formatMonth(currentMonth)}
              </CardTitle>
            </CardHeader>
            <CardContent>
              {maintenanceSummary ? (
                <div className="space-y-3">
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-gray-600">Total Bills</span>
                    <span className="font-semibold">{maintenanceSummary.total}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-green-600">Paid</span>
                    <span className="font-semibold text-green-600">{maintenanceSummary.paid}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-yellow-600">Pending</span>
                    <span className="font-semibold text-yellow-600">{maintenanceSummary.pending}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-sm text-red-600">Overdue</span>
                    <span className="font-semibold text-red-600">{maintenanceSummary.overdue}</span>
                  </div>
                  <div className="border-t pt-2 flex justify-between">
                    <span className="text-sm font-medium">Collected</span>
                    <span className="font-bold text-green-600">{formatCurrency(maintenanceSummary.collectedAmount)}</span>
                  </div>
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">No bills generated for this month</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Megaphone size={18} />
                Recent Announcements
              </CardTitle>
            </CardHeader>
            <CardContent>
              {announcements?.slice(0, 4).map((ann) => (
                <div key={ann._id} className="flex items-start gap-3 py-2 border-b border-gray-50 last:border-0">
                  <div className={`w-2 h-2 rounded-full mt-1.5 flex-shrink-0 ${ann.category === "urgent" ? "bg-red-500" : "bg-blue-400"}`} />
                  <div>
                    <p className="text-sm font-medium">{ann.title}</p>
                    <p className="text-xs text-muted-foreground">{ann.category}</p>
                  </div>
                </div>
              ))}
              {!announcements?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No announcements yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
