import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { BellRing } from 'lucide-react';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { useUserAuthStore } from '@/store/userAuthStore';
import { appWorker, PUSH_ASKED_KEY, subscribePush } from '@/lib/push';

/** One-time permission popup for individuals in the installed app; afterwards subscriptions renew silently. */
export default function PushPrompt() {
  const { t, i18n } = useTranslation();
  const user = useUserAuthStore((s) => s.currentUser);
  const [open, setOpen] = useState(false);
  const individual = user?.accountType === 'individual';

  useEffect(() => {
    if (!individual) return;
    let active = true;
    void appWorker().then((registration) => {
      if (!active || !registration) return;
      if (Notification.permission === 'granted') void subscribePush(i18n.language);
      else if (Notification.permission === 'default' && !localStorage.getItem(PUSH_ASKED_KEY)) setOpen(true);
    });
    return () => { active = false; };
  }, [individual, i18n.language]);

  const allow = async () => {
    localStorage.setItem(PUSH_ASKED_KEY, '1');
    setOpen(false);
    const permission = await Notification.requestPermission();
    if (permission === 'granted') await subscribePush(i18n.language);
  };
  const later = () => { localStorage.setItem(PUSH_ASKED_KEY, '1'); setOpen(false); };

  return (
    <Dialog open={open} onOpenChange={(value) => { if (!value) later(); }}>
      <DialogContent className="max-w-sm rounded-3xl text-center">
        <DialogHeader className="items-center text-center sm:text-center">
          <div className="mb-2 flex h-14 w-14 items-center justify-center rounded-2xl bg-primary/10"><BellRing className="h-7 w-7 text-primary" /></div>
          <DialogTitle>{t('pushTitle')}</DialogTitle>
          <DialogDescription>{t('pushText')}</DialogDescription>
        </DialogHeader>
        <DialogFooter className="flex-col gap-2 sm:flex-col">
          <Button size="lg" className="w-full rounded-full" onClick={allow}>{t('allowNotifications')}</Button>
          <Button variant="ghost" className="w-full rounded-full" onClick={later}>{t('notNow')}</Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
