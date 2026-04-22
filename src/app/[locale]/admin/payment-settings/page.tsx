"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { encryptKey } from "@/lib/utils";
import { Shield, CreditCard } from "lucide-react";

export default function PaymentSettingsPage() {
  const { toast } = useToast();
  const [form, setForm] = useState({ keyId: "", keySecret: "", webhookSecret: "", enabled: true });

  const me = useQuery(api.users.getMe);
  const config = useQuery(
    api.payments.getPaymentConfig,
    me?.societyId ? { societyId: me.societyId } : "skip",
  );
  const saveConfig = useMutation(api.payments.savePaymentConfig);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!me?.societyId) return;
    if (!form.keyId || !form.keySecret || !form.webhookSecret) {
      toast({ title: "All fields required", variant: "destructive" });
      return;
    }
    try {
      const encrypted = encryptKey(form.keySecret);
      await saveConfig({
        societyId: me.societyId,
        razorpayKeyId: form.keyId,
        razorpayKeySecretEncrypted: encrypted,
        webhookSecret: form.webhookSecret,
        enabled: form.enabled,
      });
      toast({ title: "Payment settings saved" });
      setForm({ keyId: "", keySecret: "", webhookSecret: "", enabled: true });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Payment Settings" />
      <div className="p-6 max-w-2xl">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <CreditCard size={20} />
              Current Status
            </CardTitle>
          </CardHeader>
          <CardContent>
            {config ? (
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Online Payments</span>
                  <span className={`text-sm font-medium ${config.enabled ? "text-green-600" : "text-red-600"}`}>
                    {config.enabled ? "Enabled" : "Disabled"}
                  </span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-sm text-gray-600">Razorpay Key ID</span>
                  <span className="text-sm font-mono text-gray-700">{config.razorpayKeyId}</span>
                </div>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No payment configuration set up yet.</p>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Configure Razorpay</CardTitle>
            <CardDescription>
              Enter your Razorpay API credentials. The key secret is encrypted before storage.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <Label>Razorpay Key ID *</Label>
                <Input
                  value={form.keyId}
                  onChange={e => setForm({...form, keyId: e.target.value})}
                  placeholder="rzp_live_xxxxxxxxxxxx"
                  className="font-mono"
                />
              </div>
              <div>
                <Label>Razorpay Key Secret *</Label>
                <Input
                  type="password"
                  value={form.keySecret}
                  onChange={e => setForm({...form, keySecret: e.target.value})}
                  placeholder="Your Razorpay key secret"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1 flex items-center gap-1">
                  <Shield size={12} />
                  Encrypted before saving. Never stored in plain text.
                </p>
              </div>
              <div>
                <Label>Webhook Secret *</Label>
                <Input
                  type="password"
                  value={form.webhookSecret}
                  onChange={e => setForm({...form, webhookSecret: e.target.value})}
                  placeholder="Webhook secret from Razorpay dashboard"
                  className="font-mono"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Set webhook URL in Razorpay dashboard: <code className="bg-gray-100 px-1 rounded text-xs">your-domain.com/api/razorpay/webhook</code>
                </p>
              </div>
              <label className="flex items-center gap-2 text-sm cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.enabled}
                  onChange={e => setForm({...form, enabled: e.target.checked})}
                  className="rounded"
                />
                Enable online payments for this society
              </label>
              <Button type="submit" className="w-full">Save Payment Settings</Button>
            </form>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
