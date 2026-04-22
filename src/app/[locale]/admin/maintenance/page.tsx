"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { formatCurrency, formatDate, getStatusColor, getCurrentMonth, formatMonth } from "@/lib/utils";
import { Plus, Check, IndianRupee } from "lucide-react";

export default function AdminMaintenancePage() {
  const { toast } = useToast();
  const [month, setMonth] = useState(getCurrentMonth());
  const [generateOpen, setGenerateOpen] = useState(false);
  const [offlineNote, setOfflineNote] = useState("");
  const [selectedBill, setSelectedBill] = useState<Id<"maintenance"> | null>(null);

  const [genForm, setGenForm] = useState({
    dueDate: "",
    defaultAmount: "2500",
  });

  const me = useQuery(api.users.getMe);
  const bills = useQuery(
    api.maintenance.listBySocietyMonth,
    me?.societyId ? { societyId: me.societyId, month } : "skip",
  );
  const summary = useQuery(
    api.maintenance.getSocietyMaintenanceSummary,
    me?.societyId ? { societyId: me.societyId, month } : "skip",
  );
  const units = useQuery(
    api.units.listBySociety,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const generateBills = useMutation(api.maintenance.generateMonthlyBills);
  const markPaid = useMutation(api.maintenance.markPaidOffline);

  async function handleGenerate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      const result = await generateBills({
        societyId: me.societyId,
        month,
        dueDate: new Date(genForm.dueDate).getTime(),
        defaultAmount: parseFloat(genForm.defaultAmount),
      });
      toast({ title: `Generated ${result.created} bills for ${result.total} units` });
      setGenerateOpen(false);
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  async function handleMarkPaid(billId: Id<"maintenance">) {
    try {
      await markPaid({ maintenanceId: billId, note: offlineNote || undefined });
      toast({ title: "Marked as paid" });
      setSelectedBill(null);
      setOfflineNote("");
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  const unitMap = Object.fromEntries(units?.map((u) => [u._id, u]) ?? []);

  return (
    <div>
      <TopBar title="Maintenance" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Input
              type="month"
              value={month}
              onChange={(e) => setMonth(e.target.value)}
              className="w-44"
            />
          </div>
          <Dialog open={generateOpen} onOpenChange={setGenerateOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={16} />
                Generate Bills
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Generate Monthly Bills — {formatMonth(month)}</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleGenerate} className="space-y-4">
                <div>
                  <Label>Due Date *</Label>
                  <Input
                    type="date"
                    value={genForm.dueDate}
                    onChange={(e) => setGenForm({ ...genForm, dueDate: e.target.value })}
                    required
                  />
                </div>
                <div>
                  <Label>Default Amount (₹) *</Label>
                  <Input
                    type="number"
                    value={genForm.defaultAmount}
                    onChange={(e) => setGenForm({ ...genForm, defaultAmount: e.target.value })}
                    min="0"
                    required
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Units with custom amount set will use their own amount.
                  </p>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setGenerateOpen(false)}>Cancel</Button>
                  <Button type="submit">Generate</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {summary && (
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
            {[
              { label: "Total Bills", value: summary.total, color: "text-gray-900" },
              { label: "Paid", value: summary.paid, color: "text-green-600" },
              { label: "Pending", value: summary.pending, color: "text-yellow-600" },
              { label: "Overdue", value: summary.overdue, color: "text-red-600" },
            ].map((s) => (
              <Card key={s.label}>
                <CardContent className="p-4 text-center">
                  <p className={`text-2xl font-bold ${s.color}`}>{s.value}</p>
                  <p className="text-xs text-muted-foreground mt-1">{s.label}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b bg-gray-50">
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Unit</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Amount</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Due Date</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Paid On</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {bills?.map((bill) => {
                    const unit = unitMap[bill.unitId];
                    return (
                      <tr key={bill._id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-4 py-3 font-medium text-sm">
                          {unit ? `${unit.block ? unit.block + "-" : ""}${unit.unitNumber}` : bill.unitId}
                        </td>
                        <td className="px-4 py-3 text-sm">{formatCurrency(bill.amount)}</td>
                        <td className="px-4 py-3 text-sm">{formatDate(bill.dueDate)}</td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(bill.status)}`}>
                            {bill.status}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {bill.paidOn ? formatDate(bill.paidOn) : "—"}
                          {bill.paidOffline && " (offline)"}
                        </td>
                        <td className="px-4 py-3">
                          {bill.status !== "paid" && (
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => setSelectedBill(bill._id)}
                            >
                              <Check size={14} />
                              Mark Paid
                            </Button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!bills?.length && (
                <div className="text-center py-12">
                  <IndianRupee size={40} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No bills generated for {formatMonth(month)}</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedBill} onOpenChange={() => setSelectedBill(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Mark as Paid (Offline)</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Note (optional)</Label>
              <Input
                value={offlineNote}
                onChange={(e) => setOfflineNote(e.target.value)}
                placeholder="e.g. Cash received, Cheque #12345"
              />
            </div>
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setSelectedBill(null)}>Cancel</Button>
              <Button onClick={() => selectedBill && handleMarkPaid(selectedBill)}>Confirm</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
