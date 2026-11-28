import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import BusinessRegistrationFields, { emptyBusinessForm } from './BusinessRegistrationFields';
import TermsAcceptance from './TermsAcceptance';
import { businessApplicationSchema, validateRegistrationFiles, type RegistrationFile } from '@/lib/registration';
import { saveRegistrationFiles } from '@/lib/registration-files';
import { useUserAuthStore } from '@/store/userAuthStore';
import { toast } from 'sonner';

export default function BusinessSignup() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const signup = useUserAuthStore((state) => state.signup);
  const [form, setForm] = useState(emptyBusinessForm);
  const [fullName, setFullName] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [files, setFiles] = useState<RegistrationFile[]>([]);
  const [accepted, setAccepted] = useState(false);
  const [busy, setBusy] = useState(false);
  const [confirmed, setConfirmed] = useState(false);

  async function submit() {
    if (!accepted) return toast.error(t('termsAcceptanceRequired'));
    if (password !== confirm) return toast.error(t('passwordsDontMatch'));

    setBusy(true);
    try {
      const application = businessApplicationSchema.parse(form);
      validateRegistrationFiles(files);
      const result = await signup({
        fullName,
        email: application.email,
        phone: application.phone,
        password,
        accountType: 'business',
        businessApplication: application,
      });
      if (result.ok === false) throw new Error(result.error);
      if (result.user) await saveRegistrationFiles(result.user.id, files);
      if (result.confirmationRequired) setConfirmed(true);
      else navigate('/business/apply', { replace: true });
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  if (confirmed) {
    return <p className="py-4 text-sm leading-relaxed text-muted-foreground">{t('businessApplicationPending')}</p>;
  }

  return (
    <div className="space-y-4">
      <section className="space-y-3">
        <h2 className="text-lg font-semibold tracking-tight">{t('ownerInfo')}</h2>
        <label htmlFor="business-owner" className="text-sm font-medium">{t('ownerFullName')}</label>
        <Input id="business-owner" maxLength={100} value={fullName} onChange={(event) => setFullName(event.target.value)} />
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
