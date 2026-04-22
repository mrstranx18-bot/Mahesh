"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, HelpCircle } from "lucide-react";

type FaqCategory = "rules" | "amenities" | "payments" | "policies" | "general";

export default function FAQsAdminPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ category: "general" as FaqCategory, question: "", answer: "", order: "1" });

  const me = useQuery(api.users.getMe);
  const faqs = useQuery(api.faqs.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  const create = useMutation(api.faqs.create);
  const remove = useMutation(api.faqs.remove);

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    try {
      await create({
        societyId: me.societyId,
        category: form.category,
        question: form.question,
        answer: form.answer,
        order: parseInt(form.order),
      });
      toast({ title: "FAQ created" });
      setOpen(false);
      setForm({ category: "general", question: "", answer: "", order: "1" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="FAQs" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />Add FAQ</Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader><DialogTitle>Add FAQ</DialogTitle></DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div><Label>Category</Label>
                  <Select value={form.category} onValueChange={v => setForm({...form, category: v as FaqCategory})}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="rules">Rules</SelectItem>
                      <SelectItem value="amenities">Amenities</SelectItem>
                      <SelectItem value="payments">Payments</SelectItem>
                      <SelectItem value="policies">Policies</SelectItem>
                      <SelectItem value="general">General</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div><Label>Question *</Label><Input value={form.question} onChange={e => setForm({...form, question: e.target.value})} required /></div>
                <div><Label>Answer *</Label><Textarea value={form.answer} onChange={e => setForm({...form, answer: e.target.value})} rows={4} required /></div>
                <div><Label>Order</Label><Input type="number" value={form.order} onChange={e => setForm({...form, order: e.target.value})} min="1" /></div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Add</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {faqs?.map(faq => (
            <Card key={faq._id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <span className="text-xs bg-gray-100 text-gray-600 px-2 py-0.5 rounded-full">{faq.category}</span>
                    <p className="font-medium mt-1">{faq.question}</p>
                    <p className="text-sm text-muted-foreground mt-1">{faq.answer}</p>
                  </div>
                  <Button size="sm" variant="ghost" className="text-red-500 ml-4"
                    onClick={() => remove({ faqId: faq._id }).then(() => toast({ title: "Deleted" }))}>
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
          {!faqs?.length && (
            <div className="text-center py-20">
              <HelpCircle size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No FAQs yet</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
