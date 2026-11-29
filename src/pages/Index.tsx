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
      <div className="relative mx-auto w-full max-w-5xl px-5 py-8 text-center sm:px-8 sm:py-12">
        <div className="animate-fade-in">
          <h1 className="text-5xl font-extrabold leading-[1.02] tracking-tight text-foreground sm:text-7xl lg:text-8xl">
            {t("heroTitle1")} <br />
            <span className="mt-3 inline-block pb-2 bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] bg-clip-text text-transparent">
              {t("heroTitle2")}
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg font-semibold leading-relaxed text-foreground sm:mt-8 sm:text-2xl">
            {t("heroSubtitle")}
          </p>
          <p className="mx-auto mt-4 max-w-2xl text-base font-medium leading-relaxed text-muted-foreground sm:text-xl">{t("homeDetails")}</p>

          <div className="mx-auto mt-6 flex max-w-2xl flex-wrap justify-center gap-2 sm:mt-8 sm:gap-3">
            {[[Ticket, "featInstant"], [Clock, "featLive"], [ShieldCheck, "featNoSignup"]].map(([Icon, key]) => {
              const FeatureIcon = Icon as typeof Ticket;
              return (
                <div key={key as string} className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold shadow-soft sm:text-sm">
                  <FeatureIcon className="h-4 w-4 text-primary" aria-hidden="true" /> {t(key as string)}
                </div>
              );
            })}
          </div>

          <div className="mx-auto mt-7 flex max-w-2xl flex-col justify-center gap-4 sm:mt-10 sm:flex-row">
            <Button asChild size="lg" className="h-14 flex-1 rounded-full px-7 text-sm font-bold shadow-soft sm:text-base">
              <Link to={`/signup?type=individual&next=${encodeURIComponent(next)}`}>
                <UserRound className="h-5 w-5" />{t("connectIndividual")}
              </Link>
            </Button>
            <Button asChild size="lg" variant="outline" className="h-14 flex-1 rounded-full px-7 text-sm font-bold shadow-soft sm:text-base">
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
