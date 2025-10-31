'use client';
import { suggestMandatoryTraining, SuggestMandatoryTrainingOutput } from '@/ai/flows/suggest-mandatory-training';
import { DEPARTMENTS, JOB_ROLES } from '@/lib/data';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Button } from '../ui/button';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import React, { useState, useTransition } from 'react';
import { Lightbulb, Loader, ServerCrash, TriangleAlert } from 'lucide-react';
import { Card, CardContent } from '../ui/card';
import { useToast } from '@/hooks/use-toast';

export function AiTrainingSuggester() {
  const [department, setDepartment] = useState('');
  const [jobRole, setJobRole] = useState('');
  const [isPending, startTransition] = useTransition();
  const [result, setResult] = useState<SuggestMandatoryTrainingOutput | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const handleSubmit = () => {
    if (!department || !jobRole) {
      toast({
        variant: 'destructive',
        title: 'Missing Information',
        description: 'Please select both a department and a job role.',
      });
      return;
    }
    setError(null);
    setResult(null);
    startTransition(async () => {
      try {
        const res = await suggestMandatoryTraining({ department, jobRole });
        setResult(res);
      } catch (e) {
        console.error(e);
        setError('An unexpected error occurred while contacting the AI. Please try again later.');
      }
    });
  };

  return (
    <div className="space-y-6">
       <p className="text-sm text-muted-foreground">
        Select a new starter's role to get AI-powered suggestions for critical compliance training.
      </p>
      <div className="space-y-4">
        <div className="space-y-2">
          <Label htmlFor="department-select">Department</Label>
          <Select value={department} onValueChange={setDepartment}>
            <SelectTrigger id="department-select">
              <SelectValue placeholder="Select a department" />
            </SelectTrigger>
            <SelectContent>
              {DEPARTMENTS.map((dept) => (
                <SelectItem key={dept} value={dept}>
                  {dept}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-2">
          <Label htmlFor="jobrole-select">Job Role</Label>
          <Select value={jobRole} onValueChange={setJobRole}>
            <SelectTrigger id="jobrole-select">
              <SelectValue placeholder="Select a job role" />
            </SelectTrigger>
            <SelectContent>
              {JOB_ROLES.map((role) => (
                <SelectItem key={role} value={role}>
                  {role}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>
      <Button onClick={handleSubmit} disabled={isPending} className="w-full">
        {isPending ? (
          <Loader className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <Lightbulb className="mr-2 h-4 w-4" />
        )}
        Get AI Suggestions
      </Button>

      {isPending && (
         <div className="text-center text-muted-foreground flex items-center justify-center pt-4">
            <Loader className="mr-2 h-4 w-4 animate-spin" />
            <span>Consulting the compliance oracle...</span>
        </div>
      )}

      {error && (
        <Alert variant="destructive">
            <ServerCrash className="h-4 w-4" />
            <AlertTitle>Error</AlertTitle>
            <AlertDescription>{error}</AlertDescription>
        </Alert>
      )}

      {result && (
         <Card className="bg-secondary/20 dark:bg-secondary/50">
            <CardContent className="pt-6">
                <Alert>
                    <TriangleAlert className="h-4 w-4" />
                    <AlertTitle>Critical Training Identified</AlertTitle>
                    <AlertDescription className="mt-2 space-y-4">
                        <p className="font-semibold text-foreground">{result.reasoning}</p>
                        <ul className="list-disc pl-5 space-y-1">
                            {result.mandatoryTrainings.map((training) => (
                                <li key={training}>{training}</li>
                            ))}
                        </ul>
                    </AlertDescription>
                </Alert>
            </CardContent>
         </Card>
      )}
    </div>
  );
}
