import { redirect } from "next/navigation";
import { BoardManager } from "@/components/boards/BoardManager";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { MainContainer } from "@/components/layout/MainContainer";
import { PageBackground } from "@/components/layout/PageBackground";
import { getAuthSession } from "@/lib/get-session";
import { getLocale } from "@/i18n/get-locale";
import { getTranslations } from "@/i18n/get-translations";

function getInitials(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);

  if (parts.length === 0) return "TF";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();

  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

export default async function DashboardPage() {
  const session = await getAuthSession();

  if (!session) {
    redirect("/login");
  }

  const locale = await getLocale();
  const t = getTranslations(locale);
  const userName = session.user?.name ?? t("dashboard.guest");
  const initials = getInitials(userName);

  return (
    <>
      <PageBackground />
      <MainContainer>
        <div className="flex w-full min-w-0 flex-col gap-8 lg:gap-10">
          <header className="flex min-w-0 flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex min-w-0 items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-violet-600 to-indigo-600 text-sm font-bold tracking-wide text-white shadow-lg shadow-violet-500/25 sm:h-14 sm:w-14 sm:text-base">
                {initials}
              </div>
              <div className="min-w-0">
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-violet-600 dark:text-violet-400">
                  {t("dashboard.title")}
                </p>
                <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-950 sm:text-3xl dark:text-zinc-50">
                  {t("dashboard.welcome", { name: userName })}
                </h1>
                <p className="mt-1.5 max-w-2xl text-sm leading-6 text-slate-600 sm:text-base dark:text-zinc-400">
                  {t("dashboard.subtitle")}
                </p>
              </div>
            </div>
          </header>

          <AnalyticsDashboard hideWhenEmpty />

          <BoardManager />
        </div>
      </MainContainer>
    </>
  );
}
