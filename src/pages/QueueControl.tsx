import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Link, Navigate } from "@/lib/router-compat";
import { ArrowRight, SkipForward, Volume2, Pause, Play, ArrowLeft, Activity, Users, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";

export default function QueueControl() {
  const { t } = useTranslation();
  const agencyId = useQueueStore((s) => s.dashboardAgencyId);
  const allAgencies = useQueueStore((s) => s.agencies);
  const allTickets = useQueueStore((s) => s.tickets);
  const agency = agencyId ? allAgencies.find((a) => a.id === agencyId) : null;
  const { nextClient, skipTicket, recallTicket, togglePause, serveCurrent } = useQueueStore();

  if (!agencyId || !agency) return <Navigate to="/dashboard/login" replace />;

  const isPaused = agency.status === "paused";
  const waiting = agency.queueNumbers.length;
  const nextInLine = agency.queueNumbers.slice(0, 12);
  const currentTicket = allTickets.find((t) => t.agencyId === agencyId && t.ticketNumber === agency.currentNumber);
  const canServe = waiting === 0 && currentTicket && currentTicket.status !== "served";

  const handleNext = () => { void nextClient(agencyId); };
  const handleServe = () => { void serveCurrent(agencyId); };
  const handleSkip = () => { void skipTicket(agencyId); };
  const handleRecall = () => { void recallTicket(agencyId); };

  return (
    <div className="dashboard-surface min-h-[calc(100vh-4rem)] bg-mesh">
      <div className="mx-auto max-w-5xl px-4 py-8 animate-fade-in">
        <div className="mb-6 flex items-center gap-3">
          <Button variant="ghost" size="icon" asChild>
            <Link to="/dashboard"><ArrowLeft className="h-4 w-4" /></Link>
          </Button>
          <div className="min-w-0">
            <p className="text-[11px] uppercase tracking-widest text-muted-foreground font-semibold">{t("queueControl")}</p>
            <h1 className="text-2xl font-bold tracking-tight truncate">{agency.name}</h1>
            <p className="text-xs text-muted-foreground truncate">{t(agency.type)} · {agency.cityName}, {agency.wilayaName}</p>
          </div>
        </div>

        <div className="grid gap-5 lg:grid-cols-5">
          {/* Big now-serving display */}
          <Card className="lg:col-span-3 overflow-hidden border-0 shadow-elevated">
            <div className="relative bg-secondary text-secondary-foreground p-8">
              <div className="absolute inset-0 opacity-[0.08] bg-grid" />
              <div className="relative">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] uppercase tracking-widest opacity-70 font-semibold inline-flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5" /> {t("nowServing")}
                  </p>
                  <Badge variant={isPaused ? "destructive" : "outline"} className="border-white/20 bg-white/10 text-primary-foreground">
                    {t(agency.status)}
                  </Badge>
                </div>
                <p className="mt-4 text-8xl sm:text-9xl font-black leading-none tabular-nums text-center">
                  {String(agency.currentNumber).padStart(3, "0")}
                </p>
                <div className="mt-6 flex items-center justify-center gap-6 text-sm opacity-80">
                  <span className="inline-flex items-center gap-2"><Users className="h-4 w-4" />{t("waitingClients", {count:waiting})}</span>
                </div>
              </div>
            </div>
            <CardContent className="p-5">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground mb-3">{t("next10") || "Next up"}</p>
              {nextInLine.length === 0 ? (
                <p className="text-sm text-muted-foreground py-4 text-center">—</p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nextInLine.map((n, i) => (
                    <div key={i} className={`min-w-[3.25rem] rounded-lg px-3 py-1.5 text-center text-sm tabular-nums font-semibold border ${
                      i === 0 ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border"
                    }`}>{n}</div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action panel */}
          <Card className="lg:col-span-2 shadow-elevated">
            <CardContent className="p-5 space-y-3">
              <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("controls")}</p>

              {canServe ? (
                <Button onClick={handleServe} className="w-full h-16 text-base" disabled={isPaused}>
                  <CheckCircle2 className="h-5 w-5 mr-2" /> {t("served")}
                </Button>
              ) : (
                <Button onClick={handleNext} className="w-full h-16 text-base" disabled={waiting === 0 || isPaused}>
                  <ArrowRight className="h-5 w-5 mr-2" /> {t("nextClient")}
                </Button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button onClick={handleSkip} variant="secondary" className="h-12" disabled={waiting === 0}>
                  <SkipForward className="h-4 w-4" /> {t("skipTicket")}
                </Button>
                <Button onClick={handleRecall} variant="secondary" className="h-12">
                  <Volume2 className="h-4 w-4" /> {t("recallTicket")}
                </Button>
              </div>

              <Button variant="outline" className="w-full" disabled={isPaused} onClick={()=>useQueueStore.getState().takeTicket(agencyId,{userId:null,source:"manual"})}>{t("addWalkIn")}</Button>
              <div className="pt-2 border-t border-dashed border-border">
                <Button onClick={() => togglePause(agencyId)} variant={isPaused ? "default" : "outline"} className="w-full h-12">
                  {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                  {isPaused ? t("resumeQueue") : t("pauseQueue")}
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
