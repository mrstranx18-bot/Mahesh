"use client";

import { Bell } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useQuery, useMutation } from "convex/react";
import { api } from "../../../convex/_generated/api";
import { useState } from "react";
import { formatDateTime } from "@/lib/utils";

export function TopBar({ title }: { title: string }) {
  const notifications = useQuery(api.notifications.listMyNotifications, { unreadOnly: true });
  const markAllRead = useMutation(api.notifications.markAllRead);
  const [showNotifs, setShowNotifs] = useState(false);

  const unreadCount = notifications?.length ?? 0;

  return (
    <header className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
      <h1 className="text-xl font-semibold text-gray-900">{title}</h1>
      <div className="flex items-center gap-3">
        <div className="relative">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => setShowNotifs(!showNotifs)}
            className="relative"
          >
            <Bell size={20} />
            {unreadCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                {unreadCount > 9 ? "9+" : unreadCount}
              </span>
            )}
          </Button>

          {showNotifs && (
            <div className="absolute right-0 top-12 w-80 bg-white rounded-xl shadow-lg border border-gray-200 z-50">
              <div className="flex items-center justify-between px-4 py-3 border-b border-gray-100">
                <span className="font-semibold text-gray-900">Notifications</span>
                {unreadCount > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => markAllRead()}
                    className="text-xs text-blue-600 h-auto p-0"
                  >
                    Mark all read
                  </Button>
                )}
              </div>
              <div className="max-h-64 overflow-y-auto">
                {notifications?.length === 0 ? (
                  <p className="text-sm text-gray-500 text-center py-6">All caught up!</p>
                ) : (
                  notifications?.map((n) => {
                    const payload = JSON.parse(n.payload);
                    return (
                      <div key={n._id} className="px-4 py-3 border-b border-gray-50 hover:bg-gray-50">
                        <p className="text-sm font-medium text-gray-900">{payload.title ?? n.template}</p>
                        <p className="text-xs text-gray-500 mt-0.5">{formatDateTime(n.createdAt)}</p>
                      </div>
                    );
                  })
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}
