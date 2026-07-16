import { useTranslation } from "react-i18next";
import { useQueueStore, currentBusinessDayStart, type Ticket } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link, Navigate } from "react-router-dom";
import { Ticket as TicketIcon, MapPin, Building2, Calendar, Globe, Monitor } from "lucide-react";

function SourceBadge({ source }: { source: Ticket["source"] }) {
  const isOnline = source === "online";
  return (
    <Badge variant="outline" className="text-[10px] gap-1">
      {isOnline ? <Globe className="h-3 w-3" /> : <Monitor className="h-3 w-3" />}
      {isOnline ? "Online booking" : "Physical machine"}
    </Badge>
  );
}

export default function MyTicket() {
  const { t } = useTranslation();
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const allAgencies = useQueueStore((s) => s.agencies);
  const allTickets = useQueueStore((s) => s.tickets);

  if (!authReady) return null;
  if (!currentUserId) return <Navigate to="/login?next=/my-ticket" replace />;

  const dayStart = currentBusinessDayStart().getTime();
  const tickets = allTickets
    .filter((tk) => tk.userId === currentUserId && new Date(tk.createdAt).getTime() >= dayStart)
    .sort((a, b) => (a.createdAt < b.createdAt ? 1 : -1));

  if (tickets.length === 0) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <TicketIcon className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-4">{t("noTicket")}</p>
        <Button asChild><Link to="/">{t("backToHome")}</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <h1 className="text-xl font-bold mb-4">{t("myTickets") || "My Tickets"}</h1>

      <div className="space-y-3">
        {tickets.map((tk) => {
          const agency = allAgencies.find((a) => a.id === tk.agencyId);
          const peopleAhead = agency
            ? Math.max(0, tk.ticketNumber - agency.currentNumber - 1)
            : 0;
          const queuePosition = agency
            ? Math.max(0, agency.queueNumbers.indexOf(tk.ticketNumber) + 1)
            : 0;
          const isCurrent = agency?.currentNumber === tk.ticketNumber;
          return (
            <Card key={tk.id} className="overflow-hidden">
              <div className="bg-primary/10 px-4 py-3 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="bg-primary text-primary-foreground rounded-lg px-3 py-1.5 text-xl font-black">
                    {tk.ticketNumber}
                  </div>
                  <div className="min-w-0">
                    <p className="text-sm font-semibold truncate">{tk.agencyName}</p>
                    <p className="text-xs text-muted-foreground">{tk.serviceType}</p>
                  </div>
                </div>
                <SourceBadge source={tk.source} />
              </div>
              <CardContent className="p-4 space-y-2 text-sm">
                <div className="flex items-center gap-2 text-muted-foreground">
                  <MapPin className="h-3.5 w-3.5" />
                  <span>{tk.city}, {tk.wilaya}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Building2 className="h-3.5 w-3.5" />
                  <span>{tk.serviceType}</span>
                </div>
                <div className="flex items-center gap-2 text-muted-foreground">
                  <Calendar className="h-3.5 w-3.5" />
                  <span>{new Date(tk.createdAt).toLocaleString()}</span>
                </div>
                <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground">{t("queuePosition") || "Position"}</p>
                    <p className="font-bold">{queuePosition || "—"}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground">{t("peopleAhead")}</p>
                    <p className="font-bold">{peopleAhead}</p>
                  </div>
                  <div className="text-center">
                    <p className="text-[10px] text-muted-foreground">{t("status")}</p>
                    <Badge
                      variant={isCurrent || tk.status === "called" ? "default" : "secondary"}
                      className="text-[10px]"
                    >
                      {t(isCurrent ? "called" : tk.status)}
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
