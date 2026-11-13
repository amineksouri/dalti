import { supabase } from '@/integrations/supabase/client';
export const cloud = supabase;
export async function requireResult<T>(promise:PromiseLike<{data:T;error:{message:string}|null}>) {const {data,error}=await promise;if(error)throw new Error(error.message);return data;}
