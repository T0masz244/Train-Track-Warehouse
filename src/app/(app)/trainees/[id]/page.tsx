import { ArrowLeft, Mail, Calendar, User, ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { notFound } from 'next/navigation';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { assignedTasks, modules, trainees } from '@/lib/data';
import { cn } from '@/lib/utils';
import { RenewalForm } from '@/components/renewal-form';
import { AssignTaskForm } from '@/components/assign-task-form';

export default function TraineeDetailPage({
  params,
}: {
  params: { id: string };
}) {
  const trainee = trainees.find((t) => t.id === params.id);
  if (!trainee) {
    notFound();
  }

  const tasks = assignedTasks.filter((t) => t.traineeId === trainee.id);

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'Completed':
        return 'bg-green-100 text-green-800 border-green-200 dark:bg-green-900/50 dark:text-green-300 dark:border-green-700';
      case 'In Progress':
        return 'bg-blue-100 text-blue-800 border-blue-200 dark:bg-blue-900/50 dark:text-blue-300 dark:border-blue-700';
      case 'Pending':
        return 'bg-yellow-100 text-yellow-800 border-yellow-200 dark:bg-yellow-900/50 dark:text-yellow-300 dark:border-yellow-700';
      case 'Overdue':
        return 'bg-red-100 text-red-800 border-red-200 dark:bg-red-900/50 dark:text-red-300 dark:border-red-700';
      default:
        return 'bg-gray-100 text-gray-800 border-gray-200 dark:bg-gray-900/50 dark:text-gray-300 dark:border-gray-700';
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Button asChild variant="outline" size="icon">
          <Link href="/trainees">
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <h1 className="text-2xl font-bold font-headline">Trainee Details</h1>
      </div>
      <div className="grid gap-6 md:grid-cols-3">
        <Card className="md:col-span-1">
          <CardHeader className="flex items-center flex-col text-center">
            <Avatar className="h-24 w-24 mb-4">
              <AvatarImage
                src={trainee.avatar.imageUrl}
                alt={trainee.name}
                data-ai-hint={trainee.avatar.imageHint}
              />
              <AvatarFallback>
                {trainee.name.substring(0, 2).toUpperCase()}
              </AvatarFallback>
            </Avatar>
            <CardTitle className="text-2xl">{trainee.name}</CardTitle>
            <CardDescription>Trainee</CardDescription>
          </CardHeader>
          <CardContent>
            <ul className="space-y-3 text-sm text-muted-foreground">
              <li className="flex items-center gap-3">
                <User className="w-4 h-4" /> <span>ID: {trainee.id}</span>
              </li>
              <li className="flex items-center gap-3">
                <Mail className="w-4 h-4" /> <span>{trainee.email}</span>
              </li>
              <li className="flex items-center gap-3">
                <Calendar className="w-4 h-4" />{' '}
                <span>Started: {trainee.startDate}</span>
              </li>
              <li className="flex items-center gap-3">
                <ShieldCheck className="w-4 h-4" />{' '}
                <span>
                  {tasks.filter((t) => t.status === 'Completed').length} /{' '}
                  {tasks.length} tasks completed
                </span>
              </li>
            </ul>
          </CardContent>
        </Card>
        <Card className="md:col-span-2">
          <CardHeader className="flex flex-row items-start justify-between">
            <div>
              <CardTitle>Assigned Training</CardTitle>
              <CardDescription>
                List of all tasks assigned to {trainee.name}.
              </CardDescription>
            </div>
            <AssignTaskForm trainee={trainee} />
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Task</TableHead>
                  <TableHead>Module</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Renewal Date</TableHead>
                  <TableHead className="text-right">Action</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {tasks.map((task) => {
                  const module = modules.find((m) => m.id === task.moduleId);
                  const taskInfo = module?.tasks.find(
                    (t) => t.id === task.taskId
                  );

                  return (
                    <TableRow key={task.id}>
                      <TableCell className="font-medium">
                        {taskInfo?.title}
                      </TableCell>
                      <TableCell>{module?.title}</TableCell>
                      <TableCell>
                        <Badge
                          variant="outline"
                          className={cn('font-semibold', getStatusColor(task.status))}
                        >
                          {task.status}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        {task.renewalDate ? task.renewalDate : 'N/A'}
                      </TableCell>
                      <TableCell className="text-right">
                        {task.status === 'Completed' && taskInfo && (
                          <RenewalForm taskTitle={taskInfo.title} />
                        )}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
