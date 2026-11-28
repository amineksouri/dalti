import {useEffect,useState} from 'react';
import {supabase} from '@/integrations/supabase/client';
import {Link,useLocation} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
export default function Footer(){const {t}=useTranslation();const [published,setPublished]=useState({terms:false,privacy:false});useEffect(()=>{void supabase.from('platform_settings').select('terms_text,privacy_text').maybeSingle().then(({data})=>setPublished({terms:!!data?.terms_text,privacy:!!data?.privacy_text}));},[]);const {pathname}=useLocation();if(pathname.startsWith('/control')||pathname==='/business/confirmation')return null;return <footer className="border-t border-border px-4 py-3 text-xs text-muted-foreground flex justify-center gap-4">{published.terms&&<Link to="/terms">{t('terms')}</Link>}{published.privacy&&<Link to="/privacy">{t('privacy')}</Link>}</footer>}
