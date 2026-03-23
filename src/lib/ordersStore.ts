import fs from "node:fs/promises";
import path from "node:path";

export type Order = {
  session_id: string;
  user_id: string; // auto-generated per device
  // Each item token can be:
  // - `${drinkId}` (legacy)
  // - `${drinkId}:${size}` where size is S | M | L
  items: string[];
  created_at: string; // ISO timestamp
};

type OrdersFileShape = { orders: Order[] };

const DATA_DIR = path.join(process.cwd(), "data");
const ORDERS_PATH = path.join(DATA_DIR, "orders.json");

let writeQueue: Promise<void> = Promise.resolve();

function safeSessionId(sessionId: string) {
  return sessionId.trim();
}

function safeUserId(userId: string) {
  return userId.trim();
}

async function readOrdersFile(): Promise<OrdersFileShape> {
  try {
    const raw = await fs.readFile(ORDERS_PATH, "utf-8");
    const parsed = JSON.parse(raw) as OrdersFileShape;
    if (!parsed || !Array.isArray(parsed.orders)) return { orders: [] };
    return { orders: parsed.orders };
  } catch {
    return { orders: [] };
  }
}

async function writeOrdersFile(shape: OrdersFileShape): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.writeFile(ORDERS_PATH, JSON.stringify(shape, null, 2), "utf-8");
}

async function withWriteLock<T>(fn: () => Promise<T>): Promise<T> {
  // MVP: dùng queue promise để tránh race condition trong cùng process.
  const next = writeQueue.then(fn, fn);
  writeQueue = next.then(
    () => undefined,
    () => undefined
  );
  return next;
}

export function assertValidOrderDraft(draft: Partial<Order>) {
  if (!draft) throw new Error("Missing payload");
  if (typeof draft.session_id !== "string" || draft.session_id.trim().length === 0) {
    throw new Error("Invalid session_id");
  }
  if (typeof draft.user_id !== "string" || draft.user_id.trim().length === 0) {
    throw new Error("Invalid user_id");
  }
  if (!Array.isArray(draft.items) || draft.items.some((x) => typeof x !== "string")) {
    throw new Error("Invalid items");
  }
}

export async function addOrder(order: Order): Promise<Order> {
  assertValidOrderDraft(order);

  const normalized: Order = {
    session_id: safeSessionId(order.session_id),
    user_id: safeUserId(order.user_id),
    items: order.items,
    created_at: order.created_at,
  };

  return withWriteLock(async () => {
    const file = await readOrdersFile();

    file.orders.push(normalized);
    await writeOrdersFile(file);
    return normalized;
  });
}

export function countSummaryFromOrders(orders: Order[]) {
  const totalUsers = new Set(orders.map((o) => o.user_id)).size;
  const items: Record<string, number> = {};
  for (const o of orders) {
    for (const token of o.items) {
      const drinkId = token.split(":")[0];
      if (!drinkId) continue;
      items[drinkId] = (items[drinkId] ?? 0) + 1;
    }
  }
  return { total_users: totalUsers, items };
}

export async function getSessionSummary(sessionId: string) {
  const id = safeSessionId(sessionId);
  const file = await readOrdersFile();
  const orders = file.orders.filter((o) => o.session_id === id);
  return countSummaryFromOrders(orders);
}

export async function listSessionsByDate(dateISO: string) {
  // dateISO: YYYY-MM-DD
  const file = await readOrdersFile();

  const target = dateISO.trim();
  const grouped = new Map<
    string,
    { session_id: string; total_users: number; items: Record<string, number>; _users: Set<string> }
  >();

  for (const o of file.orders) {
    const day = new Date(o.created_at).toISOString().slice(0, 10); // dùng UTC cho ổn định
    if (day !== target) continue;

    const cur = grouped.get(o.session_id) ?? {
      session_id: o.session_id,
      total_users: 0,
      items: {},
      _users: new Set<string>(),
    };

    cur._users.add(o.user_id);
    for (const token of o.items) {
      const drinkId = token.split(":")[0];
      if (!drinkId) continue;
      cur.items[drinkId] = (cur.items[drinkId] ?? 0) + 1;
    }

    grouped.set(o.session_id, cur);
  }

  const sessions = Array.from(grouped.values()).map((g) => ({
    session_id: g.session_id,
    total_users: g._users.size,
    items: g.items,
  }));

  // Sắp theo session_id tăng dần (mặc định)
  sessions.sort((a, b) => a.session_id.localeCompare(b.session_id));
  return sessions;
}

