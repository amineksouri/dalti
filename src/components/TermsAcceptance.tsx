import { Link } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Checkbox } from '@/components/ui/checkbox';

export default function TermsAcceptance({
  id,
  checked,
  onChange,
  startKey = 'termsAcceptanceStart',
}: {
  startKey?: string;
  id: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  const { t } = useTranslation();

  return (
    <div className="flex items-start gap-3 rounded-xl border border-border bg-muted/40 p-3">
      <Checkbox
        id={id}
        checked={checked}
        onCheckedChange={(value) => onChange(value === true)}
        aria-describedby={`${id}-description`}
        className="mt-0.5"
      />
      <p id={`${id}-description`} className="text-sm leading-relaxed text-muted-foreground">
        <label htmlFor={id} className="cursor-pointer">{t(startKey)}</label>{' '}
        <Link to="/terms" target="_blank" className="font-medium text-primary underline underline-offset-4">
          {t('terms')}
        </Link>
        .
      </p>
    </div>
  );
}
