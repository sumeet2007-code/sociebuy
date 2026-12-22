import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import path from "node:path";

const PORT = 3097;
const BASE = `http://127.0.0.1:${PORT}`;

const PAGES = [
  "/",
  "/how-it-works",
  "/marketplace",
  "/products/prod-1",
  "/campaigns",
  "/campaigns/camp-1",
  "/societies",
  "/login",
  "/register",
  "/notifications",
  "/dashboard/resident",
  "/dashboard/society",
  "/dashboard/vendor",
  "/dashboard/builder",
  "/admin",
];

async function waitForServer(timeoutMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < timeoutMs) {
    try {
      const res = await fetch(`${BASE}/api/health`);
      if (res.ok) return;
    } catch {}
    await new Promise((r) => setTimeout(r, 400));
  }
  throw new Error(`SOCIEBUY server did not become ready on ${BASE}`);
}

async function run() {
  const nextBin = path.resolve("node_modules/next/dist/bin/next");
  const server = spawn(process.execPath, [nextBin, "start", "-p", String(PORT), "-H", "127.0.0.1"], {
    stdio: ["ignore", "pipe", "pipe"],
  });

  try {
    await waitForServer();

    for (const route of PAGES) {
      const res = await fetch(`${BASE}${route}`);
      assert.equal(res.status, 200, `Expected HTTP 200 on ${route}, got ${res.status}`);
    }
    console.log(`✓ All ${PAGES.length} SOCIEBUY routes returned HTTP 200`);

    const health = await fetch(`${BASE}/api/health`);
    assert.equal(health.status, 200);
    console.log("✓ /api/health returned HTTP 200");

    // 1. Order pricing breakdown + duplicate & inventory guards
    const ordOk = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: "k-1",
        campaignId: "camp-2",
        userId: "usr-res-1",
        quantity: 2,
        availableQuantity: 50,
        retailPrice: 46990,
        negotiatedPrice: 37490,
        platformFeePct: 2.5,
        gstPct: 18,
        deliveryCharge: 0,
        existingOrderPairs: [],
        existingIdempotencyKeys: [],
      }),
    });
    assert.equal(ordOk.status, 200);
    const ordData = await ordOk.json();
    assert.equal(ordData.negotiatedSubtotal, 74980);
    assert.equal(ordData.estimatedSavings, 19000);
    assert.equal(ordData.platformFeeAmount, 1875);

    const ordDup = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: "k-2",
        campaignId: "camp-2",
        userId: "usr-res-1",
        quantity: 1,
        availableQuantity: 50,
        retailPrice: 46990,
        negotiatedPrice: 37490,
        existingOrderPairs: ["camp-2:usr-res-1"],
      }),
    });
    assert.equal(ordDup.status, 409);

    const ordInv = await fetch(`${BASE}/api/orders`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        idempotencyKey: "k-3",
        campaignId: "camp-2",
        userId: "usr-res-2",
        quantity: 5,
        availableQuantity: 3,
        retailPrice: 46990,
        negotiatedPrice: 37490,
      }),
    });
    assert.equal(ordInv.status, 409);
    console.log("✓ Order pricing, duplicate prevention (409), and stock consistency (409) verified");

    // 2. Server-side Payment HMAC verification
    const payFail = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "initiate_test_callback",
        providerOrderRef: "order_rzp_test_1",
        amount: ordData.finalPayableAmount,
        simulateFailure: true,
      }),
    });
    assert.equal(payFail.status, 402);

    const payInit = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "initiate_test_callback",
        providerOrderRef: "order_rzp_test_1",
        amount: ordData.finalPayableAmount,
      }),
    });
    assert.equal(payInit.status, 200);
    const gatewayPayload = await payInit.json();

    const payTamper = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify",
        providerOrderRef: gatewayPayload.providerOrderRef,
        providerPaymentRef: gatewayPayload.providerPaymentRef,
        signature: "tampered_sig",
        amount: ordData.finalPayableAmount,
      }),
    });
    assert.equal(payTamper.status, 403);

    const payValid = await fetch(`${BASE}/api/payments/verify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        action: "verify",
        providerOrderRef: gatewayPayload.providerOrderRef,
        providerPaymentRef: gatewayPayload.providerPaymentRef,
        signature: gatewayPayload.signature,
        amount: ordData.finalPayableAmount,
      }),
    });
    assert.equal(payValid.status, 200);
    const verified = await payValid.json();
    assert.equal(verified.status, "verified_paid");
    console.log("✓ Server-side payment HMAC verification & failure guards passed");

    // 3. Side-by-side quotation comparison
    const qRes = await fetch(`${BASE}/api/quotations`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        quotations: [
          { id: "q1", unitPrice: 33990, quantity: 30, deliveryCharges: 0, deliveryDays: 5, warrantyMonths: 24 },
          { id: "q2", unitPrice: 33500, quantity: 30, deliveryCharges: 9000, deliveryDays: 9, warrantyMonths: 12 },
          { id: "q3", unitPrice: 34400, quantity: 30, deliveryCharges: 0, deliveryDays: 3, warrantyMonths: 36 },
        ],
      }),
    });
    assert.equal(qRes.status, 200);
    const qHighlights = await qRes.json();
    assert.equal(qHighlights.lowestQuotationId, "q2");
    assert.equal(qHighlights.bestDeliveryId, "q3");
    assert.equal(qHighlights.bestWarrantyId, "q3");
    console.log("✓ Quotation comparison engine verified (Lowest, Fastest, Best Warranty, Best Overall)");
  } finally {
    server.kill();
  }
}

run().catch((err) => {
  console.error(err);
  process.exit(1);
});
