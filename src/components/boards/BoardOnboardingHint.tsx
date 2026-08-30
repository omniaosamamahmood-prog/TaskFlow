"use client";

import { useEffect, useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { IconButton } from "@/components/ui/IconButton";

const HINT_STORAGE_KEY = "taskflow:board-hint-dismissed";

function CloseIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 16 16" fill="none" className="h-4 w-4">
      <path
        d="M4 4l8 8M12 4l-8 8"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
      />
    </svg>
  );
}

export function BoardOnboardingHint() {
  const { t } = useTranslation();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    try {
      if (localStorage.getItem(HINT_STORAGE_KEY) !== "1") {
        setVisible(true);
      }
    } catch {
      setVisible(true);
    }
  }, []);

  const dismiss = () => {
    setVisible(false);
    try {
      localStorage.setItem(HINT_STORAGE_KEY, "1");
    } catch {
      // Ignore storage failures; the hint simply stays dismissed for this visit.
    }
  };

  if (!visible) return null;

  return (
    <div
      role="status"
      className="flex items-start gap-3 rounded-xl border border-violet-200/80 bg-violet-50 px-3.5 py-3 text-sm text-violet-900 dark:border-violet-800/50 dark:bg-violet-950/40 dark:text-violet-100"
    >
      <p className="min-w-0 flex-1 leading-6">{t("onboarding.hint")}</p>
      <IconButton
        label={t("onboarding.hintDismiss")}
        variant="ghost"
        className="mt-0.5 text-violet-700 hover:bg-violet-100 hover:text-violet-900 dark:text-violet-200 dark:hover:bg-violet-900/60 dark:hover:text-white"
        onClick={dismiss}
      >
        <CloseIcon />
      </IconButton>
    </div>
  );
}
