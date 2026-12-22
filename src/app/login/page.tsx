"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Lock, ArrowRight, KeyRound, Building2, UserCheck, Store, ShieldCheck, Hammer } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { UserRole } from "@/types";

export default function LoginPage() {
  const router = useRouter();
  const { login, switchRole, sendPasswordReset } = useSociebuy();

  const [email, setEmail] = useState("resident@sociebuy.in");
  const [password, setPassword] = useState("demo123");
  const [error, setError] = useState("");
  const [resetMode, setResetMode] = useState(false);
  const [resetMsg, setResetMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await login(email, password);
    if (!res.ok) {
      setError(res.error || "Sign in failed.");
      return;
    }
    router.push("/dashboard/resident");
  };

  const quickSwitch = (role: UserRole, path: string) => {
    switchRole(role);
    router.push(path);
  };

  return (
    <div className="mx-auto max-w-5xl px-4 py-12 sm:px-6 grid gap-8 md:grid-cols-12">
      <div className="md:col-span-6 sb-card p-6 sm:p-8 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#10B981]">
            <Lock className="h-3.5 w-3.5" /> SOCIEBUY Authentication
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white">
            {resetMode ? "Reset Password" : "Sign In"}
          </h1>
        </div>

        {!resetMode ? (
          <form onSubmit={handleLogin} className="space-y-4">
            {error && (
              <div className="rounded-xl border border-red-500/40 bg-red-500/10 px-4 py-2.5 text-xs text-red-300">
                {error}
              </div>
            )}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email address"
              className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-4 py-2.5 text-sm text-white"
            />
            <input
              required
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password"
              className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-4 py-2.5 text-sm text-white"
            />
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => setResetMode(true)}
                className="text-xs text-[#10B981] hover:underline"
              >
                Forgot password?
              </button>
            </div>
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] py-3 text-sm font-bold text-[#0B0C0E]"
            >
              Sign In <ArrowRight className="h-4 w-4" />
            </button>
          </form>
        ) : (
          <form
            onSubmit={async (e) => {
              e.preventDefault();
              const r = await sendPasswordReset(email);
              setResetMsg(r.message);
            }}
            className="space-y-4"
          >
            {resetMsg && (
              <div className="rounded-xl border border-[#10B981]/40 bg-[#10B981]/10 p-3 text-xs text-[#10B981]">
                {resetMsg}
              </div>
            )}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-4 py-2.5 text-sm text-white"
            />
            <button
              type="submit"
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] py-3 text-sm font-bold text-[#0B0C0E]"
            >
              <KeyRound className="h-4 w-4" /> Send Reset Link
            </button>
            <button
              type="button"
              onClick={() => setResetMode(false)}
              className="w-full text-center text-xs text-slate-400"
            >
              ← Back to Login
            </button>
          </form>
        )}

        <p className="text-xs text-slate-400">
          New resident or vendor?{" "}
          <Link href="/register" className="font-semibold text-[#10B981] hover:underline">
            Create an account
          </Link>
        </p>
      </div>

      <div className="md:col-span-6 sb-card p-6 space-y-3">
        <h2 className="text-sm font-bold uppercase tracking-wider text-[#F5C431]">
          Switch Demo Role Portal (5 Roles)
        </h2>
        {[
          { role: "resident" as UserRole, path: "/dashboard/resident", title: "Resident / Buyer", desc: "Ananya Iyer (Green Heights B-804)", icon: UserCheck },
          { role: "society_admin" as UserRole, path: "/dashboard/society", title: "Society Administrator", desc: "Raghavendra Rao (Green Heights RWA)", icon: Building2 },
          { role: "vendor" as UserRole, path: "/dashboard/vendor", title: "Vendor / Supplier", desc: "Kormangala Home Appliances", icon: Store },
          { role: "builder" as UserRole, path: "/dashboard/builder", title: "Builder / Developer Partner", desc: "Prestige Urban Living", icon: Hammer },
          { role: "platform_admin" as UserRole, path: "/admin", title: "Platform Administrator", desc: "Full Governance, Quotations & Audits", icon: ShieldCheck },
        ].map((item) => (
          <button
            key={item.role}
            type="button"
            onClick={() => quickSwitch(item.role, item.path)}
            className="w-full flex items-center justify-between rounded-xl border border-[#262930] bg-[#0B0C0E] p-3.5 text-left hover:border-[#10B981]"
          >
            <div className="flex items-center gap-3">
              <item.icon className="h-4 w-4 text-[#10B981]" />
              <div>
                <div className="text-sm font-bold text-white">{item.title}</div>
                <div className="text-xs text-slate-400">{item.desc}</div>
              </div>
            </div>
            <ArrowRight className="h-4 w-4 text-slate-400" />
          </button>
        ))}
      </div>
    </div>
  );
}
