import { useSearchParams, Link, Navigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { useQueueStore, isAgencyOpenNow } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Users, Hash, MapPin, ArrowRight, Building2, Clock } from "lucide-react";
import {wilayas} from "@/data/wilayas";
import { useEffect, useMemo, useState } from "react";

export default function AgencyList() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const wilayaId = Number(params.get("wilaya"));
  const cityName = params.get("city") || "";
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agencies = useMemo(
    () => allAgencies.filter((a) => a.wilayaId === wilayaId && a.cityName === cityName && a.approvalStatus === "approved" && (!params.get("category") || params.get("category") === "all" || a.type === params.get("category"))),
    [allAgencies, wilayaId, cityName]
  );
  // Re-render every minute so open/closed status stays fresh.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, []);
  if (!authReady) return null;
  if (!currentUserId) return <Navigate to={`/login?next=${encodeURIComponent(`/agencies?wilaya=${wilayaId}&city=${cityName}`)}`} replace />;

  const wilayaName = wilayas.find(w=>w.id===wilayaId)?.name;

  return (
    <div className="mx-auto max-w-5xl px-4 py-8 animate-fade-in">
      <div className="mb-6 flex items-start gap-3">
        <Button variant="ghost" size="icon" asChild className="mt-1">
          <Link to={`/search?${params.toString()}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{t("agencies")}</p>
          <h1 className="text-2xl font-bold tracking-tight truncate">{cityName}</h1>
          <p className="text-sm text-muted-foreground inline-flex items-center gap-1.5 mt-0.5">
            <MapPin className="h-3.5 w-3.5" />{wilayaName} · {agencies.length} {t("businesses")}
          </p>
        </div>
      </div>

      {agencies.length === 0 && (
        <Card><CardContent className="p-10 text-center text-sm text-muted-foreground">{t("noAgencies")}</CardContent></Card>
      )}

      <div className="grid gap-3 sm:grid-cols-2">
        {agencies.map((a) => {
          const openNow = isAgencyOpenNow(a);
          const isOpen = a.status === "open" && openNow;
          const isClosed = !openNow;
          const statusKey = isClosed ? "closed" : a.status;
          const wait = a.queueNumbers.length * 3;
          return (
            <Card key={a.id} className="group hover-lift overflow-hidden">
              <CardContent className="p-0">
                <Link to={`/agency/${a.id}`} className="block p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 text-[10px] uppercase tracking-widest text-primary font-semibold">
                        <Building2 className="h-3 w-3" /> {t(a.type)}
                      </div>
                      <h3 className="mt-1.5 font-semibold text-sm leading-snug line-clamp-2 group-hover:text-primary transition-colors">
                        {a.name}
                      </h3>
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-1">{a.address}</p>
                    </div>
                    <span className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                      isOpen ? "bg-success/15 text-success" : isClosed ? "bg-destructive/15 text-destructive" : "bg-muted text-muted-foreground"
                    }`}>
                      <span className={`h-1.5 w-1.5 rounded-full ${isOpen ? "bg-success animate-pulse" : isClosed ? "bg-destructive" : "bg-muted-foreground"}`} />
                      {t(statusKey)}
                    </span>
                  </div>

                  <div className="mt-4 grid grid-cols-3 gap-2 rounded-xl bg-muted/50 p-3">
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground"><Hash className="h-3 w-3" /> {t("now")}</div>
                      <p className="text-lg font-bold tabular-nums text-primary mt-0.5">{a.currentNumber}</p>
                    </div>
                    <div className="text-center border-x border-border/60">
                      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground"><Users className="h-3 w-3" /> {t("queue")}</div>
                      <p className="text-lg font-bold tabular-nums mt-0.5">{a.queueNumbers.length}</p>
                    </div>
                    <div className="text-center">
                      <div className="flex items-center justify-center gap-1 text-[10px] uppercase tracking-wider text-muted-foreground"><Clock className="h-3 w-3" /> {t("wait")}</div>
                      <p className="text-lg font-bold tabular-nums mt-0.5">{wait} {t("minutes")}</p>
                    </div>
                  </div>

                  <div className="mt-4 flex items-center justify-between text-xs">
                    <span className="text-muted-foreground">{t("viewQueue")}</span>
                    <span className="inline-flex items-center gap-1 font-semibold text-primary group-hover:gap-2 transition-all">
                      {t("viewQueue")} <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </Link>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}
