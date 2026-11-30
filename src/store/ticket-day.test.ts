import {describe,it,expect} from 'vitest';
import {isTicketInCurrentDay,type Ticket} from './queueStore';
const agency:any={id:'b',hours:[],sessionStartedAt:'2026-11-13T06:00:00Z'};
const tk=(o:Partial<Ticket>):Ticket=>({id:'t',userId:'u',ticketNumber:1,agencyId:'b',agencyName:'',wilaya:'',city:'',serviceType:'',status:'served',source:'online',createdAt:'2026-11-13T08:00:00Z',...o});
const noon=new Date('2026-11-13T11:00:00Z'), evening=new Date('2026-11-13T19:30:00Z');
describe('My Tickets working day',()=>{
it('keeps a served ticket during the working day',()=>expect(isTicketInCurrentDay(tk({}),agency,noon)).toBe(true));
it('removes tickets once opening hours end',()=>expect(isTicketInCurrentDay(tk({}),agency,evening)).toBe(false));
it('removes tickets from a previous working day',()=>expect(isTicketInCurrentDay(tk({createdAt:'2026-11-12T08:00:00Z'}),agency,noon)).toBe(false));
it('removes expired tickets',()=>expect(isTicketInCurrentDay(tk({status:'expired'}),agency,noon)).toBe(false));
});
