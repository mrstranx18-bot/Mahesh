"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Pin, Megaphone } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

type Category = "urgent" | "events" | "maintenance" | "general";

const categoryColors: Record<Category, string> = {
  urgent: "bg-red-100 text-red-800",
  events: "bg-blue-100 text-blue-800",
  maintenance: "bg-yellow-100 text-yellow-800",
  general: "bg-gray-100 text-gray-800",
};

export default function AnnouncementsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    title: "",
    body: "",
    category: "general" as Category,
    pinned: false,
    pushViaWhatsapp: false,
    pushViaSms: false,
  });

  const me = useQuery(api.users.getMe);
  const announcements = useQuery(
    api.announcements.listBySociety,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const create = useMutation(api.announcements.create);
  const remove = useMutation(api.announcements.remove);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await create({
        societyId: me.societyId,
        title: form.title,
        body: form.body,
        category: form.category,
        pinned: form.pinned,
        pushViaWhatsapp: form.pushViaWhatsapp,
        pushViaSms: form.pushViaSms,
      });
      toast({ title: "Announcement posted" });
      setOpen(false);
      setForm({ title: "", body: "", category: "general", pinned: false, pushViaWhatsapp: false, pushViaSms: false });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Announcements" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />New Announcement</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>New Announcement</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} required /></div>
                <div><Label>Body *</Label><Textarea value={form.body} onChange={e => setForm({...form, body: e.target.value})} rows={4} required /></div>
                <div><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({...form, category: v as Category})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="urgent">🔴 Urgent</SelectItem>
                      <SelectItem value="events">📅 Events</SelectItem>
                      <SelectItem value="maintenance">🔧 Maintenance</SelectItem>
                      <SelectItem value="general">📋 General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form.pinned} onChange={e => setForm({...form, pinned: e.target.checked})} className="rounded" />
                    Pin announcement
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form.pushViaWhatsapp} onChange={e => setForm({...form, pushViaWhatsapp: e.target.checked})} className="rounded" />
                    Push via WhatsApp
                  </label>
                  <label className="flex items-center gap-2 text-sm cursor-pointer">
                    <input type="checkbox" checked={form.pushViaSms} onChange={e => setForm({...form, pushViaSms: e.target.checked})} className="rounded" />
                    Push via SMS
                  </label>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Post</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {announcements?.map(ann => (
            <Card key={ann._id} className="hover:shadow-sm transition-shadow">
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      {ann.pinned && <Pin size={14} className="text-blue-500" />}
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${categoryColors[ann.category as Category]}`}>
                        {ann.category}
                      </span>
                      {ann.pushViaWhatsapp && <span className="text-xs text-green-600">WhatsApp</span>}
                      {ann.pushViaSms && <span className="text-xs text-blue-600">SMS</span>}
                    </div>
                    <p className="font-semibold">{ann.title}</p>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-2">{ann.body}</p>
                    <p className="text-xs text-muted-foreground mt-2">{formatDateTime(ann.createdAt)}</p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    className="text-red-500 hover:text-red-700 ml-4"
                    onClick={() => remove({ announcementId: ann._id }).then(() => toast({ title: "Deleted" }))}
                  >
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!announcements?.length && (
            <div className="text-center py-20">
              <Megaphone size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No announcements yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
