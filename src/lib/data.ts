import type { Trainee, Module, AssignedTask } from './types';
import { PlaceHolderImages } from './placeholder-images';

export const modules: Module[] = [
  {
    id: 'mod-1',
    title: 'Warehouse Safety',
    description: 'Essential safety protocols and procedures for the warehouse environment.',
    tasks: [
      { id: 'task-101', title: 'Fire Safety Training', description: 'Understanding fire hazards and evacuation procedures.' },
      { id: 'task-102', title: 'Manual Handling Techniques', description: 'Proper techniques for lifting and moving objects to prevent injury.' },
      { id: 'task-103', title: 'Hazardous Material Handling', description: 'Safe handling of chemical and hazardous substances.' },
    ],
  },
  {
    id: 'mod-2',
    title: 'Equipment Operation',
    description: 'Training on operating standard warehouse equipment.',
    tasks: [
      { id: 'task-201', title: 'Forklift Operation', description: 'Certification for operating a forklift.' },
      { id: 'task-202', title: 'Pallet Jack Operation', description: 'Safe and efficient use of electric and manual pallet jacks.' },
      { id: 'task-203', title: 'Conveyor Belt Systems', description: 'Operating and troubleshooting conveyor systems.' },
    ],
  },
  {
    id: 'mod-3',
    title: 'Inventory Management',
    description: 'Processes for tracking and managing warehouse inventory.',
    tasks: [
      { id: 'task-301', title: 'Using the WMS', description: 'Training on the Warehouse Management System software.' },
      { id: 'task-302', title: 'Cycle Counting', description: 'Performing regular inventory counts.' },
      { id: 'task-303', title: 'Receiving and Stowing', description: 'Procedures for incoming shipments.' },
    ],
  },
];

export const trainees: Trainee[] = [
  {
    id: 'trainee-1',
    name: 'Alex Johnson',
    email: 'alex.j@example.com',
    startDate: '2023-10-15',
    avatar: PlaceHolderImages[0],
    progress: 75,
  },
  {
    id: 'trainee-2',
    name: 'Maria Garcia',
    email: 'maria.g@example.com',
    startDate: '2023-11-01',
    avatar: PlaceHolderImages[1],
    progress: 40,
  },
  {
    id: 'trainee-3',
    name: 'Chen Wei',
    email: 'chen.w@example.com',
    startDate: '2023-11-20',
    avatar: PlaceHolderImages[2],
    progress: 95,
  },
  {
    id: 'trainee-4',
    name: 'Fatima Al-Fassi',
    email: 'fatima.a@example.com',
    startDate: '2024-01-05',
    avatar: PlaceHolderImages[3],
    progress: 20,
  },
  {
    id: 'trainee-5',
    name: 'David Smith',
    email: 'david.s@example.com',
    startDate: '2024-02-01',
    avatar: PlaceHolderImages[4],
    progress: 100,
  },
];

export const assignedTasks: AssignedTask[] = [
  // Trainee 1 (Alex Johnson)
  { id: 'at-1', traineeId: 'trainee-1', moduleId: 'mod-1', taskId: 'task-101', status: 'Completed', completedDate: '2023-10-20', renewalDate: '2024-10-20', assessmentResult: 'Pass' },
  { id: 'at-2', traineeId: 'trainee-1', moduleId: 'mod-1', taskId: 'task-102', status: 'Completed', completedDate: '2023-10-22', renewalDate: '2024-10-22', assessmentResult: 'Pass' },
  { id: 'at-3', traineeId: 'trainee-1', moduleId: 'mod-2', taskId: 'task-201', status: 'In Progress', completedDate: null, renewalDate: null, assessmentResult: null },
  { id: 'at-4', traineeId: 'trainee-1', moduleId: 'mod-3', taskId: 'task-301', status: 'Pending', completedDate: null, renewalDate: null, assessmentResult: null },
  
  // Trainee 2 (Maria Garcia)
  { id: 'at-5', traineeId: 'trainee-2', moduleId: 'mod-1', taskId: 'task-101', status: 'In Progress', completedDate: null, renewalDate: null, assessmentResult: null },
  { id: 'at-6', traineeId: 'trainee-2', moduleId: 'mod-1', taskId: 'task-102', status: 'Pending', completedDate: null, renewalDate: null, assessmentResult: null },

  // Trainee 3 (Chen Wei)
  { id: 'at-7', traineeId: 'trainee-3', moduleId: 'mod-1', taskId: 'task-101', status: 'Completed', completedDate: '2023-11-25', renewalDate: '2024-11-25', assessmentResult: 'Pass' },
  { id: 'at-8', traineeId: 'trainee-3', moduleId: 'mod-2', taskId: 'task-201', status: 'Completed', completedDate: '2023-12-01', renewalDate: '2025-12-01', assessmentResult: 'Pass' },
  { id: 'at-9', traineeId: 'trainee-3', moduleId: 'mod-3', taskId: 'task-301', status: 'Completed', completedDate: '2023-12-05', renewalDate: null, assessmentResult: 'Pass' },

  // Trainee 4 (Fatima Al-Fassi)
  { id: 'at-10', traineeId: 'trainee-4', moduleId: 'mod-1', taskId: 'task-101', status: 'Overdue', completedDate: null, renewalDate: null, assessmentResult: null },

  // Trainee 5 (David Smith)
  ...modules.flatMap((m) => m.tasks.map((t, i) => ({
    id: `at-dave-${m.id}-${t.id}`,
    traineeId: 'trainee-5',
    moduleId: m.id,
    taskId: t.id,
    status: 'Completed' as const,
    completedDate: `2024-02-${10+i}`,
    renewalDate: `2025-02-${10+i}`,
    assessmentResult: 'Pass'
  }))),
];
