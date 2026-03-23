"use client";

import {
  DRINKS,
  type Drink,
  type Size,
  DRINK_ID_SET,
  SIZES,
  type Lang,
} from "@/lib/menu";
import { useMemo, useState } from "react";

function getDrinkLabel(drink: Drink, lang: Lang) {
  // Safety fallback to avoid runtime crashes if lang/localization data is missing.
  const name = drink.name;
  if (!name) return drink.id;
  return name[lang] ?? name.en ?? name.vi ?? drink.id;
}

export default function DrinkCheckboxList({
  selected,
  onChange,
  disabled = false,
  lang,
}: {
  selected: Record<string, Size>;
  onChange: (nextSelected: Record<string, Size>) => void;
  disabled?: boolean;
  lang: Lang;
}) {
  const selectedSet = useMemo(() => new Set(Object.keys(selected)), [selected]);
  const [filter, setFilter] = useState("");

  const filteredDrinks = useMemo(() => {
    const q = filter.trim().toLowerCase();
    if (!q) return DRINKS;
    return DRINKS.filter((d) => getDrinkLabel(d, lang).toLowerCase().includes(q));
  }, [filter, lang]);

  function toggle(drink: Drink) {
    if (disabled) return;
    const id = drink.id;
    if (!DRINK_ID_SET.has(id)) return;
    if (selectedSet.has(id)) {
      const next = { ...selected };
      delete next[id];
      onChange(next);
    } else {
      // Default size when first selecting.
      onChange({ ...selected, [id]: "M" });
    }
  }

  return (
    <div className="space-y-3">
      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        <label className="block text-xs font-semibold text-slate-700">
          {lang === "vi" ? "Tìm món (tùy chọn)" : "Search (optional)"}
        </label>
        <input
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
          placeholder={lang === "vi" ? "VD: Phin, Trà, Freeze..." : "e.g. Phin, Tea, Freeze..."}
          disabled={disabled}
          className="mt-2 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-sm outline-none focus:border-slate-400 disabled:opacity-60"
        />
      </div>

      <div className="rounded-2xl border border-slate-200 bg-white p-3">
        <div className="flex items-center justify-between">
          <div className="text-xs font-semibold text-slate-700">
            {lang === "vi" ? "Chọn món" : "Select drinks"}
          </div>
          <div className="text-xs text-slate-500">
            {Object.keys(selected).length}
            {lang === "vi" ? " món" : " selected"}
          </div>
        </div>

        <div className="mt-3 grid grid-cols-1 gap-2">
          {filteredDrinks.map((drink) => {
            const checked = selectedSet.has(drink.id);
            const size = selected[drink.id];
            return (
              <div
                key={drink.id}
                className={`rounded-xl border border-slate-100 bg-slate-50 px-3 py-3 active:bg-slate-100 ${
                  disabled ? "opacity-70" : ""
                }`}
              >
                <label className="flex cursor-pointer items-center gap-3">
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggle(drink)}
                    disabled={disabled}
                    className="h-5 w-5 accent-slate-900"
                  />

                  <div className="flex items-center gap-3">
                    <div className="h-10 w-10 overflow-hidden rounded-xl bg-slate-100 flex items-center justify-center text-xs text-slate-600">
                      {drink.imageUrl ? (
                        // Placeholder until you add real images.
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={drink.imageUrl}
                          alt={getDrinkLabel(drink, lang)}
                          className="h-full w-full object-cover"
                        />
                      ) : (
                        <span className="font-semibold">
                          {(() => {
                            const label = getDrinkLabel(drink, lang);
                            return label ? label.slice(0, 1).toUpperCase() : "?";
                          })()}
                        </span>
                      )}
                    </div>
                    <span className="text-sm font-semibold text-slate-900">
                      {getDrinkLabel(drink, lang)}
                    </span>
                  </div>
                </label>

                {checked ? (
                  <div className="mt-3">
                    <div className="text-[11px] font-semibold text-slate-600">
                      {lang === "vi" ? "Size" : "Size"}
                    </div>
                    <div className="mt-2 flex gap-2">
                      {SIZES.map((s) => {
                        const isSelected = size === s;
                        return (
                          <button
                            key={s}
                            type="button"
                            disabled={disabled}
                            onClick={() => {
                              if (disabled) return;
                              onChange({ ...selected, [drink.id]: s });
                            }}
                            className={`rounded-xl border px-3 py-2 text-sm font-semibold active:opacity-90 ${
                              isSelected
                                ? "border-slate-900 bg-slate-900 text-white"
                                : "border-slate-200 bg-white text-slate-900"
                            }`}
                          >
                            {s}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

