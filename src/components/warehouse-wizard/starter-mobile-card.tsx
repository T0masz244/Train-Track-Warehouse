
'use client';
import React from 'react';
import { Starter } from '@/lib/types';
import { Card, CardContent, CardHeader, CardTitle } from '../ui/card';
import { Badge } from '../ui/badge';
import { Button } from '../ui/button';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { Progress } from '../ui/progress';
import { calculateCompletion, TrainingDetails } from './starter-details';
import { formatDate } from '@/lib/utils';
import { useApp } from '@/app/contexts/app-provider';

type StarterMobileCardProps = {
    starter: Starter;
    isExpanded: boolean;
    onToggleExpand: (id: string) => void;
};

export function StarterMobileCard({ starter, isExpanded, onToggleExpand }: StarterMobileCardProps) {
    const { trainerName, openCompletedDetailsModal, openAdditionalTrainingModal } = useApp();
    const isGuest = trainerName?.startsWith('Guest');
    const completion = calculateCompletion(starter);
    const startDate = formatDate(starter.startDate);
    const isCompleted = !!starter.finalSignOff;

    const handleCardClick = () => {
        if (isCompleted) {
            if (isGuest) {
                openAdditionalTrainingModal(starter.id);
            } else {
                openCompletedDetailsModal(starter.id);
            }
        } else {
            onToggleExpand(starter.id);
        }
    }

    return (
        <Card className={`overflow-hidden ${isCompleted ? 'cursor-pointer' : ''}`} onClick={isCompleted ? handleCardClick : undefined}>
            <CardHeader className="p-4 bg-muted/30 flex-row justify-between items-center">
                <div className="grid gap-1">
                    <CardTitle className="text-lg">{starter.name}</CardTitle>
                    {!isGuest && <p className="text-sm text-muted-foreground font-mono">#{starter.employeeId}</p>}
                </div>
                {!isCompleted && (isExpanded ? <ChevronUp /> : <ChevronDown />)}
            </CardHeader>
            <CardContent className="p-4 space-y-4">
                <div className="flex justify-between items-center text-sm">
                    <span className="text-muted-foreground">Start Date</span>
                    <span>{startDate}</span>
                </div>
                 <div className="flex flex-wrap gap-2">
                    {starter.agency && <Badge variant="outline">{starter.agency}</Badge>}
                    {starter.department && <Badge variant="secondary">{starter.department}</Badge>}
                </div>
                {!isCompleted ? (
                    <>
                        <div className="space-y-2">
                            <span className="text-muted-foreground text-sm">Progress</span>
                            <Progress value={completion} className="h-2" />
                            <p className={`text-sm font-semibold text-right ${completion === 100 ? 'text-primary' : 'text-muted-foreground'}`}>
                                {completion}% Complete
                            </p>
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
                         <Button
                            onClick={(e) => { e.stopPropagation(); onToggleExpand(starter.id)}}
                            variant="outline"
                            size="sm"
                            className="w-full"
                        >
                            {isExpanded ? 'Hide Details' : 'View Details'}
                            {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                        </Button>
                    </>
                ) : (
                     <Badge className='w-full justify-center'>
                        Fully Completed & Signed Off
                    </Badge>
                )}
            </CardContent>
        </Card>
    )
}
