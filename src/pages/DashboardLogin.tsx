import { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { featuredAccounts, authenticateAgency, UNIVERSAL_PASSWORD } from "@/data/agencyAccounts";
import { wilayas } from "@/data/wilayas";
import { allAgencies } from "@/data/agencies";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { LogIn, Building2, MapPin } from "lucide-react";
import { toast } from "sonner";

export default function DashboardLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginDashboard = useQueueStore((s) => s.loginDashboard);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  // Selector state (demo access)
  const [selWilaya, setSelWilaya] = useState<string>("");
  const [selCity, setSelCity] = useState<string>("");
  const [selAgency, setSelAgency] = useState<string>("");

  const wilaya = wilayas.find((w) => w.id.toString() === selWilaya);
  const cities = wilaya?.cities ?? [];
  const cityAgencies = useMemo(() => {
    if (!selWilaya || !selCity) return [];
    return allAgencies.filter((a) => a.wilayaId === Number(selWilaya) && a.cityName === selCity);
  }, [selWilaya, selCity]);

  const handleLogin = () => {
    const account = authenticateAgency(email, password);
    if (account) {
      loginDashboard(account.agencyId);
      navigate("/dashboard/queue");
    } else {
      toast.error(t("invalidCredentials") || "Invalid credentials");
    }
  };

  const handleSelectorAccess = () => {
    if (!selAgency) return;
    loginDashboard(selAgency);
    navigate("/dashboard/queue");
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t("login")} – {t("dashboard")}</CardTitle>
        </CardHeader>
        <CardContent>
          <Tabs defaultValue="credentials" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="credentials">{t("email") || "Email"}</TabsTrigger>
              <TabsTrigger value="selector">{t("demoAccess") || "Demo access"}</TabsTrigger>
            </TabsList>

            <TabsContent value="credentials" className="space-y-4 pt-4">
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("email") || "Email"}</label>
                <Input
                  type="email"
                  placeholder="algerie.poste.alger.16-0-1@dalti.dz"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <label className="text-sm font-medium">{t("password") || "Password"}</label>
                <Input
                  type="password"
                  placeholder={UNIVERSAL_PASSWORD}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                />
              </div>
              <Button onClick={handleLogin} disabled={!email || !password} className="w-full" size="lg">
                <LogIn className="h-4 w-4 mr-2" />
                {t("login")}
              </Button>

              <div className="mt-4 rounded-lg border bg-muted/50 p-3">
                <p className="text-xs font-medium text-muted-foreground mb-2">
                  {t("demoAccounts") || "Demo accounts"} (password: {UNIVERSAL_PASSWORD}):
                </p>
                <div className="space-y-1 max-h-40 overflow-y-auto">
                  {featuredAccounts.slice(0, 12).map((a) => (
                    <button
                      key={a.agencyId}
                      className="block w-full text-left text-xs text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted truncate"
                      onClick={() => { setEmail(a.email); setPassword(a.password); }}
                      title={a.agencyName}
                    >
                      {a.email}
                    </button>
                  ))}
                </div>
                <p className="mt-2 text-[10px] text-muted-foreground">
                  {t("anyAgencyHint") || `Tip: any agency can be logged in with password "${UNIVERSAL_PASSWORD}". Use the Demo access tab to pick any agency directly.`}
                </p>
              </div>
            </TabsContent>

            <TabsContent value="selector" className="space-y-4 pt-4">
              <p className="text-xs text-muted-foreground">
                {t("demoAccessHint") || "Select any Wilaya, city and agency to open its dashboard."}
              </p>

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

              <Button onClick={handleSelectorAccess} disabled={!selAgency} className="w-full" size="lg">
                <LogIn className="h-4 w-4 mr-2" />
                {t("openDashboard") || "Open Dashboard"}
              </Button>
            </TabsContent>
          </Tabs>
        </CardContent>
      </Card>
    </div>
  );
}
