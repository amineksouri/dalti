import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import { toast } from "sonner";
import SocialLogin from "@/components/SocialLogin";
import {safeNext} from "@/lib/business-rules";
import logo from "@/assets/dalti-logo.png";

export default function Login() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const login = useUserAuthStore((s) => s.login);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const [busy, setBusy] = useState(false);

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
    <div className="flex flex-1 items-center justify-center px-4 py-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-xl">{t("login")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4"><SocialLogin />
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("email") || "Email"}</label>
            <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("password") || "Password"}</label>
            <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
          </div>
          <div className="-mt-2 text-end"><Link to="/forgot-password" className="text-xs font-medium text-primary hover:underline">{t("forgotPassword")}</Link></div>
          <Button onClick={handleLogin} disabled={busy || !email || !password} className="w-full" size="lg">
            <LogIn className="h-4 w-4 mr-2" />
            {t("login")}
          </Button>
          <p className="text-sm text-center text-muted-foreground">
            {t("noAccount") || "No account?"}{" "}
            <Link to={`/signup?next=${encodeURIComponent(next)}`} className="text-primary font-medium hover:underline">
              {t("signup") || "Sign up"}
            </Link>
          </p>
          <p className="text-xs text-center text-muted-foreground">
            <Link to="/dashboard/login" className="hover:underline">
              {t("agencyLogin") || "Agency login"}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
