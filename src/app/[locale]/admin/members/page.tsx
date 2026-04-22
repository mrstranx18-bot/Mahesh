"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Users } from "lucide-react";

export default function MembersPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ email: "", role: "owner" as "owner" | "tenant" | "society_admin", unitId: "" });

  const me = useQuery(api.users.getMe);
  const members = useQuery(api.users.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const units = useQuery(api.units.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const createInvitation = useMutation(api.invitations.create);

  async function handleInvite(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await createInvitation({
        email: form.email,
        role: form.role,
        societyId: me.societyId,
        unitId: form.unitId ? form.unitId as Id<"units"> : undefined,
      });
      toast({ title: `Invitation sent to ${form.email}` });
      setOpen(false);
      setForm({ email: "", role: "owner", unitId: "" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Members" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />Invite Member</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Invite Member</DialogTitle></DialogHeader>
              <form onSubmit={handleInvite} className="space-y-4">
                <div><Label>Email *</Label><Input type="email" value={form.email} onChange={e => setForm({...form, email: e.target.value})} required /></div>
                <div><Label>Role *</Label>
                  <Select value={form.role} onValueChange={v => setForm({...form, role: v as any})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="society_admin">Society Admin</SelectItem>
                      <SelectItem value="owner">Owner</SelectItem>
                      <SelectItem value="tenant">Tenant</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Unit (optional)</Label>
                  <Select value={form.unitId} onValueChange={v => setForm({...form, unitId: v})}>
                    <SelectTrigger><SelectValue placeholder="Select unit" /></SelectTrigger>
                    <SelectContent>
                      {units?.map(u => <SelectItem key={u._id} value={u._id}>{u.block ? `${u.block}-` : ""}{u.unitNumber}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Send Invitation</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <Card>
          <CardContent className="p-0">
            <table className="w-full">
              <thead><tr className="border-b bg-gray-50">
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Name</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Email</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Role</th>
                <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Status</th>
              </tr></thead>
              <tbody>
                {members?.map(m => (
                  <tr key={m._id} className="border-b border-gray-50">
                    <td className="px-4 py-3 font-medium text-sm">{m.name}</td>
                    <td className="px-4 py-3 text-sm text-muted-foreground">{m.email}</td>
                    <td className="px-4 py-3"><Badge variant="outline">{m.role.replace("_"," ")}</Badge></td>
                    <td className="px-4 py-3"><Badge variant={m.isActive ? "success" : "secondary"}>{m.isActive ? "Active" : "Inactive"}</Badge></td>
                  </tr>
                ))}
              </tbody>
            </table>
            {!members?.length && <div className="text-center py-12"><Users size={40} className="mx-auto text-gray-300 mb-3" /><p className="text-gray-500">No members yet</p></div>}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
