"use client";

import type { Lang } from "@/lib/menu";

export default function LanguageToggle({
  lang,
  setLang,
}: {
  lang: Lang;
  setLang: (next: Lang) => void;
}) {
  return (
    <div className="flex items-center gap-2">
      <button
        type="button"
        onClick={() => setLang("vi")}
        className={`rounded-xl border px-3 py-2 text-xs font-semibold active:opacity-90 ${
          lang === "vi"
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        VN
      </button>
      <button
        type="button"
        onClick={() => setLang("en")}
        className={`rounded-xl border px-3 py-2 text-xs font-semibold active:opacity-90 ${
          lang === "en"
            ? "border-slate-900 bg-slate-900 text-white"
            : "border-slate-200 bg-white text-slate-900"
        }`}
      >
        EN
      </button>
    </div>
  );
}

