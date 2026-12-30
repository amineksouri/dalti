import { describe, expect, it } from 'vitest';
import { categories } from './business-rules';
import { businessApplicationSchema } from './registration';
import { wilayas } from '@/data/wilayas';

const application = {
  name: 'Administration Example',
  category: 'administration',
  email: 'business@example.test',
  phone: '0555555555',
  wilaya_id: 1,
  city: wilayas[0]?.cities[0] ?? 'Adrar',
  address: 'Business address',
  legal_status: 'auto_entrepreneur',
  registration_number: '',
  tax_number: '',
  nis: '',
  ai: '',
};

describe('business activity choices', () => {
  it('offers Administration and the five retained activities only', () => {
    expect(categories).toEqual(['administration', 'salon', 'medical', 'dental', 'hospital', 'garage']);
  });

  it('accepts Administration registration', () => {
    expect(businessApplicationSchema.safeParse(application).success).toBe(true);
  });

  it.each(['restaurant', 'beauty', 'other'])('rejects removed activity %s', (category) => {
    expect(businessApplicationSchema.safeParse({ ...application, category }).success).toBe(false);
  });
});
