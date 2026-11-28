import { useTranslation } from 'react-i18next';
export default function BusinessConfirmation() {
  const { t } = useTranslation();
  return <div className="flex flex-1 items-center justify-center px-4 py-10"><p role="status" className="max-w-xl text-center text-sm leading-7 text-muted-foreground">{t('businessApplicationPending')}</p></div>;
}