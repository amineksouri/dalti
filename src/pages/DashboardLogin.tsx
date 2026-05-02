import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { wilayas } from "@/data/wilayas";
import { allAgencies } from "@/data/agencies";
import { emailForAgency, UNIVERSAL_PASSWORD } from "@/data/agencyAccounts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { LogIn, Building2, MapPin, Mail, KeyRound } from "lucide-react";
import logo from "@/assets/dalti-logo.png";

export default function DashboardLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginDashboard = useQueueStore((s) => s.loginDashboard);

  const [selWilaya, setSelWilaya] = useState<string>("");
  const [selCity, setSelCity] = useState<string>("");
  const [selAgency, setSelAgency] = useState<string>("");

  const wilaya = wilayas.find((w) => w.id.toString() === selWilaya);
  const cities = wilaya?.cities ?? [];
  const cityAgencies = useMemo(() => {
    if (!selWilaya || !selCity) return [];
    return allAgencies.filter((a) => a.wilayaId === Number(selWilaya) && a.cityName === selCity);
  }, [selWilaya, selCity]);

  const agency = useMemo(
    () => allAgencies.find((a) => a.id === selAgency) ?? null,
    [selAgency]
  );
  const generatedEmail = agency ? emailForAgency(agency) : "";

  const handleOpen = () => {
    if (!selAgency) return;
    loginDashboard(selAgency);
    navigate("/dashboard/queue");
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-xl">{t("agencyDashboardAccess") || "Agency Dashboard Access"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" /> {t("selectWilaya")}
            </label>
            <Select value={selWilaya} onValueChange={(v) => { setSelWilaya(v); setSelCity(""); setSelAgency(""); }}>
              <SelectTrigger><SelectValue placeholder={t("selectWilaya")} /></SelectTrigger>
              <SelectContent className="max-h-60">
                {wilayas.map((w) => (
                  <SelectItem key={w.id} value={w.id.toString()}>
                    {w.id.toString().padStart(2, "0")} – {w.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" /> {t("selectCity")}
            </label>
            <Select value={selCity} onValueChange={(v) => { setSelCity(v); setSelAgency(""); }} disabled={!selWilaya}>
              <SelectTrigger><SelectValue placeholder={t("selectCity")} /></SelectTrigger>
              <SelectContent className="max-h-60">
                {cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-2">
            <label className="text-sm font-medium">{t("selectAgency")}</label>
            <Select value={selAgency} onValueChange={setSelAgency} disabled={!selCity}>
              <SelectTrigger><SelectValue placeholder={t("selectAgency")} /></SelectTrigger>
              <SelectContent className="max-h-60">
                {cityAgencies.map((a) => (
                  <SelectItem key={a.id} value={a.id}>{a.name}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {agency && (
            <div className="rounded-lg border bg-muted/40 p-3 space-y-2">
              <p className="text-xs text-muted-foreground">
                {t("agencyAccount") || "Agency account (auto-generated)"}
              </p>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <Mail className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <Input readOnly value={generatedEmail} className="h-8 text-xs" />
                </div>
                <div className="flex items-center gap-2">
                  <KeyRound className="h-3.5 w-3.5 text-muted-foreground shrink-0" />
                  <Input readOnly value={UNIVERSAL_PASSWORD} className="h-8 text-xs" />
                </div>
              </div>
            </div>
          )}

          <Button onClick={handleOpen} disabled={!selAgency} className="w-full" size="lg">
            <LogIn className="h-4 w-4 mr-2" />
            {t("openDashboard") || "Open Dashboard"}
          </Button>
        </CardContent>
      </Card>
    </div>
  );
}
