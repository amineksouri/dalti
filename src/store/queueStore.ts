import {create} from 'zustand';
import type {Agency} from '@/data/agencies';
import {supabase} from '@/integrations/supabase/client';
import {wilayas} from '@/data/wilayas';
import {openAt} from '@/lib/business-rules';
import {localizedError} from '@/lib/localized-error';
import {toast} from 'sonner';
import {dispatchPush} from '@/lib/push';
export type TicketSource='online'|'manual';
export interface Ticket {id:string;userId:string|null;ticketNumber:number;agencyId:string;agencyName:string;wilaya:string;city:string;serviceType:string;status:'waiting'|'called'|'skipped'|'served'|'expired';source:TicketSource;createdAt:string;counter?:string;queueOrder?:number;}
interface State {agencies:Agency[];tickets:Ticket[];dashboardAgencyId:string|null;ready:boolean;refresh:()=>Promise<void>;takeTicket:(id:string,opts:{userId:string|null;source:TicketSource})=>Promise<Ticket|null>;nextClient:(id:string)=>Promise<void>;serveCurrent:(id:string)=>Promise<void>;skipTicket:(id:string)=>Promise<void>;recallTicket:(id:string)=>Promise<void>;togglePause:(id:string)=>Promise<void>;loginDashboard:(id:string)=>void;logoutDashboard:()=>void;getAgency:(id:string)=>Agency|undefined;}
export const AGENCY_OPEN_HOUR=7,AGENCY_CLOSE_HOUR=19;
export const isAgency24_7=(a:Agency)=>a.hours?.some(h=>h.all_day)??false;
export const isAgencyOpenNow=(a:Agency,now=new Date())=>openAt(a.hours??[],now);
/** A ticket stays in My Tickets only during the business's current working day. */
export function isTicketInCurrentDay(tk:Ticket,a?:Agency,now=new Date()){if(!a||tk.status==='expired')return false;if(!isAgencyOpenNow(a,now))return false;return !a.sessionStartedAt||new Date(tk.createdAt).getTime()>=new Date(a.sessionStartedAt).getTime();}
export function currentBusinessDayStart(now=new Date()){const shifted=new Date(now.getTime()+3600000);const boundary=Date.UTC(shifted.getUTCFullYear(),shifted.getUTCMonth(),shifted.getUTCDate(),18);return new Date(now.getTime()<boundary?boundary-86400000:boundary);}
function toTicket(r:any):Ticket{return {id:r.id,userId:r.user_id,ticketNumber:r.ticket_number,agencyId:r.business_id??r.agency_id,agencyName:r.agency_name,wilaya:r.wilaya,city:r.city,serviceType:r.service_type,status:r.status,source:r.source,createdAt:r.created_at,counter:r.counter??undefined,queueOrder:r.queue_order};}
let epoch=0;
async function action(id:string,name:string){const {error}=await supabase.rpc('queue_action',{_business:id,_action:name});if(error){toast.error(localizedError(error));return;}dispatchPush();await useQueueStore.getState().refresh();}
export const useQueueStore=create<State>((set,get)=>({agencies:[],tickets:[],dashboardAgencyId:null,ready:false,
 refresh:async()=>{const run=++epoch;const {data:auth}=await supabase.auth.getUser();const uid=auth.user?.id;const [{data:businesses,error},{data:rows},{data:hours}]=await Promise.all([supabase.from('businesses').select('*').order('name'),uid?supabase.from('tickets').select('*').not('business_id','is',null).order('queue_order'):Promise.resolve({data:[]}),supabase.from('business_hours').select('*')]);if(run!==epoch)return;if(error){set({ready:true});return;}const summaries=await Promise.all((businesses??[]).map(async b=>{const {data}=await supabase.rpc('queue_summary',{_business:b.id});return {b,q:data as {current_number?:number;numbers?:number[];paused?:boolean;session_started_at?:string}|null};}));if(run!==epoch)return;const agencies:Agency[]=summaries.map(({b,q})=>({id:b.id,name:b.name,type:b.category,address:b.address,cityName:b.city,wilayaId:b.wilaya_id,wilayaName:wilayas.find(w=>w.id===b.wilaya_id)?.name??'',currentNumber:q?.current_number??0,queueNumbers:q?.numbers??[],status:q?.paused?'paused':'open',hours:(hours??[]).filter(h=>h.business_id===b.id),description:b.description,ownerId:b.owner_id,approvalStatus:b.status,sessionStartedAt:q?.session_started_at}));const owned=agencies.find(a=>a.ownerId===uid&&a.approvalStatus==='approved');set({agencies,tickets:(rows??[]).map(toTicket),dashboardAgencyId:owned?.id??null,ready:true});},
 takeTicket:async(id,{source})=>{const {data,error}=await supabase.rpc('create_ticket',{_business:id,_source:source});if(error){toast.error(localizedError(error));return null;}dispatchPush();await get().refresh();return data?toTicket(data):null;},
 nextClient:id=>action(id,'next'),serveCurrent:id=>action(id,'serve'),skipTicket:id=>action(id,'skip'),recallTicket:id=>action(id,'recall'),togglePause:id=>action(id,'pause'),
 loginDashboard:()=>{void get().refresh();},logoutDashboard:()=>{void supabase.auth.signOut({scope:'local'});set({dashboardAgencyId:null});},getAgency:id=>get().agencies.find(a=>a.id===id)}));
export function startTicketSync(){void useQueueStore.getState().refresh();}
