"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime, getStatusColor, getPriorityColor } from "@/lib/utils";
import { Plus, MessageSquare } from "lucide-react";

type Category = "plumbing"|"electrical"|"security"|"cleanliness"|"noise"|"parking"|"other";
type Priority = "low"|"medium"|"high"|"urgent";

export default function MyComplaintsPage() {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const [selected, setSelected] = useState<Id<"complaints"> | null>(null);
  const [comment, setComment] = useState("");
  const [form, setForm] = useState({
    category: "other" as Category,
    priority: "medium" as Priority,
    title: "",
    description: "",
  });

  const me = useQuery(api.users.getMe);
  const complaints = useQuery(api.complaints.listMine);
  const selectedComplaint = useQuery(api.complaints.get, selected ? { complaintId: selected } : "skip");
  const comments = useQuery(api.complaints.getComments, selected ? { complaintId: selected } : "skip");
  const fileComplaint = useMutation(api.complaints.file);
  const addComment = useMutation(api.complaints.addComment);

  async function handleFile(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) {
      toast({ title: "You need to be assigned to a society first", variant: "destructive" });
      return;
    }
    try {
      await fileComplaint({
        societyId: me.societyId,
        category: form.category,
        priority: form.priority,
        title: form.title,
        description: form.description,
        attachments: [],
      });
      toast({ title: "Complaint filed successfully" });
      setOpen(false);
      setForm({ category: "other", priority: "medium", title: "", description: "" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  async function handleAddComment() {
    if (!selected || !comment.trim()) return;
    try {
      await addComment({ complaintId: selected, text: comment.trim() });
      setComment("");
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="My Complaints" />
      <div className="p-6">
        <div className="flex justify-end mb-6">
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button><Plus size={16} />File Complaint</Button>
            </DialogTrigger>
            <DialogContent className="max-w-lg">
              <DialogHeader><DialogTitle>File a Complaint</DialogTitle></DialogHeader>
              <form onSubmit={handleFile} className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div><Label>Category</Label>
                    <Select value={form.category} onValueChange={v => setForm({...form, category: v as Category})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        {["plumbing","electrical","security","cleanliness","noise","parking","other"].map(c => (
                          <SelectItem key={c} value={c}>{c.charAt(0).toUpperCase()+c.slice(1)}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div><Label>Priority</Label>
                    <Select value={form.priority} onValueChange={v => setForm({...form, priority: v as Priority})}>
                      <SelectTrigger><SelectValue /></SelectTrigger>
                      <SelectContent>
                        <SelectItem value="low">Low</SelectItem>
                        <SelectItem value="medium">Medium</SelectItem>
                        <SelectItem value="high">High</SelectItem>
                        <SelectItem value="urgent">Urgent</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div><Label>Title *</Label><Input value={form.title} onChange={e => setForm({...form, title: e.target.value})} placeholder="Brief summary of the issue" required /></div>
                <div><Label>Description *</Label><Textarea value={form.description} onChange={e => setForm({...form, description: e.target.value})} rows={4} placeholder="Describe the issue in detail" required /></div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>Cancel</Button>
                  <Button type="submit">Submit Complaint</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        <div className="space-y-3">
          {complaints?.map(c => (
            <Card key={c._id} className="cursor-pointer hover:shadow-md transition-shadow" onClick={() => setSelected(c._id)}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getPriorityColor(c.priority)}`}>{c.priority}</span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(c.status)}`}>{c.status.replace("_"," ")}</span>
                    </div>
                    <p className="font-medium">{c.title}</p>
                    <p className="text-xs text-muted-foreground mt-0.5 capitalize">{c.category}</p>
                  </div>
                  <span className="text-xs text-muted-foreground">{formatDateTime(c.createdAt)}</span>
                </div>
              </CardContent>
            </Card>
          ))}
          {!complaints?.length && (
            <div className="text-center py-20">
              <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No complaints filed yet</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader><DialogTitle>{selectedComplaint?.title}</DialogTitle></DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getPriorityColor(selectedComplaint.priority)}`}>{selectedComplaint.priority}</span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(selectedComplaint.status)}`}>{selectedComplaint.status.replace("_"," ")}</span>
              </div>
              <p className="text-sm text-gray-700">{selectedComplaint.description}</p>
              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-3">Comments</p>
                <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                  {comments?.map(c => (
                    <div key={c._id} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm">{c.text}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDateTime(c.createdAt)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Input value={comment} onChange={e => setComment(e.target.value)} placeholder="Add a comment..." />
                  <Button onClick={handleAddComment} disabled={!comment.trim()}>Send</Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
