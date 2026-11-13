export const categories = ['salon','beauty','restaurant','medical','dental','hospital','garage','other'] as const;
export function localTime(now = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {timeZone:'Africa/Algiers', hour:'2-digit',minute:'2-digit',weekday:'short',hourCycle:'h23'}).formatToParts(now);
  const value = (type:string) => parts.find(p=>p.type===type)?.value ?? '';
  return {minutes:Number(value('hour'))*60+Number(value('minute')),weekday:['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].indexOf(value('weekday'))};
}
export type Hours = {weekday:number;opens_at:string;closes_at:string;closed:boolean;all_day:boolean};
export function openAt(hours:Hours[],now = new Date()) {
 const {minutes,weekday}=localTime(now); const h=hours.find(x=>x.weekday===weekday);
 if(!h) return minutes>=420 && minutes<1140;
 if(h.closed) return false; if(h.all_day) return true;
 const toMinutes=(s:string)=>Number(s.slice(0,2))*60+Number(s.slice(3,5)); const start=toMinutes(h.opens_at),end=toMinutes(h.closes_at);
 return start<end ? minutes>=start && minutes<end : minutes>=start || minutes<end;
}
export function safeNext(raw:string|null, fallback='/search') { if(!raw || !raw.startsWith('/') || raw.startsWith('//') || raw.includes('\\')) return fallback; return raw; }
export function customerForSource(source:'online'|'manual',id:string) {return source==='online'?id:null;}
export function remainingMinutes(position:number,duration:number,status:string) {return status==='waiting'?Math.max(0,position-1)*duration:0;}
