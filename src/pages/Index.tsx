import { useState } from "react";
import { Navigate, Link, useNavigate, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Card, CardContent } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn, Ticket, Clock, ShieldCheck } from "lucide-react";
import { toast } from "sonner";
import { useUserAuthStore } from "@/store/userAuthStore";
import SocialLogin from "@/components/SocialLogin";
import TermsAcceptance from "@/components/TermsAcceptance";
import { safeNext } from "@/lib/business-rules";
import logo from "@/assets/dalti-logo.png";

export default function Index() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next") || sessionStorage.getItem("dalti-next"));
  const currentUserId = useUserAuthStore((s) => s.currentUserId);
  const authReady = useUserAuthStore((s) => s.ready);
  const profileIncomplete = useUserAuthStore((s) => s.profileIncomplete);
  const login = useUserAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [accepted, setAccepted] = useState(false);

  if (authReady && currentUserId) return <Navigate to={useUserAuthStore.getState().currentUser?.accountType === "business" ? "/dashboard" : profileIncomplete ? "/profile" : next} replace />;

  const handleLogin = async () => {
    setBusy(true);
    const r = await login(email, password);
    setBusy(false);
    if (r.ok) {
      toast.success(t("welcomeBack") || "Welcome back");
      navigate(useUserAuthStore.getState().currentUser?.accountType === "business" ? "/dashboard" : useUserAuthStore.getState().profileIncomplete ? "/profile" : next, { replace: true });
    } else {
      toast.error((r as { ok: false; error: string }).error);
    }
  };

  return (
    <div className="relative min-h-[calc(100vh-4rem)] bg-mesh overflow-hidden">
      <div className="absolute inset-0 bg-grid opacity-30 pointer-events-none" />
      <div className="relative mx-auto max-w-6xl px-4 py-8 sm:py-10 grid lg:grid-cols-5 gap-8 items-center">
        {/* Hero */}
        <div className="lg:col-span-3 animate-fade-in">
          <img src={logo} alt="DALTI" className="h-14 w-auto object-contain" />
          <h1 className="mt-6 text-4xl sm:text-6xl font-bold tracking-tight leading-[1.05]">
            {t("heroTitle1")} <br />
            <span className="bg-gradient-to-r from-primary to-[hsl(var(--primary-hover))] bg-clip-text text-transparent">
              {t("heroTitle2")}
            </span>
          </h1>
          <p className="mt-5 text-lg text-muted-foreground max-w-xl">
            {t("heroSubtitle")}
          </p>

          <div className="mt-8 flex flex-wrap gap-3">
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <Ticket className="h-3.5 w-3.5 text-primary" /> {t("featInstant")}
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <Clock className="h-3.5 w-3.5 text-primary" /> {t("featLive")}
            </div>
            <div className="inline-flex items-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs">
              <ShieldCheck className="h-3.5 w-3.5 text-primary" /> {t("featNoSignup")}
            </div>
          </div>
        </div>

        {/* Login form */}
        <div className="lg:col-span-2 animate-scale-in">
          <Card className="shadow-elevated border-border/60">
            <CardContent className="p-6 space-y-5">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">{t("welcomeBack")}</p>
                <h2 className="mt-1 text-xl font-bold tracking-tight">{t("login")}</h2>
              </div>

              <TermsAcceptance id="home-terms" startKey="termsGoogleStart" checked={accepted} onChange={setAccepted} />
              <SocialLogin disabled={!accepted} onBeforeContinue={() => { if (!accepted) toast.error(t("termsAcceptanceRequired")); return accepted; }} />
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

              <div className="-mt-2 text-end">
                <Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">{t("forgotPassword")}</Link>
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

            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
