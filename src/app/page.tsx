'use client';

import { useEffect, useMemo, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Header, MobileNav } from '@/components/layout';
import { Dashboard } from '@/components/dashboard';
import { TimeTracking } from '@/components/time-tracking';
import { Profile } from '@/components/profile';
import { Inventory } from '@/components/inventory';
import { LeaveManagement } from '@/components/leave';
import { ToastProvider } from '@/hooks/useToast';
import { PublicHome } from '@/components/landing/PublicHome';
import type { Role } from '@/utils/mockData';
import { apiGet } from '@/utils/api';

type TabKey = 'dashboard' | 'time-tracking' | 'profile' | 'inventory' | 'leave';

const PROTECTED_TABS: TabKey[] = ['time-tracking', 'profile', 'inventory', 'leave'];

export default function HRManagementSystem() {
  const router = useRouter();
  const params = useSearchParams();

  const initialTab = (params.get('tab') as TabKey) || 'dashboard';
  const [activeTab, setActiveTab] = useState<TabKey>(initialTab);
  const [isAuthed, setIsAuthed] = useState(false);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [userRole, setUserRole] = useState<Role | null>(null);

  // Check auth + role once on mount
  useEffect(() => {
    (async () => {
      try {
        const data = await apiGet<{ authenticated?: boolean; role?: string }>('/api/auth/me', { cache: 'no-store' });
        if (data?.authenticated) {
          setIsAuthed(true);
          setUserRole((data.role ?? null) as Role | null);
        } else {
          setIsAuthed(false);
          setUserRole(null);
        }
      } catch {
        setIsAuthed(false);
        setUserRole(null);
      } finally {
        setLoadingAuth(false);
      }
    })();
  }, []);

  // Sync tab from URL (?tab=...)
  useEffect(() => {
    const t = (params.get('tab') as TabKey) || 'dashboard';
    setActiveTab(t);
  }, [params]);

  // ✅ Signature must match HeaderProps.setActiveTab: (tab: string) => void
  const handleTabChange = (nextTab: string) => {
    const tab = (nextTab as TabKey) || 'dashboard';

    // If protected + not logged in → send to login with "next" param
    if (!isAuthed && PROTECTED_TABS.includes(tab)) {
      router.replace(`/login?next=${encodeURIComponent(`/?tab=${tab}`)}`);
      return;
    }

    router.replace(`/?tab=${tab}`);
    setActiveTab(tab);
  };

  const renderedContent = useMemo(() => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard userRole={userRole} />; // pass role here
      case 'time-tracking':
        return <TimeTracking />;
      case 'profile':
        return <Profile />;
      case 'inventory':
        return <Inventory />;
      case 'leave':
        return <LeaveManagement />;
      default:
        return <Dashboard userRole={userRole} />;
    }
  }, [activeTab, userRole]);

  if (loadingAuth) {
    return (
      <ToastProvider>
        <div className="min-h-screen bg-gray-50 flex items-center justify-center text-sm text-gray-500">
          Checking session…
        </div>
      </ToastProvider>
    );
  }

  return (
    <ToastProvider>
      <div className="min-h-screen bg-gray-50">
        <Header activeTab={activeTab} setActiveTab={handleTabChange} />

        <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 md:pb-8">
          {/* When not logged in + on dashboard tab → show landing page*/}
          {!isAuthed && activeTab === 'dashboard' ? (
            <PublicHome />
          ) : (
            renderedContent
          )}
        </main>

        {/* Bottom nav only when logged in */}
        {isAuthed && (
          <MobileNav activeTab={activeTab} setActiveTab={handleTabChange} />
        )}
      </div>
    </ToastProvider>
  );
}