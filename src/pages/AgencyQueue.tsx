import BusinessPublicDetails from "@/components/BusinessPublicDetails";
import { useParams, useNavigate, Link, Navigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { useQueueStore, isAgencyOpenNow, isAgency24_7, AGENCY_OPEN_HOUR, AGENCY_CLOSE_HOUR } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { ArrowLeft, Ticket, Clock, Users, Hash, MapPin, Activity, Lock } from "lucide-react";
import { toast } from "sonner";
import { useEffect, useState } from "react";

export default function AgencyQueue() {
  const { t } = useTranslation();
  const { agencyId } = useParams();
  const navigate = useNavigate();
  const agency = useQueueStore((s) => s.agencies.find((a) => a.id === agencyId && a.approvalStatus === "approved"));
  const takeTicket = useQueueStore((s) => s.takeTicket);
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);

  // Re-render every minute so the open/closed state stays fresh.
  const [, setTick] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setTick((x) => x + 1), 60_000);
    return () => clearInterval(id);
  }, []);

  if (!authReady) return null;
  if (!currentUserId) return <Navigate to={`/login?next=/agency/${agencyId}`} replace />;

  if (!agency) return <p className="p-8 text-center text-muted-foreground">{t("notFound")}</p>;

  const estimatedWait = agency.queueNumbers.length * 3;
  const isPaused = agency.status === "paused";
  const open = isAgencyOpenNow(agency);
  const alwaysOpen = isAgency24_7(agency);
  const closedMsg = t("agencyClosedMsg");

  const handleTakeTicket = async () => {
    if (!currentUserId) {
      toast(t("loginToBook") || "Please log in to book a ticket");
      navigate(`/login?next=/agency/${agency.id}`);
      return;
    }
    if (!isAgencyOpenNow(agency)) {
      toast.error(closedMsg);
      return;
    }
    const tk = await takeTicket(agency.id, { userId: currentUserId, source: "online" });
    if (!tk) { toast.error(t("bookingFailed")); return; }
    navigate("/my-ticket");
  };

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-in">
      <div className="mb-6 flex items-start gap-3">
        <Button variant="ghost" size="icon" asChild className="mt-1">
          <Link to={`/agencies?wilaya=${agency.wilayaId}&city=${encodeURIComponent(agency.cityName)}`}><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div className="flex-1 min-w-0">
          <p className="text-[11px] uppercase tracking-widest text-primary font-semibold">{t(agency.type)}</p>
          <h1 className="text-xl font-bold tracking-tight truncate">{agency.name}</h1>
          <p className="text-xs text-muted-foreground inline-flex items-center gap-1.5 mt-1">
            <MapPin className="h-3 w-3" />{agency.address}
          </p>
        </div>
      </div>

      <BusinessPublicDetails id={agency.id} description={agency.description} />
      <Card className="mb-5 overflow-hidden border-0 shadow-elevated">
        <div className="relative bg-secondary text-secondary-foreground p-6">
          <div className="absolute inset-0 opacity-[0.08] bg-grid" />
          <div className="relative flex items-center justify-between">
            <div>
              <p className="text-[11px] uppercase tracking-widest opacity-70 font-semibold inline-flex items-center gap-2">
                <Activity className="h-3 w-3" /> {t("nowServing")}
              </p>
              <p className="mt-2 text-6xl font-black leading-none tabular-nums">
                {String(agency.currentNumber).padStart(3, "0")}
              </p>
            </div>
            <div className="text-end">
              <p className="text-[10px] uppercase tracking-widest opacity-70">{t("live")}</p>
              <div className="mt-2 h-3 w-3 rounded-full bg-success animate-pulse-ring ms-auto" />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-3 divide-x divide-border">
          <div className="p-4 text-center">
            <Hash className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-xl font-bold tabular-nums">{agency.currentNumber}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{t("currentNumber")}</p>
          </div>
          <div className="p-4 text-center">
            <Users className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-xl font-bold tabular-nums">{agency.queueNumbers.length}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{t("queueLength")}</p>
          </div>
          <div className="p-4 text-center">
            <Clock className="h-4 w-4 mx-auto text-warning mb-1" />
            <p className="text-xl font-bold tabular-nums">{estimatedWait}</p>
            <p className="text-[10px] uppercase tracking-widest text-muted-foreground mt-0.5">{t("minutes")}</p>
          </div>
        </div>
      </Card>

      <Card className="mb-6">
        <CardContent className="p-5">
          <div className="flex items-center justify-between mb-3">
            <p className="text-xs font-semibold uppercase tracking-widest text-muted-foreground">{t("inQueue")}</p>
            <span className="text-xs text-muted-foreground">{t("ticketCount", {count:agency.queueNumbers.length})}</span>
          </div>
          {agency.queueNumbers.length === 0 ? (
            <p className="py-4 text-center text-sm text-muted-foreground">{t("emptyQueue")}</p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {agency.queueNumbers.slice(0, 15).map((n, i) => (
                <div key={i} className={`min-w-[3rem] text-center rounded-lg px-2.5 py-1.5 text-sm font-semibold tabular-nums border ${
                  i === 0 ? "bg-primary text-primary-foreground border-primary" : "bg-card border-border text-foreground"
                }`}>{n}</div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {!open && !alwaysOpen && (
        <div className="mb-3 flex items-start gap-3 rounded-xl border border-warning/40 bg-warning/10 p-4">
          <Lock className="h-5 w-5 text-warning shrink-0 mt-0.5" />
          <div className="text-sm">
            <p className="font-semibold text-foreground">{t("agencyClosed")}</p>
            <p className="text-muted-foreground mt-0.5">{closedMsg}</p>
            <p className="text-xs text-muted-foreground mt-1">
              {t("openHours")}
            </p>
          </div>
        </div>
      )}
      <Button onClick={handleTakeTicket} className="w-full h-14 text-base" size="lg" disabled={isPaused || !open}>
        <Ticket className="h-5 w-5 mr-2" />
        {isPaused ? t("paused") : !open ? t("agencyClosed") : t("takeTicket")}
      </Button>
      {isPaused && <p className="mt-2 text-center text-xs text-muted-foreground">{t("paused")}</p>}
    </div>
  );
}
