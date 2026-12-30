import { useEffect, useState } from "react";
import { useNavigate } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { localizedError } from "@/lib/localized-error";
import logo from "@/assets/dalti-logo.png";

export default function ResetPassword() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [ready, setReady] = useState(window.location.hash.includes("type=recovery"));
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    const { data } = supabase.auth.onAuthStateChange((event) => {
      if (event === "PASSWORD_RECOVERY") setReady(true);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    if (password !== confirm) { toast.error(t("passwordsDontMatch")); return; }
    setBusy(true);
    const { error } = await supabase.auth.updateUser({ password });
    setBusy(false);
    if (error) { toast.error(localizedError(error)); return; }
    toast.success(t("passwordUpdated"));
    navigate("/", { replace: true });
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-xl">{t("resetPassword")}</CardTitle>
        </CardHeader>
        <CardContent>
          {!ready ? (
            <p className="text-sm text-center text-muted-foreground">{t("invalidResetLink")}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="new-password" className="text-sm font-medium">{t("newPassword")}</label>
                <Input id="new-password" type="password" autoComplete="new-password" minLength={6} maxLength={128} required value={password} onChange={(e) => setPassword(e.target.value)} />
              </div>
              <div className="space-y-2">
                <label htmlFor="confirm-password" className="text-sm font-medium">{t("confirmPassword")}</label>
                <Input id="confirm-password" type="password" autoComplete="new-password" minLength={6} maxLength={128} required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={busy}>{t("resetPassword")}</Button>
            </form>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
