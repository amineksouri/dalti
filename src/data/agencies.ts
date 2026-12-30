import type { Hours } from '@/lib/business-rules';
export interface Agency { id:string; name:string;type:string;address:string;cityName:string;wilayaId:number;wilayaName:string;currentNumber:number;queueNumbers:number[];status:'open'|'closed'|'paused';hours?:Hours[];description?:string;ownerId?:string;approvalStatus?:string;counter?:string;sessionStartedAt?:string|undefined; }
export const allAgencies:Agency[]=[];
export function getAgenciesByWilayaAndCity(wilayaId:number,cityName:string) {return allAgencies.filter(a=>a.wilayaId===wilayaId&&a.cityName===cityName);}
export function getAgencyById(id:string) {return allAgencies.find(a=>a.id===id);}
