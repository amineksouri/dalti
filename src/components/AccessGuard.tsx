import type {ReactNode} from 'react';
import {useUserAuthStore} from '@/store/userAuthStore';
import {useQueueStore} from '@/store/queueStore';
import {Navigate} from 'react-router-dom';
import {useTranslation} from 'react-i18next';
export default function AccessGuard({children,owner=false}:{children:ReactNode;owner?:boolean}){const {t}=useTranslation();const user=useUserAuthStore(s=>s.currentUserId),ready=useUserAuthStore(s=>s.ready),admin=useUserAuthStore(s=>s.isOwner),queueReady=useQueueStore(s=>s.ready),business=useQueueStore(s=>s.dashboardAgencyId);if(!ready||(!owner&&!queueReady))return null;if(!user)return <Navigate to={owner?'/login?next=/control/owner':'/dashboard/login'} replace/>;if(owner&&!admin)return <p className="p-8 text-center">{t('accessDenied')}</p>;if(!owner&&!business)return <Navigate to="/dashboard/login" replace/>;return <>{children}</>}
