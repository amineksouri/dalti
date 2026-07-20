import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, Navigate } from "react-router-dom";
import {
  Hash, Users, Clock, ArrowRight, SkipForward, Volume2, Pause, Play,
  LogOut, Globe, Monitor, Mail, Activity, CheckCircle2, Building2, MapPin, Sparkles, DoorOpen,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { emailForAgency, UNIVERSAL_PASSWORD } from "@/data/agencyAccounts";
import { toast } from "sonner";

function KpiCard({
  label, value, icon: Icon, tone = "primary", hint,
}: {
  label: string; value: React.ReactNode; icon: any;
  tone?: "primary" | "success" | "warning" | "muted"; hint?: string;
}) {
  const toneMap = {
    primary: "bg-primary/10 text-primary",
    success: "bg-success/10 text-success",
    warning: "bg-warning/10 text-warning",
    muted: "bg-muted text-muted-foreground",
  } as const;
  return (
    <Card className="hover-lift relative overflow-hidden">
      <div className="absolute inset-x-0 top-0 h-0.5 bg-gradient-to-r from-transparent via-primary/40 to-transparent opacity-60" />
      <CardContent className="p-5">
        <div className="flex items-start justify-between">
          <div className="min-w-0">
            <p className="text-[11px] font-semibold uppercase tracking-widest text-muted-foreground">{label}</p>
            <p className="mt-3 text-4xl font-bold tabular-nums leading-none">{value}</p>
            {hint && <p className="mt-2 text-xs text-muted-foreground">{hint}</p>}
          </div>
          <div className={`h-10 w-10 shrink-0 rounded-xl grid place-items-center ${toneMap[tone]}`}>
            <Icon className="h-5 w-5" />
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

export default function Dashboard() {
  const { t } = useTranslation();
  const agencyId = useQueueStore((s) => s.dashboardAgencyId);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agency = agencyId ? allAgencies.find((a) => a.id === agencyId) : null;
  const allTickets = useQueueStore((s) => s.tickets);
  const logout = useQueueStore((s) => s.logoutDashboard);
  const { nextClient, skipTicket, recallTicket, togglePause, serveCurrent } = useQueueStore();

  if (!agencyId) return <Navigate to="/dashboard/login" replace />;
  if (!agency) return <Navigate to="/dashboard/login" replace />;

  const tickets = allTickets
    .filter((tk) => tk.agencyId === agencyId)
    .sort((a, b) => a.ticketNumber - b.ticketNumber);

  const served = tickets.filter((tk) => tk.status === "served").length;
  const waiting = agency.queueNumbers.length;
  const estimatedWait = waiting * 3;
  const currentTicket = tickets.find((tk) => tk.ticketNumber === agency.currentNumber);
  const nextInLine = agency.queueNumbers.slice(0, 8);
  const isPaused = agency.status === "paused";

  const handle = (fn: () => void, msg: string) => { fn(); toast(msg); };

  return (
    <div className="min-h-[calc(100vh-4rem)] bg-mesh">
      <div className="mx-auto max-w-7xl px-4 py-8 animate-fade-in space-y-6">
        {/* Top bar */}
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="min-w-0">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-[11px] font-semibold uppercase tracking-widest text-muted-foreground shadow-soft">
              <span className={`h-1.5 w-1.5 rounded-full ${isPaused ? "bg-warning" : "bg-success animate-pulse"}`} />
              {isPaused ? t("paused") : t("open")} · {t("dashboard")}
            </div>
            <h1 className="mt-3 text-3xl font-bold tracking-tight truncate">{agency.name}</h1>
            <div className="mt-1 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-muted-foreground">
              <span className="inline-flex items-center gap-1.5"><Building2 className="h-3.5 w-3.5" />{agency.type}</span>
              <span className="inline-flex items-center gap-1.5"><MapPin className="h-3.5 w-3.5" />{agency.cityName}, {agency.wilayaName}</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-2 rounded-xl border border-dashed border-border bg-card/60 px-3 py-2 text-xs">
              <Mail className="h-3.5 w-3.5 text-primary" />
              <span className="font-medium">{emailForAgency(agency)}</span>
              <span className="text-muted-foreground font-mono">· {UNIVERSAL_PASSWORD}</span>
            </div>
            <Button variant="outline" size="sm" onClick={logout}>
              <LogOut className="h-4 w-4" />{t("logout")}
            </Button>
          </div>
        </div>

        {/* KPI grid */}
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <KpiCard label={t("currentNumber")} value={agency.currentNumber} icon={Hash} tone="primary" hint={currentTicket ? `Ticket #${currentTicket.ticketNumber}` : "—"} />
          <KpiCard label={t("queueLength")} value={waiting} icon={Users} tone="muted" hint={waiting ? `${nextInLine[0]} up next` : "Empty queue"} />
          <KpiCard label={t("served") || "Served"} value={served} icon={CheckCircle2} tone="success" hint="Today" />
          <KpiCard label={`${t("minutes")} · Est. wait`} value={estimatedWait} icon={Clock} tone="warning" hint="3 min / ticket" />
        </div>

        {/* Command panel: now-serving hero + action rail */}
        <div className="grid gap-4 lg:grid-cols-3">
          {/* Now serving */}
          <Card className="lg:col-span-2 overflow-hidden border-0 shadow-elevated">
            <div className="relative bg-secondary text-secondary-foreground p-6 sm:p-8">
              <div className="absolute inset-0 opacity-[0.08] bg-grid" />
              <div className="relative flex items-center justify-between gap-4">
                <div>
                  <p className="text-[11px] uppercase tracking-widest opacity-70 font-semibold flex items-center gap-2">
                    <Activity className="h-3.5 w-3.5" /> Now serving
                  </p>
                  <div className="mt-3 flex items-baseline gap-4 flex-wrap">
                    <span className="text-7xl sm:text-8xl font-black tabular-nums leading-none">
                      {String(agency.currentNumber).padStart(3, "0")}
                    </span>
                    {currentTicket && (
                      <div className="flex flex-wrap gap-2">
                        <Badge variant="outline" className="border-white/20 bg-white/10 text-primary-foreground gap-1">
                          {currentTicket.source === "online" ? <Globe className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                          {currentTicket.source === "online" ? "Online" : "Physical"}
                        </Badge>
                        <Badge variant="outline" className="border-white/20 bg-white/10 text-primary-foreground gap-1">
                          <DoorOpen className="h-3 w-3" />
                          Counter {((currentTicket.ticketNumber - 1) % 4) + 1}
                        </Badge>
                      </div>
                    )}
                  </div>
                  {currentTicket ? (
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm opacity-80">
                      <span className="inline-flex items-center gap-1.5">
                        {currentTicket.source === "online" ? <Globe className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
                        Source: <span className="font-semibold">{currentTicket.source === "online" ? "Online" : "Physical"}</span>
                      </span>
                      <span className="inline-flex items-center gap-1.5">
                        <DoorOpen className="h-3.5 w-3.5" />
                        Counter: <span className="font-semibold">Counter {((currentTicket.ticketNumber - 1) % 4) + 1}</span>
                      </span>
                    </div>
                  ) : (
                    <p className="mt-3 text-sm opacity-70">{waiting} clients waiting · {t("recallTicket")} available</p>
                  )}
                </div>
                <div className="hidden sm:flex flex-col items-end gap-2">
                  <div className={`h-3 w-3 rounded-full ${isPaused ? "bg-warning" : "bg-success animate-pulse-ring"}`} />
                  <p className="text-xs opacity-70">{isPaused ? t("paused") : "Live"}</p>
                </div>
              </div>
            </div>
            <CardContent className="p-5">
              <div className="flex items-center justify-between mb-3">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("next10") || "Up next"}</p>
                <span className="text-xs text-muted-foreground">{waiting} in queue</span>
              </div>
              {nextInLine.length === 0 ? (
                <div className="py-6 text-center text-sm text-muted-foreground">Queue is empty</div>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {nextInLine.map((n, i) => (
                    <div
                      key={i}
                      className={`min-w-[3.5rem] text-center rounded-xl border px-3 py-2 tabular-nums font-semibold transition-all ${
                        i === 0
                          ? "bg-primary text-primary-foreground border-primary shadow-soft"
                          : "bg-card border-border text-foreground hover:border-primary/40"
                      }`}
                    >
                      <div className="text-[9px] uppercase tracking-widest opacity-70">#{i + 1}</div>
                      <div className="text-lg leading-tight">{n}</div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Action rail */}
          <Card className="shadow-elevated">
            <CardContent className="p-5 space-y-3">
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("queueControl")}</p>
                <Sparkles className="h-3.5 w-3.5 text-primary" />
              </div>

              {waiting === 0 && currentTicket && currentTicket.status !== "served" ? (
                <Button
                  size="lg"
                  className="w-full h-14 text-base"
                  onClick={() => handle(() => serveCurrent(agencyId), t("markServed"))}
                  disabled={isPaused}
                >
                  <CheckCircle2 className="h-5 w-5 mr-2" /> {t("served")}
                </Button>
              ) : (
                <Button
                  size="lg"
                  className="w-full h-14 text-base"
                  onClick={() => handle(() => nextClient(agencyId), t("nextClient"))}
                  disabled={waiting === 0 || isPaused}
                >
                  <ArrowRight className="h-5 w-5 mr-2" /> {t("nextClient")}
                </Button>
              )}

              <div className="grid grid-cols-2 gap-2">
                <Button variant="secondary" onClick={() => handle(() => skipTicket(agencyId), t("skipTicket"))} disabled={waiting === 0}>
                  <SkipForward className="h-4 w-4" /> {t("skipTicket")}
                </Button>
                <Button variant="secondary" onClick={() => handle(() => recallTicket(agencyId), t("recallTicket"))}>
                  <Volume2 className="h-4 w-4" /> {t("recallTicket")}
                </Button>
              </div>

              <Button
                variant={isPaused ? "default" : "outline"}
                className="w-full"
                onClick={() => togglePause(agencyId)}
              >
                {isPaused ? <Play className="h-4 w-4" /> : <Pause className="h-4 w-4" />}
                {isPaused ? t("resumeQueue") : t("pauseQueue")}
              </Button>

              <Button asChild variant="ghost" className="w-full text-muted-foreground">
                <Link to="/dashboard/queue">Open full control view →</Link>
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Tickets table */}
        <Card className="overflow-hidden">
          <div className="flex items-center justify-between p-5 border-b border-border">
            <div>
              <h3 className="text-base font-semibold">{t("agencyTickets") || "Agency tickets"}</h3>
              <p className="text-xs text-muted-foreground mt-0.5">{tickets.length} total · {waiting} waiting · {served} served</p>
            </div>
            <div className="hidden sm:flex items-center gap-2 text-xs">
              <span className="inline-flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-primary" />Called</span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-warning" />Waiting</span>
              <span className="inline-flex items-center gap-1.5 text-muted-foreground"><span className="h-2 w-2 rounded-full bg-success" />Served</span>
            </div>
          </div>

          {tickets.length === 0 ? (
            <div className="p-10 text-center text-sm text-muted-foreground">No tickets yet today.</div>
          ) : (
            <div className="divide-y divide-border">
              <div className="hidden sm:grid grid-cols-12 px-5 py-2 text-[10px] font-semibold uppercase tracking-widest text-muted-foreground bg-muted/40">
                <div className="col-span-2">Ticket</div>
                <div className="col-span-3">Time</div>
                <div className="col-span-3">Source</div>
                <div className="col-span-4 text-right">Status</div>
              </div>
              {tickets.map((tk) => {
                const isCurrent = tk.ticketNumber === agency.currentNumber;
                const isOnline = tk.source === "online";
                const statusTone =
                  tk.status === "served" ? "bg-success/15 text-success" :
                  isCurrent || tk.status === "called" ? "bg-primary/15 text-primary" :
                  tk.status === "skipped" ? "bg-destructive/15 text-destructive" :
                  "bg-warning/15 text-warning";
                return (
                  <div
                    key={tk.id}
                    className={`grid grid-cols-12 items-center px-5 py-3 text-sm transition-colors hover:bg-muted/40 ${
                      isCurrent ? "bg-primary/[0.04]" : ""
                    }`}
                  >
                    <div className="col-span-6 sm:col-span-2 flex items-center gap-2 font-semibold tabular-nums">
                      <span className={`h-2 w-2 rounded-full ${
                        isCurrent ? "bg-primary animate-pulse" :
                        tk.status === "served" ? "bg-success" :
                        tk.status === "skipped" ? "bg-destructive" : "bg-warning"
                      }`} />
                      #{tk.ticketNumber}
                    </div>
                    <div className="hidden sm:block col-span-3 text-muted-foreground text-xs">
                      {new Date(tk.createdAt).toLocaleTimeString()}
                    </div>
                    <div className="col-span-6 sm:col-span-3 flex justify-end sm:justify-start">
                      <span className="inline-flex items-center gap-1.5 text-xs text-muted-foreground">
                        {isOnline ? <Globe className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                        {isOnline ? "Online" : "Physical"}
                      </span>
                    </div>
                    <div className="col-span-12 sm:col-span-4 flex justify-end mt-2 sm:mt-0">
                      <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${statusTone}`}>
                        {t(isCurrent ? "called" : tk.status)}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </Card>
      </div>
    </div>
  );
}
