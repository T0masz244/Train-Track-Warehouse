'use client';
import {
  Activity,
  ArrowUpRight,
  BookOpen,
  Users,
  FileText,
} from 'lucide-react';
import Link from 'next/link';
import { Bar, BarChart, ResponsiveContainer, XAxis, YAxis } from 'recharts';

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
import { assignedTasks, trainees, modules } from '@/lib/data';
import type { AssignedTask } from '@/lib/types';
import {
  ChartContainer,
  ChartTooltip,
  ChartTooltipContent,
} from '@/components/ui/chart';

const chartConfig = {
  completed: {
    label: 'Completed',
    color: 'hsl(var(--primary))',
  },
};

export default function Dashboard() {
  const upcomingRenewals = assignedTasks
    .filter(
      (task) =>
        task.renewalDate && new Date(task.renewalDate) > new Date()
    )
    .sort(
      (a, b) =>
        new Date(a.renewalDate!).getTime() - new Date(b.renewalDate!).getTime()
    )
    .slice(0, 5);

  const totalTrainees = trainees.length;
  const overdueTasks = assignedTasks.filter(
    (task) => task.status === 'Overdue'
  ).length;

  const chartData = modules.map((module) => ({
    name: module.title.split(' ')[0],
    total: module.tasks.length * trainees.length,
    completed: assignedTasks.filter(
      (at) => at.moduleId === module.id && at.status === 'Completed'
    ).length,
  }));

  return (
    <div className="flex flex-1 flex-col gap-4 md:gap-8">
      <div className="grid gap-4 md:grid-cols-2 md:gap-8 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Trainees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalTrainees}</div>
            <p className="text-xs text-muted-foreground">
              +10% from last month
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Modules
            </CardTitle>
            <BookOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{modules.length}</div>
            <p className="text-xs text-muted-foreground">
              +2 since last quarter
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Overdue Tasks</CardTitle>
            <Activity className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-destructive">
              {overdueTasks}
            </div>
            <p className="text-xs text-muted-foreground">
              -5% from last week
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              View All Reports
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <Link href="/reports">
              <Button size="sm" className="w-full">
                Go to Reports
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
      <div className="grid gap-4 md:gap-8 lg:grid-cols-2 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader className="flex flex-row items-center">
            <div className="grid gap-2">
              <CardTitle>Upcoming Renewals</CardTitle>
              <CardDescription>
                Tasks requiring renewal soon.
              </CardDescription>
            </div>
            <Button asChild size="sm" className="ml-auto gap-1">
              <Link href="/trainees">
                View All
                <ArrowUpRight className="h-4 w-4" />
              </Link>
            </Button>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Trainee</TableHead>
                  <TableHead>Task</TableHead>
                  <TableHead className="text-right">Renewal Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {upcomingRenewals.map((task: AssignedTask) => {
                  const trainee = trainees.find((t) => t.id === task.traineeId);
                  const module = modules.find((m) => m.id === task.moduleId);
                  const taskInfo = module?.tasks.find((t) => t.id === task.taskId);

                  if (!trainee || !taskInfo) return null;

                  return (
                    <TableRow key={task.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-9 w-9">
                            <AvatarImage
                              src={trainee.avatar.imageUrl}
                              alt="Avatar"
                              data-ai-hint={trainee.avatar.imageHint}
                            />
                            <AvatarFallback>
                              {trainee.name.charAt(0)}
                            </AvatarFallback>
                          </Avatar>
                          <div className="font-medium">{trainee.name}</div>
                        </div>
                      </TableCell>
                      <TableCell>{taskInfo.title}</TableCell>
                      <TableCell className="text-right">
                        {task.renewalDate}
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Task Completion Rate</CardTitle>
            <CardDescription>
              A summary of completed tasks per module.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfig} className="min-h-[200px] w-full h-full">
              <BarChart accessibilityLayer data={chartData}>
                <XAxis
                  dataKey="name"
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                />
                <YAxis
                  stroke="#888888"
                  fontSize={12}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(value) => `${value}`}
                />
                 <ChartTooltip
                    cursor={false}
                    content={<ChartTooltipContent hideLabel />}
                  />
                <Bar
                  dataKey="completed"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
