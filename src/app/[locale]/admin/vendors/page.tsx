"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Store, Star, Phone, ShieldCheck } from "lucide-react";
import { useMutation as useConvexMutation } from "convex/react";

const VENDOR_CATEGORIES = [
  "plumber","electrician","carpenter","cleaning","ac_repair",
  "pest_control","movers","cook","nanny","other"
] as const;

export default function VendorsAdminPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", category: "plumber", phone: "", services: "", notes: "" });

  const me = useQuery(api.users.getMe);
  const vendors = useQuery(api.vendors.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const create = useMutation(api.vendors.create);
  const update = useMutation(api.vendors.update);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await create({
        societyId: me.societyId,
        name: form.name,
        category: form.category as any,
        phone: form.phone,
        services: form.services.split(",").map(s => s.trim()).filter(Boolean),
        notes: form.notes || undefined,
      });
      toast({ title: "Vendor added" });
      setOpen(false);
      setForm({ name: "", category: "plumber", phone: "", services: "", notes: "" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Vendors" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />Add Vendor</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Vendor</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} required /></div>
                <div><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({...form, category: v})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {VENDOR_CATEGORIES.map(c => <SelectItem key={c} value={c}>{c.replace("_"," ")}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Phone *</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 98765 43210" required /></div>
                <div><Label>Services (comma-separated)</Label><Input value={form.services} onChange={e => setForm({...form, services: e.target.value})} placeholder="Pipe fitting, Leak repair" /></div>
                <div><Label>Notes</Label><Input value={form.notes} onChange={e => setForm({...form, notes: e.target.value})} /></div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Vendor</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors?.map(vendor => (
            <Card key={vendor._id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold">{vendor.name}</p>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{vendor.category.replace("_"," ")}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {vendor.verified && <ShieldCheck size={16} className="text-green-500" />}
                    <div className="flex items-center gap-0.5 text-yellow-500">
                      <Star size={14} fill="currentColor" />
                      <span className="text-xs text-gray-700">{vendor.avgRating.toFixed(1)}</span>
                    </div>
                  </div>
                </div>
                <a href={`tel:${vendor.phone}`} className="flex items-center gap-1 text-blue-600 text-sm hover:underline mb-2">
                  <Phone size={14} />{vendor.phone}
                </a>
                {vendor.services.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {vendor.services.slice(0,3).map(s => (
                      <span key={s} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{s}</span>
                    ))}
                  </div>
                )}
                <div className="flex gap-2 mt-3">
                  <Button size="sm" variant="outline" className="flex-1"
                    onClick={() => update({ vendorId: vendor._id, verified: !vendor.verified }).then(() => toast({ title: "Updated" }))}>
                    {vendor.verified ? "Unverify" : "Verify"}
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!vendors?.length && (
            <div className="col-span-3 text-center py-20">
              <Store size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No vendors added yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
