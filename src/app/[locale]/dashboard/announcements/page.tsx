"use client";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { Pin, Megaphone } from "lucide-react";
import { formatDateTime } from "@/lib/utils";

const CAT_COLORS: Record<string, string> = { urgent:"bg-red-100 text-red-800", events:"bg-blue-100 text-blue-800", maintenance:"bg-yellow-100 text-yellow-800", general:"bg-gray-100 text-gray-800" };

export default function AnnouncementsPage() {
  const me = useQuery(api.users.getMe);
  const announcements = useQuery(api.announcements.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  return (
    <div>
      <TopBar title="Announcements" />
      <div className="p-6 space-y-3">
        {announcements?.map(ann => (
          <Card key={ann._id} className={ann.pinned ? "border-blue-200 bg-blue-50" : ""}>
            <CardContent className="p-4">
              <div className="flex items-center gap-2 mb-2">
                {ann.pinned && <Pin size={14} className="text-blue-600" />}
                <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${CAT_COLORS[ann.category] ?? "bg-gray-100"}`}>{ann.category}</span>
                <span className="text-xs text-muted-foreground ml-auto">{formatDateTime(ann.createdAt)}</span>
              </div>
              <p className="font-semibold">{ann.title}</p>
              <p className="text-sm text-gray-700 mt-1 leading-relaxed">{ann.body}</p>
            </CardContent>
          </Card>
        ))}
        {!announcements?.length && (<div className="text-center py-20"><Megaphone size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500">No announcements yet</p></div>)}
      </div>
    </div>
  );
}
