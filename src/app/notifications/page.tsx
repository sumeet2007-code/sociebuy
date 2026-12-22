"use client";

import React from "react";
import { Bell, CheckCheck } from "lucide-react";
import { useSociebuy } from "@/lib/store";

export default function NotificationsPage() {
  const { notifications, currentUser, markNotificationRead, markAllNotificationsRead } =
    useSociebuy();

  const mine = notifications.filter(
    (n) => n.userId === currentUser.id || currentUser.role === "platform_admin"
  );

  return (
    <div className="mx-auto max-w-4xl px-4 py-10 sm:px-6 space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            <Bell className="h-3.5 w-3.5" /> Activity Alerts
          </span>
          <h1 className="mt-1 text-2xl font-bold text-white">Notifications</h1>
        </div>
        <button
          type="button"
          onClick={markAllNotificationsRead}
          className="inline-flex items-center gap-1.5 rounded-xl border border-[#262930] px-4 py-2 text-xs font-semibold text-[#10B981]"
        >
          <CheckCheck className="h-4 w-4" /> Mark All Read
        </button>
      </div>

      <div className="space-y-3">
        {mine.map((n) => (
          <div
            key={n.id}
            className={`sb-card p-5 flex items-start justify-between gap-4 ${
              !n.isRead ? "border-[#10B981]/40" : ""
            }`}
          >
            <div>
              <h2 className="text-sm font-bold text-white">{n.title}</h2>
              <p className="mt-1 text-xs text-slate-300">{n.message}</p>
              <p className="mt-2 text-[11px] text-slate-500">
                {new Date(n.createdAt).toLocaleString("en-IN")} • {n.channelNote}
              </p>
            </div>
            {!n.isRead && (
              <button
                type="button"
                onClick={() => markNotificationRead(n.id)}
                className="rounded-xl border border-[#262930] px-3 py-1.5 text-xs text-[#10B981]"
              >
                Read
              </button>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
