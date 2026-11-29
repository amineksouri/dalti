import { Navigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Building2, UserRound } from "lucide-react";
import { useUserAuthStore } from "@/store/userAuthStore";
import { safeNext } from "@/lib/business-rules";

export default function Index() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next") || sessionStorage.getItem("dalti-next"));
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const profileIncomplete = useUserAuthStore((s) => s.profileIncomplete);

  if (authReady && currentUserId) return <Navigate to={useUserAuthStore.getState().currentUser?.accountType === "business" ? "/dashboard" : profileIncomplete ? "/profile" : next} replace />;

  return (
    <div className="homepage relative flex min-h-[calc(100vh-4rem)] flex-1 items-center justify-center overflow-hidden">
      <div className="relative mx-auto w-full max-w-3xl px-5 py-8 text-center sm:px-8 sm:py-12">
        <div className="animate-fade-in">
          <h1 className="text-4xl font-extrabold leading-[1.08] tracking-normal sm:text-6xl">
            {t("heroTitle1")} <br />
            <span className="bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] bg-clip-text text-transparent">
              {t("heroTitle2")}
            </span>
          </h1>
          <p className="mx-auto mt-5 max-w-2xl text-lg font-bold leading-relaxed text-foreground sm:mt-6 sm:text-xl">
            {t("heroSubtitle")}
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-relaxed text-muted-foreground sm:text-lg">{t("homeDetails")}</p>

          <p className="mx-auto mt-6 max-w-2xl text-sm font-bold leading-relaxed text-foreground sm:mt-8 sm:text-base">
            {t("featInstant")} <span className="px-2 text-primary" aria-hidden="true">·</span>
            {t("featLive")} <span className="px-2 text-primary" aria-hidden="true">·</span>
            {t("featNoSignup")}
          </p>

          <div className="mx-auto mt-7 flex max-w-xl flex-col justify-center gap-3 sm:mt-9 sm:flex-row">
            <Button asChild size="lg" className="h-12 flex-1 rounded-xl px-5 text-sm sm:text-base">
              <Link to={`/signup?type=individual&next=${encodeURIComponent(next)}`}>
                <UserRound className="h-5 w-5" />{t("connectIndividual")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-12 flex-1 rounded-xl px-5 text-sm sm:text-base">
              <Link to={`/signup?type=business&next=${encodeURIComponent(next)}`}>
                <Building2 className="h-5 w-5" />{t("connectBusiness")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
