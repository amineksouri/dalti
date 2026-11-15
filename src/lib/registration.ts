import { z } from 'zod';
import { categories } from './business-rules';
import { wilayas } from '@/data/wilayas';
export const businessApplicationSchema = z.object({
 name:z.string().trim().min(1).max(150),category:z.enum(categories),description:z.string().trim().min(1).max(3000),
 email:z.string().trim().email().max(255),phone:z.string().trim().min(6).max(30),
 wilaya_id:z.coerce.number().int().min(1).max(69),city:z.string().trim().min(1).max(150),address:z.string().trim().min(1).max(500),
 services:z.string().trim().min(1).max(5000).refine(s=>s.split('\n').every(n=>n.trim().length<=150)),
 legal_status:z.enum(['sole_trader','company','artisan','regulated_profession','other']),registration_number:z.string().trim().max(100),tax_number:z.string().trim().max(100),legal_information:z.string().trim().max(3000)
}).refine(b=>wilayas.find(w=>w.id===b.wilaya_id)?.cities.includes(b.city),{path:['city'],message:'Invalid wilaya and commune'});
export type BusinessApplication=z.infer<typeof businessApplicationSchema>;
export const signupSchema=z.object({fullName:z.string().trim().min(1).max(100),email:z.string().trim().email().max(255),phone:z.string().trim().min(6).max(30),password:z.string().min(6).max(128),dateOfBirth:z.string().optional(),accountType:z.enum(['individual','business']),businessApplication:businessApplicationSchema.optional()}).superRefine((d,c)=>{
 if(d.accountType==='business'&&!d.businessApplication)c.addIssue({code:'custom',path:['businessApplication'],message:'Business information required'});
 if(d.accountType==='individual'&&d.businessApplication)c.addIssue({code:'custom',path:['businessApplication'],message:'Individual accounts cannot register business information'});
 if(d.accountType==='individual'&&(!d.dateOfBirth||!/^\d{4}-\d{2}-\d{2}$/.test(d.dateOfBirth)||Number.isNaN(Date.parse(d.dateOfBirth))||new Date(d.dateOfBirth)>new Date()))c.addIssue({code:'custom',path:['dateOfBirth'],message:'Valid date of birth required'});
});
export function registrationMetadata(data:z.infer<typeof signupSchema>){const d=signupSchema.parse(data);return {full_name:d.fullName,phone:d.phone,date_of_birth:d.accountType==='individual'?d.dateOfBirth:undefined,account_type:d.accountType,business_application:d.accountType==='business'?d.businessApplication:undefined};}
export type RegistrationFile={file:File;kind:'logo'|'photo'|'document'};
export function validateRegistrationFiles(files:RegistrationFile[]){if(files.length>20)throw new Error('20 files maximum');for(const f of files){if(f.file.size>10*1024*1024||!(f.kind==='document'?['application/pdf','image/jpeg','image/png']:['image/jpeg','image/png','image/webp']).includes(f.file.type))throw new Error('PDF, JPEG, PNG, WEBP; 10 MB maximum');}}
