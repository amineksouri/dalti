import {useState} from 'react';
import {Navigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
import {useUserAuthStore} from '@/store/userAuthStore';
import {supabase} from '@/integrations/supabase/client';
import {Input} from '@/components/ui/input';
import {Button} from '@/components/ui/button';
import {localizedError} from '@/lib/localized-error';
import {toast} from 'sonner';
export default function Profile(){const {t}=useTranslation();const user=useUserAuthStore(s=>s.currentUser);const incomplete=useUserAuthStore(s=>s.profileIncomplete);const [name,setName]=useState(user?.fullName??''),[phone,setPhone]=useState(user?.phone??''),[dob,setDob]=useState(user?.dateOfBirth??'');if(!user)return <Navigate to="/login" replace/>;return <div className="mx-auto w-full max-w-md px-4 py-6 space-y-3"><h1 className="text-2xl">{t('account')}</h1>{incomplete&&<p className="text-sm text-muted-foreground border border-border rounded-md p-3">{t('profileIncompleteMsg')}</p>}<label htmlFor="profileName">{t('fullName')}</label><Input id="profileName" maxLength={100} value={name} onChange={e=>setName(e.target.value)}/><label htmlFor="profilePhone">{t('phone')}</label><Input id="profilePhone" maxLength={30} value={phone} onChange={e=>setPhone(e.target.value)}/><label htmlFor="profileDob">{t('dateOfBirth')}</label><Input id="profileDob" type="date" max={new Date().toISOString().slice(0,10)} value={dob} onChange={e=>setDob(e.target.value)}/><Button onClick={async()=>{if(!name.trim()||!phone||!dob)return toast.error(t('fillAllFields'));const {error}=await supabase.from('profiles').update({full_name:name.trim(),phone,date_of_birth:dob}).eq('id',user.id);if(error)toast.error(localizedError(error));else{useUserAuthStore.setState({currentUser:{...user,fullName:name.trim(),phone,dateOfBirth:dob},profileIncomplete:false});toast.success(t('save'));}}}>{t('save')}</Button></div>}
