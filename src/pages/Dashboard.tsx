import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, Navigate } from "react-router-dom";
import { Hash, Users, Clock, ListOrdered, LogOut, Globe, Monitor, Mail } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { emailForAgency, UNIVERSAL_PASSWORD } from "@/data/agencyAccounts";

export default function Dashboard() {
  const { t } = useTranslation();
  const agencyId = useQueueStore((s) => s.dashboardAgencyId);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agency = agencyId ? allAgencies.find((a) => a.id === agencyId) : null;
  const allTickets = useQueueStore((s) => s.tickets);
  const logout = useQueueStore((s) => s.logoutDashboard);

  if (!agencyId) return <Navigate to="/dashboard/login" replace />;
  if (!agency) return <Navigate to="/dashboard/login" replace />;

  const estimatedWait = agency.queueNumbers.length * 3;

  // Only this agency's tickets — show waiting/called first, then most recent
  const tickets = allTickets
    .filter((tk) => tk.agencyId === agencyId)
    .sort((a, b) => a.ticketNumber - b.ticketNumber);

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 animate-fade-in">
      <div className="flex items-start justify-between mb-6 gap-3">
        <div className="min-w-0">
          <p className="text-xs uppercase tracking-widest text-muted-foreground font-semibold">{t("dashboard")}</p>
          <h1 className="text-2xl font-bold tracking-tight truncate mt-1">{agency.name}</h1>
          <p className="text-sm text-muted-foreground truncate">
            {agency.type} · {agency.cityName}, {agency.wilayaName}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { logout(); }}>
          <LogOut className="h-4 w-4" />{t("logout")}
        </Button>
      </div>

      <Card className="mb-5 bg-muted/40 border-dashed">
        <CardContent className="p-3 flex items-center gap-2 text-xs">
          <Mail className="h-3.5 w-3.5 text-primary shrink-0" />
          <span className="font-medium truncate">{emailForAgency(agency)}</span>
          <span className="text-muted-foreground ml-auto shrink-0 font-mono">· {UNIVERSAL_PASSWORD}</span>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("currentNumber")}</p>
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Hash className="h-4 w-4 text-primary" />
              </div>
            </div>
            <p className="text-4xl font-bold text-primary tabular-nums">{agency.currentNumber}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("queueLength")}</p>
              <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center">
                <Users className="h-4 w-4 text-primary" />
              </div>
            </div>
            <p className="text-4xl font-bold tabular-nums">{agency.queueNumbers.length}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("minutes")}</p>
              <div className="h-8 w-8 rounded-lg bg-warning/10 flex items-center justify-center">
                <Clock className="h-4 w-4 text-warning" />
              </div>
            </div>
            <p className="text-4xl font-bold tabular-nums">{estimatedWait}</p>
          </CardContent>
        </Card>
        <Card className="hover-lift">
          <CardContent className="p-5">
            <div className="flex items-center justify-between mb-2">
              <p className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{t("source") || "Source"}</p>
            </div>
            {(() => {
              const currentTicket = tickets.find((tk) => tk.ticketNumber === agency.currentNumber);
              const src = currentTicket?.source;
              if (!src) {
                return <p className="text-sm text-muted-foreground">—</p>;
              }
              const isOnline = src === "online";
              return (
                <Badge variant={isOnline ? "default" : "secondary"} className="gap-1 text-sm py-1">
                  {isOnline ? <Globe className="h-3.5 w-3.5" /> : <Monitor className="h-3.5 w-3.5" />}
                  {isOnline ? "Online" : "Physical"}
                </Badge>
              );
            })()}
          </CardContent>
        </Card>
      </div>


      <div className="mb-6">
        <Button asChild size="lg" className="w-full">
          <Link to="/dashboard/queue">
            <ListOrdered className="h-4 w-4 mr-2" />{t("queueControl")}
          </Link>
        </Button>
      </div>

      <Card>
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{t("agencyTickets") || "Agency tickets"}</CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          {tickets.length === 0 ? (
            <p className="text-sm text-muted-foreground">—</p>
          ) : (
            <div className="space-y-2">
              {tickets.map((tk) => {
                const isCurrent = tk.ticketNumber === agency.currentNumber;
                const isOnline = tk.source === "online";
                return (
                  <div
                    key={tk.id}
                    className="flex items-center justify-between gap-2 rounded-md border bg-card px-3 py-2"
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Badge variant={isCurrent ? "default" : "secondary"} className="font-mono">
                        #{tk.ticketNumber}
                      </Badge>
                      <span className="text-xs text-muted-foreground truncate">
                        {new Date(tk.createdAt).toLocaleTimeString()}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant="outline" className="text-[10px] gap-1">
                        {isOnline ? <Globe className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
                        {isOnline ? "Online" : "Physical"}
                      </Badge>
                      <Badge
                        variant={tk.status === "called" || isCurrent ? "default" : "secondary"}
                        className="text-[10px]"
                      >
                        {t(isCurrent ? "called" : tk.status)}
                      </Badge>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
