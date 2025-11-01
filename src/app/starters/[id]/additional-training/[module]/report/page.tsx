'use client';
import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import { formatDate } from '@/lib/utils';
import { Printer, ArrowLeft, History } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React from 'react';
import { format } from 'date-fns';
import { ADDITIONAL_TRAINING_MODULES_MAP } from '@/lib/data';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

export default function AdditionalTrainingReportPage() {
  const { id, module: encodedModule } = useParams();
  const moduleName = decodeURIComponent(encodedModule as string);
  const { starters, trainerName } = useApp();
  const isGuest = trainerName?.startsWith('Guest') || !trainerName;
  
  const starter = starters.find((s) => s.id === id);
  const moduleInfo = ADDITIONAL_TRAINING_MODULES_MAP[moduleName];
  const trainingRecord = starter?.trainings[moduleName];

  if (!starter || !moduleInfo || !trainingRecord?.completed) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center p-4">
        <h1 className="text-2xl font-bold mb-4">Report Not Available</h1>
        <p className="text-muted-foreground mb-6">The report could not be generated. The starter may not have completed this training module.</p>
        <Button asChild>
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return to Tracker
            </Link>
        </Button>
      </div>
    );
  }

  const hasResetHistory = trainingRecord.resetHistory && trainingRecord.resetHistory.length > 0 && !isGuest;


  return (
    <div className="max-w-4xl mx-auto p-4 sm:p-8 bg-card text-card-foreground">
        <div className="no-print mb-8 flex justify-between items-center">
            <Button asChild variant="outline">
                <Link href="/">
                    <ArrowLeft className="mr-2 h-4 w-4" />
                    Back to Tracker
                </Link>
            </Button>
            <h2 className="text-lg font-semibold">Print Preview</h2>
            <Button onClick={() => window.print()}>
                <Printer className="mr-2 h-4 w-4" />
                Save Report
            </Button>
        </div>

      <div id="pdf-report" className="p-4 sm:p-6 border rounded-lg">
        <header className="mb-8 pb-4 border-b-2 border-primary">
          <h1 className="text-3xl font-bold text-foreground">
            Additional Skill Completion Report
          </h1>
          <p className="text-lg text-muted-foreground">{moduleName}</p>
        </header>

        <section className="mb-8 grid grid-cols-2 gap-x-8">
            <div>
                <h2 className="text-xl font-semibold text-primary mb-4">
                    Starter Information
                </h2>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div><strong>Full Name:</strong></div><div>{starter.name}</div>
                    <div><strong>Employee ID:</strong></div><div>{starter.employeeId}</div>
                    <div><strong>Completion Date:</strong></div><div>{formatDate(trainingRecord.completedDate)}</div>
                </div>
            </div>
             <div>
                <h2 className="text-xl font-semibold text-primary mb-4">
                    Signatures
                </h2>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div><strong>Starter:</strong></div>
                    <div>
                        {trainingRecord.starterSignature && (
                          <img
                              src={trainingRecord.starterSignature}
                              alt="Starter Signature"
                              className="h-16 object-contain border bg-white rounded-sm p-1"
                          />
                        )}
                    </div>
                    <div><strong>Trainer:</strong></div>
                    <div>
                        <p className='mb-1'>{trainingRecord.signedBy}</p>
                        {trainingRecord.trainerSignature && (
                          <img
                              src={trainingRecord.trainerSignature}
                              alt="Trainer Signature"
                              className="h-16 object-contain border bg-white rounded-sm p-1"
                          />
                        )}
                    </div>
                </div>
            </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-primary mb-4">
            Completed Task Checklist
          </h2>
          <div className="border rounded-lg overflow-hidden">
            <ul className="divide-y divide-border text-sm">
              {moduleInfo.tasks.map((task, index) => (
                <li key={index} className="px-4 py-3 bg-muted/30">
                  {task}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {hasResetHistory && (
          <section className="mt-8">
             <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="item-1" className="border-b-0">
                    <AccordionTrigger className="text-xl font-semibold text-primary mb-4 hover:no-underline p-0">
                        Training Reset History
                    </AccordionTrigger>
                    <AccordionContent>
                        <div className="border rounded-lg p-4 bg-amber-50 dark:bg-amber-900/20">
                             <ul className="list-disc pl-5 space-y-2 text-sm text-amber-900 dark:text-amber-200">
                                {trainingRecord.resetHistory?.map((entry, index) => (
                                    <li key={index} className="flex items-start gap-4 justify-between">
                                        <span>
                                            Reset on <span className="font-semibold">{formatDate(entry.resetDate)}</span> by <span className="font-semibold">{entry.resetBy}</span>. (Previously completed: {formatDate(entry.previousCompletedDate)})
                                        </span>
                                        {entry.previousStarterSignature && (
                                            <div className="text-right">
                                                <p className="font-semibold text-xs text-amber-800 dark:text-amber-100">Previous Signature:</p>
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
                        </div>
                    </AccordionContent>
                </AccordionItem>
            </Accordion>
          </section>
        )}
        
        <footer className="mt-12 pt-4 border-t text-center text-xs text-muted-foreground">
            Generated by Warehouse Wizard on {format(new Date(), 'dd/MM/yyyy')}.
        </footer>
      </div>
    </div>
  );
}
