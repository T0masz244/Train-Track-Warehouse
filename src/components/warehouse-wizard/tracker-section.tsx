'use client';
import {
  Card,
  CardContent,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { StartersList } from './starters-list';
import { useApp } from '@/app/contexts/app-provider';
import { cn } from '@/lib/utils';

export function TrackerSection() {
  const { trainerName } = useApp();
  const isGuest = trainerName?.startsWith('Guest');
  
  return (
    <div className={cn(isGuest ? "col-span-full" : "lg:col-span-2")}>
      <Card className="shadow-lg">
        <CardHeader className="bg-muted/30">
          <CardTitle className="text-xl font-semibold">
            {isGuest ? 'Completed Starters' : 'New Starter Training Matrix'}
          </CardTitle>
        </CardHeader>
        <CardContent>
          <StartersList />
        </CardContent>
      </Card>
    </div>
  );
}
