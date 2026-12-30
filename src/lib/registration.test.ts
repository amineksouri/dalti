import { describe, it, expect } from 'vitest';
import { signupSchema, registrationMetadata, legalStatuses, validateRegistrationFiles } from './registration';
import { wilayas } from '@/data/wilayas';

const base = { fullName: 'Owner', email: 'owner@example.test', phone: '0555555555', password: 'safe-password' };
const business = {
  name: 'Business',
  category: 'salon' as const,
  email: base.email,
  phone: base.phone,
  wilaya_id: 1,
  city: wilayas[0]?.cities[0] ?? 'Adrar',
  address: 'Business address',
  legal_status: 'auto_entrepreneur' as const,
  registration_number: 'REG123',
  tax_number: 'NIF123',
  nis: 'NIS123',
  ai: 'AI123',
};
const proof = () => new File(['official proof'], 'proof.pdf', { type: 'application/pdf' });

 describe('separate registration paths', () => {
  it('keeps first and last names separate and derives the compatible individual full name', () => {
    const metadata = registrationMetadata({ ...base, firstName: ' Mohamed Amine ', lastName: ' Ksouri ', accountType: 'individual', dateOfBirth: '1990-01-01' });
    expect(metadata.first_name).toBe('Mohamed Amine');
    expect(metadata.last_name).toBe('Ksouri');
    expect(metadata.full_name).toBe('Mohamed Amine Ksouri');
    expect(metadata.account_type).toBe('individual');
  });

  it('individual signup saves individual classification without a business application', () => {
    const metadata = registrationMetadata({ ...base, accountType: 'individual', dateOfBirth: '1990-01-01' });
    expect(metadata.account_type).toBe('individual');
    expect(metadata.business_application).toBeUndefined();
  });

  it('business signup saves business classification and all legal identifiers', () => {
    const metadata = registrationMetadata({ ...base, accountType: 'business', businessApplication: business });
    expect(metadata.account_type).toBe('business');
    expect(metadata.business_application?.name).toBe('Business');
    expect(metadata.business_application?.registration_number).toBe('REG123');
    expect(metadata.business_application?.tax_number).toBe('NIF123');
    expect(metadata.business_application?.nis).toBe('NIS123');
    expect(metadata.business_application?.ai).toBe('AI123');
    expect(metadata.business_application).not.toHaveProperty('description');
    expect(metadata.business_application).not.toHaveProperty('services');
    expect(metadata.business_application).not.toHaveProperty('legal_information');
  });

  it('rejects business registration without business details', () => {
    expect(signupSchema.safeParse({ ...base, accountType: 'business' }).success).toBe(false);
  });

  it('rejects business details on individual registration', () => {
    expect(signupSchema.safeParse({ ...base, accountType: 'individual', dateOfBirth: '1990-01-01', businessApplication: business }).success).toBe(false);
  });

  it('rejects a commune outside the selected wilaya', () => {
    expect(signupSchema.safeParse({ ...base, accountType: 'business', businessApplication: { ...business, city: 'not-a-commune' } }).success).toBe(false);
  });

  it('accepts exactly the ten requested legal status options', () => {
    expect(legalStatuses).toEqual(['auto_entrepreneur', 'sole_trader', 'eurl', 'sarl', 'spa', 'spas', 'snc', 'scs', 'sca', 'groupement']);
    for (const legal_status of legalStatuses) {
      expect(signupSchema.safeParse({ ...base, accountType: 'business', businessApplication: { ...business, legal_status } }).success).toBe(true);
    }
  });

  it('rejects a retired legal status option', () => {
    expect(signupSchema.safeParse({ ...base, accountType: 'business', businessApplication: { ...business, legal_status: 'company' } }).success).toBe(false);
  });

  it('requires one official activity proof', () => {
    expect(() => validateRegistrationFiles([])).toThrow('One official activity proof is required');
    expect(() => validateRegistrationFiles([{ file: proof(), kind: 'document' }])).not.toThrow();
  });

  it('rejects more than one official activity proof', () => {
    expect(() => validateRegistrationFiles([
      { file: proof(), kind: 'document' },
      { file: proof(), kind: 'document' },
    ])).toThrow('One official activity proof is required');
  });

  it('accepts PDF, JPEG and PNG proofs but rejects WEBP proofs', () => {
    for (const type of ['application/pdf', 'image/jpeg', 'image/png']) {
      expect(() => validateRegistrationFiles([{ file: new File(['proof'], 'proof', { type }), kind: 'document' }])).not.toThrow();
    }
    expect(() => validateRegistrationFiles([
      { file: new File(['proof'], 'proof.webp', { type: 'image/webp' }), kind: 'document' },
    ])).toThrow('The activity proof must be PDF, JPEG or PNG; 10 MB maximum');
  });
});
