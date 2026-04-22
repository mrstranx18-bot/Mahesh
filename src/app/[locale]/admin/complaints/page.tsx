"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { formatDateTime, getStatusColor, getPriorityColor } from "@/lib/utils";
import { MessageSquare } from "lucide-react";

type Status = "open" | "in_progress" | "resolved" | "closed";

export default function AdminComplaintsPage() {
  const { toast } = useToast();
  const [statusFilter, setStatusFilter] = useState<Status | "all">("all");
  const [selected, setSelected] = useState<Id<"complaints"> | null>(null);
  const [newStatus, setNewStatus] = useState<Status>("in_progress");
  const [comment, setComment] = useState("");

  const me = useQuery(api.users.getMe);
  const complaints = useQuery(
    api.complaints.listBySociety,
    me?.societyId
      ? { societyId: me.societyId, status: statusFilter !== "all" ? statusFilter : undefined }
      : "skip",
  );
  const members = useQuery(
    api.users.listBySociety,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const selectedComplaint = useQuery(
    api.complaints.get,
    selected ? { complaintId: selected } : "skip",
  );
  const comments = useQuery(
    api.complaints.getComments,
    selected ? { complaintId: selected } : "skip",
  );
  const updateStatus = useMutation(api.complaints.updateStatus);
  const addComment = useMutation(api.complaints.addComment);

  async function handleUpdateStatus() {
    if (!selected) return;
    try {
      await updateStatus({ complaintId: selected, status: newStatus });
      toast({ title: "Status updated" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  async function handleAddComment() {
    if (!selected || !comment.trim()) return;
    try {
      await addComment({ complaintId: selected, text: comment.trim() });
      setComment("");
      toast({ title: "Comment added" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Complaints" />
      <div className="p-6">
        <div className="flex gap-3 mb-6">
          {(["all", "open", "in_progress", "resolved", "closed"] as const).map((s) => (
            <button
              key={s}
              onClick={() => setStatusFilter(s)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${statusFilter === s ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"}`}
            >
              {s === "all" ? "All" : s === "in_progress" ? "In Progress" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        <div className="space-y-3">
          {complaints?.map((c) => (
            <Card
              key={c._id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => {
                setSelected(c._id);
                setNewStatus(c.status as Status);
              }}
            >
              <CardContent className="p-4">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getPriorityColor(c.priority)}`}>
                        {c.priority}
                      </span>
                      <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(c.status)}`}>
                        {c.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-muted-foreground capitalize">{c.category}</span>
                    </div>
                    <p className="font-medium">{c.title}</p>
                    <p className="text-sm text-muted-foreground mt-0.5 line-clamp-1">{c.description}</p>
                  </div>
                  <span className="text-xs text-muted-foreground ml-4 whitespace-nowrap">
                    {formatDateTime(c.createdAt)}
                  </span>
                </div>
              </CardContent>
            </Card>
          ))}
          {!complaints?.length && (
            <div className="text-center py-20">
              <MessageSquare size={48} className="mx-auto text-gray-300 mb-4" />
              <p className="text-gray-500">No complaints found</p>
            </div>
          )}
        </div>
      </div>

      <Dialog open={!!selected} onOpenChange={() => setSelected(null)}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>{selectedComplaint?.title}</DialogTitle>
          </DialogHeader>
          {selectedComplaint && (
            <div className="space-y-4">
              <div className="flex gap-2">
                <span className={`text-xs px-2 py-0.5 rounded-full border font-medium ${getPriorityColor(selectedComplaint.priority)}`}>
                  {selectedComplaint.priority}
                </span>
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${getStatusColor(selectedComplaint.status)}`}>
                  {selectedComplaint.status.replace("_", " ")}
                </span>
              </div>
              <p className="text-sm text-gray-700">{selectedComplaint.description}</p>

              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-2">Update Status</p>
                <div className="flex gap-2">
                  <Select value={newStatus} onValueChange={(v) => setNewStatus(v as Status)}>
                    <SelectTrigger className="flex-1">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="open">Open</SelectItem>
                      <SelectItem value="in_progress">In Progress</SelectItem>
                      <SelectItem value="resolved">Resolved</SelectItem>
                      <SelectItem value="closed">Closed</SelectItem>
                    </SelectContent>
                  </Select>
                  <Button onClick={handleUpdateStatus}>Update</Button>
                </div>
              </div>

              <div className="border-t pt-4">
                <p className="text-sm font-medium mb-3">Comments ({comments?.length ?? 0})</p>
                <div className="space-y-2 mb-3 max-h-40 overflow-y-auto">
                  {comments?.map((c) => (
                    <div key={c._id} className="bg-gray-50 rounded-lg p-3">
                      <p className="text-sm">{c.text}</p>
                      <p className="text-xs text-muted-foreground mt-1">{formatDateTime(c.createdAt)}</p>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2">
                  <Textarea
                    value={comment}
                    onChange={(e) => setComment(e.target.value)}
                    placeholder="Add a comment..."
                    rows={2}
                    className="flex-1"
                  />
                  <Button onClick={handleAddComment} disabled={!comment.trim()}>
                    Send
                  </Button>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
