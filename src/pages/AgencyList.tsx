import { useSearchParams, Link, Navigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ArrowLeft, Users, Hash } from "lucide-react";
import { useMemo } from "react";

export default function AgencyList() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const wilayaId = Number(params.get("wilaya"));
  const cityName = params.get("city") || "";
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const allAgencies = useQueueStore((s) => s.agencies);
  const agencies = useMemo(() => allAgencies.filter((a) => a.wilayaId === wilayaId && a.cityName === cityName), [allAgencies, wilayaId, cityName]);
  if (!authReady) return null;
  if (!currentUserId) return <Navigate to={`/login?next=${encodeURIComponent(`/agencies?wilaya=${wilayaId}&city=${cityName}`)}`} replace />;

  return (
    <div className="mx-auto max-w-3xl px-4 py-6">
      <div className="mb-6 flex items-center gap-3">
        <Button variant="ghost" size="icon" asChild>
          <Link to="/"><ArrowLeft className="h-4 w-4" /></Link>
        </Button>
        <div>
          <h1 className="text-xl font-bold">{t("agencies")}</h1>
          <p className="text-sm text-muted-foreground">{cityName}</p>
        </div>
      </div>

      {agencies.length === 0 && (
        <p className="text-center text-muted-foreground py-12">{t("noAgencies")}</p>
      )}

      <div className="space-y-3">
        {agencies.map((a) => (
          <Card key={a.id} className="overflow-hidden">
            <CardContent className="p-4">
              <div className="flex items-start justify-between gap-3">
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-sm truncate">{a.name}</h3>
                  <p className="text-xs text-muted-foreground mt-1">{a.address}</p>
                  <div className="flex items-center gap-3 mt-2">
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Hash className="h-3 w-3" /> {a.currentNumber}
                    </span>
                    <span className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Users className="h-3 w-3" /> {a.queueNumbers.length}
                    </span>
                    <Badge variant={a.status === "open" ? "default" : "secondary"} className="text-[10px] h-5">
                      {t(a.status)}
                    </Badge>
                  </div>
                </div>
                <Button size="sm" asChild>
                  <Link to={`/agency/${a.id}`}>{t("viewQueue")}</Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}
