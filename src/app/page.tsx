'use client';

import { MainApp } from '@/components/warehouse-wizard/main-app';
import { LoginScreen } from '@/components/warehouse-wizard/login-screen';
import { useApp } from './contexts/app-provider';
import TrainingVideosPage from './training/page';
import { usePathname } from 'next/navigation';
import { GuestNameModal } from '@/components/warehouse-wizard/guest-name-modal';

export default function Home() {
  const { trainerName, isGuestNameModalOpen } = useApp();
  const pathname = usePathname();

  if (!trainerName) {
    return (
      <>
        <LoginScreen />
        {isGuestNameModalOpen && <GuestNameModal />}
      </>
    );
  }

  if (pathname === '/training') {
    return <TrainingVideosPage />;
  }

  return (
    <div className="min-h-screen bg-background">
      <MainApp />
    </div>
  );
}
