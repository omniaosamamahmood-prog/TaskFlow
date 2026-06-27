"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslation } from "@/components/providers/LocaleProvider";
import type { TaskAnalytics } from "@/lib/task-analytics";

type AnalyticsDashboardProps = {
  boardId?: string;
  className?: string;
};

const emptyAnalytics: TaskAnalytics = {
  total: 0,
  completed: 0,
  inProgress: 0,
  todo: 0,
  productivity: 0,
};

function TotalTasksIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <rect x="4" y="4" width="16" height="16" rx="2" stroke="currentColor" strokeWidth="1.75" />
      <path d="M8 9h8M8 13h5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

function CompletedIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.75" />
      <path d="m8.5 12 2.5 2.5 4.5-5" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function InProgressIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <circle cx="12" cy="12" r="8" stroke="currentColor" strokeWidth="1.75" />
      <path d="M12 8v4l3 2" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProductivityIcon() {
  return (
    <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="h-5 w-5">
      <path d="M4 18V6M8 18v-5M12 18V9M16 18v-3M20 18V4" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" />
    </svg>
  );
}

type StatCardProps = {
  label: string;
  value: string | number;
  icon: React.ReactNode;
  accent: string;
  iconBg: string;
};

function StatCard({ label, value, icon, accent, iconBg }: StatCardProps) {
  return (
    <div className="relative overflow-hidden rounded-xl border border-slate-200/80 bg-white/80 p-4 shadow-sm shadow-slate-900/[0.03] ring-1 ring-slate-900/[0.02] backdrop-blur-sm sm:rounded-2xl sm:p-5 dark:border-zinc-700/80 dark:bg-zinc-950/70 dark:ring-zinc-800/60">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-[11px] font-semibold uppercase tracking-[0.14em] text-slate-500 sm:text-xs sm:tracking-[0.16em] dark:text-zinc-400">
            {label}
          </p>
          <p className={`mt-1.5 text-2xl font-bold tabular-nums tracking-tight sm:mt-2 sm:text-3xl ${accent}`}>
            {value}
          </p>
        </div>
        <div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 ${iconBg}`}>
          {icon}
        </div>
      </div>
    </div>
  );
}

export function AnalyticsDashboard({
  boardId,
  className = "",
}: AnalyticsDashboardProps) {
  const { t } = useTranslation();
  const [analytics, setAnalytics] = useState<TaskAnalytics>(emptyAnalytics);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchAnalytics = useCallback(async () => {
    setError("");
    setLoading(true);

    try {
      const url = boardId
        ? `/api/analytics?boardId=${boardId}`
        : "/api/analytics";
      const res = await fetch(url);
      const data = await res.json();

      if (!res.ok) {
        setError(data.message ?? t("analytics.errors.loadFailed"));
        return;
      }

      setAnalytics(data);
    } catch {
      setError(t("analytics.errors.loadRetry"));
    } finally {
      setLoading(false);
    }
  }, [boardId, t]);

  useEffect(() => {
    fetchAnalytics();
  }, [fetchAnalytics]);

  useEffect(() => {
    const handleRefresh = () => fetchAnalytics();
    window.addEventListener("taskflow:analytics-refresh", handleRefresh);
    return () =>
      window.removeEventListener("taskflow:analytics-refresh", handleRefresh);
  }, [fetchAnalytics]);

  if (loading) {
    return (
      <section className={className}>
        <div className="mb-3 sm:mb-4">
          <h2 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-zinc-50">
            {t("analytics.title")}
          </h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div
              key={index}
              className="h-[5.5rem] animate-pulse rounded-xl bg-slate-100 sm:h-[6.25rem] sm:rounded-2xl dark:bg-zinc-800/60"
            />
          ))}
        </div>
      </section>
    );
  }

  if (error) {
    return (
      <section className={className}>
        <div
          role="alert"
          className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 dark:border-red-900/50 dark:bg-red-950/50 dark:text-red-400"
        >
          {error}
        </div>
      </section>
    );
  }

  return (
    <section className={className}>
      <div className="mb-3 sm:mb-4">
        <h2 className="text-sm font-semibold text-slate-900 sm:text-base dark:text-zinc-50">
          {t("analytics.title")}
        </h2>
        <p className="mt-0.5 text-xs text-slate-500 sm:text-sm dark:text-zinc-400">
          {boardId ? t("analytics.boardSubtitle") : t("analytics.subtitle")}
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
        <StatCard
          label={t("analytics.totalTasks")}
          value={analytics.total}
          icon={<TotalTasksIcon />}
          accent="text-slate-950 dark:text-zinc-50"
          iconBg="bg-violet-100 text-violet-600 dark:bg-violet-950/50 dark:text-violet-400"
        />
        <StatCard
          label={t("analytics.completed")}
          value={analytics.completed}
          icon={<CompletedIcon />}
          accent="text-emerald-600 dark:text-emerald-400"
          iconBg="bg-emerald-100 text-emerald-600 dark:bg-emerald-950/50 dark:text-emerald-400"
        />
        <StatCard
          label={t("analytics.inProgress")}
          value={analytics.inProgress}
          icon={<InProgressIcon />}
          accent="text-indigo-600 dark:text-indigo-400"
          iconBg="bg-indigo-100 text-indigo-600 dark:bg-indigo-950/50 dark:text-indigo-400"
        />
        <StatCard
          label={t("analytics.productivity")}
          value={`${analytics.productivity}%`}
          icon={<ProductivityIcon />}
          accent="text-violet-600 dark:text-violet-400"
          iconBg="bg-gradient-to-br from-violet-100 to-indigo-100 text-violet-600 dark:from-violet-950/60 dark:to-indigo-950/60 dark:text-violet-400"
        />
      </div>
    </section>
  );
}

export function refreshAnalytics() {
  window.dispatchEvent(new Event("taskflow:analytics-refresh"));
}
