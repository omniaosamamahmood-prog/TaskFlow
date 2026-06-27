"use client";

import Link from "next/link";
import { signOut, useSession } from "next-auth/react";
import { LanguageSwitcher } from "@/components/layout/LanguageSwitcher";
import { useTranslation } from "@/components/providers/LocaleProvider";
import { Button } from "@/components/ui/Button";

function TaskFlowLogo({ compact = false }: { compact?: boolean }) {
  return (
    <span
      className={`flex shrink-0 items-center justify-center rounded-lg bg-gradient-to-br from-violet-600 to-indigo-600 shadow-md shadow-violet-500/25 ring-1 ring-violet-500/20 transition-transform duration-200 group-hover:scale-[1.03] sm:rounded-xl ${
        compact ? "h-8 w-8" : "h-8 w-8 sm:h-9 sm:w-9"
      }`}
    >
      <svg
        aria-hidden="true"
        viewBox="0 0 24 24"
        fill="none"
        className="h-4 w-4 text-white sm:h-[1.125rem] sm:w-[1.125rem]"
      >
        <path
          d="M7 6.5h10M7 12h7M7 17.5h10"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
        />
        <circle cx="17.5" cy="12" r="2" fill="currentColor" />
      </svg>
    </span>
  );
}

function LogOutIcon() {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M7.5 17.5h-2.667A1.667 1.667 0 0 1 3.333 15.833V4.167A1.667 1.667 0 0 1 5 2.5h2.5M13.333 13.333 17.5 10l-4.167-3.333M17.5 10H7.5"
        stroke="currentColor"
        strokeWidth="1.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export function Navbar() {
  const { data: session, status } = useSession();
  const { t } = useTranslation();
  const isAuthenticated = status === "authenticated";

  return (
    <header className="sticky top-0 z-50 shrink-0 border-b border-slate-200/60 bg-white/70 shadow-[0_1px_3px_0_rgba(15,23,42,0.04)] backdrop-blur-xl backdrop-saturate-150 dark:border-zinc-800/60 dark:bg-zinc-950/70 dark:shadow-[0_1px_3px_0_rgba(0,0,0,0.2)]">
      <nav className="flex h-14 w-full min-w-0 items-center justify-between gap-2 px-3 sm:h-[4.25rem] sm:gap-3 sm:px-6 lg:px-10">
        <Link
          href={isAuthenticated ? "/dashboard" : "/"}
          className="group flex min-w-0 items-center gap-2 rounded-xl outline-offset-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-violet-500 sm:gap-3"
        >
          <TaskFlowLogo compact />
          <span className="truncate text-sm font-bold tracking-tight text-slate-950 sm:text-[1.0625rem] dark:text-zinc-50">
            Task
            <span className="bg-gradient-to-r from-violet-600 to-indigo-600 bg-clip-text text-transparent dark:from-violet-400 dark:to-indigo-400">
              Flow
            </span>
          </span>
        </Link>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-3 md:gap-4">
          <LanguageSwitcher />
          {status === "loading" ? null : isAuthenticated ? (
            <>
              <span className="hidden max-w-[10rem] truncate text-sm font-medium text-slate-600 md:inline dark:text-zinc-400">
                {session.user?.name}
              </span>
              <Button
                variant="outline"
                onClick={() => signOut({ callbackUrl: "/" })}
                aria-label={t("nav.logOut")}
                className="border-slate-200/80 px-2 py-1.5 text-xs shadow-sm hover:border-slate-300 hover:shadow sm:px-4 sm:py-2 sm:text-sm dark:border-zinc-700 dark:hover:border-zinc-600"
              >
                <span className="hidden sm:inline">{t("nav.logOut")}</span>
                <span className="sm:hidden">
                  <LogOutIcon />
                </span>
              </Button>
            </>
          ) : (
            <Button
              href="/login"
              variant="brand"
              className="px-3 py-1.5 text-xs transition-all duration-200 hover:-translate-y-px active:translate-y-0 sm:px-5 sm:py-2 sm:text-sm"
            >
              {t("nav.logIn")}
            </Button>
          )}
        </div>
      </nav>
    </header>
  );
}
