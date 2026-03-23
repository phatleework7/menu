"use client";

import LanguageToggle from "@/components/LanguageToggle";
import { useLang } from "@/hooks/useLang";

export default function Home() {
  const { lang, setLang } = useLang();

  return (
    <main className="min-h-dvh bg-slate-50 px-4 py-10">
      <div className="mx-auto max-w-md">
        <h1 className="text-2xl font-semibold text-slate-900">
          {lang === "vi" ? "TUV Rheinland | Đặt đồ uống QR" : "TUV Rheinland | QR Drink Ordering"}
        </h1>
        <div className="mt-3 flex justify-end">
          <LanguageToggle lang={lang} setLang={setLang} />
        </div>

        <p className="mt-2 text-sm text-slate-600">
          {lang === "vi"
            ? "Khách quét QR để mở trang menu theo tour (session_id). Không cần đăng nhập. Không hiển thị giá."
            : "Guests scan a QR code to open the menu for a tour (session_id). No login required. No prices displayed."}
        </p>

        <div className="mt-6 grid grid-cols-1 gap-3">
          <a
            className="rounded-2xl bg-slate-900 px-5 py-4 text-center text-white font-semibold active:opacity-90"
            href="/manager"
          >
            {lang === "vi" ? "Trang quản lý" : "Manager dashboard"}
          </a>
          <a
            className="rounded-2xl bg-white px-5 py-4 text-center text-slate-900 font-semibold border border-slate-200 active:opacity-90"
            href="/menu"
          >
            {lang === "vi" ? "Mở trang đặt món" : "Open ordering page"}
          </a>
        </div>

        <div className="mt-6 rounded-2xl border border-slate-200 bg-white p-4 text-xs text-slate-600">
          {lang === "vi" ? (
            <>
              Tip: Trang đặt món cần tham số <code>session_id</code> (từ QR code).
            </>
          ) : (
            <>
              Tip: The ordering page needs a <code>session_id</code> parameter (from
              the QR code).
            </>
          )}
        </div>
      </div>
    </main>
  );
}
