import {describe,it,expect} from 'vitest';
import {openAt,customerForSource,remainingMinutes,safeNext} from './business-rules';
describe('business queue rules',()=>{
it('opens at 07:00 Algeria regardless of device timezone',()=>{expect(openAt([],new Date('2026-11-13T06:00:00Z'))).toBe(true);expect(openAt([],new Date('2026-11-13T05:59:00Z'))).toBe(false);});
it('closes at 19:00 Algeria',()=>{expect(openAt([],new Date('2026-11-13T18:00:00Z'))).toBe(false);expect(openAt([],new Date('2026-11-13T17:59:00Z'))).toBe(true);});
it('respects an explicitly configured 24/7 business',()=>{expect(openAt([{weekday:5,opens_at:'07:00',closes_at:'19:00',closed:false,all_day:true}],new Date('2026-11-13T22:00:00Z'))).toBe(true);});
it('manual tickets have no customer identity',()=>expect(customerForSource('manual','customer-id')).toBeNull());
it('online tickets belong to authenticated customer',()=>expect(customerForSource('online','customer-id')).toBe('customer-id'));
it('waiting estimates decrease as position advances',()=>{expect(remainingMinutes(4,3,'waiting')).toBe(9);expect(remainingMinutes(2,3,'waiting')).toBe(3);expect(remainingMinutes(2,3,'called')).toBe(0);});
it('rejects external redirect targets',()=>{expect(safeNext('//example.com')).toBe('/search');expect(safeNext('/dashboard')).toBe('/dashboard');});
});
