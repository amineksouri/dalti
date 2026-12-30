import { useTranslation } from "react-i18next";
import { localizedError } from "@/lib/localized-error";
import { useEffect, useState } from "react";
import { useSearchParams, useNavigate } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable/index";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import SocialLogin from "@/components/SocialLogin";
import logo from "@/assets/dalti-logo.png";

// Same-origin relative path guard for the `next` redirect target.
function safeNext(raw: string | null): string {
  if (!raw) return "/";
  if (!raw.startsWith("/") || raw.startsWith("//")) return "/";
  return raw;
}

export default function Auth() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const navigate = useNavigate();
  const next = safeNext(params.get("next"));
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (data.session) navigate(next, { replace: true });
    });
  }, [navigate, next]);

  async function handleEmail() {
    setBusy(true);
    const fn = mode === "signin"
      ? supabase.auth.signInWithPassword({ email, password })
      : supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: window.location.origin + "/auth?next=" + encodeURIComponent(next) },
        });
    const { error } = await fn;
    setBusy(false);
    if (error) { toast.error(localizedError(error)); return; }
    if (mode === "signup") toast.success(t("checkEmail"));
    else navigate(next, { replace: true });
  }

  async function handleGoogle() {
    setBusy(true);
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin + "/auth?next=" + encodeURIComponent(next),
    });
    if (result.error) {
      setBusy(false);
      toast.error(localizedError(result.error));
      return;
    }
    if (result.redirected) return;
    // Tokens received & session set — go to next
    navigate(next, { replace: true });
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-xl">
            {mode === "signin" ? t("connectSignIn") : t("createAccount")}
          </CardTitle>
          <p className="text-xs text-muted-foreground mt-1">
            {t("externalAuthorization")}
          </p>
        </CardHeader>
        <CardContent className="space-y-4">
          <SocialLogin />
          <div className="text-center text-xs text-muted-foreground">{t("or")}</div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("email")}</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("password")}</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <Button className="w-full" size="lg" onClick={handleEmail} disabled={busy || !email || !password}>
            {mode === "signin" ? t("login") : t("signup")}
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            {mode === "signin" ? t("noAccount") : t("haveAccount")}{" "}
            <Button variant="link"
              className="text-primary font-medium hover:underline p-0 h-auto"
              onClick={() => setMode(mode === "signin" ? "signup" : "signin")}
            >
              {mode === "signin" ? t("signup") : t("login")}
            </Button>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
