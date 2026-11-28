import { useCallback, useEffect, useRef, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { useUserAuthStore } from '@/store/userAuthStore';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { toast } from 'sonner';
import { loadRegistrationFiles, clearRegistrationFiles } from '@/lib/registration-files';
import { businessApplicationSchema, validateRegistrationFiles, type RegistrationFile } from '@/lib/registration';
import BusinessRegistrationFields, { emptyBusinessForm } from '@/components/BusinessRegistrationFields';
import TermsAcceptance from '@/components/TermsAcceptance';
import type { Tables } from '@/integrations/supabase/types';

export default function BusinessApply() {
  const { t } = useTranslation();
  const user = useUserAuthStore((state) => state.currentUser);
  const ready = useUserAuthStore((state) => state.ready);
  const [existing, setExisting] = useState<Tables<'businesses'>[]>([]);
  const [busy, setBusy] = useState(false);
  const [loaded, setLoaded] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<RegistrationFile[]>([]);
  const [form, setForm] = useState(emptyBusinessForm);
  const [files, setFiles] = useState<RegistrationFile[]>([]);
  const [accepted, setAccepted] = useState(false);
  const uploadAttempted = useRef(false);

  useEffect(() => {
    if (!user) return;
    uploadAttempted.current = false;
    setLoaded(false);
    void Promise.all([
      supabase.from('businesses').select('*').eq('owner_id', user.id).order('created_at', { ascending: false }),
      loadRegistrationFiles(user.id),
    ]).then(([result, staged]) => {
      setExisting(result.data ?? []);
      setPendingFiles(staged);
      setForm((current) => ({
        ...current,
        email: current.email || user.email,
        phone: current.phone || user.phone,
      }));
      setLoaded(true);
    }).catch((error) => toast.error(error instanceof Error ? error.message : String(error)));
  }, [user]);

  const storeFiles = useCallback(async (businessId: string, items: RegistrationFile[]) => {
    if (!user) throw new Error(t('accessDenied'));
    validateRegistrationFiles(items);

    for (const item of items) {
      const bucket = item.kind === 'document' ? 'business-documents' : 'business-media';
      const extension = item.file.name.split('.').pop()?.toLowerCase().replace(/[^a-z0-9]/g, '') || 'bin';
      const path = `${user.id}/${businessId}/${crypto.randomUUID()}.${extension}`;
      const upload = await supabase.storage.from(bucket).upload(path, item.file);
      if (upload.error) throw upload.error;
      const saved = await supabase.from('business_files').insert({
        business_id: businessId,
        path,
        kind: item.kind,
        label: item.file.name.slice(0, 200),
      });
      if (saved.error) {
        await supabase.storage.from(bucket).remove([path]);
        throw saved.error;
      }
    }
  }, [user, t]);

  const uploadPending = useCallback(async () => {
    if (!user || !existing[0] || pendingFiles.length === 0) return;
    setBusy(true);
    try {
      await storeFiles(existing[0].id, pendingFiles);
      await clearRegistrationFiles(user.id);
      setPendingFiles([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }, [user, existing, pendingFiles, storeFiles]);

  useEffect(() => {
    if (loaded && existing[0] && pendingFiles.length > 0 && !uploadAttempted.current) {
      uploadAttempted.current = true;
      void uploadPending();
    }
  }, [loaded, existing, pendingFiles, uploadPending]);

  async function submit() {
    if (!user) return;
    if (!accepted) return toast.error(t('termsAcceptanceRequired'));
    setBusy(true);
    try {
      const application = businessApplicationSchema.parse(form);
      validateRegistrationFiles(files);
      const { legal_status, registration_number, tax_number, nis, ai, ...business } = application;
      const { data: created, error } = await supabase.from('businesses').insert({
        ...business,
        description: '',
        owner_id: user.id,
      }).select().single();
      if (error) throw error;

      const detail = await supabase.from('business_details').insert({
        business_id: created.id,
        legal_status,
        registration_number,
        tax_number,
        nis,
        ai,
        legal_information: '',
      });
      if (detail.error) throw detail.error;
      await storeFiles(created.id, files);
      setExisting([created, ...existing]);
      setFiles([]);
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setBusy(false);
    }
  }

  if (!ready) return null;
  if (!user) return <Navigate to="/signup?type=business&next=/business/apply" replace />;
  if (user.accountType !== 'business') return <p className="p-8 text-center">{t('businessAccountRequired')}</p>;
  if (!loaded) return null;

  if (existing.length > 0) {
    const application = existing[0];
    return (
      <div className="mx-auto w-full max-w-xl px-4 py-10 text-center">
        {application.status === 'pending' ? (
          <p className="text-sm leading-7 text-muted-foreground">{t('businessApplicationPending')}</p>
        ) : (
          <div className="space-y-2">
            <p className="font-medium">{t(application.status)}</p>
            {application.rejection_reason && <p className="text-sm text-muted-foreground">{application.rejection_reason}</p>}
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-6">
      <Card>
        <CardContent className="space-y-5 p-5">
          <section className="space-y-1">
            <h1 className="text-xl font-bold tracking-tight">{t('businessRegister')}</h1>
            <p className="text-sm text-muted-foreground">{user.fullName} · {user.email} · {user.phone}</p>
          </section>
          <BusinessRegistrationFields form={form} onChange={setForm} files={files} onFiles={setFiles} />
          <Button disabled={busy || !accepted} onClick={submit} className="w-full">{t('submit')}</Button>
          <TermsAcceptance id="application-terms" checked={accepted} onChange={setAccepted} />
        </CardContent>
      </Card>
    </div>
  );
}
