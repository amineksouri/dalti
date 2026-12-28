import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';

export default function LoginConsent() {
  const { t } = useTranslation();
  return (
    <div className="flex items-start justify-between gap-3 text-[11px] leading-relaxed">
      <p className="text-muted-foreground">
        {t('continueConsent')}{' '}
        <Link to="/terms" target="_blank" className="font-medium text-primary hover:underline">{t('terms')}</Link>
        {' '}{t('and')}{' '}
        <Link to="/privacy" target="_blank" className="font-medium text-primary hover:underline">{t('privacy')}</Link>.
      </p>
      <Link to="/forgot-password" className="shrink-0 font-medium text-primary hover:underline">{t('forgotPassword')}</Link>
    </div>
  );
}
