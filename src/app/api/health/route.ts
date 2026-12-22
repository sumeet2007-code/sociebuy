import { NextResponse } from "next/server";
import {
  isExternalMessagingConfigured,
  isRazorpayConfigured,
  isSupabaseConfigured,
} from "@/lib/supabase";

export async function GET() {
  return NextResponse.json({
    ok: true,
    service: "SOCIEBUY",
    currency: "INR",
    supabaseConfigured: isSupabaseConfigured,
    razorpayLiveConfigured: isRazorpayConfigured,
    externalMessagingConfigured: isExternalMessagingConfigured,
    timestamp: new Date().toISOString(),
  });
}
