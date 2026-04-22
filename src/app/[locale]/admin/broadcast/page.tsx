"use client";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Send } from "lucide-react";

export default function BroadcastPage() {
  const { toast } = useToast();
  const [channel, setChannel] = useState("whatsapp");
  const [message, setMessage] = useState("");

  const me = useQuery(api.users.getMe);

  async function handleSend(e: React.FormEvent) {
    e.preventDefault();
    toast({ title: "Broadcast queued", description: `Message will be sent via ${channel} to all society members.` });
    setMessage("");
  }

  return (
    <div>
      <TopBar title="Broadcast Message" />
      <div className="p-6 max-w-2xl">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2"><Send size={18} />Send Broadcast</CardTitle>
            <CardDescription>Send a one-off message to all members of your society. Use responsibly.</CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSend} className="space-y-4">
              <div><Label>Channel</Label>
                <Select value={channel} onValueChange={setChannel}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="whatsapp">WhatsApp</SelectItem>
                    <SelectItem value="sms">SMS</SelectItem>
                    <SelectItem value="both">WhatsApp + SMS</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div><Label>Message *</Label>
                <Textarea value={message} onChange={e => setMessage(e.target.value)} rows={5} placeholder="Type your message..." required />
                <p className="text-xs text-muted-foreground mt-1">{message.length} chars</p>
              </div>
              <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-3 text-xs text-yellow-800">
                ⚠️ This will send a message to ALL active members. WhatsApp messages must use pre-approved MSG91 templates.
              </div>
              <Button type="submit" className="w-full" disabled={!message.trim()}>
                <Send size={16} />Send to All Members
              </Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
