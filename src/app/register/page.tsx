"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Sparkles } from "lucide-react";
import { useSociebuy } from "@/lib/store";
import { UserRole } from "@/types";

export default function RegisterPage() {
  const router = useRouter();
  const { register } = useSociebuy();

  const [role, setRole] = useState<UserRole>("resident");
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("+91 ");
  const [password, setPassword] = useState("");
  const [societyCode, setSocietyCode] = useState("GRN-402");
  const [apartmentNumber, setApartmentNumber] = useState("");
  const [businessName, setBusinessName] = useState("");
  const [gstin, setGstin] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    const res = await register({
      fullName,
      email,
      password,
      phone,
      role,
      societyCode,
      apartmentNumber,
      businessName,
      gstin,
      city,
    });
    if (!res.ok) {
      setError(res.error || "Registration failed.");
      return;
    }
    if (role === "vendor") router.push("/dashboard/vendor");
    else if (role === "society_admin") router.push("/dashboard/society");
    else if (role === "builder") router.push("/dashboard/builder");
    else router.push("/dashboard/resident");
  };

  return (
    <div className="mx-auto max-w-xl px-4 py-12 sm:px-6">
      <div className="sb-card p-6 sm:p-8 space-y-5">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#10B981]/10 px-3 py-1 text-xs font-semibold text-[#10B981]">
            <Sparkles className="h-3.5 w-3.5" /> Create SOCIEBUY Account
          </span>
          <h1 className="mt-3 text-2xl font-bold text-white">Join Your Residential Collective</h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="rounded-xl border border-red-500/40 bg-red-500/10 p-3 text-xs text-red-300">
              {error}
            </div>
          )}

          <div>
            <label className="text-xs text-slate-400">Account Role</label>
            <select
              value={role}
              onChange={(e) => setRole(e.target.value as UserRole)}
              className="mt-1 w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
            >
              <option value="resident">Resident / Buyer</option>
              <option value="society_admin">Society Administrator</option>
              <option value="vendor">Vendor / Supplier</option>
              <option value="builder">Builder / Developer Partner</option>
            </select>
          </div>

          <input
            required
            placeholder="Full Name"
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />

          <input
            required
            type="email"
            placeholder="Email Address"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />

          <div className="grid gap-3 sm:grid-cols-2">
            <input
              required
              placeholder="Phone (+91)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
            />
            <input
              required
              minLength={6}
              type="password"
              placeholder="Password (6+ chars)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
            />
          </div>

          {role === "resident" && (
            <div className="grid gap-3 sm:grid-cols-2">
              <input
                placeholder="Society Invite Code (e.g. GRN-402)"
                value={societyCode}
                onChange={(e) => setSocietyCode(e.target.value)}
                className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white uppercase"
              />
              <input
                placeholder="Apartment Number (e.g. C-502)"
                value={apartmentNumber}
                onChange={(e) => setApartmentNumber(e.target.value)}
                className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          )}

          {role === "vendor" && (
            <div className="grid gap-3 sm:grid-cols-3">
              <input
                required
                placeholder="Business Name"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="GSTIN"
                value={gstin}
                onChange={(e) => setGstin(e.target.value)}
                className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
              />
              <input
                required
                placeholder="City"
                value={city}
                onChange={(e) => setCity(e.target.value)}
                className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
              />
            </div>
          )}

          <button
            type="submit"
            className="flex w-full items-center justify-center gap-2 rounded-xl bg-[#10B981] py-3 text-sm font-bold text-[#0B0C0E]"
          >
            Create Account <ArrowRight className="h-4 w-4" />
          </button>
        </form>

        <p className="text-center text-xs text-slate-400">
          Already registered?{" "}
          <Link href="/login" className="text-[#10B981] hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
