import {useState} from 'react';
import {useNavigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import BusinessRegistrationFields,{emptyBusinessForm} from './BusinessRegistrationFields';
import {businessApplicationSchema,validateRegistrationFiles,type RegistrationFile} from '@/lib/registration';
import {saveRegistrationFiles} from '@/lib/registration-files';
import {useUserAuthStore} from '@/store/userAuthStore';
import {toast} from 'sonner';
export default function BusinessSignup(){const {t}=useTranslation();const navigate=useNavigate();const signup=useUserAuthStore(s=>s.signup);const [form,setForm]=useState(emptyBusinessForm);const [fullName,setFullName]=useState('');const [password,setPassword]=useState('');const [confirm,setConfirm]=useState('');const [files,setFiles]=useState<RegistrationFile[]>([]);const [busy,setBusy]=useState(false);const [confirmed,setConfirmed]=useState(false);
 async function submit(){if(password!==confirm){toast.error(t('passwordsDontMatch'));return;}setBusy(true);try{const application=businessApplicationSchema.parse(form);validateRegistrationFiles(files);const r=await signup({fullName,email:application.email,phone:application.phone,password,accountType:'business',businessApplication:application});if(r.ok===false)throw new Error(r.error);if(r.user&&files.length)await saveRegistrationFiles(r.user.id,files);if(r.confirmationRequired){setConfirmed(true);}else navigate('/business/apply',{replace:true});}catch(e){toast.error(e instanceof Error?e.message:String(e));}finally{setBusy(false);}}
 if(confirmed)return <div className="space-y-3"><p>{t('checkEmail')}</p>{files.length>0&&<p className="text-sm text-muted-foreground">{t('uploadAfterConfirmation')}</p>}</div>;
 return <div className="space-y-4"><section className="space-y-3"><h2 className="text-lg">{t('ownerInfo')}</h2><label htmlFor="business-owner" className="text-sm font-medium">{t('ownerFullName')}</label><Input id="business-owner" maxLength={100} value={fullName} onChange={e=>setFullName(e.target.value)}/></section><BusinessRegistrationFields form={form} onChange={setForm} files={files} onFiles={setFiles}/><div className="grid sm:grid-cols-2 gap-4"><div className="space-y-1"><label htmlFor="business-password" className="text-sm font-medium">{t('password')}</label><Input id="business-password" type="password" maxLength={128} value={password} onChange={e=>setPassword(e.target.value)}/></div><div className="space-y-1"><label htmlFor="business-confirm" className="text-sm font-medium">{t('confirmPassword')}</label><Input id="business-confirm" type="password" maxLength={128} value={confirm} onChange={e=>setConfirm(e.target.value)}/></div></div><Button className="w-full" disabled={busy} onClick={submit}>{t('businessRegister')}</Button></div>;
}
