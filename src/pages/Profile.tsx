import { useState } from 'react';
import { Link, Navigate } from '@/lib/router-compat';
import { useTranslation } from 'react-i18next';
import { Building2, Mail, Save, UserRound } from 'lucide-react';
import { useUserAuthStore } from '@/store/userAuthStore';
import { supabase } from '@/integrations/supabase/client';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { localizedError } from '@/lib/localized-error';
import { toast } from 'sonner';

export default function Profile() {
  const { t } = useTranslation();
  const user = useUserAuthStore((state) => state.currentUser);
  const incomplete = useUserAuthStore((state) => state.profileIncomplete);
  const [firstName, setFirstName] = useState(user?.firstName ?? '');
  const [lastName, setLastName] = useState(user?.lastName ?? '');
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [dob, setDob] = useState(user?.dateOfBirth ?? '');
  const [busy, setBusy] = useState(false);

  if (!user) return <Navigate to="/login" replace />;

  if (user.accountType === 'business') {
    return (
      <div className="mx-auto w-full max-w-3xl px-4 py-6">
        <Card className="overflow-hidden shadow-soft">
          <div className="h-1 bg-primary" />
          <CardHeader className="flex-row items-center gap-4 space-y-0">
            <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Building2 className="h-6 w-6" /></span>
            <div><CardTitle>{t('account')}</CardTitle><CardDescription>{t('business')}</CardDescription></div>
          </CardHeader>
          <CardContent className="grid gap-4 sm:grid-cols-2">
            <div><p className="text-xs font-medium text-muted-foreground">{t('ownerFullName')}</p><p className="mt-1 font-medium">{user.fullName}</p></div>
            <div><p className="text-xs font-medium text-muted-foreground">{t('email')}</p><p className="mt-1 break-all font-medium">{user.email}</p></div>
            <div><p className="text-xs font-medium text-muted-foreground">{t('phone')}</p><p className="mt-1 font-medium" dir="ltr">{user.phone}</p></div>
            <div className="flex items-end"><Button asChild className="w-full sm:w-auto"><Link to="/dashboard/settings">{t('businessSettings')}</Link></Button></div>
          </CardContent>
        </Card>
      </div>
    );
  }

  const save = async () => {
    const trimmedFirst = firstName.trim();
    const trimmedLast = lastName.trim();
    const trimmedEmail = email.trim().toLowerCase();
    if (!trimmedFirst || !trimmedLast || !trimmedEmail || !phone.trim() || !dob) { toast.error(t('fillAllFields')); return; }
    setBusy(true);
    try {
      const fullName = `${trimmedFirst} ${trimmedLast}`;
      const { error } = await supabase.from('profiles').update({ first_name: trimmedFirst, last_name: trimmedLast, full_name: fullName, phone: phone.trim(), date_of_birth: dob }).eq('id', user.id);
      if (error) throw error;
      const emailChanged = trimmedEmail !== user.email.toLowerCase();
      if (emailChanged) {
        const { error: emailError } = await supabase.auth.updateUser({ email: trimmedEmail }, { emailRedirectTo: `${window.location.origin}/profile` });
        if (emailError) throw emailError;
      }
      useUserAuthStore.setState({ currentUser: { ...user, firstName: trimmedFirst, lastName: trimmedLast, fullName, phone: phone.trim(), dateOfBirth: dob }, profileIncomplete: false });
      toast.success(t(emailChanged ? 'emailConfirmationSent' : 'profileSaved'));
    } catch (error) {
      toast.error(localizedError(error));
    } finally {
      setBusy(false);
    }
  };

  const fields = [
    { id: 'profile-first-name', label: t('firstName'), value: firstName, set: setFirstName, type: 'text', maxLength: 50, autoComplete: 'given-name' },
    { id: 'profile-last-name', label: t('lastName'), value: lastName, set: setLastName, type: 'text', maxLength: 50, autoComplete: 'family-name' },
    { id: 'profile-email', label: t('email'), value: email, set: setEmail, type: 'email', maxLength: 255, autoComplete: 'email' },
    { id: 'profile-phone', label: t('phone'), value: phone, set: setPhone, type: 'tel', maxLength: 30, autoComplete: 'tel' },
  ];

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <Card className="overflow-hidden shadow-soft">
        <div className="h-1 bg-primary" />
        <CardHeader className="flex-row items-center gap-4 space-y-0 pb-4">
          <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><UserRound className="h-6 w-6" /></span>
          <div><CardTitle>{t('account')}</CardTitle><CardDescription>{t('personalInformation')}</CardDescription></div>
        </CardHeader>
        <CardContent className="space-y-5">
          {incomplete && <p className="rounded-xl border border-border bg-muted/50 p-3 text-sm text-muted-foreground">{t('profileIncompleteMsg')}</p>}
          <div className="grid gap-4 sm:grid-cols-2">
            {fields.map((field) => <div key={field.id} className="space-y-1.5"><label htmlFor={field.id} className="text-sm font-medium">{field.label}</label><Input id={field.id} type={field.type} maxLength={field.maxLength} autoComplete={field.autoComplete} value={field.value} onChange={(event) => field.set(event.target.value)} /></div>)}
            <div className="space-y-1.5 sm:col-span-2"><label htmlFor="profile-dob" className="text-sm font-medium">{t('dateOfBirth')}</label><Input id="profile-dob" type="date" max={new Date().toISOString().slice(0, 10)} value={dob} onChange={(event) => setDob(event.target.value)} /></div>
          </div>
          <p className="flex items-start gap-2 rounded-xl bg-muted/50 p-3 text-xs leading-relaxed text-muted-foreground"><Mail className="mt-0.5 h-4 w-4 shrink-0" />{t('emailChangeNotice')}</p>
          <Button onClick={save} disabled={busy} className="w-full sm:w-auto"><Save className="h-4 w-4" />{t('save')}</Button>
        </CardContent>
      </Card>
    </div>
  );
}
