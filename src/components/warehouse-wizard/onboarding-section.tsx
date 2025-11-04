
'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { NewStarterForm } from './new-starter-form';
import { AiTrainingSuggester } from './ai-training-suggester';
import { Separator } from '../ui/separator';
import { BulkAddStarters } from './bulk-add-starters';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '../ui/tabs';
import { AddTrainerForm } from './add-trainer-form';
import { useApp } from '@/app/contexts/app-provider';
import { UserPlus, BookCopy, PlusCircle } from 'lucide-react';
import { TrainingManagement } from './training-management';
import { useIsMobile } from '@/hooks/use-mobile';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle, SheetTrigger } from '../ui/sheet';
import { Button } from '../ui/button';

function OnboardingContent() {
  const { trainerName } = useApp();
  const mainTrainers = ["Bharat", "Laura", "Tatjana", "Tom"];
  const isMainTrainer = trainerName && mainTrainers.includes(trainerName);

  return (
     <Tabs defaultValue="add-starter">
        <TabsList className="w-full justify-start rounded-none bg-transparent p-0 grid grid-cols-2">
            <TabsTrigger value="add-starter" className="flex-1 rounded-none border-r data-[state=active]:bg-background data-[state=active]:shadow-none">Add Starter</TabsTrigger>
            {isMainTrainer && (
                <TabsTrigger value="manage" className="flex-1 rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none">
                Manage
                </TabsTrigger>
            )}
        </TabsList>
        <TabsContent value="add-starter" className="p-4">
          <div className="space-y-6">
              <NewStarterForm />
              <Separator />
              <BulkAddStarters />
          </div>
        </TabsContent>
        {isMainTrainer && (
        <TabsContent value="manage" className="p-0">
            <Tabs defaultValue="add-trainer" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="add-trainer"><UserPlus className="mr-2 h-4 w-4" /> Trainers</TabsTrigger>
                    <TabsTrigger value="manage-training"><BookCopy className="mr-2 h-4 w-4" /> Training</TabsTrigger>
                </TabsList>
                <TabsContent value="add-trainer">
                        <div className="p-4">
                        <AddTrainerForm />
                    </div>
                </TabsContent>
                <TabsContent value="manage-training">
                    <div className="p-4">
                        <TrainingManagement />
                    </div>
                </TabsContent>
            </Tabs>
        </TabsContent>
        )}
      </Tabs>
  )
}


export function OnboardingSection() {
  const isMobile = useIsMobile();

  if (isMobile) {
    return (
      <Sheet>
        <SheetTrigger asChild>
          <Button className="fixed bottom-4 right-4 h-14 w-14 rounded-full shadow-lg z-20">
            <PlusCircle className="h-6 w-6" />
            <span className="sr-only">Add Starter or Manage</span>
          </Button>
        </SheetTrigger>
        <SheetContent side="bottom" className="h-[90vh] p-0">
          <OnboardingContent />
        </SheetContent>
      </Sheet>
    )
  }


  return (
    <div className="lg:col-span-1 space-y-8">
      <Card className="shadow-lg">
        <CardContent className='p-0'>
          <OnboardingContent />
        </CardContent>
      </Card>
      <Card className="shadow-lg">
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-xl font-semibold">
            AI Compliance Oracle
          </CardTitle>
        </CardHeader>
        <CardContent>
          <AiTrainingSuggester />
        </CardContent>
      </Card>
    </div>
  );
}
