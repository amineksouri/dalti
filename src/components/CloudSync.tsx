import {useEffect} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {useUserAuthStore} from '@/store/userAuthStore';
import {useQueueStore} from '@/store/queueStore';
import {toast} from 'sonner';
import {useTranslation} from 'react-i18next';
export default function CloudSync(){const id=useUserAuthStore(s=>s.currentUserId);const {t}=useTranslation();useEffect(()=>{useQueueStore.setState({tickets:[],agencies:[],dashboardAgencyId:null,ready:false});const refresh=()=>void useQueueStore.getState().refresh();refresh();const channel=supabase.channel(`dalti-${crypto.randomUUID()}`).on('postgres_changes',{event:'*',schema:'public',table:'queue_state'},refresh).on('postgres_changes',{event:'*',schema:'public',table:'businesses'},refresh).on('postgres_changes',{event:'*',schema:'public',table:'tickets'},refresh);if(id)channel.on('postgres_changes',{event:'INSERT',schema:'public',table:'notifications',filter:`user_id=eq.${id}`},p=>{toast(p.new['kind']==='approaching'?t('almostYourTurn'):t('yourTurnNow'));refresh();});channel.subscribe();const interval=window.setInterval(refresh,15000);return()=>{clearInterval(interval);void supabase.removeChannel(channel);};},[id,t]);return null;}
