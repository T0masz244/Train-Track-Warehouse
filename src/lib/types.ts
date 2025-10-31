import type { ImagePlaceholder } from './placeholder-images';

export type Trainee = {
  id: string;
  name: string;
  email: string;
  startDate: string;
  avatar: ImagePlaceholder;
  progress: number;
};

export type Task = {
  id: string;
  title: string;
  description: string;
};

export type Module = {
  id: string;
  title: string;
  description: string;
  tasks: Task[];
};

export type AssignedTask = {
  id: string;
  traineeId: string;
  taskId: string;
  moduleId: string;
  status: 'Pending' | 'In Progress' | 'Completed' | 'Overdue';
  completedDate: string | null;
  renewalDate: string | null;
  assessmentResult: string | null;
};
