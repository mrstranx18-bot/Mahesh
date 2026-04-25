"use client";

import { useState } from "react";
import {
  User, Building, Bell, Shield, CreditCard,
  Link as LinkIcon, Save, CheckCircle, ExternalLink, Unlink
} from "lucide-react";
import { mockUser, mockBusiness } from "@/lib/mock-data";
import Badge from "@/components/ui/Badge";

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "business", label: "Business", icon: Building },
  { id: "ai", label: "AI Settings", icon: Shield },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "billing", label: "Billing", icon: CreditCard },
];

export default function SettingsPage() {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [aiSettings, setAiSettings] = useState({
    autoReply: true,
    reviewGeneration: true,
    profileOptimization: true,
    spamDetection: true,
    tone: "professional",
    replyApproval: false,
    reviewApproval: true,
  });

  const handleSave = async () => {
    await new Promise((r) => setTimeout(r, 600));
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  const Toggle = ({ value, onChange }: { value: boolean; onChange: (v: boolean) => void }) => (
    <button
      onClick={() => onChange(!value)}
      className={`relative w-11 h-6 rounded-full transition-colors ${value ? "bg-blue-600" : "bg-gray-200"}`}
    >
      <div className={`absolute top-1 w-4 h-4 bg-white rounded-full shadow transition-transform ${value ? "translate-x-6" : "translate-x-1"}`} />
    </button>
  );

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-black text-gray-900">Settings</h1>
        <p className="text-gray-500 text-sm mt-1">Manage your account, business, and AI preferences</p>
      </div>

      <div className="flex gap-6 flex-col lg:flex-row">
        {/* Tab nav */}
        <div className="lg:w-56 flex-shrink-0">
          <nav className="bg-white rounded-2xl border border-gray-100 p-2 space-y-1">
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all text-left ${
                  activeTab === id ? "bg-blue-600 text-white" : "text-gray-600 hover:bg-gray-50"
                }`}
              >
                <Icon className="w-4 h-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1">
          {activeTab === "profile" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-6">Profile Settings</h2>
              <div className="flex items-center gap-5 mb-8">
                <div className="w-20 h-20 rounded-full bg-gradient-to-br from-blue-400 to-purple-500 flex items-center justify-center text-white font-black text-2xl">
                  A
                </div>
                <div>
                  <button className="text-sm text-blue-600 font-semibold hover:text-blue-700">Change Photo</button>
                  <p className="text-gray-400 text-xs mt-1">JPG or PNG, max 2MB</p>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Full Name", value: mockUser.name, type: "text" },
                  { label: "Email Address", value: mockUser.email, type: "email" },
                ].map(({ label, value, type }) => (
                  <div key={label}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                    <input
                      type={type}
                      defaultValue={value}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm"
                    />
                  </div>
                ))}
              </div>

              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Current Password</label>
                <input type="password" placeholder="••••••••" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm" />
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">New Password</label>
                <input type="password" placeholder="Min 8 characters" className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm" />
              </div>
            </div>
          )}

          {activeTab === "business" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-6">Business Settings</h2>

              {/* Google Connection */}
              <div className="bg-green-50 border border-green-200 rounded-2xl p-4 mb-6 flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-white border border-green-200 flex items-center justify-center flex-shrink-0">
                  <svg viewBox="0 0 24 24" className="w-5 h-5">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <p className="text-green-800 font-semibold text-sm">Google Business Profile Connected</p>
                  <p className="text-green-700 text-xs">{mockBusiness.name} · {mockBusiness.googlePlaceId}</p>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="success"><CheckCircle className="w-3 h-3 mr-0.5" /> Active</Badge>
                  <button className="text-red-500 hover:text-red-600 text-xs flex items-center gap-1">
                    <Unlink className="w-3.5 h-3.5" /> Disconnect
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {[
                  { label: "Business Name", value: mockBusiness.name },
                  { label: "Category", value: mockBusiness.category },
                  { label: "Phone", value: mockBusiness.phone },
                  { label: "Website", value: mockBusiness.website ?? "" },
                ].map(({ label, value }) => (
                  <div key={label}>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">{label}</label>
                    <input
                      type="text"
                      defaultValue={value}
                      className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm"
                    />
                  </div>
                ))}
              </div>
              <div className="mt-4">
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Business Address</label>
                <input
                  type="text"
                  defaultValue={mockBusiness.address}
                  className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm"
                />
              </div>
            </div>
          )}

          {activeTab === "ai" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-6">AI Automation Settings</h2>
              <div className="space-y-5">
                {[
                  { key: "autoReply", label: "Auto-Reply to Reviews", desc: "AI automatically replies to all new reviews" },
                  { key: "reviewGeneration", label: "Review Suggestion Generation", desc: "AI generates new review suggestions monthly" },
                  { key: "profileOptimization", label: "Profile Auto-Optimization", desc: "AI periodically analyzes and suggests profile improvements" },
                  { key: "spamDetection", label: "Spam Detection", desc: "AI flags and responds to suspicious reviews" },
                  { key: "replyApproval", label: "Require Reply Approval", desc: "Review AI replies before they are sent" },
                  { key: "reviewApproval", label: "Require Review Approval", desc: "Approve review suggestions before sharing with customers" },
                ].map(({ key, label, desc }) => (
                  <div key={key} className="flex items-center justify-between py-4 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="font-medium text-gray-900 text-sm">{label}</p>
                      <p className="text-gray-400 text-xs mt-0.5">{desc}</p>
                    </div>
                    <Toggle
                      value={aiSettings[key as keyof typeof aiSettings] as boolean}
                      onChange={(v) => setAiSettings((s) => ({ ...s, [key]: v }))}
                    />
                  </div>
                ))}

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">AI Reply Tone</label>
                  <select
                    value={aiSettings.tone}
                    onChange={(e) => setAiSettings((s) => ({ ...s, tone: e.target.value }))}
                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-blue-500 outline-none text-gray-900 text-sm bg-white"
                  >
                    <option value="professional">Professional & Formal</option>
                    <option value="friendly">Friendly & Warm</option>
                    <option value="casual">Casual & Conversational</option>
                    <option value="concise">Concise & Direct</option>
                  </select>
                </div>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div className="bg-white rounded-2xl border border-gray-100 p-6">
              <h2 className="font-bold text-gray-900 mb-6">Notification Preferences</h2>
              <div className="space-y-4">
                {[
                  { label: "New review received", desc: "Get notified when a new review is posted", email: true, push: true },
                  { label: "AI reply sent", desc: "Confirmation when AI sends a review reply", email: false, push: true },
                  { label: "Spam review detected", desc: "Alert when a suspicious review is flagged", email: true, push: true },
                  { label: "Monthly analytics report", desc: "PDF report every month", email: true, push: false },
                  { label: "Profile optimization available", desc: "When AI has new optimization suggestions", email: true, push: false },
                ].map(({ label, desc, email, push }) => (
                  <div key={label} className="flex items-center justify-between py-3 border-b border-gray-100 last:border-0">
                    <div>
                      <p className="text-sm font-medium text-gray-900">{label}</p>
                      <p className="text-xs text-gray-400">{desc}</p>
                    </div>
                    <div className="flex items-center gap-4 text-xs text-gray-500">
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" defaultChecked={email} className="rounded" /> Email
                      </label>
                      <label className="flex items-center gap-1.5 cursor-pointer">
                        <input type="checkbox" defaultChecked={push} className="rounded" /> Push
                      </label>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {activeTab === "billing" && (
            <div className="space-y-4">
              <div className="bg-gradient-to-br from-blue-600 to-purple-700 rounded-2xl p-6 text-white">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-200 text-sm">Current Plan</p>
                    <p className="text-3xl font-black mt-1">Pro Plan</p>
                    <p className="text-blue-100 mt-1">$79/month · Renews Aug 1, 2024</p>
                  </div>
                  <Badge variant="success">Active</Badge>
                </div>
                <div className="mt-4 pt-4 border-t border-white/20 flex gap-3">
                  <button className="bg-white/20 hover:bg-white/30 border border-white/30 text-white text-sm font-semibold px-4 py-2 rounded-xl transition-colors">
                    Upgrade Plan
                  </button>
                  <button className="text-blue-200 hover:text-white text-sm">
                    Cancel Subscription
                  </button>
                </div>
              </div>

              <div className="bg-white rounded-2xl border border-gray-100 p-6">
                <h3 className="font-bold text-gray-900 mb-4">Payment Method</h3>
                <div className="flex items-center gap-3 p-4 border border-gray-200 rounded-xl mb-4">
                  <CreditCard className="w-5 h-5 text-gray-500" />
                  <div>
                    <p className="text-sm font-semibold text-gray-900">Visa ending in 4242</p>
                    <p className="text-xs text-gray-400">Expires 12/2026</p>
                  </div>
                  <button className="ml-auto text-blue-600 text-sm font-medium hover:text-blue-700">Update</button>
                </div>

                <h3 className="font-bold text-gray-900 mb-3">Billing History</h3>
                <div className="space-y-2">
                  {["Jul 1, 2024", "Jun 1, 2024", "May 1, 2024"].map((date) => (
                    <div key={date} className="flex items-center justify-between py-2 border-b border-gray-50">
                      <div>
                        <p className="text-sm text-gray-700 font-medium">Pro Plan — Monthly</p>
                        <p className="text-xs text-gray-400">{date}</p>
                      </div>
                      <div className="flex items-center gap-3">
                        <span className="text-sm font-bold text-gray-900">$79.00</span>
                        <Badge variant="success">Paid</Badge>
                        <button className="text-gray-400 hover:text-blue-600">
                          <ExternalLink className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Save Button */}
          {activeTab !== "billing" && (
            <div className="mt-4 flex items-center gap-3">
              <button
                onClick={handleSave}
                className="flex items-center gap-2 bg-gradient-to-r from-blue-600 to-purple-600 text-white font-semibold px-6 py-2.5 rounded-xl text-sm hover:shadow-lg transition-all"
              >
                {saved ? <CheckCircle className="w-4 h-4" /> : <Save className="w-4 h-4" />}
                {saved ? "Saved!" : "Save Changes"}
              </button>
              {saved && <p className="text-green-600 text-sm font-medium">Changes saved successfully.</p>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
