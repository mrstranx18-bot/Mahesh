"use client";
import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Input } from "@/components/ui/input";
import { Card, CardContent } from "@/components/ui/card";
import { TopBar } from "@/components/layout/TopBar";
import { HelpCircle, Search } from "lucide-react";

const CATEGORIES = ["rules","amenities","payments","policies","general"] as const;

export default function FAQsPage() {
  const [search, setSearch] = useState("");
  const [cat, setCat] = useState<string>("all");
  const me = useQuery(api.users.getMe);
  const faqs = useQuery(api.faqs.listBySociety, me?.societyId ? { societyId: me.societyId, search: search || undefined, category: cat !== "all" ? cat as any : undefined } : "skip");

  return (
    <div>
      <TopBar title="FAQs" />
      <div className="p-6">
        <div className="flex gap-3 mb-6 flex-wrap">
          <div className="relative"><Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" /><Input placeholder="Search FAQs..." value={search} onChange={e => setSearch(e.target.value)} className="pl-9 w-56" /></div>
          {["all", ...CATEGORIES].map(c => (
            <button key={c} onClick={() => setCat(c)} className={`px-3 py-1.5 rounded-lg text-sm font-medium transition-colors ${cat === c ? "bg-blue-600 text-white" : "bg-white border border-gray-200 text-gray-700"}`}>
              {c === "all" ? "All" : c.charAt(0).toUpperCase()+c.slice(1)}
            </button>
          ))}
        </div>
        <div className="space-y-3">
          {faqs?.map(faq => (
            <details key={faq._id} className="group">
              <summary className="flex items-center justify-between p-4 bg-white rounded-xl border cursor-pointer hover:bg-gray-50">
                <span className="font-medium text-sm">{faq.question}</span>
                <span className="text-gray-400 group-open:rotate-180 transition-transform">▼</span>
              </summary>
              <div className="bg-gray-50 rounded-b-xl px-4 pb-4 -mt-2 text-sm text-gray-700 leading-relaxed">{faq.answer}</div>
            </details>
          ))}
          {!faqs?.length && (<div className="text-center py-20"><HelpCircle size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500">No FAQs found</p></div>)}
        </div>
      </div>
    </div>
  );
}
