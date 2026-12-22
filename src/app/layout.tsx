import type { Metadata } from "next";
import React, { Suspense } from "react";
import "./globals.css";
import { SociebuyProvider } from "@/lib/store";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { Toast } from "@/components/Toast";

export const metadata: Metadata = {
  title: "SOCIEBUY — Buy Together. Save Together.",
  description:
    "India-first community group-buying platform for newly constructed residential societies.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen bg-[#0B0C0E] text-white flex flex-col">
        <Suspense fallback={<div className="p-8 text-sm text-slate-400">Loading SOCIEBUY...</div>}>
          <SociebuyProvider>
            <Navbar />
            <main className="flex-1">{children}</main>
            <Footer />
            <Toast />
          </SociebuyProvider>
        </Suspense>
      </body>
    </html>
  );
}
