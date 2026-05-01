import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Navigate } from "react-router-dom";
import { ArrowRight, SkipForward, Volume2, Pause, Play, Hash } from "lucide-react";
import { toast } from "sonner";

export default function QueueControl() {
  const { t } = useTranslation();
  const agencyId = useQueueStore((s) => s.dashboardAgencyId);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agency = agencyId ? allAgencies.find((a) => a.id === agencyId) : null;
  const { nextClient, skipTicket, recallTicket, togglePause } = useQueueStore();

  if (!agencyId || !agency) return <Navigate to="/dashboard/login" replace />;

  const handleNext = () => {
    nextClient(agencyId);
    toast.success(t("nextClient"));
  };

  const handleSkip = () => {
    skipTicket(agencyId);
    toast(t("skipTicket"));
  };

  const handleRecall = () => {
    recallTicket(agencyId);
    toast(t("recallTicket"));
  };

  return (
    <div className="mx-auto max-w-lg px-4 py-6">
      <div className="mb-6">
        <h1 className="text-xl font-bold">{t("queueControl")}</h1>
        <p className="text-sm font-medium truncate">{agency.name}</p>
        <p className="text-xs text-muted-foreground truncate">
          {agency.type} — {agency.cityName}, {agency.wilayaName}
        </p>
      </div>

      <Card className="mb-6 overflow-hidden">
        <div className="bg-primary p-6 text-center text-primary-foreground">
          <p className="text-sm opacity-80">{t("currentNumber")}</p>
          <p className="text-6xl font-black mt-1">{agency.currentNumber}</p>
        </div>
        <CardContent className="p-4">
          <div className="flex items-center justify-between">
            <span className="text-sm text-muted-foreground">{t("queueLength")}: {agency.queueNumbers.length}</span>
            <Badge variant={agency.status === "paused" ? "destructive" : "default"}>
              {t(agency.status)}
            </Badge>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader className="pb-2">
          <CardTitle className="text-sm">{t("next10")}</CardTitle>
        </CardHeader>
        <CardContent className="pb-4">
          <div className="flex flex-wrap gap-2">
            {agency.queueNumbers.slice(0, 10).map((n, i) => (
              <Badge key={i} variant={i === 0 ? "default" : "outline"} className="text-sm px-3 py-1.5">
                {n}
              </Badge>
            ))}
            {agency.queueNumbers.length === 0 && (
              <p className="text-sm text-muted-foreground">—</p>
            )}
          </div>
        </CardContent>
      </Card>

      <div className="grid grid-cols-2 gap-3">
        <Button onClick={handleNext} size="lg" className="col-span-2" disabled={agency.queueNumbers.length === 0 || agency.status === "paused"}>
          <ArrowRight className="h-4 w-4 mr-2" />{t("nextClient")}
        </Button>
        <Button onClick={handleSkip} variant="secondary" disabled={agency.queueNumbers.length === 0}>
          <SkipForward className="h-4 w-4 mr-2" />{t("skipTicket")}
        </Button>
        <Button onClick={handleRecall} variant="secondary">
          <Volume2 className="h-4 w-4 mr-2" />{t("recallTicket")}
        </Button>
        <Button onClick={() => togglePause(agencyId)} variant={agency.status === "paused" ? "default" : "outline"} className="col-span-2">
          {agency.status === "paused" ? <Play className="h-4 w-4 mr-2" /> : <Pause className="h-4 w-4 mr-2" />}
          {agency.status === "paused" ? t("resumeQueue") : t("pauseQueue")}
        </Button>
      </div>
    </div>
  );
}
