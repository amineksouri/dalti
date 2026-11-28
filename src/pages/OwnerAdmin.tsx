import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Checkbox } from '@/components/ui/checkbox';
import { Tabs, TabsList, TabsTrigger, TabsContent } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { useUserAuthStore } from '@/store/userAuthStore';
import { Trash2 } from 'lucide-react';
import { AlertDialog, AlertDialogContent, AlertDialogHeader, AlertDialogTitle, AlertDialogDescription, AlertDialogFooter, AlertDialogCancel } from '@/components/ui/alert-dialog';
import { wilayas } from '@/data/wilayas';
import type { Tables } from '@/integrations/supabase/types';

const ownerEmail = 'avrid.agency@gmail.com';

export default function OwnerAdmin() {
  const { t } = useTranslation();
  const currentId = useUserAuthStore((state) => state.currentUserId);
  const [deleting, setDeleting] = useState<Tables<'profiles'> | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [accountFilter, setAccountFilter] = useState('all');
  const [businesses, setBusinesses] = useState<Tables<'businesses'>[]>([]);
  const [users, setUsers] = useState<Tables<'profiles'>[]>([]);
  const [details, setDetails] = useState<Tables<'business_details'>[]>([]);
  const [files, setFiles] = useState<Tables<'business_files'>[]>([]);
  const [services, setServices] = useState<Tables<'services'>[]>([]);
  const [payments, setPayments] = useState<Tables<'payments'>[]>([]);
  const [subscriptions, setSubscriptions] = useState<Tables<'subscriptions'>[]>([]);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [free, setFree] = useState(true);
  const [freeUntil, setFreeUntil] = useState('');

  async function load() {
    const [businessResult, userResult, detailResult, fileResult, serviceResult, paymentResult, subscriptionResult, configResult] = await Promise.all([
      supabase.from('businesses').select('*').order('created_at', { ascending: false }),
      supabase.from('profiles').select('*').order('created_at', { ascending: false }),
      supabase.from('business_details').select('*'),
      supabase.from('business_files').select('*'),
      supabase.from('services').select('*'),
      supabase.from('payments').select('*').order('created_at', { ascending: false }),
      supabase.from('subscriptions').select('*').order('created_at', { ascending: false }),
      supabase.from('platform_settings').select('*').maybeSingle(),
    ]);

    setBusinesses(businessResult.data ?? []);
    setUsers(userResult.data ?? []);
    setDetails(detailResult.data ?? []);
    setFiles(fileResult.data ?? []);
    setServices(serviceResult.data ?? []);
    setPayments(paymentResult.data ?? []);
    setSubscriptions(subscriptionResult.data ?? []);
    if (configResult.data) {
      setFree(configResult.data.free_access);
      setFreeUntil(configResult.data.free_until?.slice(0, 16) ?? '');
    }
  }

  useEffect(() => { void load(); }, []);

  async function status(business: Tables<'businesses'>, nextStatus: string) {
    const reason = nextStatus === 'rejected' ? window.prompt(t('reason')) ?? '' : '';
    const { error } = await supabase.rpc('admin_business_status', { _business: business.id, _status: nextStatus, _reason: reason });
    if (error) toast.error(error.message);
    else await load();
  }

  async function deleteAccount() {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      const { data, error } = await supabase.functions.invoke('owner-actions', {
        body: { action: 'delete_account', id: deleting.id, confirmed: true },
      });
      if (error || data?.error) throw new Error(data?.error ?? error?.message);
      setDeleting(null);
      await load();
      toast.success(t('accountDeleted'));
    } catch (error) {
      toast.error(error instanceof Error ? error.message : String(error));
    } finally {
      setDeleteBusy(false);
    }
  }

  async function saveSettings() {
    const { error } = await supabase.from('platform_settings').update({
      free_access: free,
      free_until: freeUntil ? new Date(freeUntil).toISOString() : null,
      updated_at: new Date().toISOString(),
    }).eq('id', true);
    if (error) toast.error(error.message);
    else toast.success(t('save'));
  }

  async function openFile(file: Tables<'business_files'>) {
    const { data, error } = await supabase.storage
      .from(file.kind === 'document' ? 'business-documents' : 'business-media')
      .createSignedUrl(file.path, 60);
    if (error) toast.error(error.message);
    else if (data) window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  const managedUsers = users.filter((user) => user.email.toLowerCase() !== ownerEmail);
  const formatDate = (value: string | null) => value ? new Date(value).toLocaleDateString() : '—';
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
    [t('suspended'), subscriptions.filter((subscription) => subscription.status === 'suspended').length],
  ];

  return (
    <div className="mx-auto w-full max-w-7xl space-y-6 px-4 py-6">
      <h1 className="text-2xl">DALTI · {t('overview')}</h1>

      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {metrics.map(([label, value]) => (
          <div key={String(label)} className="border-b border-border py-3">
            <p className="text-sm text-muted-foreground">{label}</p>
            <strong className="text-2xl">{value}</strong>
          </div>
        ))}
      </div>

      <Tabs defaultValue="businesses">
        <TabsList className="h-auto flex-wrap">
          <TabsTrigger value="businesses">{t('businesses')}</TabsTrigger>
          <TabsTrigger value="users">{t('users')}</TabsTrigger>
          <TabsTrigger value="payments">{t('payments')}</TabsTrigger>
        </TabsList>

        <div className="mt-4 flex gap-2">
          <Input aria-label={t('search')} value={search} onChange={(event) => setSearch(event.target.value)} />
        </div>

        <TabsContent value="businesses">
          <div className="flex flex-wrap gap-2 py-3">
            {['all', 'pending', 'approved', 'rejected', 'suspended', 'deactivated'].map((statusFilter) => (
              <Button key={statusFilter} size="sm" variant={filter === statusFilter ? 'default' : 'outline'} onClick={() => setFilter(statusFilter)}>
                {t(statusFilter)}
              </Button>
            ))}
          </div>

          <div className="overflow-x-auto rounded-xl border border-border">
            <table className="w-full min-w-[1500px] text-sm">
              <thead className="bg-muted/50 text-muted-foreground">
                <tr>
                  {['businessName', 'ownerInfo', 'businessActivity', 'businessEmail', 'address', 'legalInformation', 'documents', 'subscriptions', 'status'].map((key) => (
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
                  const businessServices = services.filter((service) => service.business_id === business.id);
                  const subscription = subscriptionFor(business.id);
                  return (
                    <tr key={business.id} className="border-t border-border align-top">
                      <td className="min-w-48 p-3">
                        <strong>{business.name}</strong>
                        <p className="mt-1 text-xs text-muted-foreground">{t('registered')}: {formatDate(business.created_at)}</p>
                        {business.description && <p className="mt-2 max-w-64 whitespace-pre-wrap text-xs text-muted-foreground">{business.description}</p>}
                      </td>
                      <td className="min-w-44 p-3">
                        <p>{owner?.full_name || '—'}</p>
                        <p className="text-xs text-muted-foreground">{owner?.email}</p>
                        <p className="text-xs text-muted-foreground">{owner?.phone}</p>
                      </td>
                      <td className="min-w-36 p-3">
                        <p>{t(business.category)}</p>
                        {businessServices.length > 0 && <p className="mt-1 text-xs text-muted-foreground">{businessServices.map((service) => service.name).join(', ')}</p>}
                      </td>
                      <td className="min-w-48 p-3">
                        <a className="text-primary" href={`mailto:${encodeURIComponent(business.email)}`}>{business.email}</a>
                        <p>{business.phone}</p>
                      </td>
                      <td className="min-w-56 p-3">
                        <p>{business.address}</p>
                        <p className="text-muted-foreground">{business.city} · {wilayas.find((wilaya) => wilaya.id === business.wilaya_id)?.name ?? business.wilaya_id}</p>
                      </td>
                      <td className="min-w-64 p-3">
                        <p>{detail ? t(detail.legal_status) : '—'}</p>
                        <p className="mt-1 text-xs">{t('registrationNumber')}: {detail?.registration_number || '—'}</p>
                        <p className="text-xs">{t('taxNumber')}: {detail?.tax_number || '—'}</p>
                        <p className="text-xs">{t('nis')}: {detail?.nis || '—'}</p>
                        <p className="text-xs">{t('ai')}: {detail?.ai || '—'}</p>
                        {detail?.legal_information && <p className="mt-2 whitespace-pre-wrap text-xs text-muted-foreground">{detail.legal_information}</p>}
                      </td>
                      <td className="min-w-44 p-3">
                        <div className="flex flex-col items-start gap-1">
                          {businessFiles.map((file) => (
                            <Button key={file.id} variant="link" size="sm" className="h-auto max-w-48 whitespace-normal break-all p-0 text-start text-xs" onClick={() => openFile(file)}>
                              {file.kind === 'document' ? t('activityProof') : file.kind === 'logo' ? t('logo') : t('photos')}: {file.label}
                            </Button>
                          ))}
                          {businessFiles.length === 0 && '—'}
                        </div>
                      </td>
                      <td className="min-w-40 p-3">
                        <p className="text-xs">{t('subscriptionStart')}: <strong>{formatDate(subscription?.starts_at ?? null)}</strong></p>
                        <p className="mt-1 text-xs">{t('subscriptionEnd')}: <strong>{formatDate(subscription?.expires_at ?? null)}</strong></p>
                        {subscription && <p className="mt-1 text-xs text-muted-foreground">{t(subscription.status)}</p>}
                      </td>
                      <td className="min-w-32 p-3">
                        <p>{t(business.status)}</p>
                        {business.rejection_reason && <p className="mt-1 max-w-52 text-xs text-muted-foreground">{business.rejection_reason}</p>}
                      </td>
                      <td className="p-3">
                        <div className="flex min-w-72 flex-wrap gap-2">
                          <Button size="sm" onClick={() => status(business, 'approved')}>{t('approve')}</Button>
                          <Button size="sm" variant="outline" onClick={() => status(business, 'rejected')}>{t('reject')}</Button>
                          <Button size="sm" variant="outline" onClick={() => status(business, 'suspended')}>{t('suspended')}</Button>
                          <Button size="sm" variant="outline" onClick={() => status(business, 'deactivated')}>{t('deactivated')}</Button>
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
              <Button key={type} variant={accountFilter === type ? 'default' : 'outline'} onClick={() => setAccountFilter(type)}>{t(type)}</Button>
            ))}
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead><tr>{['fullName', 'email', 'phone', 'dateOfBirth', 'registered'].map((key) => <th className="p-3 text-start" key={key}>{t(key)}</th>)}</tr></thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id} className="border-t border-border">
                    <td className="p-3">{user.full_name}</td>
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

        <TabsContent value="payments" className="space-y-5">
          <section className="max-w-xl space-y-3 border-b border-border pb-5">
            <label className="flex items-center gap-2">
              <Checkbox checked={free} onCheckedChange={(value) => setFree(value === true)} />
              {t('freeAccess')}
            </label>
            <label htmlFor="freeUntil" className="block text-sm font-medium">{t('expires')}</label>
            <Input id="freeUntil" type="datetime-local" value={freeUntil} onChange={(event) => setFreeUntil(event.target.value)} />
            <Button onClick={saveSettings}>{t('save')}</Button>
          </section>

          {payments.map((payment) => (
            <div key={payment.id} className="border-b border-border py-3">
              {businesses.find((business) => business.id === payment.business_id)?.name} · {payment.provider} · {payment.amount_dzd} DZD · {t(payment.status)} · {payment.reference} · {payment.created_at}
            </div>
          ))}
          {subscriptions.map((subscription) => (
            <div key={subscription.id} className="flex flex-wrap items-center gap-2 border-b border-border py-3">
              <span>{businesses.find((business) => business.id === subscription.business_id)?.name} · {t(subscription.status)} · {formatDate(subscription.starts_at)} · {formatDate(subscription.expires_at)}</span>
              <Button variant="outline" size="sm" onClick={async () => {
                const { error } = await supabase.functions.invoke('owner-actions', {
                  body: { action: 'subscription', id: subscription.id, status: subscription.status === 'suspended' ? 'active' : 'suspended' },
                });
                if (error) toast.error(error.message);
                else await load();
              }}>{t(subscription.status === 'suspended' ? 'active' : 'suspended')}</Button>
            </div>
          ))}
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
