"use client";

import { useEffect, useMemo, useState } from "react";
import DrinkCheckboxList from "@/components/menu/DrinkCheckboxList";
import { DRINKS, type Size } from "@/lib/menu";
import { getOrCreateUserId, getUserName, setUserName } from "@/lib/user";
import LanguageToggle from "@/components/LanguageToggle";
import { useLang } from "@/hooks/useLang";

export default function MenuPage() {
  const { lang, setLang } = useLang();
  const [sessionId, setSessionId] = useState("");

  const [userId, setUserId] = useState<string>("");
  const [name, setName] = useState<string>("");
  const [nameReady, setNameReady] = useState(false);

  const [selected, setSelected] = useState<Record<string, Size>>({});
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string>("");
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      setSessionId(url.searchParams.get("session_id") ?? "");
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    try {
      const uid = getOrCreateUserId();
      setUserId(uid);
      const existingName = getUserName() ?? "";
      if (existingName) setName(existingName);
      setNameReady(true);
    } catch {
      // ignore
    }
  }, []);

  const displayName = useMemo(() => {
    const trimmed = name.trim();
    if (trimmed.length > 0) return trimmed;
    return lang === "vi" ? "Khách" : "Guest";
  }, [name, lang]);

  async function onConfirm() {
    setError("");
    setSuccess(false);

    if (!sessionId) {
      setError(
        lang === "vi"
          ? "Thiếu `session_id`. Vui lòng quét lại QR."
          : "Missing `session_id`. Please scan the QR again."
      );
      return;
    }
    if (!userId) {
      setError(
        lang === "vi"
          ? "Đang khởi tạo id thiết bị. Vui lòng thử lại."
          : "Preparing your device id. Please try again."
      );
      return;
    }
    if (Object.keys(selected).length === 0) {
      setError(lang === "vi" ? "Vui lòng chọn ít nhất 1 món." : "Please select at least 1 drink.");
      return;
    }

    // Store name locally for better UX (backend doesn't need it).
    try {
      setUserName(name.trim().length > 0 ? name.trim() : "");
    } catch {
      // ignore
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          session_id: sessionId,
          user_id: userId,
          // Store each selected drink with its size.
          // Format: `${drinkId}:${size}`.
          items: Object.entries(selected).map(
            ([drinkId, size]) => `${drinkId}:${size}`
          ),
        }),
      });

      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(
          data?.error
            ? String(data.error)
            : lang === "vi"
              ? "Lỗi khi gửi order."
              : "Error sending your order."
        );
        return;
      }

      setSuccess(true);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : lang === "vi"
            ? "Lỗi khi gửi order."
            : "Error sending your order."
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <main className="min-h-dvh bg-slate-50 pb-28">
      <div className="mx-auto max-w-md px-4 py-5">
        <header className="rounded-3xl bg-white border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                {lang === "vi" ? "Đặt đồ uống theo tour" : "Order drinks for this tour"}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                Tour: <span className="font-mono">{sessionId || "-"}</span>
              </div>
            </div>

            <div className="text-right">
              <div className="text-xs text-slate-500">
                {lang === "vi" ? "Khách" : "Customer"}
              </div>
              <div className="text-sm font-semibold">{displayName}</div>
            </div>
          </div>

          <div className="mt-3 flex items-center justify-end">
            <LanguageToggle lang={lang} setLang={setLang} />
          </div>

          <div className="mt-4">
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "vi" ? "Tên (tuỳ chọn)" : "Name (optional)"}
            </label>
            <input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={lang === "vi" ? "VD: An / Hải / ..." : "e.g. Alex / Sam / ..."}
              disabled={success || !nameReady}
              className="mt-2 w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-400 disabled:opacity-60"
            />
          </div>
        </header>

        <section className="mt-4">
          <DrinkCheckboxList
            selected={selected}
            disabled={success}
            lang={lang}
            onChange={(next) => {
              setSelected(next);
              setError("");
              setSuccess(false);
            }}
          />
        </section>

        {error ? (
          <div className="mt-4 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
            {error}
          </div>
        ) : null}

        {success ? (
          <div className="mt-4 rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            {lang === "vi"
              ? "Cảm ơn bạn! Đơn hàng đã được gửi."
              : "Thank you! Your order has been submitted."}
          </div>
        ) : null}

        <section className="mt-4 rounded-3xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-700">{lang === "vi" ? "Tips" : "Tips"}</div>
          <ul className="mt-2 space-y-1 text-xs text-slate-600 list-disc pl-5">
            <li>
              {lang === "vi"
                ? "Chọn nhiều món bằng checkbox."
                : "Select multiple drinks using checkboxes."}
            </li>
            <li>{lang === "vi" ? "Không hiển thị giá." : "No prices are displayed."}</li>
            <li>
              {lang === "vi"
                ? "Mỗi device có thể đặt nhiều lần (MVP)."
                : "Each device can submit multiple times (MVP)."}
            </li>
          </ul>
        </section>
      </div>

      <div
        className="fixed left-0 right-0 bottom-0 bg-white/95 backdrop-blur border-t border-slate-200 px-4 py-3"
        style={{ paddingBottom: "max(12px, env(safe-area-inset-bottom))" }}
      >
        <div className="mx-auto max-w-md">
          <button
            onClick={onConfirm}
            disabled={submitting || success || !sessionId || !userId}
            className="w-full rounded-2xl bg-slate-900 px-5 py-4 text-sm font-semibold text-white active:opacity-90 disabled:opacity-60 disabled:active:opacity-60"
          >
            {submitting
              ? lang === "vi"
                ? "Đang gửi..."
                : "Submitting..."
              : success
                ? lang === "vi"
                  ? "Đã xác nhận"
                  : "Confirmed"
                : lang === "vi"
                  ? "Xác nhận đơn"
                  : "Confirm Order"}
          </button>

          <div className="mt-2 flex items-center justify-between">
            <div className="text-xs text-slate-500">
              {lang === "vi"
                ? `${Object.keys(selected).length} món • ${DRINKS.length} món trong menu`
                : `${Object.keys(selected).length} selected • ${DRINKS.length} total`}
            </div>
            <button
              type="button"
              className="text-xs font-semibold text-slate-600 active:opacity-70 disabled:opacity-40"
              onClick={() => {
                if (success || submitting) return;
                setSelected({});
                setError("");
              }}
              disabled={success || submitting || Object.keys(selected).length === 0}
            >
              {lang === "vi" ? "Xoá chọn" : "Clear selection"}
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}

