import { Suspense } from "react";
import { MainContainer } from "@/components/layout/MainContainer";
import { getLocale } from "@/i18n/get-locale";
import { getTranslations } from "@/i18n/get-translations";
import { LoginForm } from "./LoginForm";

export default async function LoginPage() {
  const locale = await getLocale();
  const t = getTranslations(locale);

  return (
    <MainContainer centered>
      <Suspense
        fallback={
          <div className="w-full max-w-md text-center">
            <p className="text-sm text-zinc-600 dark:text-zinc-400">
              {t("common.loading")}
            </p>
          </div>
        }
      >
        <LoginForm />
      </Suspense>
    </MainContainer>
  );
}
