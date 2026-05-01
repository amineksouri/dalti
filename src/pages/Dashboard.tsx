import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Link, Navigate } from "react-router-dom";
import { Hash, Users, Clock, ListOrdered, LogOut } from "lucide-react";
import { Badge } from "@/components/ui/badge";

export default function Dashboard() {
  const { t } = useTranslation();
  const agencyId = useQueueStore((s) => s.dashboardAgencyId);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agency = agencyId ? allAgencies.find((a) => a.id === agencyId) : null;
  const logout = useQueueStore((s) => s.logoutDashboard);

  if (!agencyId) return <Navigate to="/dashboard/login" replace />;
  if (!agency) return <Navigate to="/dashboard/login" replace />;

  const estimatedWait = agency.queueNumbers.length * 3;

  return (
    <div className="mx-auto max-w-2xl px-4 py-6">
      <div className="flex items-start justify-between mb-6 gap-3">
        <div className="min-w-0">
          <h1 className="text-xl font-bold">{t("dashboard")}</h1>
          <p className="text-sm font-medium truncate">{agency.name}</p>
          <p className="text-xs text-muted-foreground truncate">
            {agency.type} — {agency.cityName}, {agency.wilayaName}
          </p>
        </div>
        <Button variant="outline" size="sm" onClick={() => { logout(); }}>
          <LogOut className="h-4 w-4 mr-1" />{t("logout")}
        </Button>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-6">
        <Card>
          <CardContent className="p-4 text-center">
            <Hash className="h-5 w-5 mx-auto text-primary mb-1" />
            <p className="text-3xl font-bold text-primary">{agency.currentNumber}</p>
            <p className="text-xs text-muted-foreground">{t("currentNumber")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Users className="h-5 w-5 mx-auto text-primary mb-1" />
            <p className="text-3xl font-bold">{agency.queueNumbers.length}</p>
            <p className="text-xs text-muted-foreground">{t("queueLength")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <Clock className="h-5 w-5 mx-auto text-primary mb-1" />
            <p className="text-3xl font-bold">{estimatedWait}</p>
            <p className="text-xs text-muted-foreground">{t("minutes")}</p>
          </CardContent>
        </Card>
        <Card>
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">{t("status")}</p>
            <Badge variant={agency.status === "open" ? "default" : "secondary"} className="text-sm">
              {t(agency.status)}
            </Badge>
          </CardContent>
        </Card>
      </div>

      <Button asChild className="w-full" size="lg">
        <Link to="/dashboard/queue">
          <ListOrdered className="h-4 w-4 mr-2" />{t("queueControl")}
        </Link>
      </Button>
    </div>
  );
}
