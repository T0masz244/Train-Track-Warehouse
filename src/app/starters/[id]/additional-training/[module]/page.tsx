'use client';
import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { ADDITIONAL_TRAINING_MODULES_MAP } from '@/lib/data';
import { ArrowLeft, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import React, { useMemo, useState } from 'react';

export default function AdditionalTrainingModulePage() {
  const { id, module: encodedModule } = useParams();
  const moduleName = decodeURIComponent(encodedModule as string);
  
  const { starters, openSignatureModal } = useApp();
  const router = useRouter();

  const starter = starters.find((s) => s.id === id);
  const moduleInfo = ADDITIONAL_TRAINING_MODULES_MAP[moduleName];

  const [completedTasks, setCompletedTasks] = useState<string[]>([]);

  const allTasksCompleted = useMemo(() => {
    if (!moduleInfo) return false;
    return moduleInfo.tasks.every(task => completedTasks.includes(task));
  }, [moduleInfo, completedTasks]);

  if (!starter || !moduleInfo) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <h1 className="text-2xl font-bold mb-4">Training Module Not Found</h1>
        <p className="text-muted-foreground mb-6">The requested module or starter could not be found. Please return and try again.</p>
        <Button asChild>
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return to Tracker
            </Link>
        </Button>
      </div>
    );
  }

  const handleCheckboxChange = (task: string, checked: boolean) => {
    if (checked) {
        setCompletedTasks(prev => [...prev, task]);
    } else {
        setCompletedTasks(prev => prev.filter(t => t !== task));
    }
  };

  const handleFinalSignOff = () => {
    // This will now open the signature modal for the main module,
    // which will handle adding it to the starter's record upon completion.
    openSignatureModal(starter.id, moduleName);
    // We expect the signature modal logic to handle navigation or state update
    // that removes this page from view, or we can navigate away after success.
    // For now, we'll let the signature modal do its job. The user will be on the main page after.
    router.push('/');
  }

  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8">
       <div className="mb-8 flex justify-between items-center">
            <Button asChild variant="outline">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Tracker
                </Link>
            </Button>
            <div className='text-right'>
                <h1 className="text-3xl font-bold text-foreground">
                    {moduleName}
                </h1>
                <p className="text-muted-foreground">for {starter.name}</p>
            </div>
        </div>

      <div className="border rounded-lg p-6 bg-card">
        <h2 className="text-xl font-semibold text-primary mb-4">
            Task Checklist
        </h2>
        <p className="text-sm text-muted-foreground mb-6">
            Tick all tasks to confirm completion. A final trainer sign-off is required to add this skill to the starter's record.
        </p>

        <div className="space-y-4">
            {moduleInfo.tasks.map((task, index) => {
                const isCompleted = completedTasks.includes(task);
                return (
                    <div key={index} className="flex items-center space-x-3 p-3 rounded-md bg-muted/50">
                        <Checkbox 
                            id={`task-${index}`}
                            checked={isCompleted}
                            onCheckedChange={(checked) => handleCheckboxChange(task, !!checked)}
                        />
                        <Label htmlFor={`task-${index}`} className={`flex-1 ${isCompleted ? 'text-muted-foreground' : ''}`}>
                            {task}
                        </Label>
                    </div>
                );
            })}
        </div>

        <div className="mt-8 pt-6 border-t">
            <Button
                onClick={handleFinalSignOff}
                disabled={!allTasksCompleted}
                className="w-full"
                size="lg"
            >
                <ShieldCheck className="mr-2 h-5 w-5" />
                Sign Off & Complete Module
            </Button>
            {!allTasksCompleted && (
                <p className="text-center text-sm text-muted-foreground mt-2">
                    All tasks must be ticked before the final sign-off.
                </p>
            )}
        </div>

      </div>
    </div>
  );
}
