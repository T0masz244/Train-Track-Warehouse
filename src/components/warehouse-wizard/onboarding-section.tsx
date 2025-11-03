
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
import { UserPlus, BookCopy } from 'lucide-react';
import { TrainingManagement } from './training-management';

export function OnboardingSection() {
  const { trainerName } = useApp();
  const mainTrainers = ["Bharat", "Laura", "Tatjana", "Tom"];
  const isMainTrainer = trainerName && mainTrainers.includes(trainerName);

  return (
    <div className="lg:col-span-1 space-y-8">
      <Card className="shadow-lg">
        <Tabs defaultValue="add-starter">
          <CardHeader className="bg-muted/30 p-0 border-b">
            <TabsList className="w-full justify-start rounded-none bg-transparent p-0 grid grid-cols-2">
              <TabsTrigger value="add-starter" className="flex-1 rounded-none border-r data-[state=active]:bg-background data-[state=active]:shadow-none">Add Starter</TabsTrigger>
              {isMainTrainer ? (
                 <TabsTrigger value="manage" className="flex-1 rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none">
                    Manage
                </TabsTrigger>
              ) : <div />}
            </TabsList>
          </CardHeader>
          <TabsContent value="add-starter">
            <CardContent className="space-y-6 pt-6">
              <NewStarterForm />
              <Separator />
              <BulkAddStarters />
            </CardContent>
          </TabsContent>
          {isMainTrainer && (
            <TabsContent value="manage">
                <Tabs defaultValue="add-trainer" className="w-full">
                    <TabsList className="grid w-full grid-cols-2">
                        <TabsTrigger value="add-trainer"><UserPlus className="mr-2 h-4 w-4" /> Trainers</TabsTrigger>
                        <TabsTrigger value="manage-training"><BookCopy className="mr-2 h-4 w-4" /> Training</TabsTrigger>
                    </TabsList>
                    <TabsContent value="add-trainer">
                         <CardContent className="pt-6">
                            <AddTrainerForm />
                        </CardContent>
                    </TabsContent>
                    <TabsContent value="manage-training">
                        <CardContent className="pt-6">
                            <TrainingManagement />
                        </CardContent>
                    </TabsContent>
                </Tabs>
            </TabsContent>
          )}
        </Tabs>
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
