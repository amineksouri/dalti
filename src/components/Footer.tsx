import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUp, Building2, TicketCheck } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import logo from '@/assets/dalti-logo.png';

export default function Footer() {
  const { t } = useTranslation();
  const { pathname } = useLocation();
  const [published, setPublished] = useState({ terms: false, privacy: false });

  useEffect(() => {
    if (pathname !== '/') return;
    void supabase.from('platform_settings').select('terms_text,privacy_text').maybeSingle().then(({ data }) => {
      setPublished({ terms: !!data?.terms_text, privacy: !!data?.privacy_text });
    });
  }, [pathname]);

  if (pathname !== '/') return null;

  const scrollTop = () => window.scrollTo({ top: 0, behavior: 'smooth' });

  return (
    <footer className="border-t border-border bg-secondary text-secondary-foreground">
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-10 sm:grid-cols-2 lg:grid-cols-4">
        <div className="space-y-4">
          <Link to="/" onClick={scrollTop} aria-label={`${t('backToHome')} — DALTI`} className="inline-flex rounded-lg bg-card p-2">
            <img src={logo} alt="DALTI" className="h-9 w-auto object-contain" />
          </Link>
          <p className="max-w-xs text-sm leading-relaxed text-secondary-foreground/70">{t('heroSubtitle')}</p>
        </div>
        <nav aria-label={t('findAgency')} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><TicketCheck className="h-4 w-4" />{t('myTickets')}</h2>
          <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/search">{t('findAgency')}</Link>
          <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/my-ticket">{t('myTicket')}</Link>
          <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/login">{t('login')}</Link>
        </nav>
        <nav aria-label={t('business')} className="space-y-3">
          <h2 className="flex items-center gap-2 text-sm font-semibold"><Building2 className="h-4 w-4" />{t('business')}</h2>
          <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/signup?type=business">{t('businessRegister')}</Link>
          <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/dashboard/login">{t('agencyLogin')}</Link>
        </nav>
        <nav aria-label={t('legal')} className="space-y-3">
          <h2 className="text-sm font-semibold">{t('legal')}</h2>
          {published.terms && <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/terms">{t('terms')}</Link>}
          {published.privacy && <Link className="block text-sm text-secondary-foreground/70 hover:text-secondary-foreground" to="/privacy">{t('privacy')}</Link>}
        </nav>
      </div>
      <div className="border-t border-secondary-foreground/10">
        <div className="mx-auto flex max-w-6xl items-center justify-between gap-4 px-5 py-4 text-xs text-secondary-foreground/60">
          <p>© {new Date().getFullYear()} DALTI</p>
          <button type="button" onClick={scrollTop} className="inline-flex items-center gap-2 rounded-md hover:text-secondary-foreground">
            {t('backToTop')}<ArrowUp className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>
    </footer>
  );
}
