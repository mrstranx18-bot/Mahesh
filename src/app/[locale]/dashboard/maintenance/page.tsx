"use client";

import { useQuery, useAction } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatDate, formatMonth, getStatusColor } from "@/lib/utils";
import { CreditCard, IndianRupee } from "lucide-react";
import { useState } from "react";

declare global {
  interface Window {
    Razorpay: any;
  }
}

export default function MyMaintenancePage() {
  const { toast } = useToast();
  const [paying, setPaying] = useState<Id<"maintenance"> | null>(null);

  const myMaintenance = useQuery(api.maintenance.getMyMaintenance);
  const createOrder = useAction(api.payments.createOrder);

  async function handlePayNow(maintenanceId: Id<"maintenance">, amount: number) {
    setPaying(maintenanceId);
    try {
      const order = await createOrder({ maintenanceId });

      // Load Razorpay script
      if (!window.Razorpay) {
        const script = document.createElement("script");
        script.src = "https://checkout.razorpay.com/v1/checkout.js";
        document.head.appendChild(script);
        await new Promise((resolve) => { script.onload = resolve; });
      }

      const rzp = new window.Razorpay({
        key: order.keyId,
        amount: order.amount,
        currency: order.currency,
        order_id: order.orderId,
        name: "Society Maintenance",
        description: "Monthly Maintenance Payment",
        theme: { color: "#2563eb" },
        handler: function () {
          toast({ title: "Payment successful! Receipt will be emailed to you." });
        },
        modal: {
          ondismiss: function () {
            toast({ title: "Payment cancelled", variant: "destructive" });
          },
        },
      });
      rzp.open();
    } catch (err) {
      toast({ title: "Payment error", description: String(err), variant: "destructive" });
    } finally {
      setPaying(null);
    }
  }

  return (
    <div>
      <TopBar title="My Maintenance" />
      <div className="p-6">
        <div className="space-y-3">
          {myMaintenance?.map((bill) => (
            <Card key={bill._id}>
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="font-semibold">{formatMonth(bill.month)}</p>
                    <p className="text-2xl font-bold text-gray-900 mt-0.5">{formatCurrency(bill.amount)}</p>
                    <p className="text-xs text-muted-foreground mt-1">
                      Due: {formatDate(bill.dueDate)}
                      {bill.paidOn ? ` · Paid: ${formatDate(bill.paidOn)}` : ""}
                    </p>
                  </div>
                  <div className="flex flex-col items-end gap-2">
                    <span className={`text-xs px-2 py-1 rounded-full font-medium ${getStatusColor(bill.status)}`}>
                      {bill.status}
                    </span>
                    {(bill.status === "pending" || bill.status === "overdue") && (
                      <Button
                        size="sm"
                        onClick={() => handlePayNow(bill._id, bill.amount)}
                        disabled={paying === bill._id}
                        className="gap-1"
                      >
                        <IndianRupee size={14} />
                        {paying === bill._id ? "Loading..." : "Pay Now"}
                      </Button>
                    )}
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
          {!myMaintenance?.length && (
            <div className="text-center py-20">
              <CreditCard size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No maintenance bills yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
