import { useTranslation } from "react-i18next";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTrigger, SheetTitle } from "@/components/ui/sheet";
import { Globe, Ticket, Home, LayoutDashboard, ListOrdered, LogIn, LogOut, UserPlus, Menu } from "lucide-react";
import { useEffect, useState } from "react";
import logo from "@/assets/dalti-logo.png";
import {useQueueStore} from "@/store/queueStore";
import { useUserAuthStore } from "@/store/userAuthStore";

export default function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboard = location.pathname.startsWith("/dashboard");
  const [mobileOpen, setMobileOpen] = useState(false);

  const user = useUserAuthStore((s) => s.currentUser);
  const businessId = useQueueStore((s)=>s.dashboardAgencyId);
  const logout = useUserAuthStore((s) => s.logout);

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
    <header className="sticky top-0 z-50 border-b border-border/60 bg-background/80 backdrop-blur-xl">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <Link to="/" className="flex items-center gap-2 font-bold text-base text-foreground transition-opacity hover:opacity-80">
          <img src={logo} alt="DALTI" className="h-8 w-auto object-contain" />
        </Link>


        <nav className="flex items-center gap-1">
          {/* Desktop navigation */}
          <div className="hidden md:flex items-center gap-1">
            {!isDashboard ? (
              <>
                <Button variant="ghost" size="sm" asChild>
                  <Link to="/"><Home className="h-4 w-4 mr-1" />{t("home")}</Link>
                </Button>
                {user ? (
                  <>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/my-ticket"><Ticket className="h-4 w-4 mr-1" />{t("myTicket")}</Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild><Link to="/profile">{t("account")}</Link></Button>
                    {businessId && <Button variant="ghost" size="sm" asChild><Link to="/dashboard">{t("dashboard")}</Link></Button>}
                    <Button variant="ghost" size="sm" onClick={async () => { await logout(); navigate("/"); }} title={user.fullName}>
                      <LogOut className="h-4 w-4 mr-1" />{t("logout")}
                    </Button>
                  </>
                ) : (
                  <>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/login"><LogIn className="h-4 w-4 mr-1" />{t("login")}</Link>
                    </Button>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to="/signup"><UserPlus className="h-4 w-4 mr-1" />{t("signup") || "Sign up"}</Link>
                    </Button>
                  </>
                )}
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
          </div>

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

          {/* Mobile navigation */}
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" className="md:hidden h-8 w-8">
                <Menu className="h-5 w-5" />
                <span className="sr-only">{t("menu") || "Menu"}</span>
              </Button>
            </SheetTrigger>
            <SheetContent side={i18n.language === "ar" ? "left" : "right"} className="w-[260px] p-4">
              <SheetTitle className="sr-only">{t("menu") || "Menu"}</SheetTitle>
              <div className="flex flex-col gap-2 mt-6">
                {!isDashboard ? (
                  <>
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                      <Link to="/"><Home className="h-4 w-4 mr-2" />{t("home")}</Link>
                    </Button>
                    {user ? (
                      <>
                        <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                          <Link to="/my-ticket"><Ticket className="h-4 w-4 mr-2" />{t("myTicket")}</Link>
                        </Button>
                        {businessId && <Button variant="ghost" asChild><Link to="/dashboard">{t("dashboard")}</Link></Button>}
                        <Button variant="ghost" className="justify-start" onClick={async () => { await logout(); navigate("/"); setMobileOpen(false); }} title={user.fullName}>
                          <LogOut className="h-4 w-4 mr-2" />{t("logout")}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                          <Link to="/login"><LogIn className="h-4 w-4 mr-2" />{t("login")}</Link>
                        </Button>
                        <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                          <Link to="/signup"><UserPlus className="h-4 w-4 mr-2" />{t("signup") || "Sign up"}</Link>
                        </Button>
                      </>
                    )}
                  </>
                ) : (
                  <>
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard"><LayoutDashboard className="h-4 w-4 mr-2" />{t("dashboard")}</Link>
                    </Button>
                    <Button variant="ghost" className="justify-start" asChild onClick={() => setMobileOpen(false)}>
                      <Link to="/dashboard/queue"><ListOrdered className="h-4 w-4 mr-2" />{t("queueControl")}</Link>
                    </Button>
                  </>
                )}
              </div>
            </SheetContent>
          </Sheet>
        </nav>
      </div>
    </header>
  );
}
