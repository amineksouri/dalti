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
  if (!authReady) return null;
  if (!currentUserId) return <Navigate to="/login?next=/" replace />;
  const [selectedWilaya, setSelectedWilaya] = useState<string>("");
  const [selectedCity, setSelectedCity] = useState<string>("");

  const wilaya = wilayas.find((w) => w.id.toString() === selectedWilaya);
  const cities = wilaya?.cities ?? [];

  const handleSearch = () => {
    if (selectedWilaya && selectedCity) {
      navigate(`/agencies?wilaya=${selectedWilaya}&city=${encodeURIComponent(selectedCity)}`);
    }
  };

  return (
    <div className="flex flex-1 flex-col items-center justify-center px-4 py-12">
      <div className="mb-8 text-center">
        <img src={logo} alt="DALTI" className="mx-auto mb-3 h-16 w-auto object-contain" />
        <p className="mt-2 text-muted-foreground max-w-md mx-auto">
          Smart Queue Management for Algeria
        </p>
      </div>

      <Card className="w-full max-w-md shadow-xl border-0 bg-card">
        <CardContent className="p-6 space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4 text-primary" />
              {t("selectWilaya")}
            </label>
            <Select value={selectedWilaya} onValueChange={(v) => { setSelectedWilaya(v); setSelectedCity(""); }}>
              <SelectTrigger>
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
            <label className="text-sm font-medium flex items-center gap-2">
              <Building2 className="h-4 w-4 text-primary" />
              {t("selectCity")}
            </label>
            <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedWilaya}>
              <SelectTrigger>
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
            <Search className="h-4 w-4 mr-2" />
            {t("search")}
          </Button>
        </CardContent>
      </Card>

      <Button
        variant="outline"
        className="mt-6"
        onClick={() => navigate("/dashboard/login")}
      >
        <LogIn className="h-4 w-4 mr-2" />
        {t("agencyLogin") || "Agency Login"}
      </Button>
    </div>
  );
}
