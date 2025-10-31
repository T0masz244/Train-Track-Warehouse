'use client';
import React from 'react';
import { Starter } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ChevronDown, ChevronUp, FileDown, Trash2 } from 'lucide-react';
import { Progress } from '../ui/progress';
import { calculateCompletion, TrainingDetails } from './starter-details';
import { formatDate } from '@/lib/utils';
import { useApp } from '@/app/contexts/app-provider';
import Link from 'next/link';

type StarterMobileCardProps = {
    starter: Starter;
    isExpanded: boolean;
    onToggleExpand: (id: string) => void;
    showDelete?: boolean;
    onDelete?: (id: string) => void;
};

export function StarterMobileCard({ starter, isExpanded, onToggleExpand, showDelete, onDelete }: StarterMobileCardProps) {
    const { trainerName } = useApp();
    const isGuest = trainerName?.startsWith('Guest');
    const completion = calculateCompletion(starter);
    const startDate = formatDate(starter.startDate);

    return (
        <Card className="overflow-hidden">
            <CardHeader className="p-4 bg-muted/30 flex-row justify-between items-center" onClick={() => onToggleExpand(starter.id)}>
                <div className="grid gap-1">
                    <CardTitle className="text-lg">{starter.name}</CardTitle>
                    {!isGuest && <p className="text-sm text-muted-foreground font-mono">#{starter.employeeId}</p>}
                </div>
                {isExpanded ? <ChevronUp /> : <ChevronDown />}
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Start Date</span>
                    <span>{startDate}</span>
                </div>
                <div className="space-y-2">
                    <span className="text-muted-foreground text-sm">Progress</span>
                    <Progress value={completion} className="h-2" />
                    <p className={`text-sm font-semibold text-right ${completion === 100 ? 'text-primary' : 'text-muted-foreground'}`}>
                        {completion}% Complete
                    </p>
                </div>
                 <div className="flex flex-wrap gap-2">
                    {starter.agency && <Badge variant="outline">{starter.agency}</Badge>}
                    {starter.department && <Badge variant="secondary">{starter.department}</Badge>}
                </div>

                {isExpanded && (
                    <div className="-mx-4 -mb-4">
                       <table className="w-full">
                            <tbody>
                                <TrainingDetails starter={starter} />
                            </tbody>
                       </table>
                    </div>
                )}
            </CardContent>
             <div className="px-4 pb-4 flex flex-col gap-2">
                 <Button
                    onClick={() => onToggleExpand(starter.id)}
                    variant="outline"
                    size="sm"
                    className="w-full"
                >
                    {isExpanded ? 'Hide Details' : 'View Details'}
                    {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                </Button>
                {completion === 100 && (
                    <Button asChild size="sm" variant="secondary" className="w-full bg-blue-600 hover:bg-blue-700 text-white">
                        <Link href={`/starters/${starter.id}/report`}>
                            <FileDown className="mr-2 h-4 w-4"/>
                            PDF Report
                        </Link>
                    </Button>
                )}
                {showDelete && onDelete && (
                    <Button
                        onClick={() => onDelete(starter.id)}
                        size="sm"
                        variant="destructive"
                        className="w-full"
                    >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Delete Starter
                    </Button>
                )}
             </div>
        </Card>
    )
}
