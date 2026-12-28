import { useTranslation } from "react-i18next";
import { useEffect, useState } from "react";
import { useSearchParams } from "@/lib/router-compat";
import { supabase } from "@/integrations/supabase/client";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import logo from "@/assets/dalti-logo.png";

// Local typed wrapper for the beta supabase.auth.oauth namespace.
interface OAuthDetails {
  client?: { name?: string; redirect_uri?: string };
  scope?: string;
  redirect_url?: string;
  redirect_to?: string;
}
interface OAuthResp {
  data: OAuthDetails | null;
  error: { message: string } | null;
}
const oauth = (supabase.auth as unknown as {
  oauth: {
    getAuthorizationDetails: (id: string) => Promise<OAuthResp>;
    approveAuthorization: (id: string) => Promise<OAuthResp>;
    denyAuthorization: (id: string) => Promise<OAuthResp>;
  };
}).oauth;

export default function OAuthConsent() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const authorizationId = params.get("authorization_id") ?? "";
  const [details, setDetails] = useState<OAuthDetails | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      if (!authorizationId) return setError("authorizationMissing");
      const { data: sess } = await supabase.auth.getSession();
      if (!sess.session) {
        const next = window.location.pathname + window.location.search;
        window.location.href = "/auth?next=" + encodeURIComponent(next);
        return;
      }
      const { data, error } = await oauth.getAuthorizationDetails(authorizationId);
      if (!active) return;
      if (error) return setError("operationFailed");
      const immediate = data?.redirect_url ?? data?.redirect_to;
      if (immediate && !data?.client) {
        window.location.href = immediate;
        return;
      }
      setDetails(data);
    })();
    return () => {
      active = false;
    };
  }, [authorizationId]);

  async function decide(approve: boolean) {
    setBusy(true);
    const { data, error } = approve
      ? await oauth.approveAuthorization(authorizationId)
      : await oauth.denyAuthorization(authorizationId);
    if (error) {
      setBusy(false);
      return setError("operationFailed");
    }
    const target = data?.redirect_url ?? data?.redirect_to;
    if (!target) {
      setBusy(false);
      return setError("authorizationRedirectMissing");
    }
    window.location.href = target;
  }

  if (error) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <Card className="w-full max-w-md">
          <CardHeader><CardTitle>{t("authorizationError")}</CardTitle></CardHeader>
          <CardContent><p className="text-sm text-destructive">{t(error)}</p></CardContent>
        </Card>
      </div>
    );
  }

  if (!details) {
    return (
      <div className="flex flex-1 items-center justify-center px-4 py-12">
        <p className="text-sm text-muted-foreground">{t("loading")}</p>
      </div>
    );
  }

  const clientName = details.client?.name ?? t("externalApp");

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-12">
      <Card className="w-full max-w-md">
        <CardHeader className="text-center">
          <img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain" />
          <CardTitle className="text-lg">{t("connectApp", {name:clientName})}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <p className="text-sm">
            {t("appToolsPermission", {name:clientName})}
          </p>
          <div className="rounded-md border bg-muted/40 px-3 py-2 text-xs space-y-1">
            <p><span className="text-muted-foreground">{t("shareProfile")}</span></p>
            <p><span className="text-muted-foreground">{t("shareEmail")}</span></p>
          </div>
          <p className="text-xs text-muted-foreground">
            {t("permissionsUnchanged")}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" className="flex-1" onClick={() => decide(false)} disabled={busy}>
              {t("cancelConnection")}
            </Button>
            <Button className="flex-1" onClick={() => decide(true)} disabled={busy}>
              {t("approve")}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
