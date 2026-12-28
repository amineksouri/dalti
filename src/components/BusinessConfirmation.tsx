import { useTranslation } from 'react-i18next';
import { Link } from '@/lib/router-compat';
import { Button } from '@/components/ui/button';
export default function BusinessConfirmation() {
  const { t } = useTranslation();
  return <div className="flex flex-1 flex-col items-center justify-center gap-6 px-4 py-10"><p role="status" className="max-w-xl text-center text-sm leading-7 text-muted-foreground">{t('businessApplicationPending')}</p><Button asChild><Link to="/">{t('backToHome')}</Link></Button></div>;
}
