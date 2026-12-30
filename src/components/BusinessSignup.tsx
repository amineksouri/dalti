import { invokeService } from "@/lib/migrated-services";
import { useState } from 'react';
import { useNavigate } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import BusinessRegistrationFields, { emptyBusinessForm } from './BusinessRegistrationFields';
import TermsAcceptance from './TermsAcceptance';
import { businessApplicationSchema, validateRegistrationFiles, type RegistrationFile } from '@/lib/registration';
import { supabase } from '@/integrations/supabase/client';
import { localizedError } from '@/lib/localized-error';
import { toast } from 'sonner';

export default function BusinessSignup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [form, setForm] = useState(emptyBusinessForm);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [files, setFiles] = useState<RegistrationFile[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);

  async function submit() {
    if (!accepted) { toast.error(t('termsAcceptanceRequired')); return; }
    if (password !== confirm) { toast.error(t('passwordsDontMatch')); return; }

    setBusy(true);
    try {
      const application = businessApplicationSchema.parse(form);
      validateRegistrationFiles(files);
      if (!fullName.trim() || password.length < 6) throw new Error('Invalid information');
      const payload = new FormData();
      payload.append('registration', JSON.stringify({ fullName: fullName.trim(), password, application, accepted }));
      for (const item of files) payload.append(item.kind, item.file);
      const { data, error } = await invokeService(supabase, 'business-register', { body: payload });
      if (error || !data?.ok) {
        let detail = data?.error;
        if (!detail && error && 'context' in error && error.context instanceof Response) {
          const response = await error.context.json().catch(() => null);
          detail = response?.error;
        }
        throw new Error(detail ?? error?.message ?? 'Operation could not be completed');
      }
      navigate('/business/confirmation', { replace: true });
    } catch (error) {
      toast.error(localizedError(error));
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">{t('ownerInfo')}</h2>
        <div className="space-y-1">
        <label htmlFor="business-owner" className="text-sm font-medium">{t('ownerFullName')}</label>
        <Input id="business-owner" maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} />
        </div>
      </section>

      <BusinessRegistrationFields form={form} onChange={setForm} files={files} onFiles={setFiles} />

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="space-y-1">
          <label htmlFor="business-password" className="text-sm font-medium">{t('password')}</label>
          <Input id="business-password" type="password" maxLength={128} value={password} onChange={(event) => setPassword(event.target.value)} />
        </div>
        <div className="space-y-1">
          <label htmlFor="business-confirm" className="text-sm font-medium">{t('confirmPassword')}</label>
          <Input id="business-confirm" type="password" maxLength={128} value={confirm} onChange={(event) => setConfirm(event.target.value)} />
        </div>
      </div>

      <Button className="w-full" disabled={busy || !accepted} onClick={submit}>{t('businessRegister')}</Button>
      <TermsAcceptance id="business-terms" checked={accepted} onChange={setAccepted} />
    </div>
  );
}
