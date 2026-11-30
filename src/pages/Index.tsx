import { Navigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Button } from "@/components/ui/button";
import { Building2, UserRound, Ticket, Clock, ShieldCheck } from "lucide-react";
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
      <div className="relative mx-auto w-full max-w-5xl px-4 py-4 text-center sm:px-8 sm:py-6">
        <div className="animate-fade-in">
          <h1 className="text-3xl font-extrabold leading-[1.08] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {t("heroTitle1")} <br />
            <span className="mt-2 inline-block pb-1 bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] bg-clip-text text-transparent">
              {t("heroTitle2")}
            </span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base font-semibold leading-snug text-foreground sm:mt-5 sm:text-lg">
            {t("heroSubtitle")}
          </p>
          <p className="mx-auto mt-3 max-w-2xl text-sm font-medium leading-relaxed text-muted-foreground sm:text-base">{t("homeDetails")}</p>

          <div className="mx-auto mt-4 flex max-w-2xl flex-wrap justify-center gap-2 sm:mt-6 sm:gap-3">
            {[[Ticket, "featInstant"], [Clock, "featLive"], [ShieldCheck, "featNoSignup"]].map(([Icon, key]) => {
              const FeatureIcon = Icon as typeof Ticket;
              return (
                <div key={key as string} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold shadow-soft sm:text-sm">
                  <FeatureIcon className="h-4 w-4 text-primary" aria-hidden="true" /> {t(key as string)}
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-5 flex max-w-xl flex-row justify-center gap-2 sm:mt-7 sm:gap-4 sm:flex-row">
            <Button asChild size="lg" className="h-auto min-h-12 min-w-0 flex-1 whitespace-normal rounded-full px-3 py-2 text-[13px] font-bold leading-tight shadow-soft sm:h-14 sm:px-7 sm:text-base">
              <Link to={`/connect?type=individual&next=${encodeURIComponent(next)}`}>
                <UserRound className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />{t("connectIndividual")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-auto min-h-12 min-w-0 flex-1 whitespace-normal rounded-full px-3 py-2 text-[13px] font-bold leading-tight shadow-soft sm:h-14 sm:px-7 sm:text-base">
              <Link to={`/connect?type=business&next=${encodeURIComponent(next)}`}>
                <Building2 className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" />{t("connectBusiness")}
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}
