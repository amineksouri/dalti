import { invokeService } from "@/lib/migrated-services";
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { ownerClient as supabase } from '@/lib/owner-client';
import { localizedError } from '@/lib/localized-error';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useOwnerAuthStore } from '@/store/ownerAuthStore';
import { Trash2, ShieldCheck, Search as SearchIcon } from 'lucide-react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { wilayas } from '@/data/wilayas';
import type { Tables } from '@/integrations/supabase/types';

const ownerEmail = 'avrid.agency@gmail.com';

export default function OwnerAdmin() {
  const { t, i18n } = useTranslation();
  const currentId = useOwnerAuthStore((state) => state.userId);
  const [deleting, setDeleting] = useState<Tables<'profiles'> | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [accountFilter, setAccountFilter] = useState('all');
  const [businesses, setBusinesses] = useState<Tables<'businesses'>[]>([]);
  const [users, setUsers] = useState<Tables<'profiles'>[]>([]);
  const [details, setDetails] = useState<Tables<'business_details'>[]>([]);
  const [files, setFiles] = useState<Tables<'business_files'>[]>([]);
  const [subscriptions, setSubscriptions] = useState<Tables<'subscriptions'>[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');

  async function load() {
    const results = await Promise.all([
      supabase.from('businesses').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('business_details').select('*'),
      supabase.from('business_files').select('*'),
      supabase.from('subscriptions').select('*').order('created_at', { ascending: false }),
    ]);
    const error = results.find((result) => result.error)?.error;
    if (error) { toast.error(localizedError(error)); return; }
    const [businessResult, userResult, detailResult, fileResult, subscriptionResult] = results;
    setBusinesses(businessResult.data ?? []);
    setUsers(userResult.data ?? []);
    setDetails(detailResult.data ?? []);
    setFiles(fileResult.data ?? []);
    setSubscriptions(subscriptionResult.data ?? []);
  }

  useEffect(() => { void load(); }, []);

  async function status(business: Tables<'businesses'>, nextStatus: string) {
    const reason = nextStatus === 'rejected' ? window.prompt(t('reason')) ?? '' : '';
    const { data, error } = await invokeService(supabase, 'owner-actions', { body: { action: 'business_status', id: business.id, status: nextStatus, reason } });
    if (error || data?.error) { toast.error(localizedError(data?.error ?? error)); return; }
    setBusinesses((current) => current.map((item) => item.id === business.id ? { ...item, status: nextStatus, rejection_reason: reason } : item));
    void load();
  }

  async function deleteAccount() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const { data, error } = await invokeService(supabase, 'owner-actions', {
        body: { action: 'delete_account', id: deleting.id, confirmed: true },
      });
      if (error || data?.error) throw new Error(data?.error ?? error?.message);
      setDeleting(null);
      await load();
      toast.success(t('accountDeleted'));
    } catch (error) {
      toast.error(localizedError(error));
    } finally {
      setDeleteBusy(false);
    }
  }

  async function openFile(file: Tables<'business_files'>) {
    const viewer = window.open('about:blank', '_blank');
    if (!viewer) { toast.error(t('popupBlocked')); return; }
    viewer.opener = null;
    const { data, error } = await supabase.storage
      .from(file.kind === 'document' ? 'business-documents' : 'business-media')
      .createSignedUrl(file.path, 300);
    if (error || !data) { viewer.close(); toast.error(t('documentUnavailable')); }
    else viewer.location.replace(data.signedUrl);
  }

  const managedUsers = users.filter((user) => user.email.toLowerCase() !== ownerEmail);
  const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString(i18n.language) : '—';
  const subscriptionFor = (businessId: string) => subscriptions.find((subscription) => subscription.business_id === businessId);
  const filteredBusinesses = businesses.filter((business) =>
    (filter === 'all' || business.status === filter)
    && `${business.name} ${business.email} ${business.phone}`.toLowerCase().includes(search.toLowerCase()),
  );
  const filteredUsers = managedUsers.filter((user) =>
    (accountFilter === 'all' || user.account_type === accountFilter)
    && `${user.full_name} ${user.email} ${user.phone}`.toLowerCase().includes(search.toLowerCase()),
  );

  const metrics = [
    [t('businesses'), businesses.length],
    [t('users'), managedUsers.filter((user) => user.account_type === 'individual').length],
    [t('pending'), businesses.filter((business) => business.status === 'pending').length],
    [t('approved'), businesses.filter((business) => business.status === 'approved').length],
    [t('rejected'), businesses.filter((business) => business.status === 'rejected').length],
    [t('active'), subscriptions.filter((subscription) => subscription.status === 'active' && subscription.expires_at && new Date(subscription.expires_at) > new Date()).length],
    [t('expired'), subscriptions.filter((subscription) => subscription.status === 'expired' || (subscription.expires_at && new Date(subscription.expires_at) <= new Date())).length],
    [t('suspended'), businesses.filter((business) => business.status === 'suspended').length],
    [t('deactivated'), businesses.filter((business) => business.status === 'deactivated').length],
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6 sm:py-8">
      <div className="flex items-center gap-3 rounded-2xl border border-border bg-gradient-to-br from-primary/10 via-card to-card p-5 shadow-xs">
        <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-xs"><ShieldCheck className="h-5 w-5" /></span>
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-widest text-primary">DALTI</p>
          <h1 className="text-2xl font-bold tracking-tight">{t('overview')}</h1>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div key={String(label)} className="rounded-2xl border border-border bg-card p-4 shadow-xs transition-shadow hover:shadow-md">
            <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">{label}</p>
            <strong className="mt-1 block text-3xl font-bold tabular-nums tracking-tight">{value}</strong>
          </div>
        ))}
      </div>

      <Tabs defaultValue="businesses">
        <TabsList className="h-auto flex-wrap rounded-xl p-1">
          <TabsTrigger value="businesses">{t('businesses')}</TabsTrigger>
          <TabsTrigger value="users">{t('users')}</TabsTrigger>
        </TabsList>

        <div className="relative mt-4">
          <SearchIcon aria-hidden="true" className="pointer-events-none absolute start-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
          <Input className="h-11 rounded-xl ps-9" placeholder={t('search')} aria-label={t('search')} value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>

        <TabsContent value="businesses">
          <div className="flex flex-wrap gap-2 py-3">
            {['all', 'pending', 'approved', 'rejected', 'suspended', 'deactivated'].map((statusFilter) => (
              <Button key={statusFilter} size="sm" className="rounded-full" variant={filter === statusFilter ? 'default' : 'outline'} onClick={() => setFilter(statusFilter)}>
                {t(statusFilter)}
              </Button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
            <table className="w-full min-w-[2800px] text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground">
                <tr>
                  {['businessName', 'businessActivity', 'ownerFullName', 'businessEmail', 'businessPhone', 'wilaya', 'commune', 'address', 'legalStatus', 'registrationNumber', 'taxNumber', 'nis', 'ai', 'activityProof', 'logo', 'photos', 'registered', 'subscriptionStart', 'subscriptionEnd', 'status'].map((key) => (
                    <th className="p-3 text-start align-bottom" key={key}>{t(key)}</th>
                  ))}
                  <th className="p-3 text-start align-bottom">{t('deleteAccount')}</th>
                </tr>
              </thead>
              <tbody>
                {filteredBusinesses.map((business) => {
                  const owner = users.find((user) => user.id === business.owner_id);
                  const detail = details.find((item) => item.business_id === business.id);
                  const businessFiles = files.filter((file) => file.business_id === business.id);
                  const subscription = subscriptionFor(business.id);
                  return (
                    <tr key={business.id} className="border-t border-border align-top transition-colors hover:bg-muted/30">
                      <td className="min-w-48 p-3"><strong>{business.name}</strong></td>
                      <td className="min-w-36 p-3">{t(business.category)}</td>
                      <td className="min-w-44 p-3">{owner?.full_name || '—'}</td>
                      <td className="min-w-48 p-3"><a className="text-primary" href={`mailto:${encodeURIComponent(business.email)}`}>{business.email}</a></td>
                      <td className="min-w-36 p-3" dir="ltr">{business.phone}</td>
                      <td className="min-w-32 p-3">{wilayas.find((wilaya) => wilaya.id === business.wilaya_id)?.name ?? business.wilaya_id}</td>
                      <td className="min-w-32 p-3">{business.city}</td>
                      <td className="min-w-56 p-3">{business.address}</td>
                      <td className="min-w-44 p-3">{detail ? t(detail.legal_status) : '—'}</td>
                      <td className="p-3">{detail?.registration_number || '—'}</td>
                      <td className="p-3">{detail?.tax_number || '—'}</td>
                      <td className="p-3">{detail?.nis || '—'}</td>
                      <td className="p-3">{detail?.ai || '—'}</td>
                      {(['document', 'logo', 'photo'] as const).map((kind) => (
                        <td className="min-w-44 p-3" key={kind}>
                          <div className="flex flex-col items-start gap-1">
                            {businessFiles.filter((file) => file.kind === kind).map((file) => (
                              <Button key={file.id} variant="link" size="sm" className="h-auto max-w-48 whitespace-normal break-all p-0 text-start text-xs" onClick={() => openFile(file)}>{file.label}</Button>
                            ))}
                            {!businessFiles.some((file) => file.kind === kind) && '—'}
                          </div>
                        </td>
                      ))}
                      <td className="min-w-32 p-3">{formatDate(business.created_at)}</td>
                      <td className="min-w-32 p-3">{formatDate(subscription?.starts_at ?? null)}</td>
                      <td className="min-w-32 p-3">{formatDate(subscription?.expires_at ?? null)}</td>
                      <td className="min-w-32 p-3"><p>{t(business.status)}</p>{business.rejection_reason && <p className="mt-1 max-w-52 text-xs text-muted-foreground">{business.rejection_reason}</p>}</td>
                      <td className="p-3">
                        <div className="flex min-w-72 flex-wrap gap-2">
                          <Button size="sm" variant={business.status === 'approved' ? 'default' : 'outline'} aria-pressed={business.status === 'approved'} onClick={() => status(business, 'approved')}>{t('approve')}</Button>
                          <Button size="sm" variant={business.status === 'rejected' ? 'default' : 'outline'} aria-pressed={business.status === 'rejected'} onClick={() => status(business, 'rejected')}>{t('reject')}</Button>
                          <Button size="sm" variant={business.status === 'suspended' ? 'default' : 'outline'} aria-pressed={business.status === 'suspended'} onClick={() => status(business, 'suspended')}>{t('suspended')}</Button>
                          <Button size="sm" variant={business.status === 'deactivated' ? 'default' : 'outline'} aria-pressed={business.status === 'deactivated'} onClick={() => status(business, 'deactivated')}>{t('deactivated')}</Button>
                          <Button
                            size="icon"
                            variant="destructive"
                            title={t('deleteAccount')}
                            aria-label={t('deleteAccount')}
                            disabled={business.owner_id === currentId || !owner}
                            onClick={() => setDeleting(owner ?? null)}
                          >
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </TabsContent>

        <TabsContent value="users">
          <div className="flex gap-2 py-3">
            {['all', 'individual', 'business'].map((type) => (
              <Button key={type} size="sm" className="rounded-full" variant={accountFilter === type ? 'default' : 'outline'} onClick={() => setAccountFilter(type)}>{t(type)}</Button>
            ))}
          </div>
          <div className="overflow-x-auto rounded-2xl border border-border bg-card shadow-xs">
            <table className="w-full text-sm">
              <thead className="bg-muted/60 text-xs uppercase tracking-wide text-muted-foreground"><tr>{['firstName', 'lastName', 'email', 'phone', 'dateOfBirth', 'registered'].map((key) => <th className="p-3 text-start" key={key}>{t(key)}</th>)}</tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-border transition-colors hover:bg-muted/30">
                    <td className="p-3">{user.first_name || user.full_name}</td>
                    <td className="p-3">{user.last_name || '—'}</td>
                    <td className="p-3"><a href={`mailto:${encodeURIComponent(user.email)}`}>{user.email}</a></td>
                    <td className="p-3">{user.phone}</td>
                    <td className="p-3">{user.date_of_birth}</td>
                    <td className="p-3">{formatDate(user.created_at)}</td>
                    <td className="p-3">
                      <Button size="icon" variant="destructive" title={t('deleteAccount')} aria-label={t('deleteAccount')} disabled={user.id === currentId} onClick={() => setDeleting(user)}>
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </TabsContent>

      </Tabs>

      <AlertDialog open={!!deleting} onOpenChange={(open) => { if (!open && !deleteBusy) setDeleting(null); }}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>{t('deleteAccount')} · {deleting?.full_name}</AlertDialogTitle>
            <AlertDialogDescription>{t('deleteConfirmation')}</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={deleteBusy}>{t('cancel')}</AlertDialogCancel>
            <Button variant="destructive" disabled={deleteBusy} onClick={deleteAccount}>{t('deleteAccount')}</Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
