import { useState } from "react";
import { useNavigate, Link, useSearchParams } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUserAuthStore } from "@/store/userAuthStore";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { UserPlus } from "lucide-react";
import { toast } from "sonner";
import SocialLogin from "@/components/SocialLogin";
import { safeNext } from "@/lib/business-rules";
import BusinessSignup from "@/components/BusinessSignup";
import logo from "@/assets/dalti-logo.png";

export default function Signup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [accountType, setAccountType] = useState<"individual" | "business">(params.get("type") === "business" ? "business" : "individual");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const signup = useUserAuthStore((s) => s.signup);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");

  const [busy, setBusy] = useState(false);
  const handleSignup = async () => {
    if (!fullName || !email || !phone || !password || (accountType === "individual" && !dateOfBirth)) return toast.error(t("fillAllFields") || "Please fill all fields");
    if (password.length < 6) return toast.error(t("passwordTooShort") || "Password must be at least 6 characters");
    if (password !== confirm) return toast.error(t("passwordsDontMatch") || "Passwords do not match");
    setBusy(true);
    const r = await signup({ fullName, email, phone, password, dateOfBirth, accountType });
    setBusy(false);
    if (r.ok) {
      if (r.confirmationRequired) { setConfirmationRequired(true); toast.success(t("checkEmail")); }
      else navigate(accountType === "business" ? "/business/apply" : next, { replace: true });
    } else {
      toast.error((r as { ok: false; error: string }).error);
    }
  };

  if (confirmationRequired) return <div className="p-8 text-center">{t("checkEmail")}</div>;
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-4">
      <Card className="w-full max-w-3xl">
        <CardHeader className="text-center pb-3">
          <img src={logo} alt="DALTI" className="h-10 w-auto mx-auto mb-1 object-contain" />
          <CardTitle className="text-xl">{t("signup") || "Sign up"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant={accountType === "individual" ? "default" : "outline"} onClick={() => setAccountType("individual")}>{t("individual")}</Button>
            <Button type="button" variant={accountType === "business" ? "default" : "outline"} onClick={() => setAccountType("business")}>{t("business")}</Button>
          </div>
          {accountType === "business" ? <BusinessSignup /> : <>
          <SocialLogin />
          <div className="grid sm:grid-cols-2 gap-x-4 gap-y-3">
            {accountType === "individual" && <div className="space-y-1.5"><label htmlFor="dob" className="text-sm font-medium">{t("dateOfBirth")}</label><Input id="dob" type="date" value={dateOfBirth} max={new Date().toISOString().slice(0,10)} onChange={e=>setDateOfBirth(e.target.value)} /></div>}
            <div className="space-y-1.5 sm:col-span-2">
              <label className="text-sm font-medium">{accountType === "business" ? t("ownerFullName") : t("fullName") || "Full name"}</label>
              <Input value={fullName} onChange={(e) => setFullName(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">{t("email") || "Email"}</label>
              <Input type="email" value={email} onChange={(e) => setEmail(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">{t("phone") || "Phone"}</label>
              <Input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="+213..." />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">{t("password") || "Password"}</label>
              <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <label className="text-sm font-medium">{t("confirmPassword") || "Confirm password"}</label>
              <Input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} />
            </div>
          </div>
          <Button onClick={handleSignup} disabled={busy} className="w-full" size="lg">
            <UserPlus className="h-4 w-4 mr-2" />
            {t("createAccount") || "Create account"}
          </Button>
          </>}
          <p className="text-sm text-center text-muted-foreground">
            {t("haveAccount") || "Already have an account?"}{" "}
            <Link to={`/login?next=${encodeURIComponent(next)}`} className="text-primary font-medium hover:underline">
              {t("login")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
