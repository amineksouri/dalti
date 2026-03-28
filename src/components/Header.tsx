import { useTranslation } from "react-i18next";
import { Link, useLocation } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Globe, Ticket, Home, LayoutDashboard, ListOrdered } from "lucide-react";
import { useEffect } from "react";

export default function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const isDashboard = location.pathname.startsWith("/dashboard");

  const changeLanguage = (lng: string) => {
    i18n.changeLanguage(lng);
    document.documentElement.dir = lng === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = lng;
  };

  useEffect(() => {
    document.documentElement.dir = i18n.language === "ar" ? "rtl" : "ltr";
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);

  return (
    <header className="sticky top-0 z-50 border-b bg-card/80 backdrop-blur-md">
      <div className="mx-auto flex h-14 max-w-5xl items-center justify-between px-4">
        <Link to="/" className="flex items-center gap-2 font-bold text-lg text-primary">
          <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-primary text-primary-foreground text-sm font-black">D</span>
          {t("appName")}
        </Link>

        <nav className="flex items-center gap-1">
          {!isDashboard ? (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/"><Home className="h-4 w-4 mr-1" />{t("home")}</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/my-ticket"><Ticket className="h-4 w-4 mr-1" />{t("myTicket")}</Link>
              </Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard"><LayoutDashboard className="h-4 w-4 mr-1" />{t("dashboard")}</Link>
              </Button>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/dashboard/queue"><ListOrdered className="h-4 w-4 mr-1" />{t("queueControl")}</Link>
              </Button>
            </>
          )}

          <Select value={i18n.language} onValueChange={changeLanguage}>
            <SelectTrigger className="w-[100px] h-8 text-xs">
              <Globe className="h-3 w-3 mr-1" />
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="fr">Français</SelectItem>
              <SelectItem value="ar">العربية</SelectItem>
              <SelectItem value="en">English</SelectItem>
            </SelectContent>
          </Select>
        </nav>
      </div>
    </header>
  );
}
