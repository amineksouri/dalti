import {useState} from 'react';
import {Navigate,useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useUserAuthStore} from '@/store/userAuthStore';
import {Card,CardHeader,CardTitle,CardContent} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {ShieldCheck} from 'lucide-react';
import {toast} from 'sonner';
import {lovable} from '@/integrations/lovable';
import logo from '@/assets/dalti-logo.png';
export default function OwnerLogin(){const {t}=useTranslation();const navigate=useNavigate();const login=useUserAuthStore(s=>s.login);const isOwner=useUserAuthStore(s=>s.isOwner);const [email,setEmail]=useState('');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);if(isOwner)return <Navigate to="/control/owner" replace/>;
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);try{const r=await login(email,password);if(r.ok===false){toast.error(r.error);return;}if(!useUserAuthStore.getState().isOwner){await useUserAuthStore.getState().logout();toast.error(t('accessDenied'));return;}navigate('/control/owner',{replace:true});}finally{setBusy(false);}}
 return <div className="flex flex-1 items-center justify-center px-4 py-6"><Card className="w-full max-w-md"><CardHeader className="text-center"><img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain"/><CardTitle className="text-xl">{t('ownerLogin')}</CardTitle></CardHeader><CardContent><Button variant="outline" className="w-full mb-4" onClick={async()=>{sessionStorage.setItem('dalti-next','/control/owner');const result=await lovable.auth.signInWithOAuth('google',{redirect_uri:`${window.location.origin}/control/login`});if(result.error)toast.error(result.error.message);}}>{t('continueGoogle')}</Button><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><label htmlFor="owner-email" className="text-sm font-medium">{t('email')}</label><Input id="owner-email" type="email" autoComplete="username" maxLength={255} value={email} onChange={e=>setEmail(e.target.value)} required/></div><div className="space-y-2"><label htmlFor="owner-password" className="text-sm font-medium">{t('password')}</label><Input id="owner-password" type="password" autoComplete="current-password" maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} required/></div><Button type="submit" disabled={busy} className="w-full" size="lg"><ShieldCheck className="h-4 w-4 mr-2"/>{t('login')}</Button></form></CardContent></Card></div>;
}
