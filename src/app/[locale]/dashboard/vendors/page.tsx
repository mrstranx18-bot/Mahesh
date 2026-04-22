"use client";
import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Phone, Star, ShieldCheck, Store } from "lucide-react";

export default function DashboardVendorsPage() {
  const { toast } = useToast();
  const [cat, setCat] = useState("all");
  const me = useQuery(api.users.getMe);
  const vendors = useQuery(api.vendors.listBySociety, me?.societyId ? { societyId: me.societyId, category: cat !== "all" ? cat as any : undefined } : "skip");
  const addReview = useMutation(api.vendors.addReview);

  return (
    <div>
      <TopBar title="Vendor Directory" />
      <div className="p-6">
        <div className="mb-6">
          <Select value={cat} onValueChange={setCat}>
            <SelectTrigger className="w-48"><SelectValue placeholder="All categories" /></SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Categories</SelectItem>
              {["plumber","electrician","carpenter","cleaning","ac_repair","pest_control","movers","cook","nanny","other"].map(c => (
                <SelectItem key={c} value={c}>{c.replace("_"," ")}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {vendors?.map(v => (
            <Card key={v._id}>
              <CardContent className="p-4">
                <div className="flex items-start justify-between mb-2">
                  <div>
                    <p className="font-semibold">{v.name}</p>
                    <span className="text-xs bg-blue-50 text-blue-700 px-2 py-0.5 rounded-full">{v.category.replace("_"," ")}</span>
                  </div>
                  <div className="flex items-center gap-1">
                    {v.verified && <ShieldCheck size={14} className="text-green-500" />}
                    <Star size={14} className="text-yellow-500 fill-yellow-500" />
                    <span className="text-xs">{v.avgRating.toFixed(1)}</span>
                  </div>
                </div>
                {v.services.length > 0 && (<div className="flex flex-wrap gap-1 mb-3">{v.services.slice(0,3).map(s => <span key={s} className="text-xs bg-gray-100 text-gray-600 px-1.5 py-0.5 rounded">{s}</span>)}</div>)}
                <a href={`tel:${v.phone}`} className="flex items-center gap-2 bg-blue-50 text-blue-700 px-3 py-2 rounded-lg text-sm font-medium hover:bg-blue-100">
                  <Phone size={14} />Call {v.phone}
                </a>
              </CardContent>
            </Card>
          ))}
          {!vendors?.length && (<div className="col-span-3 text-center py-20"><Store size={48} className="mx-auto text-gray-300 mb-4" /><p className="text-gray-500">No vendors available</p></div>)}
        </div>
      </div>
    </div>
  );
}
