import { notFound, redirect } from "next/navigation";

import { ListManager } from "@/components/lists/ListManager";
import { AnalyticsDashboard } from "@/components/analytics/AnalyticsDashboard";
import { BoardOnboardingHint } from "@/components/boards/BoardOnboardingHint";
import { MainContainer } from "@/components/layout/MainContainer";
import { PageBackground } from "@/components/layout/PageBackground";
import { Button } from "@/components/ui/Button";
import { getAuthSession } from "@/lib/get-session";
import { connectDB } from "@/lib/db";
import Board from "@/models/Board";
import { getLocale } from "@/i18n/get-locale";
import { getTranslations } from "@/i18n/get-translations";

type BoardPageProps = {
  params: Promise<{ id: string }>;
};

export default async function BoardPage({ params }: BoardPageProps) {
  const session = await getAuthSession();

  if (!session?.user?.id) {
    redirect("/login");
  }

  const { id } = await params;
  const locale = await getLocale();
  const t = getTranslations(locale);

  await connectDB();

  const board = await Board.findOne({ _id: id, userId: session.user.id });

  if (!board) {
    notFound();
  }

  return (
    <>
      <PageBackground />
      <MainContainer>
        <div className="relative min-w-0 space-y-4 sm:space-y-5 lg:space-y-6">
        <header className="min-w-0">
          <Button
            href="/dashboard"
            variant="soft"
            className="mb-2.5 px-2.5 py-1 text-[11px] sm:mb-3 sm:px-3 sm:py-1.5 sm:text-xs md:text-sm"
          >
            {t("boards.backToDashboard")}
          </Button>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-violet-600 sm:text-xs sm:tracking-[0.18em] dark:text-violet-400">
            {t("lists.title")}
          </p>
          <h1 className="mt-1 break-words text-xl font-bold tracking-tight text-slate-950 sm:mt-1.5 sm:text-2xl lg:text-3xl dark:text-zinc-50">
            {board.title}
          </h1>
          <p className="mt-1 text-xs text-slate-600 sm:mt-1.5 sm:text-sm dark:text-zinc-400">
            {t("lists.subtitle")}
          </p>
        </header>

        <BoardOnboardingHint />

        <AnalyticsDashboard boardId={id} hideWhenEmpty />

        <ListManager boardId={id} />
        </div>
      </MainContainer>
    </>
  );
}
