"use client";

import { useTranslation } from "@/components/providers/LocaleProvider";
import type { Locale } from "@/i18n/config";

const options: { value: Locale; labelKey: "nav.english" | "nav.arabic" }[] = [
  { value: "en", labelKey: "nav.english" },
  { value: "ar", labelKey: "nav.arabic" },
];

export function LanguageSwitcher() {
  const { locale, setLocale, t } = useTranslation();

  return (
    <div
      role="group"
      aria-label={t("nav.language")}
      className="flex items-center rounded-full border border-slate-200/80 bg-slate-100/70 p-0.5 shadow-inner shadow-slate-900/[0.03] sm:p-1 dark:border-zinc-700/80 dark:bg-zinc-900/70"
    >
      {options.map((option) => {
        const isActive = locale === option.value;

        return (
          <button
            key={option.value}
            type="button"
            aria-label={t(option.labelKey)}
            aria-pressed={isActive}
            onClick={() => setLocale(option.value)}
            className={`min-w-[1.75rem] rounded-full px-1.5 py-1 text-[10px] font-semibold tracking-wide transition-all duration-200 sm:min-w-[2.25rem] sm:px-2.5 sm:py-1.5 sm:text-xs ${
              isActive
                ? "bg-white text-violet-700 shadow-sm ring-1 ring-slate-200/80 dark:bg-zinc-800 dark:text-violet-300 dark:ring-zinc-600/80"
                : "text-slate-500 hover:text-slate-800 dark:text-zinc-400 dark:hover:text-zinc-200"
            }`}
          >
            {option.value === "en" ? "EN" : "AR"}
          </button>
        );
      })}
    </div>
  );
}
