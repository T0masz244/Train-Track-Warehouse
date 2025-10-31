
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
import { UserPlus } from 'lucide-react';

export function OnboardingSection() {
  const { trainerName } = useApp();
  const mainTrainers = ["Bharat", "Laura", "Tatjana", "Tom"];
  const isMainTrainer = trainerName && mainTrainers.includes(trainerName);

  return (
    <div className="lg:col-span-1 space-y-8">
      <Card className="shadow-lg">
        <Tabs defaultValue="add-starter">
          <CardHeader className="bg-muted/30 p-0 border-b">
            <TabsList className="w-full justify-start rounded-none bg-transparent p-0">
              <TabsTrigger value="add-starter" className="flex-1 rounded-none border-r data-[state=active]:bg-background data-[state=active]:shadow-none">Add Starter</TabsTrigger>
              {isMainTrainer && (
                <TabsTrigger value="add-trainer" className="flex-1 rounded-none data-[state=active]:bg-background data-[state=active]:shadow-none">
                  <UserPlus className="mr-2 h-4 w-4" />
                  Add Trainer
                </TabsTrigger>
              )}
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
            <TabsContent value="add-trainer">
              <CardContent className="pt-6">
                <AddTrainerForm />
              </CardContent>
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
