import {useEffect,useState} from 'react';
import {useTranslation} from 'react-i18next';
import {supabase} from '@/integrations/supabase/client';
export default function LegalPage({kind}:{kind:'terms'|'privacy'}){const {t}=useTranslation();const [text,setText]=useState('');useEffect(()=>{void supabase.from('platform_settings').select('terms_text,privacy_text').maybeSingle().then(({data})=>setText(kind==='terms'?data?.terms_text??'':data?.privacy_text??''));},[kind]);return <div className="mx-auto w-full max-w-3xl px-4 py-8"><h1 className="text-2xl mb-5">{t(kind)}</h1>{text&&<div className="whitespace-pre-wrap text-sm leading-relaxed">{text}</div>}</div>}
