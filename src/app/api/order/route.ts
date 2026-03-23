import { NextResponse } from "next/server";
import { DRINK_ID_SET } from "@/lib/menu";
import { addOrder, type Order } from "@/lib/ordersStore";

export const runtime = "nodejs";

export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Partial<Order> & { items?: unknown };

    const session_id = typeof body.session_id === "string" ? body.session_id.trim() : "";
    const user_id = typeof body.user_id === "string" ? body.user_id.trim() : "";
    const itemsRaw = body.items;

    if (!session_id) return NextResponse.json({ error: "session_id is required" }, { status: 400 });
    if (!user_id) return NextResponse.json({ error: "user_id is required" }, { status: 400 });

    if (!Array.isArray(itemsRaw) || itemsRaw.some((x) => typeof x !== "string")) {
      return NextResponse.json({ error: "items must be string[]" }, { status: 400 });
    }

    // Allow item tokens:
    // - `${drinkId}` (legacy)
    // - `${drinkId}:${size}` where size is S | M | L
    const itemMap = new Map<string, string | null>(); // drinkId -> size|null
    for (const tokenRaw of itemsRaw as string[]) {
      const token = tokenRaw.trim();
      if (!token) continue;

      const [drinkId, maybeSize] = token.split(":");
      if (!drinkId || !DRINK_ID_SET.has(drinkId)) continue;

      if (!maybeSize) {
        itemMap.set(drinkId, null);
        continue;
      }

      const size = maybeSize.trim().toUpperCase();
      if (size !== "S" && size !== "M" && size !== "L") continue;
      itemMap.set(drinkId, size);
    }

    const items = Array.from(itemMap.entries()).map(([drinkId, size]) =>
      size ? `${drinkId}:${size}` : drinkId
    );

    if (items.length === 0) {
      return NextResponse.json({ error: "No valid items selected" }, { status: 400 });
    }

    const order: Order = {
      session_id,
      user_id,
      items,
      created_at: new Date().toISOString(),
    };

    const saved = await addOrder(order);
    return NextResponse.json({ ok: true, order: saved }, { status: 201 });
  } catch (err) {
    return NextResponse.json({ error: "internal_error", detail: err instanceof Error ? err.message : String(err) }, { status: 500 });
  }
}

