import { NextResponse } from "next/server";
import { getSessionSummary } from "@/lib/ordersStore";

export const runtime = "nodejs";

export async function GET(
  _req: Request,
  context: { params: Promise<{ id: string }> }
) {
  const { id } = await context.params;
  const sessionId = id?.trim();
  if (!sessionId) {
    return NextResponse.json({ error: "Missing session id" }, { status: 400 });
  }

  const summary = await getSessionSummary(sessionId);
  return NextResponse.json(summary, { status: 200 });
}

