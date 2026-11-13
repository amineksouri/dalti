import {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {supabase} from '@/integrations/supabase/client';
import {useUserAuthStore} from '@/store/userAuthStore';
import {Button} from '@/components/ui/button';
import type {Tables} from '@/integrations/supabase/types';
export default function Notifications(){const {t}=useTranslation();const id=useUserAuthStore(s=>s.currentUserId);const [rows,setRows]=useState<Tables<'notifications'>[]>([]);useEffect(()=>{if(!id)return;const load=()=>void supabase.from('notifications').select('*').order('created_at',{ascending:false}).then(({data})=>setRows(data??[]));load();const channel=supabase.channel(`notifications-${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'notifications',filter:`user_id=eq.${id}`},load).subscribe();return()=>{void supabase.removeChannel(channel);};},[id]);return <section className="mb-6"><h2 className="text-lg">{t('notifications')}</h2>{rows.map(n=><div className="py-2 border-b border-border flex justify-between gap-2" key={n.id}><span>{t(n.kind==='approaching'?'almostYourTurn':'yourTurnNow')} · {new Date(n.created_at).toLocaleTimeString()}</span>{!n.read_at&&<Button variant="ghost" size="sm" onClick={()=>supabase.from('notifications').update({read_at:new Date().toISOString()}).eq('id',n.id)}>{t('save')}</Button>}</div>)}</section>}
