'use client';

import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import { useToast } from '@/hooks/use-toast';
import { TRAINING_MODULES_MAP } from '@/lib/data';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { FileUp, Loader2, CheckCircle, XCircle, Info } from 'lucide-react';
import React, { useRef, useState } from 'react';
import Papa from 'papaparse';
import { AlertCircle } from 'lucide-react';
import { format, isValid, parse, addDays } from 'date-fns';

type Result = {
  added: number;
  skipped: number;
  errors: number;
  errorDetails: string[];
};

export function BulkAddStarters() {
  const { addStarter, starters, trainerName } = useApp();
  const { toast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Result | null>(null);

  const handleFileSelect = () => {
    if (!trainerName) {
        toast({
            variant: 'destructive',
            title: 'Login Required',
            description: 'You must be bulk upload starters.',
        });
        return;
    }
    fileInputRef.current?.click();
  };

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      setLoading(true);
      setResult(null);
      parseCsv(file);
    }
    // Reset file input to allow re-uploading the same file
    event.target.value = '';
  };

  const parseCsv = (file: File) => {
    Papa.parse(file, {
      header: true,
      skipEmptyLines: true,
      complete: (results) => {
        processData(results.data);
      },
      error: (error) => {
        setLoading(false);
        toast({
          variant: 'destructive',
          title: 'CSV Parsing Error',
          description: error.message,
        });
      },
    });
  };

  const parseDate = (dateStr: string): Date | null => {
    if (!dateStr) return null;
    let parsedDate = parse(dateStr, 'dd/MM/yyyy', new Date());
    if (!isValid(parsedDate)) {
        parsedDate = parse(dateStr, 'yyyy-MM-dd', new Date());
    }
    return isValid(parsedDate) ? parsedDate : null;
  };

  const processData = (data: any[]) => {
    let addedCount = 0;
    let skippedCount = 0;
    let errorCount = 0;
    const errorMessages: string[] = [];

    const placeholderSignature = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=";


    data.forEach((row, index) => {
      const { name, employeeId, startDate: startDateStr, agency, department } = row;
      const rowNum = index + 2;

      if (!name || !employeeId || !startDateStr || !agency) {
        errorCount++;
        errorMessages.push(`Row ${rowNum}: Missing required fields (name, employeeId, startDate, agency).`);
        return;
      }
      
      if (starters.some((s) => s.employeeId === employeeId)) {
        skippedCount++;
        return;
      }

      const parsedStartDate = parseDate(startDateStr);
      if (!parsedStartDate) {
        errorCount++;
        errorMessages.push(`Row ${rowNum}: Invalid startDate format for "${startDateStr}". Please use YYYY-MM-DD or DD/MM/YYYY.`);
        return;
      }
      const formattedStartDate = format(parsedStartDate, 'yyyy-MM-dd');

      const dekitDepartments = ['DEKIT AM', 'DEKIT PM', 'DEKIT NTS'];
      const isDekitStarter = department && dekitDepartments.includes(department);
      
      const requiredModules = Object.keys(TRAINING_MODULES_MAP).filter(moduleName => {
        const module = TRAINING_MODULES_MAP[moduleName];
        return !module.isDekit || (isDekitStarter && module.isDekit);
      });

      const trainings = requiredModules.reduce(
        (acc, moduleName) => {
            const completionDateStr = row[moduleName];
            const completionDate = parseDate(completionDateStr);
            
            if (completionDate) {
                 const { daysToRenew } = TRAINING_MODULES_MAP[moduleName];
                 let renewalDateString: string | null = null;
                 if (daysToRenew && daysToRenew > 0) {
                     const renewalDate = addDays(completionDate, daysToRenew);
                     renewalDateString = format(renewalDate, 'yyyy-MM-dd');
                 }

                acc[moduleName] = {
                    completed: true,
                    signedBy: trainerName,
                    completedDate: format(completionDate, 'yyyy-MM-dd'),
                    starterSignature: placeholderSignature,
                    renewalDate: renewalDateString,
                };
            } else {
                 acc[moduleName] = {
                    completed: false,
                    signedBy: null,
                    completedDate: null,
                    starterSignature: null,
                    renewalDate: null,
                 };
            }
          return acc;
        },
        {} as Record<string, any>
      );
      
      const allRequiredModulesCompleted = requiredModules.every(moduleName => trainings[moduleName]?.completed);
      
      const success = addStarter({
        name,
        employeeId,
        startDate: formattedStartDate,
        trainings: trainings,
        agency,
        department,
        finalSignOff: allRequiredModulesCompleted && trainerName ? {
            date: format(new Date(), 'yyyy-MM-dd'),
            trainerName: trainerName,
            trainerSignature: placeholderSignature,
        } : undefined
      });

      if (success) {
        addedCount++;
      } else {
        errorCount++;
        errorMessages.push(`Row ${rowNum}: Failed to add starter in the app context.`);
      }
    });
    
    setLoading(false);
    setResult({ added: addedCount, skipped: skippedCount, errors: errorCount, errorDetails: errorMessages });

    toast({
      title: 'Bulk Import Complete',
      description: `${addedCount} starter(s) processed, ${skippedCount} skipped, ${errorCount} errors.`,
    });
  };

  return (
    <div className="space-y-4 text-center">
      <p className="text-sm font-medium text-muted-foreground">Or add multiple starters from a CSV file.</p>
      <input
        type="file"
        ref={fileInputRef}
        onChange={handleFileChange}
        accept=".csv"
        className="hidden"
        disabled={loading}
      />
      <Button
        variant="outline"
        onClick={handleFileSelect}
        disabled={loading || !trainerName}
        className="w-full"
      >
        {loading ? (
          <Loader2 className="mr-2 h-4 w-4 animate-spin" />
        ) : (
          <FileUp className="mr-2 h-4 w-4" />
        )}
        {loading ? 'Processing...' : 'Upload CSV File'}
      </Button>
      
      <Alert variant="default" className="text-left bg-blue-50 border-blue-200 dark:bg-blue-900/20 dark:border-blue-700">
        <Info className="h-4 w-4 !text-blue-600 dark:!text-blue-400" />
        <AlertTitle className="text-blue-800 dark:text-blue-300">CSV Format Guide</AlertTitle>
        <AlertDescription className="text-blue-700 dark:text-blue-400 text-xs space-y-1">
          <p><strong>Required columns:</strong> <code>name</code>, <code>employeeId</code>, <code>startDate</code> (in YYYY-MM-DD or DD/MM/YYYY), <code>agency</code>, <code>department</code>.</p>
          <p><strong>Optional training columns:</strong> Add a column for each training module (e.g., <code>"Fire Training"</code>). Use <code>dd/mm/yyyy</code> or <code>yyyy-MM-dd</code> for completion dates. If a module date is omitted, it will be added as incomplete.</p>
          <p>Starters will be marked as fully completed if all relevant modules have valid dates.</p>
        </AlertDescription>
      </Alert>

      {result && (
        <div className="space-y-2 text-left">
            {result.added > 0 && (
                <Alert variant="default" className="bg-green-50 border-green-200 dark:bg-green-900/20 dark:border-green-700">
                    <CheckCircle className="h-4 w-4 !text-green-600 dark:!text-green-400" />
                    <AlertTitle className="text-green-800 dark:text-green-300">Successfully Processed</AlertTitle>
                    <AlertDescription className="text-green-700 dark:text-green-400">
                        {result.added} new starter(s) were added or updated.
                    </AlertDescription>
                </Alert>
            )}
            {result.skipped > 0 && (
                 <Alert variant="default" className="bg-yellow-50 border-yellow-200 dark:bg-yellow-900/20 dark:border-yellow-700">
                    <AlertCircle className="h-4 w-4 !text-yellow-600 dark:!text-yellow-400" />
                    <AlertTitle className="text-yellow-800 dark:text-yellow-300">Skipped Duplicates</AlertTitle>
                    <AlertDescription className="text-yellow-700 dark:text-yellow-400">
                        {result.skipped} starter(s) were skipped because their employee ID already exists.
                    </AlertDescription>
                </Alert>
            )}
            {result.errors > 0 && (
                 <Alert variant="destructive">
                    <XCircle className="h-4 w-4" />
                    <AlertTitle>Import Errors</AlertTitle>
                    <AlertDescription>
                       <p>{result.errors} row(s) could not be imported. Please check the following:</p>
                       <ul className="list-disc pl-5 mt-2 text-xs">
                           {result.errorDetails.slice(0, 5).map((err, i) => <li key={i}>{err}</li>)}
                           {result.errorDetails.length > 5 && <li>...and {result.errorDetails.length - 5} more errors.</li>}
                       </ul>
                    </AlertDescription>
                </Alert>
            )}
        </div>
      )}
    </div>
  );
}
