import { useLocation } from '@/lib/router-compat';
import { safeNext } from '@/lib/business-rules';
import { Button } from '@/components/ui/button';
import { lovable } from '@/integrations/lovable';
import { localizedError } from '@/lib/localized-error';
import { toast } from 'sonner';
import { LOGIN_TYPE_KEY } from '@/store/userAuthStore';
import { useTranslation } from 'react-i18next';

export default function SocialLogin({ onBeforeContinue, disabled = false, accountType = 'individual' }: { onBeforeContinue?: () => boolean; disabled?: boolean; accountType?: 'individual' | 'business' }) {
  const { t } = useTranslation();
  const location = useLocation();

  async function login(provider: 'google' | 'lovable') {
    if (onBeforeContinue && !onBeforeContinue()) return;
    sessionStorage.setItem('dalti-next', safeNext(new URLSearchParams(location.search).get('next')));
    sessionStorage.setItem(LOGIN_TYPE_KEY, accountType);
    const result = await lovable.auth.signInWithOAuth(provider, { redirect_uri: window.location.origin });
    if (result.error) { sessionStorage.removeItem(LOGIN_TYPE_KEY); toast.error(localizedError(result.error)); }
  }

  return (
    <div className="space-y-2">
      <Button variant="outline" className="google-signin w-full" disabled={disabled} onClick={() => login('google')}>
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"/><path fill="#34A853" d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.09C3.26 21.3 7.31 24 12 24z"/><path fill="#FBBC05" d="M5.27 14.29c-.25-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.98-3.09z"/><path fill="#EA4335" d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.98 3.09c.95-2.85 3.6-4.96 6.73-4.96z"/></svg>
        {t('continueGoogle')}
      </Button>
    </div>
  );
}
