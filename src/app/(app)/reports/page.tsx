'use client';

import {
  Bar,
  BarChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  Cell,
} from 'recharts';

import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { assignedTasks, modules, trainees } from '@/lib/data';
import {
  ChartContainer,
  ChartTooltipContent
} from '@/components/ui/chart';

export default function ReportsPage() {
  const completionData = modules.map((module) => {
    const totalTasks = module.tasks.length * trainees.length;
    const completedTasks = assignedTasks.filter(
      (at) => at.moduleId === module.id && at.status === 'Completed'
    ).length;
    return {
      name: module.title,
      completed: completedTasks,
      pending: totalTasks - completedTasks,
    };
  });

  const traineeStatusData = [
    { name: 'Completed All', value: trainees.filter(t => t.progress === 100).length },
    { name: 'In Progress', value: trainees.filter(t => t.progress > 0 && t.progress < 100).length },
    { name: 'Not Started', value: trainees.filter(t => t.progress === 0).length },
  ];
  
  const COLORS = ['hsl(var(--chart-1))', 'hsl(var(--chart-2))', 'hsl(var(--destructive))'];

  const chartConfigCompletion = {
    completed: {
      label: 'Completed',
      color: 'hsl(var(--primary))',
    },
    pending: {
      label: 'Pending',
      color: 'hsl(var(--muted))',
    },
  };

  const chartConfigTrainee = {
    "Completed All": {
      label: "Completed All",
      color: "hsl(var(--chart-1))",
    },
    "In Progress": {
      label: "In Progress",
      color: "hsl(var(--chart-2))",
    },
    "Not Started": {
      label: "Not Started",
      color: "hsl(var(--destructive))",
    },
  };


  return (
    <div className="space-y-6">
       <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold font-headline">Reports & Analytics</h1>
            <p className="text-muted-foreground">
              Visualize training program data and trainee performance.
            </p>
          </div>
        </div>

      <div className="grid gap-6 md:grid-cols-2">
        <Card>
          <CardHeader>
            <CardTitle>Task Completion by Module</CardTitle>
            <CardDescription>
              Shows completed vs. pending tasks for each training module.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfigCompletion} className="min-h-[350px] w-full">
              <BarChart accessibilityLayer data={completionData}>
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
                />
                <Tooltip content={<ChartTooltipContent />} />
                <Legend />
                <Bar
                  dataKey="completed"
                  stackId="a"
                  fill="hsl(var(--primary))"
                  radius={[4, 4, 0, 0]}
                  name="Completed"
                />
                <Bar
                  dataKey="pending"
                  stackId="a"
                  fill="hsl(var(--muted))"
                  radius={[0, 0, 0, 0]}
                  name="Pending"
                />
              </BarChart>
            </ChartContainer>
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <CardTitle>Trainee Progress Distribution</CardTitle>
            <CardDescription>
              A snapshot of overall trainee progress status.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <ChartContainer config={chartConfigTrainee} className="min-h-[350px] w-full">
              <PieChart>
                <Tooltip content={<ChartTooltipContent nameKey="name" hideLabel />} />
                <Pie
                  data={traineeStatusData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                  outerRadius={120}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {traineeStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Legend />
              </PieChart>
            </ChartContainer>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
