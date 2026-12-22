import { NextRequest, NextResponse } from "next/server";
import { evaluateQuotations } from "@/lib/groupbuy";

export async function POST(req: NextRequest) {
  try {
    const { quotations } = await req.json();
    if (!Array.isArray(quotations)) {
      return NextResponse.json({ error: "Quotations array required." }, { status: 400 });
    }
    return NextResponse.json(evaluateQuotations(quotations));
  } catch {
    return NextResponse.json({ error: "Invalid quotation comparison payload." }, { status: 400 });
  }
}
