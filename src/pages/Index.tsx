import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { wilayas } from "@/data/wilayas";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Building2, LogIn } from "lucide-react";
import { useUserAuthStore } from "@/store/userAuthStore";
import logo from "@/assets/dalti-logo.png";

export default function Index() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const [selectedWilaya, setSelectedWilaya] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");

  const wilaya = wilayas.find((w) => w.id.toString() === selectedWilaya);
  const cities = wilaya?.cities ?? [];

  const handleSearch = () => {
    if (selectedWilaya && selectedCity) {
      navigate(`/agencies?wilaya=${selectedWilaya}&city=${encodeURIComponent(selectedCity)}`);
    }
  };

  if (!authReady) return null;
  if (!currentUserId) return <Navigate to="/login?next=/" replace />;

  return (
    <div className="relative flex flex-1 flex-col items-center justify-center px-4 py-16 overflow-hidden">
      {/* Ambient background */}
      <div className="pointer-events-none absolute inset-0 -z-10">
        <div className="absolute -top-32 left-1/2 h-96 w-[42rem] -translate-x-1/2 rounded-full bg-primary/10 blur-3xl" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_1px_1px,hsl(var(--border))_1px,transparent_0)] [background-size:24px_24px] opacity-40" />
      </div>

      <div className="mb-10 text-center animate-fade-in">
        <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft mb-5">
          <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
          Smart Queue Management
        </div>
        <img src={logo} alt="DALTI" className="mx-auto mb-4 h-16 w-auto object-contain" />
        <h1 className="text-3xl sm:text-4xl font-bold tracking-tight text-foreground">
          Skip the wait. <span className="text-primary">Book your spot.</span>
        </h1>
        <p className="mt-3 text-muted-foreground max-w-md mx-auto">
          Reserve tickets at agencies across all 58 wilayas of Algeria.
        </p>
      </div>

      <Card className="w-full max-w-md shadow-elevated animate-scale-in">
        <CardContent className="p-6 space-y-5">
          <div className="space-y-2">
            <label className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <MapPin className="h-4 w-4 text-primary" />
              {t("selectWilaya")}
            </label>
            <Select value={selectedWilaya} onValueChange={(v) => { setSelectedWilaya(v); setSelectedCity(""); }}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder={t("selectWilaya")} />
              </SelectTrigger>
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
            <label className="text-sm font-semibold flex items-center gap-2 text-foreground">
              <Building2 className="h-4 w-4 text-primary" />
              {t("selectCity")}
            </label>
            <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedWilaya}>
              <SelectTrigger className="h-11 rounded-xl">
                <SelectValue placeholder={t("selectCity")} />
              </SelectTrigger>
              <SelectContent className="max-h-60">
                {cities.map((c) => (
                  <SelectItem key={c} value={c}>{c}</SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          <Button onClick={handleSearch} disabled={!selectedWilaya || !selectedCity} className="w-full" size="lg">
            <Search className="h-4 w-4" />
            {t("search")}
          </Button>
        </CardContent>
      </Card>

      <Button
        variant="ghost"
        className="mt-6 text-muted-foreground hover:text-foreground"
        onClick={() => navigate("/dashboard/login")}
      >
        <LogIn className="h-4 w-4" />
        {t("agencyLogin") || "Agency Login"}
      </Button>
    </div>
  );
}

