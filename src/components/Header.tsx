import { useEffect, useState, type ComponentType } from 'react';
import { useTranslation } from 'react-i18next';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetDescription } from '@/components/ui/sheet';
import { Globe, Ticket, Home, LayoutDashboard, ListOrdered, LogOut, UserPlus, Menu, UserRound } from 'lucide-react';
import logo from '@/assets/dalti-logo.png';
import { useQueueStore } from '@/store/queueStore';
import { useUserAuthStore } from '@/store/userAuthStore';
import { useOwnerAuthStore } from '@/store/ownerAuthStore';
import { cn } from '@/lib/utils';

type NavigationItem = { to: string; label: string; icon: ComponentType<{ className?: string }>; primary?: boolean };

export default function Header() {
  const { t, i18n } = useTranslation();
  const location = useLocation();
  const navigate = useNavigate();
  const isDashboard = location.pathname.startsWith('/dashboard');
  const isControl = location.pathname.startsWith('/control');
  const ownerId = useOwnerAuthStore((state) => state.userId);
  const ownerLogout = useOwnerAuthStore((state) => state.logout);
  const [mobileOpen, setMobileOpen] = useState(false);
  const user = useUserAuthStore((state) => state.currentUser);
  const businessId = useQueueStore((state) => state.dashboardAgencyId);
  const logout = useUserAuthStore((state) => state.logout);

  const changeLanguage = (language: string) => {
    void i18n.changeLanguage(language);
    document.documentElement.dir = language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = language;
  };

  useEffect(() => {
    document.documentElement.dir = i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.lang = i18n.language;
  }, [i18n.language]);
  useEffect(() => setMobileOpen(false), [location.pathname]);

  const links: NavigationItem[] = isControl ? [] : isDashboard
    ? [{ to: '/', label: t('home'), icon: Home }, { to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard }, { to: '/dashboard/queue', label: t('queueControl'), icon: ListOrdered }]
    : user?.accountType === 'business'
      ? [{ to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard }, { to: '/profile', label: t('account'), icon: UserRound }]
      : user
        ? [{ to: '/', label: t('home'), icon: Home }, { to: '/my-ticket', label: t('myTicket'), icon: Ticket }, { to: '/profile', label: t('account'), icon: UserRound }, ...(businessId ? [{ to: '/dashboard', label: t('dashboard'), icon: LayoutDashboard }] : [])]
        : [];
  const guestActions: NavigationItem[] = [{ to: '/signup', label: t('signup') || 'Sign up', icon: UserPlus, primary: true }];
  const isActive = (to: string) => to === '/' ? location.pathname === '/' : location.pathname === to;

  const navigationLink = (item: NavigationItem, mobile = false) => {
    const active = isActive(item.to);
    const Icon = item.icon;
    return (
      <Button key={item.to} variant={item.primary ? 'default' : 'ghost'} size={mobile ? 'default' : 'sm'} asChild
        className={cn(mobile ? 'h-11 w-full justify-start px-3' : 'rounded-full px-4', !item.primary && active && 'bg-accent text-accent-foreground', !item.primary && !active && 'text-muted-foreground')}>
        <Link to={item.to} aria-current={active ? 'page' : undefined} onClick={() => mobile && setMobileOpen(false)}>
          <Icon className="h-4 w-4" />{item.label}
        </Link>
      </Button>
    );
  };

  const languageSelect = (mobile = false) => (
    <Select dir={i18n.language === 'ar' ? 'rtl' : 'ltr'} value={i18n.language} onValueChange={changeLanguage}>
      <SelectTrigger aria-label={t('language') || 'Language'} className={cn('rounded-full bg-background/60 text-xs', mobile ? 'h-11 w-full' : 'h-9 w-[108px]')}>
        <Globe className="h-3.5 w-3.5" /><SelectValue />
      </SelectTrigger>
      <SelectContent><SelectItem value="fr">Français</SelectItem><SelectItem value="ar">العربية</SelectItem><SelectItem value="en">English</SelectItem></SelectContent>
    </Select>
  );

  const signOut = async () => {
    if (isControl) await ownerLogout(); else await logout();
    setMobileOpen(false);
    navigate(isControl ? '/control/login' : '/');
  };
  const signedIn = isControl ? !!ownerId : !!user;
  const showMobileMenu = links.length > 0 || signedIn || !isControl;

  return (
    <header className="sticky top-3 z-50 mx-3 sm:mx-4">
      <div className="mx-auto flex h-14 max-w-6xl items-center gap-3 rounded-full border border-border/70 bg-background/75 px-3 shadow-lg backdrop-blur-2xl backdrop-saturate-150 sm:px-5">
        <Link to={isControl ? '/control/login' : '/'} aria-label="DALTI" className="shrink-0 rounded-full transition-opacity hover:opacity-80 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring">
          <img src={logo} alt="DALTI" className="h-8 w-auto object-contain" />
        </Link>
        <nav aria-label={t('menu') || 'Menu'} className="hidden min-w-0 flex-1 items-center justify-center gap-1 md:flex">{links.map((item) => navigationLink(item))}</nav>
        <div className="ms-auto flex shrink-0 items-center gap-2 md:ms-0">
          {!signedIn && !isControl && <div className="hidden items-center gap-1 md:flex">{guestActions.map((item) => navigationLink(item))}</div>}
          {signedIn && <Button variant="ghost" size="sm" onClick={signOut} title={isControl ? t('ownerLogin') : user?.fullName} className="hidden rounded-full text-muted-foreground md:inline-flex"><LogOut className="h-4 w-4" />{t('logout')}</Button>}
          <div className="hidden md:block">{languageSelect()}</div>
          {showMobileMenu && <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild><Button variant="ghost" size="icon" className="h-9 w-9 rounded-full md:hidden" aria-label={t('menu') || 'Menu'}><Menu className="h-5 w-5" /></Button></SheetTrigger>
            <SheetContent side={i18n.language === 'ar' ? 'left' : 'right'} className="w-[280px] bg-background/95 p-4 backdrop-blur-xl">
              <SheetTitle className="px-2 pb-5 pt-2 text-start"><img src={logo} alt="DALTI" className="h-8 w-auto object-contain" /></SheetTitle>
              <SheetDescription className="sr-only">{t('menu') || 'Menu'}</SheetDescription>
              <nav aria-label={t('menu') || 'Menu'} className="flex flex-col gap-1 border-t border-border pt-4">
                {links.map((item) => navigationLink(item, true))}
                {!signedIn && !isControl && guestActions.map((item) => navigationLink(item, true))}
                <div className="my-3 border-t border-border pt-3">{languageSelect(true)}</div>
                {signedIn && <Button variant="ghost" className="h-11 w-full justify-start px-3 text-muted-foreground" onClick={signOut}><LogOut className="h-4 w-4" />{t('logout')}</Button>}
              </nav>
            </SheetContent>
          </Sheet>}
        </div>
      </div>
    </header>
  );
}
