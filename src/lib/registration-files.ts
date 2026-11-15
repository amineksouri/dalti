import type {RegistrationFile} from './registration';
function database():Promise<IDBDatabase>{return new Promise((resolve,reject)=>{const request=indexedDB.open('dalti-registration-files',1);request.onupgradeneeded=()=>request.result.createObjectStore('files');request.onsuccess=()=>resolve(request.result);request.onerror=()=>reject(request.error);});}
async function access<T>(mode:IDBTransactionMode,operation:(store:IDBObjectStore)=>IDBRequest<T>){const db=await database();try{return await new Promise<T>((resolve,reject)=>{const tx=db.transaction('files',mode);const request=operation(tx.objectStore('files'));tx.oncomplete=()=>resolve(request.result);tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});}finally{db.close();}}
export const saveRegistrationFiles=(id:string,files:RegistrationFile[])=>access('readwrite',store=>store.put(files,id));
export const loadRegistrationFiles=async(id:string):Promise<RegistrationFile[]>=>await access('readonly',store=>store.get(id))??[];
export const clearRegistrationFiles=(id:string)=>access('readwrite',store=>store.delete(id));
