import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { categories } from '@/lib/business-rules';
import { wilayas } from '@/data/wilayas';
import { legalStatuses, type RegistrationFile } from '@/lib/registration';

export const emptyBusinessForm = {
  name: '',
  category: 'salon',
  email: '',
  phone: '',
  wilaya_id: '',
  city: '',
  address: '',
  legal_status: 'auto_entrepreneur',
  registration_number: '',
  tax_number: '',
  nis: '',
  ai: '',
};

export type BusinessForm = typeof emptyBusinessForm;

export default function BusinessRegistrationFields({
  form,
  onChange,
  files,
  onFiles,
}: {
  form: BusinessForm;
  onChange: (form: BusinessForm) => void;
  files: RegistrationFile[];
  onFiles: (files: RegistrationFile[]) => void;
}) {
  const { t } = useTranslation();

  const field = (key: keyof BusinessForm, label: string, max: number, type = 'text') => (
    <div className="space-y-1.5">
      <label htmlFor={`business-${key}`} className="text-sm font-medium">{t(label)}</label>
      <Input
        id={`business-${key}`}
        type={type}
        maxLength={max}
        value={form[key]}
        onChange={(event) => onChange({ ...form, [key]: event.target.value })}
      />
    </div>
  );

  const choose = (key: keyof BusinessForm, label: string, values: { value: string; label: string }[]) => (
    <div className="space-y-1.5">
      <label id={`business-${key}-label`} className="text-sm font-medium">{t(label)}</label>
      <Select
        value={form[key]}
        onValueChange={(value) => onChange({ ...form, [key]: value, ...(key === 'wilaya_id' ? { city: '' } : {}) })}
      >
        <SelectTrigger aria-labelledby={`business-${key}-label`}><SelectValue /></SelectTrigger>
        <SelectContent>{values.map((value) => <SelectItem key={value.value} value={value.value}>{value.label}</SelectItem>)}</SelectContent>
      </Select>
    </div>
  );

  const upload = (
    kind: RegistrationFile['kind'],
    label: string,
    hint: string,
    multiple: boolean,
    accept: string,
    required = false,
  ) => {
    const selected = files.filter((file) => file.kind === kind);
    return (
      <div className="space-y-2 rounded-xl border border-border bg-card p-4">
        <label htmlFor={`business-${kind}`} className="block text-sm font-semibold">
          {t(label)}{required && <span className="text-destructive"> *</span>}
        </label>
        <p id={`business-${kind}-hint`} className="text-xs leading-relaxed text-muted-foreground">{t(hint)}</p>
        <Input
          id={`business-${kind}`}
          type="file"
          multiple={multiple}
          required={required}
          accept={accept}
          aria-describedby={`business-${kind}-hint`}
          onChange={(event) => onFiles([
            ...files.filter((file) => file.kind !== kind),
            ...Array.from(event.target.files ?? []).map((file) => ({ file, kind })),
          ])}
        />
        {selected.length > 0 && (
          <ul className="space-y-1 text-xs text-muted-foreground">
            {selected.map((item, index) => <li key={`${item.file.name}-${index}`} className="break-all">{item.file.name}</li>)}
          </ul>
        )}
      </div>
    );
  };

  return (
    <section className="space-y-5">
      <h2 className="text-lg font-semibold tracking-tight">{t('businessInfo')}</h2>
      <div className="grid gap-4 sm:grid-cols-2">
        {field('name', 'businessName', 150)}
        {choose('category', 'businessActivity', categories.map((category) => ({ value: category, label: t(category) })))}
        {field('email', 'businessEmail', 255, 'email')}
        {field('phone', 'businessPhone', 30, 'tel')}
        {choose('wilaya_id', 'selectWilaya', wilayas.map((wilaya) => ({ value: String(wilaya.id), label: wilaya.name })))}
        {choose('city', 'selectCity', (wilayas.find((wilaya) => String(wilaya.id) === form.wilaya_id)?.cities ?? []).map((city) => ({ value: city, label: city })))}
        {field('address', 'address', 500)}
        {choose('legal_status', 'legalStatus', legalStatuses.map((status) => ({ value: status, label: t(status) })))}
        {field('registration_number', 'registrationNumber', 100)}
        {field('tax_number', 'taxNumber', 100)}
        {field('nis', 'nis', 100)}
        {field('ai', 'ai', 100)}
      </div>

      <a
        className="inline-block text-sm font-medium text-primary underline underline-offset-4"
        href="https://sidjilcom.cnrc.dz/web/sidjilcom/guide-of-formalities"
        target="_blank"
        rel="noreferrer"
      >
        {t('legalGuidance')}
      </a>

      <div className="space-y-3">
        {upload(
          'document',
          'activityProof',
          'activityProofHint',
          false,
          '.pdf,.jpg,.jpeg,.png',
          true,
        )}
        {upload('logo', 'logo', 'logoUploadHint', false, '.jpg,.jpeg,.png,.webp')}
        {upload('photo', 'photos', 'photosUploadHint', true, '.jpg,.jpeg,.png,.webp')}
      </div>
    </section>
  );
}
