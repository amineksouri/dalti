import {describe,it,expect} from 'vitest';
import {signupSchema,registrationMetadata} from './registration';
import {wilayas} from '@/data/wilayas';
const base={fullName:'Owner',email:'owner@example.test',phone:'0555555555',password:'safe-password'};
const business={name:'Business',category:'salon' as const,description:'Hair care',email:base.email,phone:base.phone,wilaya_id:1,city:wilayas[0].cities[0],address:'Business address',services:'Haircut\nStyling',legal_status:'sole_trader' as const,registration_number:'REG123',tax_number:'',legal_information:''};
describe('separate registration paths',()=>{
 it('individual signup saves individual classification without a business application',()=>{const metadata=registrationMetadata({...base,accountType:'individual',dateOfBirth:'1990-01-01'});expect(metadata.account_type).toBe('individual');expect(metadata.business_application).toBeUndefined();});
 it('business signup saves business classification and all pending application data',()=>{const metadata=registrationMetadata({...base,accountType:'business',businessApplication:business});expect(metadata.account_type).toBe('business');expect(metadata.business_application?.name).toBe('Business');expect(metadata.business_application?.services).toBe('Haircut\nStyling');expect(metadata.business_application?.registration_number).toBe('REG123');});
 it('rejects business registration without business details',()=>expect(signupSchema.safeParse({...base,accountType:'business'}).success).toBe(false));
 it('rejects business details on individual registration',()=>expect(signupSchema.safeParse({...base,accountType:'individual',dateOfBirth:'1990-01-01',businessApplication:business}).success).toBe(false));
 it('rejects a commune outside the selected wilaya',()=>expect(signupSchema.safeParse({...base,accountType:'business',businessApplication:{...business,city:'not-a-commune'}}).success).toBe(false));
});
