"use client";

import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../../convex/_generated/api";
import { Id } from "../../../../../../convex/_generated/dataModel";
import { TopBar } from "@/components/layout/TopBar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { useParams, useRouter } from "next/navigation";
import { Building2, Users, Home, MessageSquare, CreditCard, ArrowLeft } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

export default function SocietyDetailPage() {
  const params = useParams();
  const locale = params.locale as string;
  const id = params.id as Id<"societies">;
  const router = useRouter();
  const { toast } = useToast();

  const society = useQuery(api.societies.get, { societyId: id });
  const stats = useQuery(api.societies.getSocietyStats, { societyId: id });
  const members = useQuery(api.users.listBySociety, { societyId: id });
  const updateSociety = useMutation(api.societies.update);

  async function toggleStatus() {
    if (!society) return;
    try {
      await updateSociety({
        societyId: id,
        status: society.status === "active" ? "inactive" : "active",
      });
      toast({ title: "Status updated" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  if (!society) {
    return (
      <div>
        <TopBar title="Society Details" />
        <div className="p-6">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-100 rounded w-48" />
            <div className="h-32 bg-gray-100 rounded" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <TopBar title={society.name} />
      <div className="p-6">
        <button
          onClick={() => router.push(`/${locale}/super-admin/societies`)}
          className="flex items-center gap-2 text-sm text-gray-600 hover:text-gray-900 mb-6"
        >
          <ArrowLeft size={16} />
          Back to Societies
        </button>

        <div className="flex items-start justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-gray-900">{society.name}</h2>
            <p className="text-gray-500">{society.address}, {society.city} {society.pincode}</p>
          </div>
          <div className="flex gap-2">
            <Badge variant={society.status === "active" ? "success" : "secondary"}>
              {society.status}
            </Badge>
            <Button variant="outline" size="sm" onClick={toggleStatus}>
              {society.status === "active" ? "Deactivate" : "Activate"}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          {[
            { label: "Total Units", value: stats?.totalUnits ?? 0, icon: <Home size={20} className="text-blue-500" /> },
            { label: "Members", value: stats?.totalMembers ?? 0, icon: <Users size={20} className="text-green-500" /> },
            { label: "Open Complaints", value: stats?.openComplaints ?? 0, icon: <MessageSquare size={20} className="text-orange-500" /> },
            { label: "Pending Bills", value: stats?.pendingMaintenance ?? 0, icon: <CreditCard size={20} className="text-red-500" /> },
          ].map((s) => (
            <Card key={s.label}>
              <CardContent className="p-4 flex items-center gap-3">
                {s.icon}
                <div>
                  <p className="text-2xl font-bold">{s.value}</p>
                  <p className="text-xs text-muted-foreground">{s.label}</p>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Members ({members?.length ?? 0})</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {members?.map((member) => (
                <div key={member._id} className="flex items-center justify-between py-2 border-b border-gray-50 last:border-0">
                  <div>
                    <p className="font-medium text-sm">{member.name}</p>
                    <p className="text-xs text-muted-foreground">{member.email}</p>
                  </div>
                  <Badge variant="outline" className="text-xs">{member.role.replace("_", " ")}</Badge>
                </div>
              ))}
              {!members?.length && (
                <p className="text-sm text-muted-foreground text-center py-4">No members yet</p>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
