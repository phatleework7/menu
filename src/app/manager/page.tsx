"use client";

import { useEffect, useMemo, useState } from "react";
import LanguageToggle from "@/components/LanguageToggle";
import { useLang } from "@/hooks/useLang";

type SessionSummary = {
  session_id: string;
  total_users: number;
  items: Record<string, number>;
};

function formatSessionId(id: string) {
  if (!id) return "";
  if (id.length <= 10) return id;
  return id.slice(0, 6) + "..." + id.slice(-4);
}

export default function ManagerPage() {
  const { lang, setLang } = useLang();
  const [passParam, setPassParam] = useState("");

  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [sessions, setSessions] = useState<SessionSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string>("");

  const [expanded, setExpanded] = useState<string>("");

  const [sessionIdInput, setSessionIdInput] = useState("");
  const menuLink = useMemo(() => {
    if (!sessionIdInput) return "";
    if (typeof window === "undefined") return "";
    return `${window.location.origin}/menu?session_id=${encodeURIComponent(sessionIdInput)}`;
  }, [sessionIdInput]);

  const qrUrl = useMemo(() => {
    if (!menuLink) return "";
    // QR server-side from Google's public chart API (optional; không cần thêm dependency).
    return `https://chart.googleapis.com/chart?cht=qr&chs=220x220&chl=${encodeURIComponent(
      menuLink
    )}`;
  }, [menuLink]);

  useEffect(() => {
    setSessionIdInput((prev) => prev || (crypto.randomUUID ? crypto.randomUUID() : String(Date.now())));
  }, []);

  useEffect(() => {
    try {
      const url = new URL(window.location.href);
      setPassParam(url.searchParams.get("pass") ?? "");
    } catch {
      // ignore
    }
  }, []);

  async function load() {
    setLoading(true);
    setError("");
    try {
      const qs = new URLSearchParams();
      qs.set("date", date);
      if (passParam) qs.set("pass", passParam);

      const res = await fetch(`/api/manager/sessions?${qs.toString()}`);
      if (!res.ok) {
        const data = await res.json().catch(() => null);
        setError(
          data?.error
            ? String(data.error)
            : lang === "vi"
              ? "Không tải được sessions."
              : "Failed to load sessions."
        );
        return;
      }

      const data = (await res.json()) as { sessions: SessionSummary[] };
      setSessions(Array.isArray(data.sessions) ? data.sessions : []);
    } catch (e) {
      setError(
        e instanceof Error
          ? e.message
          : lang === "vi"
            ? "Lỗi khi tải dữ liệu."
            : "Error loading data."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [date, passParam]);

  async function copyMenuLink() {
    if (!menuLink) return;
    try {
      await navigator.clipboard.writeText(menuLink);
    } catch {
      // fallback
      const ta = document.createElement("textarea");
      ta.value = menuLink;
      document.body.appendChild(ta);
      ta.select();
      document.execCommand("copy");
      document.body.removeChild(ta);
    }
  }

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-6 pb-16">
      <div className="mx-auto max-w-md">
        <header className="rounded-3xl bg-white border border-slate-200 p-4">
          <div className="flex items-start justify-between gap-3">
            <div>
              <div className="text-sm font-semibold text-slate-900">
                {lang === "vi" ? "Bảng điều khiển quản lý" : "Manager dashboard"}
              </div>
              <div className="mt-1 text-xs text-slate-500">
                {lang === "vi"
                  ? "Xem các phiên theo ngày + tổng hợp đơn (tổng khách / loại đồ uống)."
                  : "View sessions by day + order summary (total users / drink types)."}
              </div>
            </div>
            <div className="text-right text-xs text-slate-500">
              {lang === "vi"
                ? passParam
                  ? "Đã bảo vệ"
                  : "MVP (không bảo vệ)"
                : passParam
                  ? "Protected"
                  : "MVP (no protection)"}
            </div>
          </div>

          <div className="mt-4 flex items-center gap-3">
            <div className="flex-1">
              <label className="text-xs font-semibold text-slate-700">
                {lang === "vi" ? "Ngày" : "Date"}
              </label>
            </div>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-400"
            />
          </div>

          <div className="mt-3 flex justify-end">
            <LanguageToggle lang={lang} setLang={setLang} />
          </div>
        </header>

        <section className="mt-4 rounded-3xl bg-white border border-slate-200 p-4">
          <div className="text-xs font-semibold text-slate-700">
            {lang === "vi" ? "Tạo session QR (tuỳ chọn)" : "Create QR session (optional)"}
          </div>
          <div className="mt-3">
            <label className="block text-xs font-semibold text-slate-700">
              {lang === "vi" ? "Session ID" : "Session ID"}
            </label>
            <div className="mt-2 flex gap-2">
              <input
                value={sessionIdInput}
                onChange={(e) => setSessionIdInput(e.target.value)}
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-400"
              />
              <button
                type="button"
                onClick={() => {
                  const next = crypto.randomUUID ? crypto.randomUUID() : String(Date.now());
                  setSessionIdInput(next);
                }}
                className="rounded-2xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 active:opacity-80"
              >
                {lang === "vi" ? "Tạo" : "Generate"}
              </button>
            </div>

            <div className="mt-3 grid grid-cols-2 gap-3 items-center">
              <button
                type="button"
                onClick={copyMenuLink}
                disabled={!menuLink}
                className="col-span-2 rounded-2xl bg-slate-900 px-4 py-3 text-sm font-semibold text-white active:opacity-90 disabled:opacity-60"
              >
                {lang === "vi" ? "Copy link menu" : "Copy Menu Link"}
              </button>
              {qrUrl ? (
                <div className="col-span-1 flex items-center justify-center">
                  <img
                    src={qrUrl}
                    alt="QR code"
                    className="h-[150px] w-[150px]"
                    referrerPolicy="no-referrer"
                  />
                </div>
              ) : (
                <div className="col-span-1 text-xs text-slate-500">
                  {lang === "vi" ? "Đang chuẩn bị QR..." : "Preparing QR..."}
                </div>
              )}
              <div className="col-span-1 text-xs text-slate-600">
                <div className="font-semibold text-slate-800">
                  {lang === "vi" ? "Link menu" : "Menu link"}
                </div>
                <div className="mt-1 break-all">{menuLink || "-"}</div>
              </div>
            </div>
          </div>
        </section>

        <section className="mt-4">
          <div className="flex items-center justify-between">
            <div className="text-sm font-semibold text-slate-900">
              {lang === "vi"
                ? "Sessions theo ngày đã chọn"
                : "Sessions for selected date"}
            </div>
            <button
              type="button"
              className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-slate-900 active:opacity-80"
              onClick={load}
              disabled={loading}
            >
              {loading ? (lang === "vi" ? "Đang tải..." : "Loading...") : "Refresh"}
            </button>
          </div>

          {error ? (
            <div className="mt-3 rounded-2xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800">
              {error}
            </div>
          ) : null}

          {sessions.length === 0 && !loading ? (
            <div className="mt-3 rounded-2xl border border-slate-200 bg-white px-4 py-6 text-center text-sm text-slate-600">
              {lang === "vi" ? "Chưa có đơn nào cho ngày này." : "No orders yet for this date."}
            </div>
          ) : null}

          <div className="mt-3 space-y-3">
            {sessions.map((s) => {
              const isOpen = expanded === s.session_id;
              const itemsEntries = Object.entries(s.items).sort((a, b) => b[1] - a[1]);
              return (
                <div
                  key={s.session_id}
                  className="rounded-3xl border border-slate-200 bg-white p-4"
                >
                  <button
                    type="button"
                    onClick={() => setExpanded((prev) => (prev === s.session_id ? "" : s.session_id))}
                    className="w-full text-left"
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="text-xs font-semibold text-slate-500">
                          {lang === "vi" ? "Mã session" : "Session ID"}
                        </div>
                        <div className="mt-1 font-mono text-sm font-semibold text-slate-900">
                          {formatSessionId(s.session_id)}
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="text-xs text-slate-500">
                          {lang === "vi" ? "Tổng khách" : "Total users"}
                        </div>
                        <div className="text-lg font-semibold text-slate-900">
                          {s.total_users}
                        </div>
                      </div>
                    </div>
                  </button>

                  {isOpen ? (
                    <div className="mt-3">
                      {itemsEntries.length === 0 ? (
                        <div className="text-xs text-slate-500">
                          {lang === "vi" ? "Chưa có món nào." : "No drinks yet."}
                        </div>
                      ) : (
                        <div className="grid grid-cols-2 gap-2">
                          {itemsEntries.slice(0, 10).map(([drinkId, count]) => (
                            <div
                              key={drinkId}
                              className="rounded-2xl border border-slate-200 bg-slate-50 px-3 py-2"
                            >
                              <div className="text-[11px] font-semibold text-slate-600">
                                {drinkId}
                              </div>
                              <div className="text-base font-semibold text-slate-900">
                                {count}
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                      {itemsEntries.length > 10 ? (
                        <div className="mt-2 text-xs text-slate-500">
                          {lang === "vi"
                            ? `+${itemsEntries.length - 10} loại món khác`
                            : `+${itemsEntries.length - 10} other drink types`}
                        </div>
                      ) : null}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </main>
  );
}

