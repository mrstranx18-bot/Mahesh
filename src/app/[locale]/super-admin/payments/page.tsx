"use client";

import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CreditCard } from "lucide-react";

export default function AllPaymentsPage() {
  const payments = useQuery(api.payments.listAll, {});
  const societies = useQuery(api.societies.list, {});
  const societyMap = Object.fromEntries(societies?.map((s) => [s._id, s]) ?? []);

  const totalRevenue = payments?.filter((p) => p.status === "paid").reduce((sum, p) => sum + p.amount, 0) ?? 0;

  return (
    <div>
      <TopBar title="All Payments" />
      <div className="p-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-green-600">{formatCurrency(totalRevenue)}</p><p className="text-xs text-muted-foreground mt-1">Total Revenue (Online)</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold">{payments?.filter(p => p.status === "paid").length ?? 0}</p><p className="text-xs text-muted-foreground mt-1">Successful Payments</p></CardContent></Card>
          <Card><CardContent className="p-4"><p className="text-2xl font-bold text-red-600">{payments?.filter(p => p.status === "failed").length ?? 0}</p><p className="text-xs text-muted-foreground mt-1">Failed Payments</p></CardContent></Card>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead><tr className="border-b bg-gray-50">
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Order ID</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Society</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Amount</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Method</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Status</th>
                  <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Date</th>
                </tr></thead>
                <tbody>
                  {payments?.map(p => (
                    <tr key={p._id} className="border-b border-gray-50 hover:bg-gray-50">
                      <td className="px-4 py-3 text-xs font-mono text-gray-600">{p.razorpayOrderId}</td>
                      <td className="px-4 py-3 text-sm">{societyMap[p.societyId]?.name ?? "—"}</td>
                      <td className="px-4 py-3 text-sm font-medium">{formatCurrency(p.amount)}</td>
                      <td className="px-4 py-3 text-xs text-muted-foreground capitalize">{p.method ?? "—"}</td>
                      <td className="px-4 py-3">
                        <Badge variant={p.status === "paid" ? "success" : p.status === "failed" ? "error" : "outline"}>
                          {p.status}
                        </Badge>
                      </td>
                      <td className="px-4 py-3 text-xs text-muted-foreground">{formatDateTime(p.createdAt)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!payments?.length && (
                <div className="text-center py-12">
                  <CreditCard size={40} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No payments yet</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
