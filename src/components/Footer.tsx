import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ArrowUp } from 'lucide-react';
import { Button } from '@/components/ui/button';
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
    <footer className="homepage-footer mx-3 mb-4 hidden rounded-[28px] border border-primary bg-primary text-primary-foreground shadow-soft sm:mx-4 sm:mb-6 sm:block sm:rounded-[36px]">
      <div className="mx-auto max-w-6xl px-6 py-8 sm:px-10 sm:py-12 lg:px-12">
      <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-[1.8fr_1fr_1fr] lg:gap-16">
        <div className="space-y-5 sm:col-span-2 lg:col-span-1">
          <h2 className="text-sm font-bold uppercase tracking-normal text-primary-foreground/80">{t('footerAbout')}</h2>
          <p className="max-w-md text-sm font-medium leading-relaxed text-primary-foreground/80 sm:text-base">{t('heroSubtitle')}</p>
          <p className="max-w-md text-sm leading-relaxed text-primary-foreground/80">{t('homeDetails')}</p>
        </div>
        <nav aria-label={t('footerLinks')} className="space-y-3 text-sm text-primary-foreground/80 sm:text-base">
          <h2 className="pb-2 text-sm font-bold uppercase tracking-normal">{t('footerLinks')}</h2>
          <Link className="block hover:text-primary-foreground transition-colors" to="/search">{t('findAgency')}</Link>
          <Link className="block hover:text-primary-foreground transition-colors" to="/my-ticket">{t('myTicket')}</Link>
          <Link className="block hover:text-primary-foreground transition-colors" to="/login">{t('login')}</Link>
          <Link className="block hover:text-primary-foreground transition-colors" to="/signup?type=business">{t('businessRegister')}</Link>
          <Link className="block hover:text-primary-foreground transition-colors" to="/dashboard/login">{t('agencyLogin')}</Link>
        </nav>
        <nav aria-label={t('footerPolicy')} className="space-y-3 text-sm text-primary-foreground/80 sm:text-base">
          <h2 className="pb-2 text-sm font-bold uppercase tracking-normal">{t('footerPolicy')}</h2>
          {published.terms && <Link className="block hover:text-primary-foreground transition-colors" to="/terms">{t('terms')}</Link>}
          {published.privacy && <Link className="block hover:text-primary-foreground transition-colors" to="/privacy">{t('privacy')}</Link>}
        </nav>
      </div>
        <div className="mt-8 flex flex-wrap items-center justify-between gap-5 border-t border-primary-foreground/20 pt-6 text-sm text-primary-foreground/80 sm:mt-12 sm:pt-8">
          <div className="flex items-center gap-3">
            <Link to="/" onClick={scrollTop} aria-label={`${t('backToHome')} — DALTI`} className="inline-flex">
              <img src={logo} alt="DALTI" className="h-8 w-auto object-contain" />
            </Link>
            <p>© {new Date().getFullYear()}</p>
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <p>{t('footerTagline')}</p>
            <Button type="button" variant="ghost" size="icon" onClick={scrollTop} aria-label={t('backToTop')} title={t('backToTop')} className="h-8 w-8 text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"><ArrowUp className="h-4 w-4" /></Button>
          </div>
        </div>
      </div>
    </footer>
  );
}
