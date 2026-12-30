import "@tanstack/react-start/server-only";
import {createClient} from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

// Removes an account that Google sign-in created moments ago on the business login page.
// Only brand-new, unfinished individual Google accounts qualify, so real accounts are never removed.
export async function handle(req: Request) {
 const send=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
 if(req.method==='OPTIONS')return new Response('ok',{});if(req.method!=='POST')return send({error:'Method not allowed'},405);
 try{
  const token=req.headers.get('authorization');if(!token)return send({error:'Authentication required'},401);
  const client=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_ANON_KEY']??'',{global:{headers:{Authorization:token}}});
  const {data:u,error}=await client.auth.getUser();if(error||!u.user)return send({error:'Authentication required'},401);
  const user=u.user;const admin=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_SERVICE_ROLE_KEY']??'');
  const {data:profile}=await admin.from('profiles').select('account_type,phone,date_of_birth').eq('id',user.id).maybeSingle();
  const {count}=await admin.from('tickets').select('id',{count:'exact',head:true}).eq('user_id',user.id);
  const fresh=Date.now()-new Date(user.created_at).getTime()<15*60*1000;
  const googleOnly=(user.identities??[]).length>0&&(user.identities??[]).every(i=>i.provider==='google');
  if(!fresh||!googleOnly||profile?.account_type!=='individual'||profile.phone||profile.date_of_birth||(count??0)>0)return send({ok:true,deleted:false});
  const {error:cleanupError}=await admin.rpc('cleanup_account_data',{_user:user.id});if(cleanupError)throw cleanupError;
  const {error:deleteError}=await admin.auth.admin.deleteUser(user.id);if(deleteError)throw deleteError;
  return send({ok:true,deleted:true});
 }catch(e){console.error(e);return send({error:'Operation could not be completed'},500);}
}