'use client';
import { TRAINING_MODULES, TRAINING_MODULES_MAP } from '@/lib/data';
import type { Starter } from '@/lib/types';
import { Button } from '../ui/button';
import { TableCell, TableRow } from '../ui/table';
import { ExternalLink, ShieldCheck, XCircle, Award } from 'lucide-react';
import React from 'react';
import { useApp } from '@/app/contexts/app-provider';
import { useToast } from '@/hooks/use-toast';
import { getRenewalStatus, formatDate } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';

export function calculateCompletion(starter: Starter) {
  if (!starter.trainings || Object.keys(starter.trainings).length === 0) return 0;
  const completedCount = Object.values(starter.trainings).filter(
    (t) => t.completed
  ).length;
  const totalCount = Object.keys(starter.trainings).length;
  return Math.round((completedCount / totalCount) * 100);
}

export function TrainingDetails({ starter }: { starter: Starter }) {
    const { openSignatureModal, updateTraining, trainerName, openFinalSignOffModal } = useApp();
    const { toast } = useToast();
    const completionPercentage = calculateCompletion(starter);
    const isComplete = completionPercentage === 100;

    const handleReset = (moduleName: string) => {
        if (!trainerName) return;
        
        const newTrainingState = {
            completed: false,
            signedBy: null,
            completedDate: null,
            starterSignature: null,
            renewalDate: null,
        };
        updateTraining(starter.id, moduleName, newTrainingState);
        toast({
            title: 'Training Reset',
            description: `"${moduleName}" for ${starter.name} has been reset.`,
        });
    }

    const modulesToDisplay = Object.keys(starter.trainings);


  return (
    <TableRow>
      <TableCell colSpan={4} className="p-0 bg-secondary/5 dark:bg-secondary/20">
        <div className="p-4 space-y-4">
          <div className="flex justify-between items-start">
            <div>
                 <h4 className="text-base font-semibold text-foreground mb-1">
                    Training Details for {starter.name}
                </h4>
                {!trainerName && (
                    <p className="text-xs text-destructive font-semibold">
                        **You must be logged in as a trainer to sign off training modules.**
                    </p>
                )}
            </div>
            {isComplete && starter.finalSignOff && (
                 <Card className="bg-primary/10 border-primary/50">
                    <CardHeader className="p-3">
                        <CardTitle className="text-sm flex items-center">
                            <Award className="w-4 h-4 mr-2 text-primary"/>
                            Completion Approved
                        </CardTitle>
                    </CardHeader>
                    <CardContent className="p-3 pt-0 text-xs text-left">
                        <p><strong>Trainer:</strong> {starter.finalSignOff.trainerName}</p>
                        <p><strong>Date:</strong> {formatDate(starter.finalSignOff.date)}</p>
                        <img src={starter.finalSignOff.trainerSignature} alt="Trainer Signature" className="mt-2 rounded-sm border bg-white h-10 w-24 object-contain" />
                    </CardContent>
                </Card>
            )}
          </div>
          
          <div className="border rounded-lg overflow-hidden">
            <table className="w-full text-sm">
                <thead className='bg-muted/50'>
                    <tr className="text-xs text-muted-foreground uppercase">
                        <th className="px-3 py-2 text-left w-2/5">Training Task</th>
                        <th className="px-3 py-2 text-center">Date Completed</th>
                        <th className="px-3 py-2 text-center">Renewal Date</th>
                        <th className="px-3 py-2 text-center w-1/4">Starter Signature</th>
                        <th className="px-3 py-2 text-center">Trainer</th>
                        <th className="px-3 py-2 text-center">Action</th>
                    </tr>
                </thead>
                <tbody className='divide-y divide-border bg-card'>
                    {modulesToDisplay.map((moduleName) => {
                        const training = starter.trainings?.[moduleName];
                        if (!training) return null;

                        const allModulesMap = { ...TRAINING_MODULES_MAP }; // Extend this if additional modules are in a different map
                        const moduleInfo = allModulesMap[moduleName];
                        
                        let renewalDateDisplay = 'N/A';
                        let renewalClass = '';
                        if (training.completed && training.renewalDate) {
                            const status = getRenewalStatus(training.renewalDate);
                            renewalDateDisplay = formatDate(training.renewalDate);
                            if (status) {
                                renewalClass = status.class;
                                if (status.status !== 'Active') {
                                    renewalDateDisplay += ` (${status.status})`;
                                }
                            }
                        }

                        return (
                            <tr key={moduleName} className={training.completed ? 'bg-complete' : ''}>
                                <td className="px-3 py-2 font-medium">
                                    {moduleInfo?.pdfUrl ? (
                                        <a href={moduleInfo.pdfUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center text-primary hover:underline">
                                            {moduleName}
                                            <ExternalLink className="ml-2 h-3 w-3" />
                                        </a>
                                    ) : (
                                        moduleName
                                    )}
                                </td>
                                <td className="px-3 py-2 text-center font-mono text-xs">{formatDate(training.completedDate)}</td>
                                <td className={`px-3 py-2 text-center text-xs font-mono rounded-sm ${renewalClass}`}>{renewalDateDisplay}</td>
                                
                                <td className="px-3 py-2 text-center">
                                    {training.completed ? (
                                        <div className="flex flex-col items-center gap-1">
                                            <img src={training.starterSignature!} alt="Starter Signature" className="h-8 w-24 object-contain border bg-background rounded-sm" />
                                        </div>
                                    ) : 'N/A'}
                                </td>
                                <td className="px-3 py-2 text-center text-xs">{training.signedBy || 'N_A'}</td>

                                <td className="px-3 py-2 text-center">
                                    {training.completed ? (
                                        <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleReset(moduleName)} disabled={!trainerName}>
                                            <XCircle className="mr-1 h-3 w-3"/>
                                            Reset
                                        </Button>
                                    ) : (
                                        <Button variant="outline" size="sm" className="h-auto px-2 py-1 text-xs" onClick={() => openSignatureModal(starter.id, moduleName)} disabled={!trainerName}>
                                            <ShieldCheck className="mr-1 h-3 w-3"/>
                                            Sign Off
                                        </Button>
                                    )}
                                </td>
                            </tr>
                        )
                    })}
                </tbody>
            </table>
          </div>
        </div>
      </TableCell>
    </TableRow>
  );
}
