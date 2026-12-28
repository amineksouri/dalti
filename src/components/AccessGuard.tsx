import type { ReactNode } from 'react';
import { useUserAuthStore } from '@/store/userAuthStore';
import { useOwnerAuthStore } from '@/store/ownerAuthStore';
import { useQueueStore } from '@/store/queueStore';
import { Navigate } from '@/lib/router-compat';
function OwnerAccess({ children }: { children: ReactNode }) {
  const userId = useOwnerAuthStore((state) => state.userId);
  const ready = useOwnerAuthStore((state) => state.ready);
  if (!ready) return null;
  return userId ? <>{children}</> : <Navigate to="/control/login" replace />;
}
function BusinessAccess({ children }: { children: ReactNode }) {
  const user = useUserAuthStore((state) => state.currentUserId);
  const ready = useUserAuthStore((state) => state.ready);
  const queueReady = useQueueStore((state) => state.ready);
  const business = useQueueStore((state) => state.dashboardAgencyId);
  if (!ready || !queueReady) return null;
  if (!user || !business) return <Navigate to="/dashboard/login" replace />;
  return <>{children}</>;
}
export default function AccessGuard({ children, owner = false }: { children: ReactNode; owner?: boolean }) {
  return owner ? <OwnerAccess>{children}</OwnerAccess> : <BusinessAccess>{children}</BusinessAccess>;
}

export function CustomerOnly({ children }: { children: ReactNode }) {
  const accountType = useUserAuthStore((state) => state.currentUser?.accountType);
  return accountType === 'business' ? <Navigate to="/dashboard" replace /> : <>{children}</>;
}
