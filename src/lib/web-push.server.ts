import "@tanstack/react-start/server-only";
import {createClient} from '@supabase/supabase-js';
import type { Database } from '@/integrations/supabase/types';

import {z} from 'zod';
import webpush from 'web-push';
import {p256} from '@noble/curves/p256';

// Web Push for queue alerts. The VAPID key pair is derived from the VAPID_SEED secret,
// so the private key never leaves the backend; the public key is served to browsers.
const b64url=(b:Uint8Array)=>btoa(String.fromCharCode(...b)).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');
let vapid:{publicKey:string;privateKey:string}|null=null;
async function keys(){
  if(vapid)return vapid;
  const seed=process.env['VAPID_SEED'];if(!seed)throw new Error('VAPID_SEED missing');
  const d=new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(seed)));
  vapid={privateKey:b64url(d),publicKey:b64url(p256.getPublicKey(d,false))};
  webpush.setVapidDetails('mailto:avrid.agency@gmail.com',vapid.publicKey,vapid.privateKey);
  return vapid;
}
const text:Record<string,Record<string,string>>={
  fr:{soon30:'Votre tour approche : environ 30 minutes restantes.',soon5:'Préparez-vous : votre tour arrive dans environ 5 minutes.',turn:'C’est votre tour ! Présentez-vous maintenant.',recall:'Vous êtes rappelé(e). Présentez-vous maintenant.'},
  en:{soon30:'Your turn is coming up: about 30 minutes left.',soon5:'Get ready: your turn is in about 5 minutes.',turn:'It’s your turn! Please come forward now.',recall:'You are being called again. Please come forward now.'},
  ar:{soon30:'دورك يقترب: بقيت حوالي 30 دقيقة.',soon5:'استعد: دورك بعد حوالي 5 دقائق.',turn:'حان دورك! تقدّم الآن.',recall:'تمت إعادة مناداتك. تقدّم الآن.'},
};
const Body=z.discriminatedUnion('action',[
  z.object({action:z.literal('key')}),
  z.object({action:z.literal('dispatch')}),
  z.object({action:z.literal('subscribe'),lang:z.enum(['fr','en','ar']),subscription:z.object({endpoint:z.string().url().max(2000),keys:z.object({p256dh:z.string().min(10).max(300),auth:z.string().min(8).max(100)})})}),
]);
export async function handle(req: Request) {
  const send=(data:unknown,status=200)=>new Response(JSON.stringify(data),{status,headers:{'Content-Type':'application/json'}});
  if(req.method==='OPTIONS')return new Response('ok',{});
  if(req.method!=='POST')return send({error:'Method not allowed'},405);
  try{
    const parsed=Body.safeParse(await req.json().catch(()=>null));
    if(!parsed.success)return send({error:parsed.error.flatten().fieldErrors},400);
    const k=await keys();
    if(parsed.data.action==='key')return send({publicKey:k.publicKey});
    const token=req.headers.get('authorization');if(!token)return send({error:'Authentication required'},401);
    const client=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_ANON_KEY']??'',{global:{headers:{Authorization:token}}});
    const {data:u,error}=await client.auth.getUser();if(error||!u.user)return send({error:'Authentication required'},401);
    const admin=createClient<Database>(process.env['SUPABASE_URL']??'',process.env['SUPABASE_SERVICE_ROLE_KEY']??'');
    if(parsed.data.action==='subscribe'){
      const {data:profile}=await admin.from('profiles').select('account_type').eq('id',u.user.id).maybeSingle();
      if(profile?.account_type!=='individual')return send({error:'Individual account required'},403);
      const s=parsed.data.subscription;
      const {error:e}=await admin.from('push_subscriptions').upsert({user_id:u.user.id,endpoint:s.endpoint,p256dh:s.keys.p256dh,auth:s.keys.auth,lang:parsed.data.lang},{onConflict:'endpoint'});
      if(e)throw e;return send({ok:true});
    }
    // dispatch: claim pending events so concurrent calls never double-send
    const {data:pending}=await admin.from('push_events').select('id').eq('status','pending').order('created_at').limit(200);
    if(!pending?.length)return send({sent:0});
    const {data:claimed,error:ce}=await admin.from('push_events').update({status:'sending'}).in('id',pending.map(p=>p.id)).eq('status','pending').select('id,kind,user_id,ticket_id,tickets(status,ticket_number,agency_name)');
    if(ce)throw ce;
    let sent=0;
    for(const ev of claimed??[]){
      const t=(ev as any).tickets;
      if(!t||!['waiting','called'].includes(t.status)){await admin.from('push_events').update({status:'cancelled'}).eq('id',ev.id);continue;}
      const {data:subs}=await admin.from('push_subscriptions').select('id,endpoint,p256dh,auth,lang').eq('user_id',ev.user_id);
      for(const s of subs??[]){
        const payload=JSON.stringify({title:'DALTI',body:`#${t.ticket_number} · ${t.agency_name} — ${(text[s.lang] ?? text['fr'] ?? {})[ev.kind] ?? ''}`,url:`/my-ticket?ticket=${ev.ticket_id}`,tag:`dalti-${ev.ticket_id}-${ev.kind}`});
        try{await webpush.sendNotification({endpoint:s.endpoint,keys:{p256dh:s.p256dh,auth:s.auth}},payload,{TTL:1800,urgency:'high'});sent++;}
        catch(err){const code=(err as {statusCode?:number}).statusCode;console.error('push failed',code);if(code===404||code===410)await admin.from('push_subscriptions').delete().eq('id',s.id);}
      }
      await admin.from('push_events').update({status:'sent',sent_at:new Date().toISOString()}).eq('id',ev.id);
    }
    return send({sent});
  }catch(e){console.error(e);return send({error:'Operation could not be completed'},500);}
}