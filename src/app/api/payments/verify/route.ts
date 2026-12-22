import crypto from "node:crypto";
import { NextRequest, NextResponse } from "next/server";

const TEST_SIGNING_SECRET =
  process.env.RAZORPAY_KEY_SECRET || "rzp_test_sociebuy_demo_secret";

/**
 * Server-side Payment Verification Endpoint (Razorpay Test Mode Boundary)
 * Never marks an order paid merely from a frontend button click — verifies
 * order reference, payment reference, and HMAC-SHA256 signature on the server.
 */
export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const {
      action = "verify",
      providerOrderRef,
      providerPaymentRef,
      signature,
      amount,
      simulateFailure = false,
    } = body || {};

    if (!providerOrderRef || !Number.isFinite(Number(amount)) || Number(amount) <= 0) {
      return NextResponse.json(
        { error: "Valid providerOrderRef and positive INR amount required." },
        { status: 400 }
      );
    }

    // Step 1: Server-side test-mode signature issuance (simulates gateway callback payload)
    if (action === "initiate_test_callback") {
      if (simulateFailure) {
        return NextResponse.json(
          { ok: false, status: "failed", error: "Gateway declined simulated test payment." },
          { status: 402 }
        );
      }
      const payRef = `pay_rzp_test_${Date.now()}`;
      const expectedSig = crypto
        .createHmac("sha256", TEST_SIGNING_SECRET)
        .update(`${providerOrderRef}|${payRef}`)
        .digest("hex");
      return NextResponse.json({
        ok: true,
        providerOrderRef,
        providerPaymentRef: payRef,
        signature: expectedSig,
      });
    }

    // Step 2: Server-side HMAC verification
    if (!providerPaymentRef || !signature) {
      return NextResponse.json(
        { error: "Missing providerPaymentRef or gateway signature." },
        { status: 400 }
      );
    }

    const expectedSig = crypto
      .createHmac("sha256", TEST_SIGNING_SECRET)
      .update(`${providerOrderRef}|${providerPaymentRef}`)
      .digest("hex");

    if (signature !== expectedSig) {
      return NextResponse.json(
        { error: "Payment signature verification failed." },
        { status: 403 }
      );
    }

    return NextResponse.json({
      ok: true,
      status: "verified_paid",
      providerOrderRef,
      providerPaymentRef,
      verifiedAt: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json({ error: "Invalid payment verification payload." }, { status: 400 });
  }
}
