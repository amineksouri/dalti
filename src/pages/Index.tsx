import { useState } from "react";
import { Navigate, Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn, Ticket, Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useUserAuthStore } from "@/store/userAuthStore";
import logo from "@/assets/dalti-logo.png";

export default function Index() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = params.get("next") || "/search";
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const login = useUserAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  if (authReady && currentUserId) return <Navigate to={next} replace />;

  const handleLogin = async () => {
    setBusy(true);
    const r = await login(email, password);
    setBusy(false);
    if (r.ok) {
      toast.success(t("welcomeBack") || "Welcome back");
      navigate(next, { replace: true });
    } else {
      toast.error((r as { ok: false; error: string }).error);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-mesh overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-4 py-14 sm:py-20 grid lg:grid-cols-5 gap-10 items-center">
        {/* Hero */}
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

        {/* Login form */}
        <div className="lg:col-span-2 animate-scale-in">
          <Card className="shadow-elevated border-border/60">
            <CardContent className="p-6 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">Welcome back</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight">{t("login")}</h2>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">{t("email") || "Email"}</label>
                <Input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="h-11 rounded-xl"
                  onKeyDown={(e) => { if (e.key === "Enter" && email && password) handleLogin(); }}
                />
              </div>

              <div className="space-y-2">
                <label className="text-xs font-semibold text-foreground">{t("password") || "Password"}</label>
                <Input
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="h-11 rounded-xl"
                  onKeyDown={(e) => { if (e.key === "Enter" && email && password) handleLogin(); }}
                />
              </div>

              <Button onClick={handleLogin} disabled={busy || !email || !password} className="w-full h-12" size="lg">
                <LogIn className="h-4 w-4 mr-2" />
                {t("login")}
              </Button>

              <p className="text-sm text-center text-muted-foreground">
                {t("noAccount") || "No account?"}{" "}
                <Link to={`/signup?next=${encodeURIComponent(next)}`} className="text-primary font-medium hover:underline">
                  {t("signup") || "Sign up"}
                </Link>
              </p>

              <div className="pt-3 border-t border-dashed border-border flex items-center justify-between text-xs text-muted-foreground">
                <span>Are you an agency operator?</span>
                <Link to="/dashboard/login" className="inline-flex items-center gap-1 font-semibold text-primary hover:underline">
                  <LogIn className="h-3 w-3" /> {t("agencyLogin") || "Agency Login"}
                </Link>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
