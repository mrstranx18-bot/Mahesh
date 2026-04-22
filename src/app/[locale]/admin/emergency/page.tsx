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
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Phone } from "lucide-react";

type ContactCategory = "fire"|"police"|"ambulance"|"security"|"electrician"|"plumber"|"hospital"|"other";

const categoryEmojis: Record<ContactCategory, string> = {
  fire: "🔥", police: "🚓", ambulance: "🚑", security: "🛡️",
  electrician: "⚡", plumber: "🔧", hospital: "🏥", other: "📞",
};

export default function EmergencyAdminPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ name: "", role: "", phone: "", category: "other" as ContactCategory, order: "99" });

  const me = useQuery(api.users.getMe);
  const contacts = useQuery(api.emergencyContacts.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const create = useMutation(api.emergencyContacts.create);
  const remove = useMutation(api.emergencyContacts.remove);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await create({
        societyId: me.societyId,
        name: form.name,
        role: form.role,
        phone: form.phone,
        category: form.category,
        order: parseInt(form.order),
      });
      toast({ title: "Contact added" });
      setOpen(false);
      setForm({ name: "", role: "", phone: "", category: "other", order: "99" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Emergency Contacts" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />Add Contact</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add Emergency Contact</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({...form, category: v as ContactCategory})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {Object.keys(categoryEmojis).map(c => <SelectItem key={c} value={c}>{categoryEmojis[c as ContactCategory]} {c}</SelectItem>)}
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Name *</Label><Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} placeholder="Fire Station" required /></div>
                <div><Label>Role *</Label><Input value={form.role} onChange={e => setForm({...form, role: e.target.value})} placeholder="Fire Department" required /></div>
                <div><Label>Phone *</Label><Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 98765 43210" required /></div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Add Contact</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {contacts?.map(contact => (
            <Card key={contact._id} className="hover:shadow-md transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="text-2xl">{categoryEmojis[contact.category as ContactCategory]}</span>
                      <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{contact.category}</span>
                    </div>
                    <p className="font-semibold">{contact.name}</p>
                    <p className="text-sm text-muted-foreground">{contact.role}</p>
                    <a href={`tel:${contact.phone}`} className="flex items-center gap-1 text-blue-600 text-sm mt-2 hover:underline">
                      <Phone size={14} />{contact.phone}
                    </a>
                  </div>
                  <Button size="sm" variant="ghost" className="text-red-500"
                    onClick={() => remove({ contactId: contact._id }).then(() => toast({ title: "Removed" }))}>
                    ×
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!contacts?.length && (
            <div className="col-span-3 text-center py-20">
              <Phone size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No emergency contacts added</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
