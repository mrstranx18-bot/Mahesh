"use client";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { Phone } from "lucide-react";

const EMOJIS: Record<string, string> = { fire:"🔥",police:"🚓",ambulance:"🚑",security:"🛡️",electrician:"⚡",plumber:"🔧",hospital:"🏥",other:"📞" };

export default function EmergencyPage() {
  const me = useQuery(api.users.getMe);
  const contacts = useQuery(api.emergencyContacts.listBySociety, me?.societyId ? { societyId: me.societyId } : "skip");
  return (
    <div>
      <TopBar title="Emergency Contacts" />
      <div className="p-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {contacts?.map(c => (
          <Card key={c._id} className="hover:shadow-md transition-shadow">
            <CardContent className="p-4">
              <div className="text-3xl mb-2">{EMOJIS[c.category] ?? "📞"}</div>
              <p className="font-semibold">{c.name}</p>
              <p className="text-sm text-muted-foreground">{c.role}</p>
              <a href={`tel:${c.phone}`} className="flex items-center gap-2 mt-3 bg-red-50 text-red-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-red-100 transition-colors">
                <Phone size={16} />Call {c.phone}
              </a>
            </CardContent>
          </Card>
        ))}
        {!contacts?.length && (<div className="col-span-3 text-center py-20"><Phone size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500">No emergency contacts available</p></div>)}
      </div>
    </div>
  );
}
