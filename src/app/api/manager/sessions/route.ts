import { NextResponse } from "next/server";
import { listSessionsByDate } from "@/lib/ordersStore";

export const runtime = "nodejs";

function isAuthorized(req: Request) {
  const expected = process.env.MANAGER_PASS;
  if (!expected) return true; // nếu không set env thì mở để MVP

  const url = new URL(req.url);
  const passFromQuery = url.searchParams.get("pass");
  const passFromHeader = req.headers.get("x-manager-pass");
  return passFromQuery === expected || passFromHeader === expected;
}

export async function GET(req: Request) {
  if (!isAuthorized(req)) {
    return NextResponse.json({ error: "unauthorized" }, { status: 401 });
  }

  const url = new URL(req.url);
  const dateParam = (url.searchParams.get("date") ?? "").trim(); // YYYY-MM-DD
  const date =
    dateParam && /^\d{4}-\d{2}-\d{2}$/.test(dateParam)
      ? dateParam
      : new Date().toISOString().slice(0, 10);

  const sessions = await listSessionsByDate(date);
  return NextResponse.json({ date, sessions }, { status: 200 });
}

