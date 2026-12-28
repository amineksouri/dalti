import {Link,Navigate} from '@/lib/router-compat';
import {useTranslation} from 'react-i18next';
import {useUserAuthStore} from '@/store/userAuthStore';
import {useQueueStore} from '@/store/queueStore';
import {Button} from '@/components/ui/button';
import {Card,CardContent} from '@/components/ui/card';
export default function DashboardLogin(){const {t}=useTranslation();const user=useUserAuthStore(s=>s.currentUserId),ready=useUserAuthStore(s=>s.ready);const queueReady=useQueueStore(s=>s.ready),id=useQueueStore(s=>s.dashboardAgencyId),agencies=useQueueStore(s=>s.agencies);if(!ready||!queueReady)return null;if(!user)return <Navigate to="/login?type=business&next=/dashboard/login" replace/>;if(id)return <Navigate to="/dashboard" replace/>;const businesses=agencies.filter(b=>b.ownerId===user);return <div className="mx-auto w-full max-w-md px-4 py-8"><Card><CardContent className="p-6 space-y-4"><h1 className="text-xl">{t('business')}</h1>{businesses.map(b=><div key={b.id}><strong>{b.name}</strong><p>{t(b.approvalStatus??'pending')}</p></div>)}<Button asChild><Link to="/business/apply">{t('businessRegister')}</Link></Button></CardContent></Card></div>}
