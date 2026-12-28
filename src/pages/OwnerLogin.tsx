import {useState} from 'react';
import {Navigate,useNavigate} from '@/lib/router-compat';
import {useTranslation} from 'react-i18next';
import {useOwnerAuthStore} from '@/store/ownerAuthStore';
import {localizedError} from '@/lib/localized-error';
import {Card,CardHeader,CardTitle,CardContent} from '@/components/ui/card';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {Checkbox} from '@/components/ui/checkbox';
import {ShieldCheck} from 'lucide-react';
import {toast} from 'sonner';
import logo from '@/assets/dalti-logo.png';
export default function OwnerLogin(){const {t}=useTranslation();const navigate=useNavigate();const login=useOwnerAuthStore(s=>s.login);const isOwner=useOwnerAuthStore(s=>s.userId);const [username,setUsername]=useState(()=>localStorage.getItem('dalti-owner-username')??'');const [remember,setRemember]=useState(()=>localStorage.getItem('dalti-owner-remember')==='1');const [password,setPassword]=useState('');const [busy,setBusy]=useState(false);if(isOwner)return <Navigate to="/control/owner" replace/>;
 async function submit(e:React.FormEvent){e.preventDefault();setBusy(true);try{const r=await login(username,password,remember);if(r.ok===false){toast.error(localizedError(r.error));return;}navigate('/control/owner',{replace:true});}finally{setBusy(false);}}
 return <div className="flex flex-1 items-center justify-center px-4 py-6"><Card className="w-full max-w-md"><CardHeader className="text-center"><img src={logo} alt="DALTI" className="h-12 w-auto mx-auto mb-2 object-contain"/><CardTitle className="text-xl">{t('ownerLogin')}</CardTitle></CardHeader><CardContent><form onSubmit={submit} className="space-y-4"><div className="space-y-2"><label htmlFor="owner-username" className="text-sm font-medium">{t('username')}</label><Input id="owner-username" type="text" autoComplete="username" autoCapitalize="none" maxLength={64} value={username} onChange={e=>setUsername(e.target.value)} required/></div><div className="space-y-2"><label htmlFor="owner-password" className="text-sm font-medium">{t('password')}</label><Input id="owner-password" type="password" autoComplete="current-password" maxLength={128} value={password} onChange={e=>setPassword(e.target.value)} required/></div><div className="flex items-center gap-2"><Checkbox id="owner-remember" checked={remember} onCheckedChange={v=>setRemember(v===true)}/><label htmlFor="owner-remember" className="text-sm cursor-pointer">{t('rememberMe')}</label></div><Button type="submit" disabled={busy} className="w-full" size="lg"><ShieldCheck className="h-4 w-4 mr-2"/>{t('login')}</Button></form></CardContent></Card></div>;
}
