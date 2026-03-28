import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useQueueStore } from "@/store/queueStore";
import { agencyAccounts, authenticateAgency } from "@/data/agencyAccounts";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { LogIn } from "lucide-react";
import { toast } from "sonner";

export default function DashboardLogin() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const loginDashboard = useQueueStore((s) => s.loginDashboard);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  const handleLogin = () => {
    const account = authenticateAgency(email, password);
    if (account) {
      loginDashboard(account.agencyId);
      navigate("/dashboard/queue");
    } else {
      toast.error(t("invalidCredentials") || "Invalid credentials");
    }
  };

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-xl">{t("login")} – {t("dashboard")}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("email") || "Email"}</label>
            <Input
              type="email"
              placeholder="poste.boufarik@dalti.dz"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <label className="text-sm font-medium">{t("password") || "Password"}</label>
            <Input
              type="password"
              placeholder="demo123"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </div>
          <Button onClick={handleLogin} disabled={!email || !password} className="w-full" size="lg">
            <LogIn className="h-4 w-4 mr-2" />
            {t("login")}
          </Button>

          <div className="mt-4 rounded-lg border bg-muted/50 p-3">
            <p className="text-xs font-medium text-muted-foreground mb-2">{t("demoAccounts") || "Demo accounts"} (password: demo123):</p>
            <div className="space-y-1 max-h-40 overflow-y-auto">
              {agencyAccounts.slice(0, 6).map((a) => (
                <button
                  key={a.agencyId}
                  className="block w-full text-left text-xs text-muted-foreground hover:text-foreground transition-colors p-1 rounded hover:bg-muted"
                  onClick={() => { setEmail(a.email); setPassword(a.password); }}
                >
                  {a.email}
                </button>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
