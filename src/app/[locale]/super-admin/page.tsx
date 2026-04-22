"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../convex/_generated/api";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { Building2, Users, CreditCard, AlertCircle } from "lucide-react";
import { formatCurrency } from "@/lib/utils";
import Link from "next/link";
import { useParams } from "next/navigation";

export default function SuperAdminDashboard() {
  const params = useParams();
  const locale = params.locale as string;

  const societies = useQuery(api.societies.list, {});
  const users = useQuery(api.users.listAll, {});
  const payments = useQuery(api.payments.listAll, {});

  const activeSocieties = societies?.filter((s) => s.status === "active").length ?? 0;
  const totalRevenue = payments?.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0) ?? 0;

  const stats = [
    {
      title: "Total Societies",
      value: societies?.length ?? 0,
      sub: `${activeSocieties} active`,
      icon: <Building2 className="h-6 w-6 text-blue-600" />,
      href: `/${locale}/super-admin/societies`,
      color: "bg-blue-50",
    },
    {
      title: "Total Users",
      value: users?.length ?? 0,
      sub: "All roles",
      icon: <Users className="h-6 w-6 text-green-600" />,
      href: `/${locale}/super-admin/users`,
      color: "bg-green-50",
    },
    {
      title: "Total Revenue",
      value: formatCurrency(totalRevenue),
      sub: "Online payments",
      icon: <CreditCard className="h-6 w-6 text-purple-600" />,
      href: `/${locale}/super-admin/payments`,
      color: "bg-purple-50",
    },
    {
      title: "Failed Payments",
      value: payments?.filter((p) => p.status === "failed").length ?? 0,
      sub: "Needs attention",
      icon: <AlertCircle className="h-6 w-6 text-red-600" />,
      href: `/${locale}/super-admin/payments`,
      color: "bg-red-50",
    },
  ];

  return (
    <div>
      <TopBar title="Platform Overview" />
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
          {stats.map((stat) => (
            <Link key={stat.title} href={stat.href}>
              <Card className="hover:shadow-md transition-shadow cursor-pointer">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-lg ${stat.color} flex items-center justify-center mb-4`}>
                    {stat.icon}
                  </div>
                  <p className="text-sm text-muted-foreground">{stat.title}</p>
                  <p className="text-2xl font-bold mt-1">{stat.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{stat.sub}</p>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card>
            <CardHeader>
              <CardTitle>Recent Societies</CardTitle>
            </CardHeader>
            <CardContent>
              {societies?.slice(0, 5).map((s) => (
                <div key={s._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{s.name}</p>
                    <p className="text-xs text-muted-foreground">{s.city}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${s.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}`}>
                    {s.status}
                  </span>
                </div>
              ))}
              {!societies?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No societies yet</p>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle>Recent Payments</CardTitle>
            </CardHeader>
            <CardContent>
              {payments?.slice(0, 5).map((p) => (
                <div key={p._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{formatCurrency(p.amount)}</p>
                    <p className="text-xs text-muted-foreground">{p.razorpayOrderId}</p>
                  </div>
                  <span className={`text-xs px-2 py-0.5 rounded-full ${p.status === "paid" ? "bg-green-100 text-green-800" : p.status === "failed" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"}`}>
                    {p.status}
                  </span>
                </div>
              ))}
              {!payments?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No payments yet</p>
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
