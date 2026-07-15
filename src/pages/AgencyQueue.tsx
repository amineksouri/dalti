import { useParams, useNavigate, Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Ticket, Clock, Users, Hash } from "lucide-react";
import { toast } from "sonner";

export default function AgencyQueue() {
  const { t } = useTranslation();
  const { agencyId } = useParams();
  const navigate = useNavigate();
  const agency = useQueueStore((s) => s.agencies.find((a) => a.id === agencyId));
  const takeTicket = useQueueStore((s) => s.takeTicket);
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);

  if (!authReady) return null;
  if (!currentUserId) return <Navigate to={`/login?next=/agency/${agencyId}`} replace />;

  if (!agency) return <p className="p-8 text-center text-muted-foreground">Agency not found</p>;

  const estimatedWait = agency.queueNumbers.length * 3;

  const handleTakeTicket = async () => {
    if (!currentUserId) {
      toast(t("loginToBook") || "Please log in to book a ticket");
      navigate(`/login?next=/agency/${agency.id}`);
      return;
    }
    const tk = await takeTicket(agency.id, { userId: currentUserId, source: "online" });
    if (!tk) {
      toast.error("Could not book ticket. Please try again.");
      return;
    }
    navigate("/my-ticket");
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-lg font-bold truncate">{agency.name}</h1>
          <p className="text-xs text-muted-foreground">{agency.address}</p>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-3 mb-6">
        <Card>
          <CardContent className="p-3 text-center">
            <Hash className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold text-primary">{agency.currentNumber}</p>
            <p className="text-[10px] text-muted-foreground">{t("currentNumber")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Users className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">{agency.queueNumbers.length}</p>
            <p className="text-[10px] text-muted-foreground">{t("queueLength")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-3 text-center">
            <Clock className="h-4 w-4 mx-auto text-primary mb-1" />
            <p className="text-2xl font-bold">{estimatedWait}</p>
            <p className="text-[10px] text-muted-foreground">{t("minutes")}</p>
          </CardContent>
        </Card>
      </div>

      <Card className="mb-6">
        <CardHeader className="pb-3">
          <CardTitle className="text-sm">{t("queueLength")}</CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex flex-wrap gap-2">
            {agency.queueNumbers.slice(0, 15).map((n, i) => (
              <Badge key={i} variant={i === 0 ? "default" : "secondary"} className="text-sm px-3 py-1">
                {n}
              </Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      <Button onClick={handleTakeTicket} className="w-full" size="lg" disabled={agency.status === "paused"}>
        <Ticket className="h-4 w-4 mr-2" />
        {t("takeTicket")}
      </Button>
    </div>
  );
}
