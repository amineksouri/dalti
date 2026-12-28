import { Link, Navigate, useSearchParams } from "@/lib/router-compat";
import { useTranslation } from "react-i18next";
import { Building2, LogIn, UserPlus, UserRound } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Connect() {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const type = params.get("type");
  if (type !== "individual" && type !== "business") return <Navigate to="/" replace />;
  const next = params.get("next");
  const suffix = `type=${type}${next ? `&next=${encodeURIComponent(next)}` : ""}`;
  const Icon = type === "business" ? Building2 : UserRound;
  return (
    <div className="flex flex-1 items-center justify-center px-4 py-10">
      <div className="w-full max-w-md rounded-[28px] border border-border bg-card p-6 text-center shadow-elevated sm:p-8 animate-fade-in">
        <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-primary/10 text-primary"><Icon className="h-7 w-7" /></div>
        <h1 className="mt-4 text-2xl font-extrabold tracking-tight">{t(type === "business" ? "connectBusinessTitle" : "connectIndividualTitle")}</h1>
        <div className="mt-6 grid gap-3">
          <Button asChild size="lg" className="h-14 rounded-full text-base font-bold shadow-soft">
            <Link to={`/login?${suffix}`}><LogIn className="h-5 w-5" />{t("connectLogin")}</Link>
          </Button>
          <Button asChild size="lg" variant="outline" className="h-14 rounded-full text-base font-bold shadow-soft">
            <Link to={`/signup?${suffix}`}><UserPlus className="h-5 w-5" />{t("connectSignup")}</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
