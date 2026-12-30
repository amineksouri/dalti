import "@tanstack/react-start/server-only";
import {createClient} from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

import {z} from 'zod';
const schema=z.discriminatedUnion('action',[z.object({action:z.literal('subscription'),id:z.string().uuid(),status:z.enum(['active','suspended'])}).strict(),z.object({action:z.literal('business_status'),id:z.string().uuid(),status:z.enum(['approved','rejected','suspended','deactivated']),reason:z.string().max(1000)}).strict(),z.object({action:z.literal('delete_account'),id:z.string().uuid(),confirmed:z.literal(true)}).strict()]);
export async function handle(req: Request) {
 const send=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json','Cache-Control':'no-store'}});
 if(req.method==='OPTIONS')return new Response('ok',{});if(req.method!=='POST')return send({error:'Method not allowed'},405);
 try{
  const token=req.headers.get('authorization');if(!token)return send({error:'Authentication required'},401);
  const client=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_ANON_KEY']??'',{global:{headers:{Authorization:token}}});
  const {data:u,error}=await client.auth.getUser();if(error||!u.user)return send({error:'Authentication required'},401);
  const {data:owner}=await client.rpc('is_platform_owner');if(owner!==true)return send({error:'Access denied'},403);
  const parsed=schema.safeParse(await req.json());if(!parsed.success)return send({error:'Invalid request'},400);
  const admin=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_SERVICE_ROLE_KEY']??'');
  if(parsed.data.action==='business_status'){
   const {error:statusError}=await client.rpc('admin_business_status',{_business:parsed.data.id,_status:parsed.data.status,_reason:parsed.data.reason});if(statusError)return send({error:statusError.message},400);
   if(parsed.data.status==='approved'){
    // Manual approval activates sign-in directly; no verification or activation email is sent.
    const {data:b}=await admin.from('businesses').select('owner_id').eq('id',parsed.data.id).single();
    if(b){const {error:confirmError}=await admin.auth.admin.updateUserById(b.owner_id,{email_confirm:true});if(confirmError)throw confirmError;}
   }
   return send({ok:true});
  }
  if(parsed.data.action==='delete_account'){
   const id=parsed.data.id;if(id===u.user.id)return send({error:'Owner account cannot be deleted'},403);
   const {data:target,error:targetError}=await admin.auth.admin.getUserById(id);if(targetError||!target.user)return send({error:'Account unavailable'},404);
   const {data:roles,error:roleError}=await admin.from('user_roles').select('role').eq('user_id',id);if(roleError)throw roleError;if(roles?.some(r=>r.role==='platform_owner')||target.user.email==='avrid.agency@gmail.com')return send({error:'Owner account cannot be deleted'},403);
   // Enumerate the entire account prefix, including orphaned uploads from failed submissions.
   for(const bucket of ['business-documents','business-media']){
    const walk=async(prefix:string):Promise<void>=>{let offset=0;const paths:string[]=[];for(;;){const {data:list,error:listError}=await admin.storage.from(bucket).list(prefix,{limit:100,offset});if(listError)throw listError;for(const item of list??[]){if(item.id)paths.push(`${prefix}/${item.name}`);else await walk(`${prefix}/${item.name}`);}if(!list||list.length<100)break;offset+=100;}for(let i=0;i<paths.length;i+=100){const {error:removeError}=await admin.storage.from(bucket).remove(paths.slice(i,i+100));if(removeError)throw removeError;}};
    await walk(id);
   }
   const {error:cleanupError}=await admin.rpc('cleanup_account_data',{_user:id});if(cleanupError)throw cleanupError;
   const {error:deleteError}=await admin.auth.admin.deleteUser(id);if(deleteError)throw deleteError;
   const {error:auditError}=await admin.from('admin_audit').insert({actor_id:u.user.id,action:`delete_account:${id}`});if(auditError)throw auditError;
   return send({ok:true});
  }
  const {data:s}=await admin.from('subscriptions').select('*').eq('id',parsed.data.id).single();if(!s)return send({error:'Subscription unavailable'},404);
  if(parsed.data.status==='active'&&(!s.expires_at||new Date(s.expires_at)<=new Date()))return send({error:'Cannot reactivate an expired or unverified subscription'},400);
  const {error:updateError}=await admin.from('subscriptions').update({status:parsed.data.status}).eq('id',s.id);if(updateError)return send({error:'Update unavailable'},400);
  await admin.from('admin_audit').insert({actor_id:u.user.id,action:`subscription_${parsed.data.status}`,business_id:s.business_id});return send({ok:true});
 }catch{return send({error:'Operation could not be completed'},400);}
}