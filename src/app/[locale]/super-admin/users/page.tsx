"use client";

import { useState } from "react";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../../../convex/_generated/api";
import { Id } from "../../../../../convex/_generated/dataModel";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { TopBar } from "@/components/layout/TopBar";
import { useToast } from "@/hooks/use-toast";
import { Users, Search } from "lucide-react";
import { formatDate } from "@/lib/utils";

type Role = "super_admin" | "society_admin" | "owner" | "tenant";

const roleColors: Record<Role, string> = {
  super_admin: "bg-purple-100 text-purple-800",
  society_admin: "bg-blue-100 text-blue-800",
  owner: "bg-green-100 text-green-800",
  tenant: "bg-gray-100 text-gray-800",
};

export default function UsersPage() {
  const { toast } = useToast();
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState<Role | "all">("all");
  const [selectedUser, setSelectedUser] = useState<Id<"users"> | null>(null);
  const [assignRole, setAssignRole] = useState<Role>("tenant");
  const [assignSociety, setAssignSociety] = useState<string>("");

  const users = useQuery(api.users.listAll, {});
  const societies = useQuery(api.societies.list, {});
  const assignRoleMutation = useMutation(api.users.assignRole);
  const deactivate = useMutation(api.users.deactivateUser);

  const filtered = users?.filter((u) => {
    const matchSearch =
      u.name.toLowerCase().includes(search.toLowerCase()) ||
      u.email.toLowerCase().includes(search.toLowerCase());
    const matchRole = roleFilter === "all" || u.role === roleFilter;
    return matchSearch && matchRole;
  });

  async function handleAssignRole() {
    if (!selectedUser) return;
    try {
      await assignRoleMutation({
        userId: selectedUser,
        role: assignRole,
        societyId: assignSociety ? (assignSociety as Id<"societies">) : undefined,
      });
      toast({ title: "Role assigned successfully" });
      setSelectedUser(null);
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  async function handleDeactivate(userId: Id<"users">) {
    try {
      await deactivate({ userId });
      toast({ title: "User deactivated" });
    } catch (err) {
      toast({ title: "Error", description: String(err), variant: "destructive" });
    }
  }

  return (
    <div>
      <TopBar title="All Users" />
      <div className="p-6">
        <div className="flex gap-3 mb-6">
          <div className="relative">
            <Search size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
            <Input
              placeholder="Search users..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 w-64"
            />
          </div>
          <Select value={roleFilter} onValueChange={(v) => setRoleFilter(v as Role | "all")}>
            <SelectTrigger className="w-40">
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="super_admin">Super Admin</SelectItem>
              <SelectItem value="society_admin">Society Admin</SelectItem>
              <SelectItem value="owner">Owner</SelectItem>
              <SelectItem value="tenant">Tenant</SelectItem>
            </SelectContent>
          </Select>
        </div>

        <Card>
          <CardContent className="p-0">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-gray-100 bg-gray-50">
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">User</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Role</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Society</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Joined</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Status</th>
                    <th className="text-left text-xs font-medium text-gray-500 uppercase px-4 py-3">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {filtered?.map((user) => {
                    const society = societies?.find((s) => s._id === user.societyId);
                    return (
                      <tr key={user._id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="px-4 py-3">
                          <p className="font-medium text-sm">{user.name}</p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </td>
                        <td className="px-4 py-3">
                          <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${roleColors[user.role]}`}>
                            {user.role.replace("_", " ")}
                          </span>
                        </td>
                        <td className="px-4 py-3 text-sm text-gray-700">
                          {society?.name ?? "—"}
                        </td>
                        <td className="px-4 py-3 text-xs text-muted-foreground">
                          {formatDate(user.createdAt)}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={user.isActive ? "success" : "secondary"}>
                            {user.isActive ? "Active" : "Inactive"}
                          </Badge>
                        </td>
                        <td className="px-4 py-3">
                          <div className="flex gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              onClick={() => {
                                setSelectedUser(user._id);
                                setAssignRole(user.role);
                                setAssignSociety(user.societyId ?? "");
                              }}
                            >
                              Edit Role
                            </Button>
                            {user.isActive && user.role !== "super_admin" && (
                              <Button
                                size="sm"
                                variant="destructive"
                                onClick={() => handleDeactivate(user._id)}
                              >
                                Deactivate
                              </Button>
                            )}
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!filtered?.length && (
                <div className="text-center py-12">
                  <Users size={40} className="mx-auto text-gray-300 mb-3" />
                  <p className="text-gray-500">No users found</p>
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Dialog open={!!selectedUser} onOpenChange={() => setSelectedUser(null)}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Assign Role</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>Role</Label>
              <Select value={assignRole} onValueChange={(v) => setAssignRole(v as Role)}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="super_admin">Super Admin</SelectItem>
                  <SelectItem value="society_admin">Society Admin</SelectItem>
                  <SelectItem value="owner">Owner</SelectItem>
                  <SelectItem value="tenant">Tenant</SelectItem>
                </SelectContent>
              </Select>
            </div>
            {assignRole !== "super_admin" && (
              <div>
                <Label>Society</Label>
                <Select value={assignSociety} onValueChange={setAssignSociety}>
                  <SelectTrigger>
                    <SelectValue placeholder="Select society" />
                  </SelectTrigger>
                  <SelectContent>
                    {societies?.map((s) => (
                      <SelectItem key={s._id} value={s._id}>
                        {s.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            <div className="flex gap-2 justify-end">
              <Button variant="outline" onClick={() => setSelectedUser(null)}>Cancel</Button>
              <Button onClick={handleAssignRole}>Save Changes</Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
