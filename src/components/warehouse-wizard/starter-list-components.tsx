
'use client';
import { useApp } from '@/app/contexts/app-provider';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Starter } from '@/lib/types';
import { AlertCircle, ShieldAlert, UploadCloud, Loader2, Download } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { getRenewalStatus, formatDate } from '@/lib/utils';
import { Badge } from '../ui/badge';
import React, { useState, useMemo } from 'react';
import { Select, SelectContent, SelectGroup, SelectItem, SelectLabel, SelectTrigger, SelectValue } from '../ui/select';
import { DEPARTMENTS } from '@/lib/data';
import { Button } from '../ui/button';
import { useToast } from '@/hooks/use-toast';
import Papa from 'papaparse';

export function OverdueRenewalsList() {
    const { starters } = useApp();
    const overdueRenewals = starters.flatMap(starter => 
        Object.entries(starter.trainings)
            .map(([moduleName, moduleData]) => {
                if (!moduleData?.completed || !moduleData?.renewalDate) return null;
                const status = getRenewalStatus(moduleData.renewalDate);
                return {
                    starter,
                    moduleName,
                    status
                };
            })
            .filter((item): item is { starter: Starter; moduleName: string; status: NonNullable<ReturnType<typeof getRenewalStatus>> } => 
                !!item && item.status?.status === 'Expired'
            )
    ).sort((a, b) => a.status.days - b.status.days);

    if (overdueRenewals.length === 0) {
        return null;
    }

    return (
        <Card className="mb-6 border-destructive bg-red-50/50 dark:bg-red-900/20">
            <CardHeader className="flex flex-row items-center gap-3">
                 <ShieldAlert className="w-5 h-5 text-destructive" />
                <CardTitle className="text-lg text-destructive">Overdue Training</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Starter Name</TableHead>
                            <TableHead>Training Module</TableHead>
                            <TableHead className="text-right">Days Overdue</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {overdueRenewals.map(({ starter, moduleName, status }) => (
                            <TableRow key={`${starter.id}-${moduleName}`} className="hover:bg-red-100/50 dark:hover:bg-red-800/20">
                                <TableCell className="font-medium">{starter.name}</TableCell>
                                <TableCell>{moduleName}</TableCell>
                                <TableCell className="text-right font-mono text-sm font-bold text-destructive">
                                    {Math.abs(status.days)} day(s)
                                </TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}


export function RenewalsList() {
    const { starters } = useApp();
    const renewals = starters.flatMap(starter => 
        Object.entries(starter.trainings)
            .map(([moduleName, moduleData]) => {
                if (!moduleData?.completed || !moduleData?.renewalDate) return null;
                const status = getRenewalStatus(moduleData.renewalDate);
                return {
                    starter,
                    moduleName,
                    renewalDate: moduleData.renewalDate,
                    status
                };
            })
            .filter((item): item is { starter: Starter; moduleName: string; renewalDate: string; status: NonNullable<ReturnType<typeof getRenewalStatus>> } => 
                !!item && item.status?.status === 'Due Soon'
            )
    ).sort((a, b) => new Date(a.renewalDate).getTime() - new Date(b.renewalDate).getTime());

    if (renewals.length === 0) {
        return null;
    }

    return (
        <Card className="mb-6 border-amber-500 bg-amber-50/50 dark:bg-amber-900/20">
            <CardHeader className="flex flex-row items-center gap-3">
                 <AlertCircle className="w-5 h-5 text-amber-600 dark:text-amber-400" />
                <CardTitle className="text-lg text-amber-800 dark:text-amber-200">Renewals Due Soon</CardTitle>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Starter Name</TableHead>
                            <TableHead>Training Module</TableHead>
                            <TableHead className="text-right">Renewal Date</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {renewals.map(({ starter, moduleName, renewalDate }) => (
                            <TableRow key={`${starter.id}-${moduleName}`} className="hover:bg-amber-100/50 dark:hover:bg-amber-800/20">
                                <TableCell className="font-medium">{starter.name}</TableCell>
                                <TableCell>{moduleName}</TableCell>
                                <TableCell className="text-right font-mono text-sm">{formatDate(renewalDate)}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
    )
}

export function CompletedStartersGrid() {
    const { starters, openCompletedDetailsModal, openAdditionalTrainingModal, trainerName, trainingModules } = useApp();
    const [filter, setFilter] = useState('All');
    const [isSyncing, setIsSyncing] = useState(false);
    const { toast } = useToast();
    const isGuest = trainerName?.startsWith('Guest');

    const completedStarters = useMemo(() => 
      starters.filter(s => !!s.finalSignOff).sort((a, b) => a.name.localeCompare(b.name)),
      [starters]
    );
    
    const agencies = useMemo(() => [...new Set(completedStarters.map(s => s.agency).filter(Boolean).sort())], [completedStarters]);

    const filteredStarters = useMemo(() => {
        if (filter === 'All') {
            return completedStarters;
        }
        return completedStarters.filter(s => s.agency === filter || s.department === filter);
    }, [completedStarters, filter]);


    const handleSyncToGoogleSheet = async () => {
        setIsSyncing(true);
        const googleWebAppUrl = 'https://script.google.com/macros/s/AKfycbxH-kC2h-J9z13k3oJ8X1tXwVq1k8M_9y1B3uJ0B3x8s3J6Y7H4s5c4E3v2A1b0c9D8/exec'; // IMPORTANT: Replace with your actual URL

        if (googleWebAppUrl.includes('YOUR_DEPLOYMENT_ID')) {
            toast({
                variant: 'destructive',
                title: 'Sync Failed',
                description: 'The Google Sheets URL has not been configured.',
            });
            setIsSyncing(false);
            return;
        }
        
        const allModuleNames = Object.keys(trainingModules);

        const dataToSend = completedStarters.map(starter => {
            const starterData: Record<string, any> = {
                'Employee ID': starter.employeeId,
                'Name': starter.name,
                'Start Date': formatDate(starter.startDate),
                'Agency': starter.agency || 'N/A',
                'Department': starter.department || 'N/A',
                'Final Sign-off Date': starter.finalSignOff ? formatDate(starter.finalSignOff.date) : 'N/A',
                'Final Sign-off Trainer': starter.finalSignOff ? starter.finalSignOff.trainerName : 'N/A',
            };

            allModuleNames.forEach(moduleName => {
                const training = starter.trainings[moduleName];
                starterData[`${moduleName} - Date`] = training?.completed ? formatDate(training.completedDate) : '';
                starterData[`${moduleName} - Renewal`] = training?.completed ? formatDate(training.renewalDate) : '';
                starterData[`${moduleName} - Trainer`] = training?.completed ? training.signedBy : '';
            });

            return starterData;
        });

        try {
            const response = await fetch(googleWebAppUrl, {
                method: 'POST',
                mode: 'no-cors',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify(dataToSend),
            });

            toast({
                title: 'Sync Initiated',
                description: 'Completed starters data has been sent to Google Sheets for processing.',
            });

        } catch (error) {
            console.error('Error syncing to Google Sheet:', error);
            toast({
                variant: 'destructive',
                title: 'Sync Failed',
                description: 'Could not send data to Google Sheets. Check console for details.',
            });
        } finally {
            setIsSyncing(false);
        }
    };
    
    const handleExportToCsv = () => {
        const allModuleNames = Object.keys(trainingModules);

        const dataForCsv = completedStarters.map(starter => {
            const row: Record<string, any> = {
                'Employee ID': starter.employeeId,
                'Name': starter.name,
                'Start Date': formatDate(starter.startDate),
                'Agency': starter.agency || 'N/A',
                'Department': starter.department || 'N/A',
                'Final Sign-off Date': starter.finalSignOff ? formatDate(starter.finalSignOff.date) : 'N/A',
                'Final Sign-off Trainer': starter.finalSignOff ? starter.finalSignOff.trainerName : 'N/A',
            };

            allModuleNames.forEach(moduleName => {
                const training = starter.trainings[moduleName];
                row[`${moduleName} - Completion Date`] = training?.completed ? formatDate(training.completedDate) : '';
                row[`${moduleName} - Renewal Date`] = training?.completed ? formatDate(training.renewalDate) : '';
                row[`${moduleName} - Trainer`] = training?.completed ? training.signedBy : '';
            });

            return row;
        });

        const csv = Papa.unparse(dataForCsv);
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `completed_starters_export_${new Date().toISOString().substring(0,10)}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);

        toast({
            title: 'Export Successful',
            description: 'The CSV file has been downloaded.',
        });
    };


    if (completedStarters.length === 0) {
        return <p className="text-center text-muted-foreground py-12">No starters have been fully signed off yet.</p>
    }
    
    const handleStarterClick = (starterId: string) => {
        if (isGuest) {
            openAdditionalTrainingModal(starterId);
        } else {
            openCompletedDetailsModal(starterId);
        }
    }

    return (
        <div className="mt-4">
            <div className="flex flex-col sm:flex-row gap-4 justify-between items-center mb-6">
                <div className="w-full sm:w-auto sm:max-w-xs">
                    <Select value={filter} onValueChange={setFilter}>
                        <SelectTrigger>
                            <SelectValue placeholder="Filter by agency or department..." />
                        </SelectTrigger>
                        <SelectContent>
                            <SelectItem value="All">All Completed Starters</SelectItem>
                            {agencies.length > 0 && (
                                <SelectGroup>
                                    <SelectLabel>Agencies</SelectLabel>
                                    {agencies.map(agency => <SelectItem key={agency} value={agency!}>{agency}</SelectItem>)}
                                </SelectGroup>
                            )}
                            {DEPARTMENTS.length > 0 && (
                                <SelectGroup>
                                    <SelectLabel>Departments</SelectLabel>
                                    {DEPARTMENTS.map(dept => <SelectItem key={dept} value={dept}>{dept}</SelectItem>)}
                                </SelectGroup>
                            )}
                        </SelectContent>
                    </Select>
                </div>
                {!isGuest && (
                    <div className="flex gap-2 w-full sm:w-auto justify-end">
                        <Button onClick={handleExportToCsv}>
                            <Download className="mr-2 h-4 w-4" />
                            Export to CSV
                        </Button>
                        <Button onClick={handleSyncToGoogleSheet} disabled={isSyncing}>
                            {isSyncing ? (
                                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                            ) : (
                                <UploadCloud className="mr-2 h-4 w-4" />
                            )}
                            {isSyncing ? 'Syncing...' : 'Sync to Google Sheets'}
                        </Button>
                    </div>
                )}
            </div>

            {filteredStarters.length > 0 ? (
                 <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    {filteredStarters.map(starter => (
                         <Card key={starter.id} className="cursor-pointer hover:bg-muted/50 transition-colors" onClick={() => handleStarterClick(starter.id)}>
                             <CardContent className="p-4">
                                 <div className="flex justify-between items-center">
                                     <div>
                                         <p className="font-semibold">{starter.name}</p>
                                         {!isGuest && <p className="text-sm text-muted-foreground">ID: {starter.employeeId}</p>}
                                     </div>
                                     <div className='text-right flex flex-col gap-1 items-end'>
                                         {starter.agency && <Badge variant="secondary">{starter.agency}</Badge>}
                                         {starter.department && <Badge variant="outline">{starter.department}</Badge>}
                                     </div>
                                 </div>
                             </CardContent>
                         </Card>
                    ))}
                 </div>
            ) : (
                <p className="text-center text-muted-foreground py-12">No starters match the selected filter.</p>
            )}
        </div>
    );
}
