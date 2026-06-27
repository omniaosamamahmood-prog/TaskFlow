import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { BoardManager } from "@/components/boards/BoardManager";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { MainContainer } from "@/components/layout/MainContainer";
import { PageBackground } from "@/components/layout/PageBackground";
import { authOptions } from "@/lib/auth";
import { getLocale } from "@/i18n/get-locale";
import { getTranslations } from "@/i18n/get-translations";

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/login");
  }

  const locale = await getLocale();
  const t = getTranslations(locale);
  const userName = session.user?.name ?? t("dashboard.guest");

  return (
    <>
      <PageBackground />
      <MainContainer className="overflow-x-hidden">
        <div className="relative space-y-5 sm:space-y-6 lg:space-y-8">
          <header className="overflow-hidden rounded-2xl border border-white/60 bg-white/75 p-5 shadow-sm shadow-slate-900/[0.03] backdrop-blur-sm sm:p-6 lg:p-8 dark:border-zinc-800/60 dark:bg-zinc-950/75">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  {t("dashboard.title")}
                </p>
                <h1 className="mt-2 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
                  {t("dashboard.welcome", { name: userName })}
                </h1>
                <p className="mt-2 max-w-xl text-sm leading-6 text-slate-600 sm:text-base dark:text-zinc-400">
                  {t("boards.subtitle")}
                </p>
              </div>

              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 shadow-lg shadow-violet-500/25 ring-1 ring-violet-500/20 sm:h-14 sm:w-14">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  className="h-5 w-5 text-white sm:h-6 sm:w-6"
                >
                  <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                  <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                  <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                  <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.75" />
                </svg>
              </div>
            </div>
          </header>

          <AnalyticsDashboard />

          <BoardManager />
        </div>
      </MainContainer>
    </>
  );
}
