export type ResetEntry = {
  resetBy: string;
  resetDate: string;
  previousCompletedDate: string | null;
  previousStarterSignature: string | null;
};

export type TrainingModule = {
  completed: boolean;
  signedBy: string | null;
  completedDate: string | null;
  starterSignature: string | null;
  renewalDate: string | null;
  trainerSignature?: string | null;
  resetHistory?: ResetEntry[];
};

export type Trainings = {
  [key:string]: TrainingModule;
};

export type Starter = {
  id: string;
  name: string;
  employeeId: string;
  startDate: string;
  trainings: Trainings;
  createdAt: number;
  createdBy: string;
  agency?: string;
  department?: string;
  finalSignOff?: {
    date: string;
    trainerName: string;
    trainerSignature: string;
  }
};
