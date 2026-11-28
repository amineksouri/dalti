import { z } from 'zod';
import { categories } from './business-rules';
import { wilayas } from '@/data/wilayas';

export const legalStatuses = [
  'auto_entrepreneur',
  'sole_trader',
  'eurl',
  'sarl',
  'spa',
  'spas',
  'snc',
  'scs',
  'sca',
  'groupement',
] as const;

export const businessApplicationSchema = z.object({
  name: z.string().trim().min(1).max(150),
  category: z.enum(categories),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  wilaya_id: z.coerce.number().int().min(1).max(69),
  city: z.string().trim().min(1).max(150),
  address: z.string().trim().min(1).max(500),
  legal_status: z.enum(legalStatuses),
  registration_number: z.string().trim().max(100),
  tax_number: z.string().trim().max(100),
  nis: z.string().trim().max(100),
  ai: z.string().trim().max(100),
}).refine(
  (business) => wilayas.find((wilaya) => wilaya.id === business.wilaya_id)?.cities.includes(business.city),
  { path: ['city'], message: 'Invalid wilaya and commune' },
);

export type BusinessApplication = z.infer<typeof businessApplicationSchema>;

export const signupSchema = z.object({
  fullName: z.string().trim().min(1).max(100),
  firstName: z.string().trim().min(1).max(50).optional(),
  lastName: z.string().trim().min(1).max(50).optional(),
  email: z.string().trim().email().max(255),
  phone: z.string().trim().min(6).max(30),
  password: z.string().min(6).max(128),
  dateOfBirth: z.string().optional(),
  accountType: z.enum(['individual', 'business']),
  businessApplication: businessApplicationSchema.optional(),
}).superRefine((data, context) => {
  if (data.accountType === 'business' && !data.businessApplication) {
    context.addIssue({ code: 'custom', path: ['businessApplication'], message: 'Business information required' });
  }
  if (data.accountType === 'individual' && data.businessApplication) {
    context.addIssue({ code: 'custom', path: ['businessApplication'], message: 'Individual accounts cannot register business information' });
  }
  if (
    data.accountType === 'individual'
    && (!data.dateOfBirth
      || !/^\d{4}-\d{2}-\d{2}$/.test(data.dateOfBirth)
      || Number.isNaN(Date.parse(data.dateOfBirth))
      || new Date(data.dateOfBirth) > new Date())
  ) {
    context.addIssue({ code: 'custom', path: ['dateOfBirth'], message: 'Valid date of birth required' });
  }
});

export function registrationMetadata(data: z.infer<typeof signupSchema>) {
  const parsed = signupSchema.parse(data);
  return {
    full_name: parsed.firstName && parsed.lastName ? `${parsed.firstName} ${parsed.lastName}` : parsed.fullName,
    first_name: parsed.accountType === 'individual' ? parsed.firstName : undefined,
    last_name: parsed.accountType === 'individual' ? parsed.lastName : undefined,
    phone: parsed.phone,
    date_of_birth: parsed.accountType === 'individual' ? parsed.dateOfBirth : undefined,
    account_type: parsed.accountType,
    business_application: parsed.accountType === 'business' ? parsed.businessApplication : undefined,
  };
}

export type RegistrationFile = { file: File; kind: 'logo' | 'photo' | 'document' };

export function validateRegistrationFiles(files: RegistrationFile[]) {
  const proofs = files.filter((file) => file.kind === 'document');
  if (proofs.length !== 1) throw new Error('One official activity proof is required');
  if (files.length > 20) throw new Error('20 files maximum');
  if (files.filter((file) => file.kind === 'logo').length > 1) throw new Error('One logo maximum');

  for (const item of files) {
    const allowed = item.kind === 'document'
      ? ['application/pdf', 'image/jpeg', 'image/png']
      : ['image/jpeg', 'image/png', 'image/webp'];
    if (item.file.size > 10 * 1024 * 1024 || !allowed.includes(item.file.type)) {
      throw new Error(item.kind === 'document'
        ? 'The activity proof must be PDF, JPEG or PNG; 10 MB maximum'
        : 'Images must be JPEG, PNG or WEBP; 10 MB maximum');
    }
  }
}
