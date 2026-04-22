"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Home } from "lucide-react";
import { formatCurrency } from "@/lib/utils";

export default function UnitsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ unitNumber: "", block: "", floor: "0", type: "", area: "", maintenance: "" });

  const me = useQuery(api.users.getMe);
  const units = useQuery(api.units.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const createUnit = useMutation(api.units.create);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await createUnit({
        societyId: me.societyId,
        unitNumber: form.unitNumber,
        block: form.block || undefined,
        floor: parseInt(form.floor),
        type: form.type || undefined,
        area: form.area ? parseFloat(form.area) : undefined,
        monthlyMaintenanceAmount: form.maintenance ? parseFloat(form.maintenance) : undefined,
      });
      toast({ title: "Unit added" });
      setOpen(false);
      setForm({ unitNumber: "", block: "", floor: "0", type: "", area: "", maintenance: "" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Units" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />Add Unit</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Unit</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Unit Number *</Label><Input value={form.unitNumber} onChange={e => setForm({...form, unitNumber: e.target.value})} placeholder="A-101" required /></div>
                  <div><Label>Block</Label><Input value={form.block} onChange={e => setForm({...form, block: e.target.value})} placeholder="A" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Floor *</Label><Input type="number" value={form.floor} onChange={e => setForm({...form, floor: e.target.value})} min="0" required /></div>
                  <div><Label>Type</Label><Input value={form.type} onChange={e => setForm({...form, type: e.target.value})} placeholder="2BHK" /></div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Area (sq ft)</Label><Input type="number" value={form.area} onChange={e => setForm({...form, area: e.target.value})} /></div>
                  <div><Label>Monthly Maintenance (₹)</Label><Input type="number" value={form.maintenance} onChange={e => setForm({...form, maintenance: e.target.value})} /></div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Unit</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {units?.map(unit => (
            <Card key={unit._id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-bold text-lg">{unit.block ? `${unit.block}-` : ""}{unit.unitNumber}</p>
                    <p className="text-sm text-muted-foreground">Floor {unit.floor}{unit.type ? ` · ${unit.type}` : ""}</p>
                  </div>
                  <Home size={20} className="text-blue-400" />
                </div>
                {unit.area && <p className="text-xs text-muted-foreground">{unit.area} sq ft</p>}
                {unit.monthlyMaintenanceAmount && (
                  <p className="text-xs text-green-600 mt-1">{formatCurrency(unit.monthlyMaintenanceAmount)}/month</p>
                )}
                <p className="text-xs text-muted-foreground mt-2">
                  {unit.ownerId ? "Owner assigned" : "No owner"}
                  {unit.tenantIds.length > 0 ? ` · ${unit.tenantIds.length} tenant(s)` : ""}
                </p>
              </CardContent>
            </Card>
          ))}
          {!units?.length && (
            <div className="col-span-3 text-center py-20">
              <Home size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No units added yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
