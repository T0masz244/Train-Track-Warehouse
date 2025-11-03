
'use client';
import { useApp } from '@/app/contexts/app-provider';
import { ADDITIONAL_TRAINING_MODULES_MAP } from '@/lib/data';
import { Button } from '@/components/ui/button';
import { getRenewalStatus, formatDate } from '@/lib/utils';
import { FileDown, Trash2, XCircle, PlusCircle, Pencil, History } from 'lucide-react';
import Link from 'next/link';
import React from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '../ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { ScrollArea } from '../ui/scroll-area';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '../ui/accordion';

export function CompletedStarterDetailsModal() {
  const { 
    isCompletedDetailsModalOpen, 
    closeCompletedDetailsModal, 
    completedDetailsContext, 
    starters, 
    openDeleteModal, 
    updateTraining, 
    trainerName,
    openAdditionalTrainingModal,
    openEditModal,
    trainingModules
  } = useApp();
  const starter = starters.find((s) => s.id === completedDetailsContext?.starterId);
  const { toast } = useToast();
  const isGuest = trainerName?.startsWith('Guest') || !trainerName;

  if (!starter) {
    return null;
  }

  const handleReset = (moduleName: string) => {
    if (!trainerName || isGuest) {
        toast({
            variant: "destructive",
            title: "Permission Denied",
            description: "You do not have permission to reset training.",
        });
        return;
    }
    
    const newTrainingState = {
        completed: false,
        signedBy: null,
        completedDate: null,
        starterSignature: null,
        renewalDate: null,
        trainerSignature: null,
    };
    updateTraining(starter.id, moduleName, newTrainingState);

    toast({
        title: 'Training Reset',
        description: `"${moduleName}" for ${starter.name} has been reset.`,
    });
    
    closeCompletedDetailsModal();
  }

  const handleDelete = () => {
    closeCompletedDetailsModal();
    openDeleteModal(starter.id);
  }

  const handleAddTraining = () => {
    openAdditionalTrainingModal(starter.id);
  };
  
  const handleEdit = () => {
    openEditModal(starter.id);
  }
  
  const starterTrainingModules = Object.keys(starter.trainings)
    .filter(moduleName => starter.trainings[moduleName]?.completed)
    .sort((a, b) => a.localeCompare(b));


  return (
    <Dialog open={isCompletedDetailsModalOpen} onOpenChange={(open) => !open && closeCompletedDetailsModal()}>
      <DialogContent className="max-w-4xl">
        <DialogHeader>
          <DialogTitle className="text-2xl">Completed Training Details</DialogTitle>
          <DialogDescription>
            Viewing training history for <span className="font-semibold text-primary">{starter.name}</span>.
          </DialogDescription>
        </DialogHeader>
        
        <ScrollArea className="max-h-[60vh] pr-6">
            <div className="space-y-6 my-4">
                <section className="grid grid-cols-1 md:grid-cols-2 gap-x-8">
                    <div>
                        <h2 className="text-xl font-semibold text-primary mb-4">
                            Starter Information
                        </h2>
                        <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                            <div><strong>Full Name:</strong></div><div>{starter.name}</div>
                            {!isGuest && <><div><strong>Employee ID:</strong></div><div>{starter.employeeId}</div></>}
                            <div><strong>Start Date:</strong></div><div>{formatDate(starter.startDate)}</div>
                            <div><strong>Agency:</strong></div><div>{starter.agency || 'N/A'}</div>
                            <div><strong>Department:</strong></div><div>{starter.department || 'N/A'}</div>
                        </div>
                    </div>
                    {starter.finalSignOff && (
                         <div>
                            <h2 className="text-xl font-semibold text-primary mb-4">
                                Final Trainer Approval
                            </h2>
                             <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                                <div><strong>Sign-off Date:</strong></div><div>{formatDate(starter.finalSignOff.date)}</div>
                                <div><strong>Trainer:</strong></div><div>{starter.finalSignOff.trainerName}</div>
                                <div><strong>Signature:</strong></div>
                                <div>
                                    <img
                                        src={starter.finalSignOff.trainerSignature}
                                        alt="Trainer Signature"
                                        className="h-12 object-contain border bg-white rounded-sm"
                                    />
                                </div>
                            </div>
                        </div>
                    )}
                </section>
                <section>
                  <h2 className="text-xl font-semibold text-primary mb-4">
                    Training Sign-Off Details
                  </h2>
                  <div className="border rounded-lg overflow-hidden">
                    <table className="w-full text-sm">
                      <thead className="bg-muted">
                        <tr className="text-xs text-muted-foreground uppercase">
                          <th className="px-3 py-2 text-left w-2/5">Task</th>
                          <th className="px-3 py-2 text-center">Date</th>
                          <th className="px-3 py-2 text-center">Renewal</th>
                          <th className="px-3 py-2 text-center">Action</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-border">
                        {starterTrainingModules.map((moduleName) => {
                          const t = starter.trainings[moduleName];
                          if (!t?.completed) return null;

                          const renewalInfo = getRenewalStatus(t.renewalDate);
                          const isAdditional = !!ADDITIONAL_TRAINING_MODULES_MAP[moduleName];
                          const hasResetHistory = t.resetHistory && t.resetHistory.length > 0 && !isGuest;

                          return (
                            <React.Fragment key={moduleName}>
                            <tr className="bg-complete">
                              <td className="px-3 py-2 font-medium">{moduleName}</td>
                              <td className="px-3 py-2 text-center font-mono text-xs">{formatDate(t.completedDate)}</td>
                              <td className={`px-3 py-2 text-center font-mono text-xs ${renewalInfo?.class}`}>{formatDate(t.renewalDate)}</td>
                               <td className="px-3 py-2 text-center">
                                    <div className="flex justify-center items-center gap-2">
                                        {isAdditional && (
                                             <Button variant="secondary" size="sm" asChild className="h-auto px-2 py-1 text-xs">
                                                <Link href={`/starters/${starter.id}/additional-training/${encodeURIComponent(moduleName)}/report`}>
                                                    <FileDown className="mr-1 h-3 w-3"/>
                                                    PDF
                                                </Link>
                                            </Button>
                                        )}
                                        {!isGuest && (
                                            <Button variant="ghost" size="sm" className="h-auto px-2 py-1 text-xs text-destructive hover:bg-destructive/10 hover:text-destructive" onClick={() => handleReset(moduleName)} disabled={!trainerName || isGuest}>
                                                <XCircle className="mr-1 h-3 w-3"/>
                                                Reset
                                            </Button>
                                        )}
                                    </div>
                               </td>
                            </tr>
                            {hasResetHistory && (
                                <tr>
                                    <td colSpan={4} className="p-0 bg-amber-50 dark:bg-amber-900/20">
                                         <Accordion type="single" collapsible className="w-full">
                                            <AccordionItem value="item-1" className="border-b-0">
                                                <AccordionTrigger className="px-3 py-1 text-xs text-amber-800 dark:text-amber-300 hover:no-underline">
                                                    <div className="flex items-center gap-2">
                                                        <History className="h-4 w-4"/> 
                                                        View Reset History ({t.resetHistory?.length})
                                                    </div>
                                                </AccordionTrigger>
                                                <AccordionContent className="px-3 pb-2">
                                                    <ul className="list-disc pl-5 space-y-2 text-xs text-muted-foreground">
                                                        {t.resetHistory?.map((entry, index) => (
                                                            <li key={index} className="flex items-start gap-4">
                                                                <span>
                                                                    Reset on <span className="font-semibold">{formatDate(entry.resetDate)}</span> by <span className="font-semibold">{entry.resetBy}</span>. (Previously completed: {formatDate(entry.previousCompletedDate)})
                                                                </span>
                                                                {entry.previousStarterSignature && (
                                                                    <div className="flex-shrink-0">
                                                                        <img
                                                                            src={entry.previousStarterSignature}
                                                                            alt="Previous Signature"
                                                                            className="h-10 object-contain border bg-white rounded-sm"
                                                                        />
                                                                    </div>
                                                                )}
                                                            </li>
                                                        ))}
                                                    </ul>
                                                </AccordionContent>
                                            </AccordionItem>
                                        </Accordion>
                                    </td>
                                </tr>
                            )}
                            </React.Fragment>
                          );
                        })}
                      </tbody>
                    </table>
                     {starterTrainingModules.length === 0 && (
                        <p className="p-4 text-center text-sm text-muted-foreground">This starter has not completed any training modules.</p>
                    )}
                  </div>
                </section>
            </div>
        </ScrollArea>
        
        <DialogFooter className="gap-2 sm:justify-between pt-4">
            <div>
              {!isGuest && (
                <Button variant="destructive" onClick={handleDelete} disabled={!trainerName}>
                    <Trash2 className="mr-2 h-4 w-4"/>
                    Delete Starter
                </Button>
              )}
            </div>
            <div className="flex gap-2">
              <Button variant="outline" onClick={handleAddTraining}>
                  <PlusCircle className="mr-2 h-4 w-4"/>
                  Additional Training
              </Button>
              {!isGuest && (
                <>
                  <Button variant="outline" onClick={handleEdit} disabled={!trainerName}>
                      <Pencil className="mr-2 h-4 w-4"/>
                      Edit Starter
                  </Button>
                  <Button variant="secondary" asChild>
                      <Link href={`/starters/${starter.id}/report`}>
                          <FileDown className="mr-2 h-4 w-4"/>
                          Main Report
                      </Link>
                  </Button>
                </>
              )}
            </div>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
