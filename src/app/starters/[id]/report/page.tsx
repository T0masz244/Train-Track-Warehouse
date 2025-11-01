'use client';
import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import { getRenewalStatus, formatDate } from '@/lib/utils';
import { Printer, ArrowLeft, History } from 'lucide-react';
import Link from 'next/link';
import { useParams } from 'next/navigation';
import React from 'react';
import { format } from 'date-fns';
import { TRAINING_MODULES_MAP } from '@/lib/data';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';


export default function ReportPage() {
  const { id } = useParams();
  const { starters, trainerName } = useApp();
  const starter = starters.find((s) => s.id === id);
  const isGuest = trainerName?.startsWith('Guest') || !trainerName;

  if (!starter) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen text-center">
        <h1 className="text-2xl font-bold mb-4">Starter Not Found</h1>
        <p className="text-muted-foreground mb-6">The requested starter could not be found. Please return to the tracker and try again.</p>
        <Button asChild>
            <Link href="/">
                <ArrowLeft className="mr-2 h-4 w-4" />
                Return to Tracker
            </Link>
        </Button>
      </div>
    );
  }
  
  const allTrainingsComplete = Object.values(starter.trainings).every(t => t?.completed);

  const modulesToDisplay = Object.keys(starter.trainings).filter(moduleName => {
    return !!starter.trainings[moduleName]?.completed;
  });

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
            Warehouse Training Completion Report
          </h1>
        </header>

        <section className="mb-8 grid grid-cols-2 gap-x-8">
            <div>
                <h2 className="text-xl font-semibold text-primary mb-4">
                    Starter Information
                </h2>
                <div className="grid grid-cols-2 gap-x-8 gap-y-2 text-sm">
                    <div><strong>Full Name:</strong></div><div>{starter.name}</div>
                    <div><strong>Employee ID:</strong></div><div>{starter.employeeId}</div>
                    <div><strong>Start Date:</strong></div><div>{formatDate(starter.startDate)}</div>
                    <div><strong>Department:</strong></div><div>{starter.department || 'N/A'}</div>
                    <div><strong>Completion Status:</strong></div><div className="font-bold text-primary">{allTrainingsComplete ? "100% Complete" : "In Progress"}</div>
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
                  <th className="px-3 py-2 text-center">Trainer</th>
                  <th className="px-3 py-2 text-center w-2/5">Starter Signature</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {modulesToDisplay.map((moduleName) => {
                  const t = starter.trainings[moduleName];
                  if (!t) return null; // Should not happen, but a good guard
                  const renewalInfo = getRenewalStatus(t.renewalDate);
                  const hasResetHistory = t.resetHistory && t.resetHistory.length > 0 && !isGuest;
                  return (
                    <React.Fragment key={moduleName}>
                      <tr>
                        <td className="px-3 py-2 font-medium">{moduleName}</td>
                        <td className="px-3 py-2 text-center font-mono text-xs">{formatDate(t.completedDate)}</td>
                        <td className={`px-3 py-2 text-center font-mono text-xs ${renewalInfo?.class}`}>{formatDate(t.renewalDate)}</td>
                        <td className="px-3 py-2 text-center text-xs">{t.signedBy || 'N/A'}</td>
                        <td className="px-3 py-2 text-center">
                          {t.starterSignature ? (
                            <img
                              src={t.starterSignature}
                              alt="Signature"
                              className="h-10 w-full object-contain"
                            />
                          ) : 'N/A'}
                        </td>
                      </tr>
                      {hasResetHistory && (
                        <tr>
                            <td colSpan={5} className="p-0 bg-amber-50 dark:bg-amber-900/20">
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
                                                  <li key={index} className="flex items-start gap-4 justify-between">
                                                      <span>
                                                          Reset on <span className="font-semibold">{formatDate(entry.resetDate)}</span> by <span className="font-semibold">{entry.resetBy}</span>. (Previously completed: {formatDate(entry.previousCompletedDate)})
                                                      </span>
                                                      {entry.previousStarterSignature && (
                                                          <div className="text-right">
                                                              <p className="font-semibold text-xs">Previous Signature:</p>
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
            {modulesToDisplay.length === 0 && (
                <div className="p-4 text-center text-muted-foreground">
                    No completed training modules to display for this report.
                </div>
            )}
          </div>
        </section>
        
        <footer className="mt-12 pt-4 border-t text-center text-xs text-muted-foreground">
            Generated by Warehouse Wizard on {format(new Date(), 'dd/MM/yyyy')}.
        </footer>
      </div>
    </div>
  );
}
