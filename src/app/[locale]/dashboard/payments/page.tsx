"use client";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { formatCurrency, formatDateTime } from "@/lib/utils";
import { CreditCard } from "lucide-react";

export default function MyPaymentsPage() {
  const payments = useQuery(api.payments.listMine);
  return (
    <div>
      <TopBar title="Payment History" />
      <div className="p-6 space-y-3">
        {payments?.map(p => (
          <Card key={p._id}>
            <CardContent className="p-4 flex items-center justify-between">
              <div>
                <p className="font-semibold">{formatCurrency(p.amount)}</p>
                <p className="text-xs text-muted-foreground mt-0.5">{formatDateTime(p.createdAt)}</p>
                {p.method && <p className="text-xs text-gray-500 capitalize">{p.method}</p>}
              </div>
              <Badge variant={p.status === "paid" ? "success" : p.status === "failed" ? "error" : "outline"}>{p.status}</Badge>
            </CardContent>
          </Card>
        ))}
        {!payments?.length && (<div className="text-center py-20"><CreditCard size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500">No payments yet</p></div>)}
      </div>
    </div>
  );
}
