import { useState } from "react";
import { Link } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { toast } from "sonner";
import { localizedError } from "@/lib/localized-error";
import logo from "@/assets/dalti-logo.png";

export default function ForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState("");
  const [busy, setBusy] = useState(false);
  const [sent, setSent] = useState(false);

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setBusy(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email.trim().toLowerCase(), {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setBusy(false);
    if (error) { toast.error(localizedError(error)); return; }
    setSent(true);
  }

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-6">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-xl">{t("resetPassword")}</CardTitle>
        </CardHeader>
        <CardContent>
          {sent ? (
            <p role="status" className="text-sm text-center text-muted-foreground">{t("resetEmailSent")}</p>
          ) : (
            <form onSubmit={submit} className="space-y-4">
              <div className="space-y-2">
                <label htmlFor="forgot-email" className="text-sm font-medium">{t("email")}</label>
                <Input id="forgot-email" type="email" required maxLength={255} value={email} onChange={(e) => setEmail(e.target.value)} />
              </div>
              <Button type="submit" className="w-full" disabled={busy || !email}>{t("sendResetLink")}</Button>
            </form>
          )}
          <p className="mt-4 text-center text-sm"><Link to="/" className="text-primary hover:underline">{t("login")}</Link></p>
        </CardContent>
      </Card>
    </div>
  );
}
