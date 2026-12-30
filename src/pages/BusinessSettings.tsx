import { invokeService } from "@/lib/migrated-services";
import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Building2, Clock3, CreditCard, ListChecks, Save } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useQueueStore } from '@/store/queueStore';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Checkbox } from '@/components/ui/checkbox';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { localizedError } from '@/lib/localized-error';
import { toast } from 'sonner';
import type { Tables } from '@/integrations/supabase/types';

export default function BusinessSettings() {
  const { t, i18n } = useTranslation();
  const id = useQueueStore((state) => state.dashboardAgencyId);
  const [profile, setProfile] = useState<Tables<'businesses'> | null>(null);
  const [hours, setHours] = useState<Tables<'business_hours'>[]>([]);
  const [services, setServices] = useState<Tables<'services'>[]>([]);
  const [name, setName] = useState('');
  const [duration, setDuration] = useState(3);
  const [plans, setPlans] = useState<Tables<'subscription_plans'>[]>([]);
  const [payments, setPayments] = useState<Tables<'payments'>[]>([]);
  const [subs, setSubs] = useState<Tables<'subscriptions'>[]>([]);

  useEffect(() => {
    if (!id) return;
    void Promise.all([
      supabase.from('businesses').select('*').eq('id', id).single(),
      supabase.from('business_hours').select('*').eq('business_id', id),
      supabase.from('services').select('*').eq('business_id', id),
      supabase.from('subscription_plans').select('*'),
      supabase.from('payments').select('*').eq('business_id', id),
      supabase.from('subscriptions').select('*').eq('business_id', id),
    ]).then(([business, businessHours, businessServices, businessPlans, businessPayments, subscriptions]) => {
      setProfile(business.data);
      setHours(Array.from({ length: 7 }, (_, weekday) => businessHours.data?.find((item) => item.weekday === weekday) ?? { business_id: id, weekday, opens_at: '07:00', closes_at: '19:00', closed: false, all_day: false }));
      setServices(businessServices.data ?? []);
      setPlans(businessPlans.data ?? []);
      setPayments(businessPayments.data ?? []);
      setSubs(subscriptions.data ?? []);
    });
  }, [id]);

  async function save() {
    if (!id || !profile) return;
    const results = await Promise.all([
      supabase.from('businesses').update({ name: profile.name, description: profile.description, address: profile.address, phone: profile.phone, email: profile.email }).eq('id', id),
      supabase.from('business_hours').upsert(hours),
    ]);
    const error = results.find((result) => result.error)?.error;
    if (error) toast.error(localizedError(error));
    else { toast.success(t('profileSaved')); await useQueueStore.getState().refresh(); }
  }

  async function addService() {
    if (!id || !name.trim()) return;
    const { data, error } = await supabase.from('services').insert({ business_id: id, name: name.trim(), duration_minutes: duration }).select().single();
    if (error) toast.error(localizedError(error));
    else { setServices([...services, data]); setName(''); }
  }

  return (
    <div className="mx-auto w-full max-w-5xl space-y-5 px-4 py-6">
      <div className="flex items-center gap-4">
        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Building2 className="h-6 w-6" /></span>
        <div><h1 className="text-2xl">{t('businessSettings')}</h1><p className="text-sm text-muted-foreground">{profile?.name}</p></div>
      </div>

      {profile && <Card className="shadow-soft">
        <CardHeader><CardTitle className="text-lg">{t('businessInfo')}</CardTitle><CardDescription>{t('description')}</CardDescription></CardHeader>
        <CardContent className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            {(['name', 'address', 'phone', 'email'] as const).map((key) => <div key={key} className="space-y-1.5"><label htmlFor={key} className="text-sm font-medium">{t(key)}</label><Input id={key} value={profile[key]} onChange={(event) => setProfile({ ...profile, [key]: event.target.value })} /></div>)}
          </div>
          <div className="space-y-1.5"><label htmlFor="desc" className="text-sm font-medium">{t('description')}</label><Textarea id="desc" value={profile.description} onChange={(event) => setProfile({ ...profile, description: event.target.value })} /></div>
        </CardContent>
      </Card>}

      <Card className="shadow-soft">
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><Clock3 className="h-5 w-5 text-primary" />{t('openHours')}</CardTitle></CardHeader>
        <CardContent>
          <div className="divide-y divide-border">
            {hours.map((hour, index) => <div key={hour.weekday} className="grid grid-cols-2 items-center gap-3 py-3 sm:grid-cols-5">
              <span className="text-sm font-medium capitalize">{new Intl.DateTimeFormat(i18n.language, { weekday: 'long' }).format(new Date(2026, 10, 15 + hour.weekday))}</span>
              <Input aria-label={`${hour.weekday} ${t('from')}`} type="time" value={hour.opens_at.slice(0, 5)} onChange={(event) => setHours(hours.map((item, itemIndex) => itemIndex === index ? { ...item, opens_at: event.target.value } : item))} />
              <Input aria-label={`${hour.weekday} ${t('to')}`} type="time" value={hour.closes_at.slice(0, 5)} onChange={(event) => setHours(hours.map((item, itemIndex) => itemIndex === index ? { ...item, closes_at: event.target.value } : item))} />
              <label className="flex items-center gap-2 text-sm"><Checkbox checked={hour.closed} onCheckedChange={(value) => setHours(hours.map((item, itemIndex) => itemIndex === index ? { ...item, closed: value === true } : item))} />{t('closedDay')}</label>
              <label className="flex items-center gap-2 text-sm"><Checkbox checked={hour.all_day} onCheckedChange={(value) => setHours(hours.map((item, itemIndex) => itemIndex === index ? { ...item, all_day: value === true } : item))} />{t('allDay')}</label>
            </div>)}
          </div>
          <Button className="mt-4" onClick={save}><Save className="h-4 w-4" />{t('save')}</Button>
        </CardContent>
      </Card>

      <Card className="shadow-soft">
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><ListChecks className="h-5 w-5 text-primary" />{t('services')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          <div className="divide-y divide-border">{services.map((service) => <div key={service.id} className="flex items-center justify-between gap-4 py-3 text-sm"><span>{service.name} · {service.duration_minutes} {t('minutes')}</span><Checkbox aria-label={service.name} checked={service.active} onCheckedChange={async (value) => { const { error } = await supabase.from('services').update({ active: value === true }).eq('id', service.id); if (error) toast.error(localizedError(error)); else setServices(services.map((item) => item.id === service.id ? { ...item, active: value === true } : item)); }} /></div>)}</div>
          <div className="grid gap-2 sm:grid-cols-[1fr_180px_auto]"><Input aria-label={t('name')} placeholder={t('name')} value={name} maxLength={150} onChange={(event) => setName(event.target.value)} /><Input aria-label={t('serviceDuration')} type="number" min={1} max={1440} value={duration} onChange={(event) => setDuration(Number(event.target.value))} /><Button onClick={addService}>{t('save')}</Button></div>
        </CardContent>
      </Card>

      <Card className="shadow-soft">
        <CardHeader><CardTitle className="flex items-center gap-2 text-lg"><CreditCard className="h-5 w-5 text-primary" />{t('plans')}</CardTitle></CardHeader>
        <CardContent className="space-y-4">
          {plans.map((plan) => <div key={plan.id} className="rounded-xl border border-border p-4"><strong>{plan.name}</strong><p className="mt-1 text-sm text-muted-foreground">{plan.price_dzd} DZD · {plan.duration_days} {t('duration')}</p><div className="mt-3 flex gap-2">{['cib', 'baridimob'].map((provider) => <Button variant="outline" key={provider} onClick={async () => { const { data, error } = await invokeService(supabase, 'payments', { body: { businessId: id, planId: plan.id, provider } }); if (error || data?.error) toast.error(t('paymentUnavailable')); }}>{provider === 'cib' ? 'CIB' : 'BaridiMob'}</Button>)}</div></div>)}
          {subs.map((subscription) => <p key={subscription.id} className="text-sm">{t(subscription.status)} · {subscription.expires_at}</p>)}
          {payments.length > 0 && <div><h3 className="text-base font-semibold">{t('payments')}</h3>{payments.map((payment) => <p key={payment.id} className="mt-2 text-sm text-muted-foreground">{payment.created_at} · {payment.amount_dzd} DZD · {t(payment.status)}</p>)}</div>}
        </CardContent>
      </Card>
    </div>
  );
}
