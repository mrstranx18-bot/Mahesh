"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { User, Bell } from "lucide-react";

const LANGUAGES = [
  { code: "en", label: "English" },
  { code: "hi", label: "हिन्दी" },
  { code: "mr", label: "मराठी" },
  { code: "ta", label: "தமிழ்" },
  { code: "te", label: "తెలుగు" },
  { code: "kn", label: "ಕನ್ನಡ" },
  { code: "gu", label: "ગુજરાતી" },
  { code: "bn", label: "বাংলা" },
];

export default function ProfilePage() {
  const { toast } = useToast();
  const me = useQuery(api.users.getMe);
  const prefs = useQuery(api.notifications.getPreferences);
  const updateProfile = useMutation(api.users.updateProfile);
  const savePrefs = useMutation(api.notifications.savePreferences);

  const [form, setForm] = useState({ name: "", phone: "", lang: "en" });
  const [notifPrefs, setNotifPrefs] = useState({ whatsapp: true, sms: true, email: true });
  const [initialized, setInitialized] = useState(false);

  if (me && !initialized) {
    setForm({ name: me.name, phone: me.phone ?? "", lang: me.preferredLanguage });
    setInitialized(true);
  }

  if (prefs && !initialized) {
    setNotifPrefs({
      whatsapp: prefs.whatsappEnabled,
      sms: prefs.smsEnabled,
      email: prefs.emailEnabled,
    });
  }

  async function handleProfileSave(e: React.FormEvent) {
    e.preventDefault();
    try {
      await updateProfile({
        name: form.name,
        phone: form.phone || undefined,
        preferredLanguage: form.lang,
      });
      toast({ title: "Profile updated" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  async function handlePrefSave() {
    try {
      await savePrefs({
        whatsappEnabled: notifPrefs.whatsapp,
        smsEnabled: notifPrefs.sms,
        emailEnabled: notifPrefs.email,
      });
      toast({ title: "Preferences saved" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="My Profile" />
      <div className="p-6 max-w-2xl space-y-6">
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <User size={18} />
              Personal Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleProfileSave} className="space-y-4">
              <div>
                <Label>Full Name</Label>
                <Input value={form.name} onChange={e => setForm({...form, name: e.target.value})} />
              </div>
              <div>
                <Label>Phone Number</Label>
                <Input value={form.phone} onChange={e => setForm({...form, phone: e.target.value})} placeholder="+91 98765 43210" />
              </div>
              <div>
                <Label>Email</Label>
                <Input value={me?.email ?? ""} disabled className="bg-gray-50" />
              </div>
              <div>
                <Label>Preferred Language</Label>
                <Select value={form.lang} onValueChange={v => setForm({...form, lang: v})}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {LANGUAGES.map(l => (
                      <SelectItem key={l.code} value={l.code}>{l.label}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div>
                <Label>Role</Label>
                <Input value={me?.role?.replace("_", " ") ?? ""} disabled className="bg-gray-50 capitalize" />
              </div>
              <Button type="submit">Save Profile</Button>
            </form>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Bell size={18} />
              Notification Preferences
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm text-muted-foreground mb-4">
              Critical notifications (OTP, payment receipts) are always sent regardless of these settings.
            </p>
            <div className="space-y-3">
              {[
                { key: "whatsapp", label: "WhatsApp Messages", desc: "Complaints, bills, announcements via WhatsApp" },
                { key: "sms", label: "SMS", desc: "Important alerts via SMS" },
                { key: "email", label: "Email", desc: "Receipts and summaries via email" },
              ].map(({ key, label, desc }) => (
                <label key={key} className="flex items-center justify-between p-3 rounded-lg border cursor-pointer hover:bg-gray-50">
                  <div>
                    <p className="text-sm font-medium">{label}</p>
                    <p className="text-xs text-muted-foreground">{desc}</p>
                  </div>
                  <input
                    type="checkbox"
                    checked={notifPrefs[key as keyof typeof notifPrefs]}
                    onChange={e => setNotifPrefs({...notifPrefs, [key]: e.target.checked})}
                    className="w-4 h-4 rounded"
                  />
                </label>
              ))}
            </div>
            <Button className="mt-4" onClick={handlePrefSave}>Save Preferences</Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
