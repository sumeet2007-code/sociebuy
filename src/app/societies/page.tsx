"use client";

import React, { useState } from "react";
import { Building2, KeyRound, CheckCircle2, ShieldAlert, Plus } from "lucide-react";
import { useSociebuy } from "@/lib/store";

export default function SocietiesPage() {
  const { societies, currentUser, registerSociety, joinSocietyByCode } = useSociebuy();

  const [joinCode, setJoinCode] = useState("GRN-402");
  const [aptNumber, setAptNumber] = useState(currentUser.apartmentNumber || "B-804");
  const [deliveryAddress, setDeliveryAddress] = useState(
    currentUser.deliveryAddress || "Green Heights, Sarjapur Road, Bengaluru"
  );

  const [showRegister, setShowRegister] = useState(false);
  const [name, setName] = useState("");
  const [builderName, setBuilderName] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState("Bengaluru");
  const [state, setState] = useState("Karnataka");
  const [pinCode, setPinCode] = useState("560103");
  const [apartmentCount, setApartmentCount] = useState(250);
  const [handoverStatus, setHandoverStatus] = useState<"Handed Over" | "Nearing Possession" | "Phase 1 Complete">("Handed Over");
  const [expectedOccupancy, setExpectedOccupancy] = useState("Immediate");
  const [contactPerson, setContactPerson] = useState("");
  const [contactInfo, setContactInfo] = useState("");

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    joinSocietyByCode(joinCode, aptNumber, deliveryAddress);
  };

  const handleRegisterSociety = (e: React.FormEvent) => {
    e.preventDefault();
    registerSociety({
      name,
      builderName,
      address,
      city,
      state,
      pinCode,
      apartmentCount,
      handoverStatus,
      expectedOccupancy,
      imageUrl: "https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=900&q=80",
      contactPerson,
      contactInfo,
    });
    setName("");
    setShowRegister(false);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Residential Communities
          </span>
          <h1 className="mt-1 text-2xl font-extrabold text-white sm:text-3xl">
            Verified Societies &amp; Onboarding
          </h1>
        </div>
        <button
          type="button"
          onClick={() => setShowRegister(!showRegister)}
          className="inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-xs font-bold text-[#0B0C0E]"
        >
          <Plus className="h-4 w-4" /> {showRegister ? "Close Registration" : "Register New Society"}
        </button>
      </div>

      {/* Join Society Form */}
      <form onSubmit={handleJoin} className="sb-card p-6 grid gap-4 md:grid-cols-4 items-end">
        <div>
          <label className="flex items-center gap-1 text-xs text-slate-400">
            <KeyRound className="h-3.5 w-3.5 text-[#F5C431]" /> Society Invite Code
          </label>
          <input
            required
            value={joinCode}
            onChange={(e) => setJoinCode(e.target.value)}
            placeholder="GRN-402 / EMR-819"
            className="mt-1 w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-sm text-white uppercase focus:border-[#10B981] focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400">Apartment / Flat No.</label>
          <input
            required
            value={aptNumber}
            onChange={(e) => setAptNumber(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
          />
        </div>
        <div>
          <label className="text-xs text-slate-400">Delivery Address</label>
          <input
            required
            value={deliveryAddress}
            onChange={(e) => setDeliveryAddress(e.target.value)}
            className="mt-1 w-full rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2 text-sm text-white focus:border-[#10B981] focus:outline-none"
          />
        </div>
        <button
          type="submit"
          className="rounded-xl bg-[#F5C431] py-2.5 text-xs font-bold text-[#0B0C0E] hover:bg-amber-300"
        >
          Join Society as Resident
        </button>
      </form>

      {showRegister && (
        <form onSubmit={handleRegisterSociety} className="sb-card p-6 grid gap-4 sm:grid-cols-2">
          <h2 className="sm:col-span-2 text-base font-bold text-white">
            Register Residential Society (Requires Platform Admin Verification)
          </h2>
          <input
            required
            placeholder="Society Name (e.g. Prestige Lakeside Habitat)"
            value={name}
            onChange={(e) => setName(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="Builder / Developer Name"
            value={builderName}
            onChange={(e) => setBuilderName(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="Full Street Address"
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="City"
            value={city}
            onChange={(e) => setCity(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <div className="grid grid-cols-2 gap-3">
            <input
              required
              placeholder="State"
              value={state}
              onChange={(e) => setState(e.target.value)}
              className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
            />
            <input
              required
              placeholder="PIN Code"
              value={pinCode}
              onChange={(e) => setPinCode(e.target.value)}
              className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
            />
          </div>
          <input
            type="number"
            required
            placeholder="Number of Apartments"
            value={apartmentCount}
            onChange={(e) => setApartmentCount(Number(e.target.value))}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <select
            value={handoverStatus}
            onChange={(e) => setHandoverStatus(e.target.value as typeof handoverStatus)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          >
            <option value="Handed Over">Handed Over</option>
            <option value="Nearing Possession">Nearing Possession</option>
            <option value="Phase 1 Complete">Phase 1 Complete</option>
          </select>
          <input
            required
            placeholder="Expected Occupancy"
            value={expectedOccupancy}
            onChange={(e) => setExpectedOccupancy(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="RWA Contact Person"
            value={contactPerson}
            onChange={(e) => setContactPerson(e.target.value)}
            className="rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <input
            required
            placeholder="Contact Email / Phone"
            value={contactInfo}
            onChange={(e) => setContactInfo(e.target.value)}
            className="sm:col-span-2 rounded-xl border border-[#262930] bg-[#0B0C0E] px-3.5 py-2.5 text-sm text-white"
          />
          <div className="sm:col-span-2 flex justify-end">
            <button
              type="submit"
              className="rounded-xl bg-[#10B981] px-5 py-2.5 text-xs font-bold text-[#0B0C0E]"
            >
              Submit Society for Verification
            </button>
          </div>
        </form>
      )}

      {/* Society Directory */}
      <div className="grid gap-5 md:grid-cols-3">
        {societies.map((soc) => (
          <div key={soc.id} className="sb-card overflow-hidden flex flex-col justify-between">
            <div>
              <img src={soc.imageUrl} alt={soc.name} className="h-40 w-full object-cover opacity-85" />
              <div className="p-5 space-y-2">
                <div className="flex items-center justify-between text-[11px]">
                  <span className="font-semibold text-[#F5C431]">{soc.city}, {soc.state}</span>
                  {soc.verificationStatus === "verified" ? (
                    <span className="inline-flex items-center gap-1 text-[#10B981] font-semibold">
                      <CheckCircle2 className="h-3.5 w-3.5" /> Verified
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 text-amber-300 font-semibold">
                      <ShieldAlert className="h-3.5 w-3.5" /> {soc.verificationStatus}
                    </span>
                  )}
                </div>
                <h2 className="text-lg font-bold text-white flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-[#10B981]" /> {soc.name}
                </h2>
                <p className="text-xs text-slate-400">
                  Builder: {soc.builderName} • {soc.apartmentCount} flats ({soc.handoverStatus})
                </p>
                <p className="text-xs text-slate-400">
                  Registered Residents: <strong className="text-white">{soc.registeredResidentsCount}</strong>
                </p>
              </div>
            </div>

            <div className="border-t border-[#262930] px-5 py-3 flex items-center justify-between text-xs">
              <span className="text-slate-400">Invite Code:</span>
              <span className="rounded-lg bg-[#0B0C0E] px-2.5 py-1 font-mono font-bold text-[#F5C431]">
                {soc.societyCode || "Pending Approval"}
              </span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
