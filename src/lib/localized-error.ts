import i18n from '@/i18n';
import { ZodError } from 'zod';

const knownErrors: [RegExp, string][] = [
  [/Invalid login credentials|invalid_credentials/i, 'invalidCredentials'],
  [/Email not confirmed|email_not_confirmed/i, 'checkEmail'],
  [/leaked|breached|weak_password/i, 'unsafePassword'],
  [/already registered|already exists|email_exists|Account unavailable/i, 'registrationUnavailable'],
  [/activeTicketExists/, 'activeTicketExists'],
  [/rate|too many|wait before|registrationRateLimit/i, 'tryLater'],
  [/Official activity proof required|One official activity proof|proofRequired/i, 'proofRequired'],
  [/activity proof must|proofInvalid/i, 'proofInvalid'],
  [/20 files maximum|filesLimit/i, 'filesLimit'],
  [/One logo maximum|logoLimit/i, 'logoLimit'],
  [/Images must|imageInvalid/i, 'imageInvalid'],
  [/Owner authorization|Access denied|ownership required|Unauthorized|authorized active|Owner account cannot|accessDenied/i, 'accessDenied'],
  [/Authentication required/i, 'loginToBook'],
  [/currently closed/i, 'agencyClosedMsg'],
  [/Queue paused/i, 'paused'],
  [/Business unavailable|subscription inactive/i, 'businessUnavailable'],
  [/Business account required/i, 'businessAccountRequired'],
  [/Invalid wilaya|Invalid business|Invalid profile|Invalid request|Invalid information|invalidRegistration/i, 'fillAllFields'],
  [/file|storage|upload|mime|bucket|documentUnavailable/i, 'documentUnavailable'],
  [/payment|provider/i, 'paymentUnavailable'],
  [/Popup was blocked|popupBlocked/i, 'popupBlocked'],
  [/cancelled/i, 'signInCancelled'],
  [/timed out|timeout|network|fetch/i, 'connectionError'],
];

export function localizedError(error: unknown): string {
  if (error instanceof ZodError) return i18n.t('fillAllFields');
  const message = typeof error === 'string' ? error : error && typeof error === 'object' && 'message' in error ? String(error.message) : '';
  const key = knownErrors.find(([pattern]) => pattern.test(message))?.[1];
  return i18n.t(key ?? 'operationFailed');
}