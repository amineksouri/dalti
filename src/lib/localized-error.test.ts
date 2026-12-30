import { describe, expect, it } from 'vitest';
import i18n from '@/i18n';
import { localizedError } from './localized-error';
import { legalTranslations, translateLegalText } from '@/i18n/legal';

describe('localized platform errors and supplied policy', () => {
  it('does not expose an unknown server error or private diagnostic details', () => {
    expect(localizedError({ message: 'Internal diagnostic with private-record-id' })).toBe(i18n.t('operationFailed'));
  });
  it('keeps submitted content intact while translating known legal source paragraphs', () => {
    const custom = 'Submitted business address 28';
    expect(translateLegalText(custom, 'ar')).toBe(custom);
    expect(translateLegalText('# Privacy Policy', 'en')).toBe('# Privacy Policy');
    expect(translateLegalText('# Privacy Policy', 'fr')).toBe(legalTranslations['# Privacy Policy']?.[0]);
    expect(translateLegalText('# Privacy Policy', 'ar')).toBe(legalTranslations['# Privacy Policy']?.[1]);
  });
});