const USER_ID_KEY = "tuv:user_id";
const USER_NAME_KEY = "tuv:user_name";

export function getOrCreateUserId(): string {
  if (typeof window === "undefined") {
    throw new Error("getOrCreateUserId() chỉ chạy ở phía client.");
  }

  const existing = window.localStorage.getItem(USER_ID_KEY);
  if (existing && existing.length > 0) return existing;

  const newId =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID()
      : String(Date.now()) + "-" + Math.random().toString(16).slice(2);

  window.localStorage.setItem(USER_ID_KEY, newId);
  return newId;
}

export function setUserName(name: string) {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(USER_NAME_KEY, name);
}

export function getUserName(): string | null {
  if (typeof window === "undefined") return null;
  return window.localStorage.getItem(USER_NAME_KEY);
}

