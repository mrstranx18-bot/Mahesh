"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Plus, Building2, MapPin, Home } from "lucide-react";
import { useParams, useRouter } from "next/navigation";
import { Id } from "../../../../../convex/_generated/dataModel";

interface CreateForm {
  name: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
  totalUnits: string;
}

export default function SocietiesPage() {
  const params = useParams();
  const locale = params.locale as string;
  const router = useRouter();
  const { toast } = useToast();

  const societies = useQuery(api.societies.list, {});
  const createSociety = useMutation(api.societies.create);

  const [open, setOpen] = useState(false);
  const [search, setSearch] = useState("");
  const [form, setForm] = useState<CreateForm>({
    name: "",
    address: "",
    city: "",
    state: "",
    pincode: "",
    totalUnits: "",
  });

  const filtered = societies?.filter(
    (s) =>
      s.name.toLowerCase().includes(search.toLowerCase()) ||
      s.city.toLowerCase().includes(search.toLowerCase()),
  );

  async function handleCreate(e: React.FormEvent) {
    e.preventDefault();
    try {
      const id = await createSociety({
        name: form.name,
        address: form.address,
        city: form.city,
        state: form.state || undefined,
        pincode: form.pincode || undefined,
        totalUnits: parseInt(form.totalUnits),
      });
      toast({ title: "Society created successfully" });
      setOpen(false);
      setForm({ name: "", address: "", city: "", state: "", pincode: "", totalUnits: "" });
      router.push(`/${locale}/super-admin/societies/${id}`);
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="Societies" />
      <div className="p-6">
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <Input
              placeholder="Search societies..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-64"
            />
          </div>
          <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
              <Button>
                <Plus size={16} />
                Create Society
              </Button>
            </DialogTrigger>
            <DialogContent>
              <DialogHeader>
                <DialogTitle>Create New Society</DialogTitle>
              </DialogHeader>
              <form onSubmit={handleCreate} className="space-y-4">
                <div>
                  <Label>Society Name *</Label>
                  <Input
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="e.g. Green Valley Apartments"
                    required
                  />
                </div>
                <div>
                  <Label>Address *</Label>
                  <Input
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    placeholder="Street address"
                    required
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>City *</Label>
                    <Input
                      value={form.city}
                      onChange={(e) => setForm({ ...form, city: e.target.value })}
                      placeholder="Mumbai"
                      required
                    />
                  </div>
                  <div>
                    <Label>State</Label>
                    <Input
                      value={form.state}
                      onChange={(e) => setForm({ ...form, state: e.target.value })}
                      placeholder="Maharashtra"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label>Pincode</Label>
                    <Input
                      value={form.pincode}
                      onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                      placeholder="400001"
                    />
                  </div>
                  <div>
                    <Label>Total Units *</Label>
                    <Input
                      type="number"
                      value={form.totalUnits}
                      onChange={(e) => setForm({ ...form, totalUnits: e.target.value })}
                      placeholder="50"
                      min="1"
                      required
                    />
                  </div>
                </div>
                <div className="flex gap-2 justify-end">
                  <Button type="button" variant="outline" onClick={() => setOpen(false)}>
                    Cancel
                  </Button>
                  <Button type="submit">Create Society</Button>
                </div>
              </form>
            </DialogContent>
          </Dialog>
        </div>

        {!societies ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-40 bg-gray-100 rounded-xl animate-pulse" />
            ))}
          </div>
        ) : filtered?.length === 0 ? (
          <div className="text-center py-20">
            <Building2 size={48} className="mx-auto text-gray-300 mb-4" />
            <p className="text-gray-500">No societies found</p>
            <p className="text-sm text-gray-400 mt-1">Create your first society to get started</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {filtered?.map((society) => (
              <Card
                key={society._id}
                className="cursor-pointer hover:shadow-md transition-shadow"
                onClick={() => router.push(`/${locale}/super-admin/societies/${society._id}`)}
              >
                <CardHeader className="pb-3">
                  <div className="flex items-start justify-between">
                    <div>
                      <CardTitle className="text-base">{society.name}</CardTitle>
                      <div className="flex items-center gap-1 text-muted-foreground text-sm mt-1">
                        <MapPin size={12} />
                        {society.city}
                        {society.state ? `, ${society.state}` : ""}
                      </div>
                    </div>
                    <Badge variant={society.status === "active" ? "success" : "secondary"}>
                      {society.status}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Home size={14} />
                    {society.totalUnits} units
                  </div>
                  <p className="text-xs text-muted-foreground mt-2 truncate">{society.address}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
