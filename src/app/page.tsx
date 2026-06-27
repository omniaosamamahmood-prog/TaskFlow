import { LandingDashboardPreview } from "@/components/landing/LandingDashboardPreview";
import { Button } from "@/components/ui/Button";
import { getLocale } from "@/i18n/get-locale";
import { getTranslations } from "@/i18n/get-translations";

export default async function HomePage() {
  const locale = await getLocale();
  const t = getTranslations(locale);
  const isRtl = locale === "ar";

  return (
    <main className="flex min-h-0 min-w-0 flex-1 flex-col overflow-x-hidden overflow-y-auto bg-white lg:overflow-hidden">
      <div className="grid min-h-0 w-full min-w-0 flex-1 lg:grid-cols-[1.08fr_0.88fr] lg:items-stretch">
        <div
          className={`flex min-h-0 min-w-0 flex-col justify-center px-4 py-8 text-center sm:px-6 sm:py-10 md:px-8 lg:px-12 lg:py-0 lg:text-start xl:px-16 ${isRtl ? "lg:order-2" : ""}`}
        >
          <div className="mx-auto inline-flex w-fit max-w-full items-center gap-2.5 rounded-full bg-violet-100/90 px-3.5 py-1.5 text-xs font-semibold text-violet-700 shadow-sm ring-1 ring-violet-200/80 sm:gap-3 sm:px-4 sm:py-2 sm:text-sm lg:mx-0">
            <span className="h-2 w-2 shrink-0 rounded-full bg-violet-500 sm:h-2.5 sm:w-2.5" />
            {t("home.heroBadge")}
          </div>

          <div className="mx-auto mt-5 w-full max-w-2xl space-y-3 sm:mt-6 sm:space-y-4 lg:mx-0">
            <h1 className="text-[1.875rem] font-semibold leading-tight tracking-tight text-slate-950 sm:text-4xl md:text-5xl lg:text-[3.25rem] lg:leading-[1.1]">
              {t("home.heroTitle")}
            </h1>
            <p className="mx-auto max-w-xl text-base leading-7 text-slate-600 sm:text-lg sm:leading-8 lg:mx-0">
              {t("home.heroSubtitle")}
            </p>
          </div>

          <div className="mx-auto mt-6 flex w-full max-w-sm flex-col gap-3 sm:mt-8 sm:max-w-md sm:flex-row sm:justify-center lg:mx-0 lg:max-w-none lg:justify-start">
            <Button
              href="/signup"
              variant="brand"
              className="w-full px-6 py-3 text-base shadow-lg shadow-violet-500/25 hover:shadow-violet-500/35 sm:w-auto sm:min-w-[10rem]"
            >
              {t("home.getStarted")}
            </Button>
            <Button
              href="/login"
              variant="soft"
              className="w-full px-6 py-3 text-base sm:w-auto sm:min-w-[10rem]"
            >
              {t("home.secondaryCta")}
            </Button>
          </div>

          <div className="mx-auto mt-8 grid w-full max-w-2xl shrink-0 gap-3 sm:max-w-none sm:grid-cols-2 sm:gap-4 lg:mx-0 lg:mt-8 lg:grid-cols-3">
            <div className="rounded-2xl border border-violet-100/80 bg-slate-50 p-4 text-start shadow-sm ring-1 ring-violet-50">
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-violet-600/80 sm:text-xs">
                {t("home.featureOneTitle")}
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-950 sm:text-base">
                {t("home.featureOneDescription")}
              </p>
            </div>
            <div className="rounded-2xl border border-violet-100/80 bg-slate-50 p-4 text-start shadow-sm ring-1 ring-violet-50">
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-violet-600/80 sm:text-xs">
                {t("home.featureTwoTitle")}
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-950 sm:text-base">
                {t("home.featureTwoDescription")}
              </p>
            </div>
            <div className="rounded-2xl border border-violet-100/80 bg-slate-50 p-4 text-start shadow-sm ring-1 ring-violet-50 sm:col-span-2 lg:col-span-1">
              <p className="text-[0.65rem] uppercase tracking-[0.2em] text-violet-600/80 sm:text-xs">
                {t("home.featureThreeTitle")}
              </p>
              <p className="mt-2 text-sm font-semibold text-slate-950 sm:text-base">
                {t("home.featureThreeDescription")}
              </p>
            </div>
          </div>
        </div>

        <div className="relative hidden min-h-0 min-w-0 items-center justify-center p-8 lg:flex xl:p-12">
          <div className="h-[88%] w-[88%] max-h-full max-w-full">
            <LandingDashboardPreview />
          </div>
        </div>
      </div>
    </main>
  );
}
