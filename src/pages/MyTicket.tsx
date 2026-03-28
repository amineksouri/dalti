import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Link } from "react-router-dom";
import { Ticket, Bell, ArrowLeft } from "lucide-react";
import { useEffect, useState } from "react";
import { toast } from "sonner";

export default function MyTicket() {
  const { t } = useTranslation();
  const userTicket = useQueueStore((s) => s.userTicket);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agency = userTicket ? allAgencies.find((a) => a.id === userTicket.ticket.agencyId) : null;
  const [notified, setNotified] = useState(false);

  const peopleAhead = agency && userTicket
    ? Math.max(0, userTicket.ticket.number - agency.currentNumber - 1)
    : 0;

  const progress = agency && userTicket
    ? Math.min(100, Math.max(0, ((agency.currentNumber - (userTicket.ticket.number - 20)) / 20) * 100))
    : 0;

  useEffect(() => {
    if (peopleAhead <= 3 && peopleAhead > 0 && !notified && userTicket) {
      toast(t("almostYourTurn"), { icon: <Bell className="h-4 w-4" /> });
      setNotified(true);
    }
    if (peopleAhead === 0 && userTicket && userTicket.ticket.status === "called") {
      toast.success(t("yourTurnNow"));
    }
  }, [peopleAhead, notified, userTicket, t]);

  if (!userTicket) {
    return (
      <div className="flex flex-1 flex-col items-center justify-center px-4 py-16 text-center">
        <Ticket className="h-12 w-12 text-muted-foreground mb-4" />
        <p className="text-muted-foreground mb-4">{t("noTicket")}</p>
        <Button asChild><Link to="/">{t("backToHome")}</Link></Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-md px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <h1 className="text-lg font-bold">{t("yourTicket")}</h1>
      </div>

      <Card className="mb-6 overflow-hidden">
        <div className="bg-primary p-6 text-center text-primary-foreground">
          <p className="text-sm opacity-80">{t("ticketNumber")}</p>
          <p className="text-5xl font-black mt-1">{userTicket.ticket.number}</p>
        </div>
        <CardContent className="p-4 space-y-4">
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("agencyName")}</span>
            <span className="font-medium truncate ml-4">{userTicket.agencyName}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("currentNumber")}</span>
            <span className="font-bold text-primary">{agency?.currentNumber}</span>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("peopleAhead")}</span>
            <Badge variant={peopleAhead <= 3 ? "default" : "secondary"}>{peopleAhead}</Badge>
          </div>
          <div className="flex justify-between text-sm">
            <span className="text-muted-foreground">{t("status")}</span>
            <Badge variant={userTicket.ticket.status === "called" ? "default" : "secondary"}>
              {t(userTicket.ticket.status)}
            </Badge>
          </div>
          <div className="space-y-1">
            <p className="text-xs text-muted-foreground">{t("queueProgress")}</p>
            <Progress value={100 - (peopleAhead / Math.max(1, (agency?.queueNumbers.length ?? 1))) * 100} className="h-3" />
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
