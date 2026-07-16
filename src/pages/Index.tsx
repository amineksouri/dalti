import { useState } from "react";
import { Navigate, useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { wilayas } from "@/data/wilayas";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Search, MapPin, Building2, LogIn, ArrowRight, Ticket, Clock, ShieldCheck } from "lucide-react";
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
    <div className="relative min-h-[calc(100vh-4rem)] bg-mesh overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20 grid lg:grid-cols-5 gap-10 items-center">
        {/* Left: pitch */}
        <div className="lg:col-span-3 animate-fade-in">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-muted-foreground shadow-soft">
            <span className="inline-block h-1.5 w-1.5 rounded-full bg-success animate-pulse" />
            Smart Queue Management · Algeria
          </div>
          <img src={logo} alt="DALTI" className="mt-6 h-14 w-auto object-contain" />
          <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            Skip the wait. <br />
            <span className="bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] bg-clip-text text-transparent">
              Book your spot.
            </span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-xl">
            Reserve tickets at banks, post offices, telecom agencies and hospitals across all 58 wilayas — live, from your phone.
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <Ticket className="h-3.5 w-3.5 text-primary" /> Instant tickets
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <Clock className="h-3.5 w-3.5 text-primary" /> Live wait times
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> No signup at agency
            </div>
          </div>
        </div>

        {/* Right: search card */}
        <div className="lg:col-span-2 animate-scale-in">
          <Card className="shadow-elevated border-border/60">
            <CardContent className="p-6 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Find an agency</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight">Where are you today?</h2>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold flex items-center gap-2 text-foreground">
                  <MapPin className="h-3.5 w-3.5 text-primary" />{t("selectWilaya")}
                </label>
                <Select value={selectedWilaya} onValueChange={(v) => { setSelectedWilaya(v); setSelectedCity(""); }}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder={t("selectWilaya")} /></SelectTrigger>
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
                <label className="text-xs font-semibold flex items-center gap-2 text-foreground">
                  <Building2 className="h-3.5 w-3.5 text-primary" />{t("selectCity")}
                </label>
                <Select value={selectedCity} onValueChange={setSelectedCity} disabled={!selectedWilaya}>
                  <SelectTrigger className="h-11 rounded-xl"><SelectValue placeholder={t("selectCity")} /></SelectTrigger>
                  <SelectContent className="max-h-60">
                    {cities.map((c) => (<SelectItem key={c} value={c}>{c}</SelectItem>))}
                  </SelectContent>
                </Select>
              </div>

              <Button onClick={handleSearch} disabled={!selectedWilaya || !selectedCity} className="w-full h-12" size="lg">
                <Search className="h-4 w-4" />{t("search")}
                <ArrowRight className="h-4 w-4 ml-auto" />
              </Button>

              <div className="pt-3 border-t border-dashed border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Are you an agency operator?</span>
                <button
                  onClick={() => navigate("/dashboard/login")}
                  className="inline-flex items-center gap-1 font-semibold text-primary hover:underline"
                >
                  <LogIn className="h-3 w-3" /> {t("agencyLogin") || "Agency Login"}
                </button>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
