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
import TermsAcceptance from "@/components/TermsAcceptance";
import logo from "@/assets/dalti-logo.png";

export default function Signup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const next = safeNext(params.get("next"));
  const [accountType, setAccountType] = useState<"individual" | "business">(params.get("type") === "business" ? "business" : "individual");
  const [dateOfBirth, setDateOfBirth] = useState("");
  const [confirmationRequired, setConfirmationRequired] = useState(false);
  const signup = useUserAuthStore((state) => state.signup);
  const [firstName, setFirstName] = useState("");
  const [lastName, setLastName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleSignup = async () => {
    if (!accepted) return toast.error(t("termsAcceptanceRequired"));
    if (!firstName.trim() || !lastName.trim() || !email || !phone || !password || !dateOfBirth) return toast.error(t("fillAllFields") || "Please fill all fields");
    if (password.length < 6) return toast.error(t("passwordTooShort") || "Password must be at least 6 characters");
    if (password !== confirm) return toast.error(t("passwordsDontMatch") || "Passwords do not match");

    setBusy(true);
    const result = await signup({ fullName: `${firstName.trim()} ${lastName.trim()}`, firstName, lastName, email, phone, password, dateOfBirth, accountType: "individual" });
    setBusy(false);
    if (result.ok) {
      if (result.confirmationRequired) {
        setConfirmationRequired(true);
        toast.success(t("checkEmail"));
      } else {
        navigate(next, { replace: true });
      }
    } else {
      toast.error((result as { ok: false; error: string }).error);
    }
  };

  const checkGoogleTerms = () => {
    if (accepted) return true;
    toast.error(t("termsAcceptanceRequired"));
    return false;
  };

  if (confirmationRequired) return <div className="p-8 text-center">{t("checkEmail")}</div>;

  return (
    <div className="flex flex-1 items-center justify-center px-4 py-4">
      <Card className="w-full max-w-3xl">
        <CardHeader className="pb-3 text-center">
          <img src={logo} alt="DALTI" className="mx-auto mb-1 h-10 w-auto object-contain" />
          <CardTitle className="text-xl">{t("signup") || "Sign up"}</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="grid grid-cols-2 gap-2">
            <Button type="button" variant={accountType === "individual" ? "default" : "outline"} onClick={() => setAccountType("individual")}>{t("individual")}</Button>
            <Button type="button" variant={accountType === "business" ? "default" : "outline"} onClick={() => setAccountType("business")}>{t("business")}</Button>
          </div>

          {accountType === "business" ? <BusinessSignup /> : <>
            <SocialLogin onBeforeContinue={checkGoogleTerms} />
            <div className="grid gap-x-4 gap-y-3 sm:grid-cols-2">
              <div className="space-y-1.5">
                <label htmlFor="signup-first-name" className="text-sm font-medium">{t("firstName")}</label>
                <Input id="signup-first-name" autoComplete="given-name" maxLength={50} value={firstName} onChange={(event) => setFirstName(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="signup-last-name" className="text-sm font-medium">{t("lastName")}</label>
                <Input id="signup-last-name" autoComplete="family-name" maxLength={50} value={lastName} onChange={(event) => setLastName(event.target.value)} />
              </div>
              <div className="space-y-1.5 sm:col-span-2">
                <label htmlFor="dob" className="text-sm font-medium">{t("dateOfBirth")}</label>
                <Input id="dob" type="date" value={dateOfBirth} max={new Date().toISOString().slice(0, 10)} onChange={(event) => setDateOfBirth(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="signup-email" className="text-sm font-medium">{t("email") || "Email"}</label>
                <Input id="signup-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="signup-phone" className="text-sm font-medium">{t("phone") || "Phone"}</label>
                <Input id="signup-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+213..." />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="signup-password" className="text-sm font-medium">{t("password") || "Password"}</label>
                <Input id="signup-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} />
              </div>
              <div className="space-y-1.5">
                <label htmlFor="signup-confirm" className="text-sm font-medium">{t("confirmPassword") || "Confirm password"}</label>
                <Input id="signup-confirm" type="password" value={confirm} onChange={(event) => setConfirm(event.target.value)} />
              </div>
            </div>
            <Button onClick={handleSignup} disabled={busy || !accepted} className="w-full" size="lg">
              <UserPlus className="mr-2 h-4 w-4" />
              {t("createAccount") || "Create account"}
            </Button>
            <TermsAcceptance id="individual-terms" checked={accepted} onChange={setAccepted} />
          </>}

          <p className="text-center text-sm text-muted-foreground">
            {t("haveAccount") || "Already have an account?"}{" "}
            <Link to={`/login?next=${encodeURIComponent(next)}`} className="font-medium text-primary hover:underline">
              {t("login")}
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
