"use client";

import React from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Building2, Bell, LogIn, Layers } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { UserRole } from "@/types";

export function Navbar() {
  const pathname = usePathname();
  const { currentUser, switchRole, notifications } = useSociebuy();

  const unreadCount = notifications.filter(
    (n) => !n.isRead && (n.userId === currentUser.id || currentUser.role === "platform_admin")
  ).length;

  const dashboardHref =
    currentUser.role === "platform_admin"
      ? "/admin"
      : currentUser.role === "vendor"
      ? "/dashboard/vendor"
      : currentUser.role === "society_admin"
      ? "/dashboard/society"
      : currentUser.role === "builder"
      ? "/dashboard/builder"
      : "/dashboard/resident";

  const navLinks = [
    { href: "/marketplace", label: "Marketplace" },
    { href: "/campaigns", label: "Group Deals" },
    { href: "/societies", label: "Societies" },
    { href: "/how-it-works", label: "How It Works" },
    { href: dashboardHref, label: "Dashboard" },
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-[#262930] bg-[#0B0C0E]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3 sm:px-6">
        <div className="flex items-center gap-6">
          <Link href="/" className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#10B981] text-[#0B0C0E]">
              <Building2 className="h-5 w-5" />
            </div>
            <div>
              <span className="text-base font-extrabold tracking-tight text-white">SOCIEBUY</span>
              <span className="ml-2 hidden rounded-full border border-[#F5C431]/30 bg-[#F5C431]/10 px-2 py-0.5 text-[10px] font-semibold text-[#F5C431] sm:inline-block">
                Buy together
              </span>
            </div>
          </Link>

          <nav className="hidden items-center gap-1 lg:flex">
            {navLinks.map((item) => {
              const active = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`rounded-lg px-3 py-1.5 text-xs font-medium transition ${
                    active
                      ? "bg-[#14161A] text-[#10B981] border border-[#262930]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2.5">
          <div className="hidden sm:flex items-center gap-1.5 rounded-xl border border-[#262930] bg-[#14161A] px-2.5 py-1.5">
            <Layers className="h-3.5 w-3.5 text-[#10B981]" />
            <select
              aria-label="Active Portal Role"
              value={currentUser.role}
              onChange={(e) => switchRole(e.target.value as UserRole)}
              className="bg-transparent text-xs font-semibold text-white focus:outline-none"
            >
              <option value="resident" className="bg-[#14161A]">Resident</option>
              <option value="society_admin" className="bg-[#14161A]">Society Admin</option>
              <option value="vendor" className="bg-[#14161A]">Vendor</option>
              <option value="builder" className="bg-[#14161A]">Builder Partner</option>
              <option value="platform_admin" className="bg-[#14161A]">Platform Admin</option>
            </select>
          </div>

          <Link
            href="/notifications"
            className="relative rounded-xl border border-[#262930] bg-[#14161A] p-2 text-slate-300 hover:text-white"
          >
            <Bell className="h-4 w-4" />
            {unreadCount > 0 && (
              <span className="absolute -right-1 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[#10B981] px-1 text-[10px] font-bold text-[#0B0C0E]">
                {unreadCount}
              </span>
            )}
          </Link>

          <Link
            href="/login"
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#10B981] px-3.5 py-2 text-xs font-bold text-[#0B0C0E] hover:bg-emerald-400"
          >
            <LogIn className="h-3.5 w-3.5" />
            <span className="hidden sm:inline">Account</span>
          </Link>
        </div>
      </div>
    </header>
  );
}
