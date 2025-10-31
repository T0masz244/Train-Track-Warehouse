'use client';

import { Header } from './header';
import { OnboardingSection } from './onboarding-section';
import { TrackerSection } from './tracker-section';
import { SignatureModal } from './signature-modal';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Home, Video } from 'lucide-react';
import { FinalSignOffModal } from './final-sign-off-modal';
import { DeleteStarterModal } from './delete-starter-modal';
import { CompletedStarterDetailsModal } from './completed-starter-details-modal';
import { AdditionalTrainingModal } from './additional-training-modal';
import { useApp } from '@/app/contexts/app-provider';
import { cn } from '@/lib/utils';
import { EditStarterModal } from './edit-starter-modal';
import { GuestNameModal } from './guest-name-modal';

export function MainApp() {
  const router = useRouter();
  const pathname = usePathname();
  const { trainerName } = useApp();
  const isGuest = trainerName?.startsWith('Guest');

  const activeTab = pathname === '/training' ? 'training' : 'dashboard';

  const handleTabChange = (value: string) => {
    if (value === 'training') {
      router.push('/training');
    } else {
      router.push('/');
    }
  };
  
  return (
    <>
      <Header />
      <main className="max-w-7xl mx-auto p-4 md:p-8">
        <Tabs value={activeTab} onValueChange={handleTabChange} className="w-full">
           <TabsList className={cn("grid w-full mb-6", isGuest ? "grid-cols-1" : "grid-cols-2")}>
              <TabsTrigger value="dashboard" asChild className={cn(isGuest && 'hidden')}>
                <Link href="/">
                  <Home className="mr-2 h-4 w-4" />
                  Dashboard
                </Link>
              </TabsTrigger>
              <TabsTrigger value="training" asChild>
                <Link href="/training">
                  <Video className="mr-2 h-4 w-4" />
                  Training Videos
                </Link>
              </TabsTrigger>
          </TabsList>
            <TabsContent value="dashboard">
                <div className={cn("grid grid-cols-1 gap-8", !isGuest && "lg:grid-cols-3")}>
                  {!isGuest && <OnboardingSection />}
                  <TrackerSection />
                </div>
                {!isGuest && (
                  <footer className="mt-8 pt-4 border-t text-sm text-muted-foreground text-center">
                    <p>App ID: <span className="font-mono text-xs text-secondary">warehouse-wizard</span></p>
                    <p className="mt-2 text-xs">Use the "View Details" button to access the sign-off sheet for each starter. Your logged-in trainer name will be used for sign-off. Completed modules can be individually reset via the details view.</p>
                  </footer>
                )}
            </TabsContent>
        </Tabs>
      </main>
      <SignatureModal />
      <FinalSignOffModal />
      <DeleteStarterModal />
      <CompletedStarterDetailsModal />
      <AdditionalTrainingModal />
      <EditStarterModal />
      <GuestNameModal />
    </>
  );
}
