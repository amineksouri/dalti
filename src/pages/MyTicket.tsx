import Notifications from "./Notifications";
import {useEffect,useState} from "react";
import {supabase} from "@/integrations/supabase/client";
import { useTranslation } from "react-i18next";
import { useQueueStore, currentBusinessDayStart, type Ticket } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, Navigate } from "react-router-dom";
import { Ticket as TicketIcon, MapPin, Building2, Calendar, Globe, Monitor } from "lucide-react";

function SourceBadge({ source }: { source: Ticket["source"] }) {
  const {t}=useTranslation();
  const isOnline = source === "online";
  return (
    <Badge variant="outline" className="text-[10px] gap-1">
      {isOnline ? <Globe className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
      {t(isOnline ? "online" : "manual")}
    </Badge>
  );
}

export default function MyTicket() {
  const { t, i18n } = useTranslation();
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const allAgencies = useQueueStore((s) => s.agencies);
  const allTickets = useQueueStore((s) => s.tickets);

  const [positions,setPositions]=useState<Record<string,number>>({});
  useEffect(()=>{void Promise.all(allTickets.filter(t=>t.userId===currentUserId).map(async ticket=>{const {data}=await supabase.rpc("ticket_position",{_ticket:ticket.id});return [ticket.id,data??0] as const;})).then(rows=>setPositions(Object.fromEntries(rows)));},[allTickets,currentUserId]);
  useEffect(()=>{const id=new URLSearchParams(window.location.search).get("ticket");if(id)document.getElementById(`ticket-${id}`)?.scrollIntoView({behavior:"smooth",block:"center"});},[allTickets]);
  if (!authReady) return null;
  if (!currentUserId) return <Navigate to="/login?next=/my-ticket" replace />;

  const dayStart = currentBusinessDayStart().getTime();
  const tickets = allTickets
    .filter((tk) => tk.userId === currentUserId && new Date(tk.createdAt).getTime() >= dayStart)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  if (tickets.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-8 text-center">
        <div className="mb-5 flex h-16 w-16 items-center justify-center rounded-2xl bg-primary/10">
          <TicketIcon className="h-8 w-8 text-primary" />
        </div>
        <h2 className="text-lg font-semibold mb-1">{t("noTicket")}</h2>
        <p className="text-sm text-muted-foreground mb-6 max-w-sm">{t("firstTicket")}</p>
        <Button asChild size="lg"><Link to="/">{t("backToHome")}</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="text-2xl font-bold tracking-tight">{t("myTickets") || "My Tickets"}</h1>
        <p className="text-sm text-muted-foreground mt-1">{t("activeTicketsToday", {count:tickets.length})}</p>
      </div>

      <Notifications />
      <div className="space-y-4">
        {tickets.map((tk) => {
          const agency = allAgencies.find((a) => a.id === tk.agencyId);
          const queuePosition = positions[tk.id] ?? 0;
          const peopleAhead = Math.max(0,queuePosition-1);
          const isCurrent = tk.status === "called";
          return (
            <Card key={tk.id} id={`ticket-${tk.id}`} className="overflow-hidden hover-lift">
              {/* Boarding-pass header */}
              <div className="relative bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] text-primary-foreground px-5 py-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="text-[10px] uppercase tracking-widest opacity-80">{t("ticket")}</p>
                    <p className="text-4xl font-black leading-none mt-1 tabular-nums">#{tk.ticketNumber}</p>
                  </div>
                  <div className="text-end min-w-0">
                    <p className="text-sm font-semibold truncate max-w-[180px]">{tk.agencyName}</p>
                    <p className="text-xs opacity-80 truncate">{t(tk.serviceType)}</p>
                  </div>
                </div>
                {/* perforation */}
                <div className="absolute -bottom-2 left-0 right-0 flex justify-between px-2">
                  <span className="h-4 w-4 rounded-full bg-background" />
                  <span className="h-4 w-4 rounded-full bg-background" />
                </div>
              </div>
              <CardContent className="p-5 pt-6 space-y-3 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-4 w-4 text-primary/70" />
                  <span>{tk.city}, {tk.wilaya}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-4 w-4 text-primary/70" />
                  <span>{t(tk.serviceType)}</span>
                </div>
                <div className="flex items-center justify-between text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Calendar className="h-4 w-4 text-primary/70" />
                    <span>{new Date(tk.createdAt).toLocaleString(i18n.language)}</span>
                  </div>
                  <SourceBadge source={tk.source} />
                </div>
                <div className="grid grid-cols-4 gap-2 pt-4 mt-2 border-t border-dashed border-border">
                  <div className="text-center">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("queuePosition") || "Position"}</p>
                    <p className="font-bold text-lg tabular-nums mt-0.5">{queuePosition || "—"}</p>
                  </div>
                  <div className="text-center border-s border-dashed border-border">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("peopleAhead")}</p>
                    <p className="font-bold text-lg tabular-nums mt-0.5">{peopleAhead}</p>
                  </div>
                  <div className="text-center border-s border-dashed border-border">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("estimatedWait")}</p>
                    <p className="font-bold text-lg tabular-nums mt-0.5">
                      {tk.status === "served" || tk.status === "expired" ? "—" : `${peopleAhead * 3}′`}
                    </p>
                  </div>
                  <div className="text-center border-s border-dashed border-border">
                    <p className="text-[10px] uppercase tracking-wider text-muted-foreground">{t("status")}</p>
                    <Badge
                      variant={isCurrent || tk.status === "called" ? "success" : "secondary"}
                      className="text-[10px] mt-1"
                    >
                      {t(tk.status)}
                    </Badge>
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

