"use client";

import { useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";
import { inputStyles } from "@/lib/form-styles";
import {
  BOARD_TEMPLATE_IDS,
  getBoardTemplate,
  type CatalogTemplateId,
} from "@/lib/board-templates";

type BoardOnboardingProps = {
  creating: boolean;
  error: string;
  onCreate: (input: { title?: string; templateId: string }) => Promise<void>;
};

const templateKeys: Record<
  CatalogTemplateId,
  "onboarding.templates.personal" | "onboarding.templates.software" | "onboarding.templates.study"
> = {
  personal: "onboarding.templates.personal",
  software: "onboarding.templates.software",
  study: "onboarding.templates.study",
};

export function BoardOnboarding({
  creating,
  error,
  onCreate,
}: BoardOnboardingProps) {
  const { t, locale } = useTranslation();
  const [showScratchForm, setShowScratchForm] = useState(false);
  const [scratchTitle, setScratchTitle] = useState("");
  const [activeTemplateId, setActiveTemplateId] = useState<string | null>(null);

  const handleTemplate = async (templateId: CatalogTemplateId) => {
    if (creating) return;
    setActiveTemplateId(templateId);
    await onCreate({ templateId });
  };

  const handleScratch = async (e: React.FormEvent) => {
    e.preventDefault();
    if (creating) return;
    setActiveTemplateId("blank");
    await onCreate({ title: scratchTitle, templateId: "blank" });
  };

  return (
    <section className="w-full min-w-0">
      <div className="max-w-3xl">
        <h2 className="text-xl font-bold tracking-tight text-slate-950 sm:text-2xl dark:text-zinc-50">
          {t("onboarding.title")}
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-zinc-400">
          {t("onboarding.body")}
        </p>
      </div>

      {error && (
        <div
          role="alert"
          className="mt-5 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </div>
      )}

      <div className="mt-6 grid w-full gap-3 sm:grid-cols-3">
        {BOARD_TEMPLATE_IDS.map((templateId) => {
          const seed = getBoardTemplate(templateId, locale);
          const isActive = creating && activeTemplateId === templateId;

          return (
            <button
              key={templateId}
              type="button"
              disabled={creating}
              onClick={() => handleTemplate(templateId)}
              className="rounded-2xl border border-slate-200/80 bg-white p-4 text-start shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:border-violet-200 hover:shadow-md disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:p-5 dark:border-zinc-800 dark:bg-zinc-950 dark:hover:border-violet-800/60"
            >
              <p className="text-sm font-semibold text-slate-950 dark:text-zinc-50">
                {t(`${templateKeys[templateId]}.name`)}
              </p>
              <p className="mt-1 text-xs leading-5 text-slate-500 dark:text-zinc-400">
                {t(`${templateKeys[templateId]}.description`)}
              </p>
              <p className="mt-3 text-[11px] font-medium text-violet-700 dark:text-violet-300">
                {isActive
                  ? t("onboarding.creating")
                  : seed.lists.map((list) => list.title).join(" → ")}
              </p>
            </button>
          );
        })}
      </div>

      <div className="mt-5">
        {showScratchForm ? (
          <form
            onSubmit={handleScratch}
            className="rounded-2xl border border-slate-200/80 bg-white p-4 dark:border-zinc-800 dark:bg-zinc-950"
          >
            <label
              htmlFor="scratch-board-title"
              className="text-sm font-semibold text-slate-950 dark:text-zinc-50"
            >
              {t("onboarding.startFromScratch")}
            </label>
            <p className="mt-1 text-xs text-slate-500 dark:text-zinc-400">
              {t("onboarding.scratchHint")}
            </p>
            <div className="mt-3 flex flex-col gap-3 sm:flex-row">
              <input
                id="scratch-board-title"
                type="text"
                required
                autoFocus
                disabled={creating}
                placeholder={t("boards.boardTitlePlaceholder")}
                value={scratchTitle}
                className={inputStyles}
                onChange={(e) => setScratchTitle(e.target.value)}
              />
              <div className="flex gap-2">
                <Button
                  type="submit"
                  variant="brand"
                  disabled={creating}
                  className="whitespace-nowrap"
                >
                  {creating && activeTemplateId === "blank"
                    ? t("onboarding.creating")
                    : t("common.create")}
                </Button>
                <Button
                  type="button"
                  variant="secondary"
                  disabled={creating}
                  onClick={() => {
                    setShowScratchForm(false);
                    setScratchTitle("");
                  }}
                >
                  {t("common.cancel")}
                </Button>
              </div>
            </div>
          </form>
        ) : (
          <Button
            type="button"
            variant="outline"
            disabled={creating}
            onClick={() => setShowScratchForm(true)}
          >
            {t("onboarding.startFromScratch")}
          </Button>
        )}
      </div>
    </section>
  );
}
