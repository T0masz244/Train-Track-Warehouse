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
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { useState } from 'react';
import React from 'react';
import { Input } from '../ui/input';
import { ChevronDown, ChevronUp, FileDown, Search, Trash2 } from 'lucide-react';
import { Badge } from '../ui/badge';
import { calculateCompletion, TrainingDetails } from './starter-details';
import { Button } from '../ui/button';
import { Progress } from '../ui/progress';
import Link from 'next/link';
import { formatDate } from '@/lib/utils';
import { RenewalsList, CompletedStartersGrid, OverdueRenewalsList } from './starter-list-components';
import { cn } from '@/lib/utils';
import { useIsMobile } from '@/hooks/use-mobile';
import { StarterMobileCard } from './starter-mobile-card';


export function StartersList() {
  const { starters, openDeleteModal, trainerName } = useApp();
  const [expandedStarters, setExpandedStarters] = useState<string[]>([]);
  const isGuest = trainerName?.startsWith('Guest');
  const [activeTab, setActiveTab] = useState<'active' | 'completed' | 'refresher'>(isGuest ? 'completed' : 'active');
  const [searchTerm, setSearchTerm] = useState('');
  const isMobile = useIsMobile();

  const toggleExpand = (starterId: string) => {
    setExpandedStarters((prev) =>
      prev.includes(starterId)
        ? prev.filter((id) => id !== starterId)
        : [...prev, starterId]
    );
  };
  
  const handleTabChange = (value: 'active' | 'completed' | 'refresher') => {
    setActiveTab(value);
    setExpandedStarters([]);
  }

  const activeStarters = starters.filter(s => !s.finalSignOff);

  const searchedStarters = starters.filter(starter => 
    searchTerm && (
      starter.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      (!isGuest && starter.employeeId.toLowerCase().includes(searchTerm.toLowerCase()))
    )
  );

  const renderActiveList = () => {
    if (activeStarters.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-12">
                All starters are 100% complete. Check the "Completed" tab.
            </div>
        )
    }

    if (isMobile) {
        return (
            <div className="space-y-4">
                {activeStarters.map(starter => (
                    <StarterMobileCard 
                        key={starter.id}
                        starter={starter}
                        isExpanded={expandedStarters.includes(starter.id)}
                        onToggleExpand={toggleExpand}
                    />
                ))}
            </div>
        )
    }
    return (
        <div className="rounded-lg border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="w-1/3">Starter Info</TableHead>
                <TableHead className="text-center w-1/6">Start Date</TableHead>
                <TableHead className="text-center w-1/6">Progress</TableHead>
                <TableHead className="text-center w-1/6">Action</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {activeStarters.map((starter) => {
                  const isExpanded = expandedStarters.includes(starter.id);
                  const completion = calculateCompletion(starter);
                  const startDate = formatDate(starter.startDate);
                  return (
                    <React.Fragment key={starter.id}>
                    <TableRow
                      data-state={isExpanded ? 'open' : 'closed'}
                      className="data-[state=open]:bg-muted/50"
                    >
                      <TableCell className="font-semibold">
                        {starter.name}
                        <div className="flex items-center gap-2">
                          {!isGuest && 
                            <span className="text-xs font-mono text-muted-foreground font-normal">
                                #{starter.employeeId}
                            </span>
                          }
                          <div className="flex flex-col">
                            {starter.agency && (
                                <Badge variant="outline" className="text-xs">{starter.agency}</Badge>
                            )}
                            {starter.department && (
                                <Badge variant="secondary" className="text-xs mt-1">{starter.department}</Badge>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-center text-sm">{startDate}</TableCell>
                      <TableCell>
                        <div className="flex flex-col items-center gap-1">
                          <Progress value={completion} className="w-24 h-2" />
                          <span
                            className={`text-xs font-semibold ${
                              completion === 100 ? 'text-primary' : 'text-muted-foreground'
                            }`}
                          >
                            {completion}% Complete
                          </span>
                        </div>
                      </TableCell>
                      <TableCell className="text-center">
                          <div className='flex flex-col items-center gap-2'>
                              <Button
                                  onClick={() => toggleExpand(starter.id)}
                                  variant="outline"
                                  size="sm"
                                  className="w-32"
                              >
                                  {isExpanded ? 'Hide Details' : 'View Details'}
                                  {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                              </Button>
                              {completion === 100 && (
                                  <Button asChild size="sm" variant="secondary" className="w-32 bg-blue-600 hover:bg-blue-700 text-white">
                                      <Link href={`/starters/${starter.id}/report`}>
                                          <FileDown className="mr-2 h-4 w-4"/>
                                          PDF Report
                                      </Link>
                                  </Button>
                              )}
                          </div>
                      </TableCell>
                    </TableRow>
                    {isExpanded && <TrainingDetails starter={starter} />}
                    </React.Fragment>
                  )
                })}
            </TableBody>
          </Table>
        </div>
    );
  };
  
  const renderRefresherList = () => {
    if (!searchTerm) {
        return (
            <div className="text-center text-muted-foreground py-12">
                Use the search box above to find a starter by name or employee number.
            </div>
        )
    }

    if (searchedStarters.length === 0) {
        return (
            <div className="text-center text-muted-foreground py-12">
                No starters found matching your search.
            </div>
        )
    }

    if (isMobile) {
        return (
            <div className="space-y-4">
                {searchedStarters.map(starter => (
                    <StarterMobileCard 
                        key={starter.id}
                        starter={starter}
                        isExpanded={expandedStarters.includes(starter.id)}
                        onToggleExpand={toggleExpand}
                        showDelete={!!starter.finalSignOff}
                        onDelete={() => openDeleteModal(starter.id)}
                    />
                ))}
            </div>
        )
    }

     return (
        <div className="rounded-lg border">
            <Table>
                <TableHeader>
                    <TableRow>
                        <TableHead className="w-1/3">Starter Info</TableHead>
                        <TableHead className="text-center w-1/6">Start Date</TableHead>
                        <TableHead className="text-center w-1/6">Progress</TableHead>
                        <TableHead className="text-center w-1/6">Action</TableHead>
                    </TableRow>
                </TableHeader>
                <TableBody>
                    {searchedStarters.map((starter) => {
                        const isExpanded = expandedStarters.includes(starter.id);
                        const completion = calculateCompletion(starter);
                        const startDate = formatDate(starter.startDate);
                        return (
                            <React.Fragment key={starter.id}>
                            <TableRow
                            data-state={isExpanded ? 'open' : 'closed'}
                            className="data-[state=open]:bg-muted/50"
                            >
                            <TableCell className="font-semibold">
                                {starter.name}
                                <div className="flex items-center gap-2">
                                {!isGuest && <span className="text-xs font-mono text-muted-foreground font-normal">
                                    #{starter.employeeId}
                                </span>}
                                <div className="flex flex-col">
                                    {starter.agency && (
                                        <Badge variant="outline" className="text-xs">{starter.agency}</Badge>
                                    )}
                                    {starter.department && (
                                        <Badge variant="secondary" className="text-xs mt-1">{starter.department}</Badge>
                                    )}
                                </div>
                                </div>
                            </TableCell>
                            <TableCell className="text-center text-sm">{startDate}</TableCell>
                            <TableCell>
                                <div className="flex flex-col items-center gap-1">
                                <Progress value={completion} className="w-24 h-2" />
                                <span
                                    className={`text-xs font-semibold ${
                                    completion === 100 ? 'text-primary' : 'text-muted-foreground'
                                    }`}
                                >
                                    {completion}% Complete
                                </span>
                                </div>
                            </TableCell>
                            <TableCell className="text-center">
                                <div className='flex flex-col items-center gap-2'>
                                    <Button
                                        onClick={() => toggleExpand(starter.id)}
                                        variant="outline"
                                        size="sm"
                                        className="w-32"
                                    >
                                        {isExpanded ? 'Hide Details' : 'View Details'}
                                        {isExpanded ? <ChevronUp className="ml-2 h-4 w-4" /> : <ChevronDown className="ml-2 h-4 w-4" />}
                                    </Button>
                                    {completion === 100 && (
                                        <Button asChild size="sm" variant="secondary" className="w-32 bg-blue-600 hover:bg-blue-700 text-white">
                                            <Link href={`/starters/${starter.id}/report`}>
                                                <FileDown className="mr-2 h-4 w-4"/>
                                                PDF Report
                                            </Link>
                                        </Button>
                                    )}
                                    {!!starter.finalSignOff && (
                                        <Button
                                            onClick={() => openDeleteModal(starter.id)}
                                            size="sm"
                                            variant="destructive"
                                            className="w-32"
                                        >
                                            <Trash2 className="mr-2 h-4 w-4" />
                                            Delete Starter
                                        </Button>
                                    )}
                                </div>
                            </TableCell>
                            </TableRow>
                            {isExpanded && <TrainingDetails starter={starter} />}
                            </React.Fragment>
                        )
                    })}
                </TableBody>
            </Table>
        </div>
     )
  }


  return (
    <Tabs value={activeTab} onValueChange={(value) => handleTabChange(value as 'active' | 'completed' | 'refresher')} className="w-full">
      <TabsList className={cn("grid w-full", isGuest ? "grid-cols-1" : "grid-cols-3")}>
        <TabsTrigger value="active" className={cn(isGuest && 'hidden')}>Active Starters ({activeStarters.length})</TabsTrigger>
        <TabsTrigger value="completed">Completed Starters</TabsTrigger>
        <TabsTrigger value="refresher" className={cn(isGuest && 'hidden')}>Refresher</TabsTrigger>
      </TabsList>

      <TabsContent value="active" className={cn('mt-4', isGuest && 'hidden')}>
        {renderActiveList()}
      </TabsContent>
      <TabsContent value="completed">
        <CompletedStartersGrid />
      </TabsContent>
      <TabsContent value="refresher" className={cn(isGuest && 'hidden')}>
        <OverdueRenewalsList />
        <RenewalsList />
        <div className="relative my-4">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
                placeholder="Search all starters by name or employee number..."
                className="pl-10"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
            />
        </div>
        {renderRefresherList()}
      </TabsContent>
    </Tabs>
  );
}
