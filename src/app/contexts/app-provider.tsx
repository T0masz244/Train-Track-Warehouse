
'use client';

import { TRAINING_MODULES_MAP as defaultTrainingModules } from '@/lib/data';
import type { Starter, TrainingModule, ResetEntry } from '@/lib/types';
import { useToast } from '@/hooks/use-toast';
import React, { createContext, useContext, useReducer, type ReactNode } from 'react';
import { format } from 'date-fns';


type AppState = {
  trainerName: string | null;
  starters: Starter[];
  isSignatureModalOpen: boolean;
  signingContext: { starterId: string; moduleName: string } | null;
  isFinalSignOffModalOpen: boolean;
  finalSignOffContext: { starterId: string } | null;
  isDeleteModalOpen: boolean;
  deleteContext: { starterId: string } | null;
  isCompletedDetailsModalOpen: boolean;
  completedDetailsContext: { starterId: string } | null;
  isAdditionalTrainingModalOpen: boolean;
  additionalTrainingContext: { starterId: string } | null;
  isEditModalOpen: boolean;
  editContext: { starterId: string } | null;
  isGuestNameModalOpen: boolean;
  trainerPasswords: Record<string, string>;
  trainingModules: Record<string, { daysToRenew: number, pdfUrl?: string, isDekit?: boolean }>;
};

type Action =
  | { type: 'LOGIN'; payload: { trainerName: string } }
  | { type: 'LOGOUT' }
  | { type: 'ADD_STARTER'; payload: Starter }
  | { type: 'EDIT_STARTER'; payload: { starterId: string, updatedData: Partial<Omit<Starter, 'id' | 'trainings' | 'createdAt'>> } }
  | { type: 'DELETE_STARTER'; payload: { starterId: string } }
  | { type: 'UPDATE_TRAINING'; payload: { starterId: string; moduleName: string; trainingData: Partial<TrainingModule> } }
  | { type: 'OPEN_SIGNATURE_MODAL'; payload: { starterId: string; moduleName: string } }
  | { type: 'CLOSE_SIGNATURE_MODAL' }
  | { type: 'OPEN_FINAL_SIGN_OFF_MODAL'; payload: { starterId: string } }
  | { type: 'CLOSE_FINAL_SIGN_OFF_MODAL' }
  | { type: 'ADD_FINAL_SIGN_OFF'; payload: { starterId: string; signatureData: NonNullable<Starter['finalSignOff']> } }
  | { type: 'OPEN_DELETE_MODAL'; payload: { starterId: string } }
  | { type: 'CLOSE_DELETE_MODAL' }
  | { type: 'OPEN_COMPLETED_DETAILS_MODAL'; payload: { starterId: string } }
  | { type: 'CLOSE_COMPLETED_DETAILS_MODAL' }
  | { type: 'OPEN_ADDITIONAL_TRAINING_MODAL'; payload: { starterId: string } }
  | { type: 'CLOSE_ADDITIONAL_TRAINING_MODAL' }
  | { type: 'OPEN_EDIT_MODAL'; payload: { starterId: string } }
  | { type: 'CLOSE_EDIT_MODAL' }
  | { type: 'OPEN_GUEST_NAME_MODAL' }
  | { type: 'CLOSE_GUEST_NAME_MODAL' }
  | { type: 'SET_GUEST_TRAINER_NAME'; payload: { name: string } }
  | { type: 'ADD_TRAINER'; payload: { name: string; password: string } }
  | { type: 'DELETE_TRAINER'; payload: { name: string } }
  | { type: 'UPDATE_TRAINER_PASSWORD'; payload: { name: string; password: string } }
  | { type: 'ADD_TRAINING_MODULE'; payload: { name: string; details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean } } }
  | { type: 'UPDATE_TRAINING_MODULE'; payload: { name: string; details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean } } }
  | { type: 'DELETE_TRAINING_MODULE'; payload: { name: string } };

const initialState: AppState = {
  trainerName: null,
  starters: [],
  isSignatureModalOpen: false,
  signingContext: null,
  isFinalSignOffModalOpen: false,
  finalSignOffContext: null,
  isDeleteModalOpen: false,
  deleteContext: null,
  isCompletedDetailsModalOpen: false,
  completedDetailsContext: null,
  isAdditionalTrainingModalOpen: false,
  additionalTrainingContext: null,
  isEditModalOpen: false,
  editContext: null,
  isGuestNameModalOpen: false,
  trainerPasswords: {
    "Bharat": "password1234",
    "Laura": "password1234",
    "Tatjana": "password1234",
    "Tom": "password1234",
    "Guest": "password1234",
  },
  trainingModules: defaultTrainingModules,
};

function appReducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'LOGIN':
      return { ...state, trainerName: action.payload.trainerName };
    case 'LOGOUT':
      return {
        ...initialState,
        trainerPasswords: state.trainerPasswords,
        starters: state.starters, // Keep starters on logout
        trainingModules: state.trainingModules,
      };
    case 'SET_GUEST_TRAINER_NAME':
      return {
        ...state,
        trainerName: `Guest (${action.payload.name})`,
        isGuestNameModalOpen: false,
      };
    case 'OPEN_GUEST_NAME_MODAL':
      return { ...state, isGuestNameModalOpen: true };
    case 'CLOSE_GUEST_NAME_MODAL':
      return { ...state, isGuestNameModalOpen: false };
    case 'ADD_STARTER':
      return { ...state, starters: [action.payload, ...state.starters].sort((a,b) => a.name.localeCompare(b.name)) };
    case 'DELETE_STARTER':
      return { ...state, starters: state.starters.filter(s => s.id !== action.payload.starterId) };
    case 'EDIT_STARTER': {
      const { starterId, updatedData } = action.payload;
      return {
        ...state,
        starters: state.starters.map((starter) => {
          if (starter.id !== starterId) return starter;
          
          let newStarterData = { ...starter, ...updatedData };

          const dekitDepartments = ['DEKIT AM', 'DEKIT PM', 'DEKIT NTS'];
          const isNewDeptDekit = newStarterData.department ? dekitDepartments.includes(newStarterData.department) : false;

          let updatedTrainings = { ...newStarterData.trainings };

          Object.keys(state.trainingModules).forEach(moduleName => {
            const moduleInfo = state.trainingModules[moduleName];
            if (moduleInfo.isDekit) {
              if (isNewDeptDekit && !updatedTrainings[moduleName]) {
                // Add Dekit training if not present
                updatedTrainings[moduleName] = { completed: false, signedBy: null, completedDate: null, starterSignature: null, renewalDate: null };
              } else if (!isNewDeptDekit && updatedTrainings[moduleName]) {
                // Remove Dekit training if no longer in a Dekit department
                delete updatedTrainings[moduleName];
              }
            }
          });
          
          // If moving to a DEKIT department, reset final sign-off
          if (isNewDeptDekit) {
            newStarterData.finalSignOff = undefined;
          }

          return { ...newStarterData, trainings: updatedTrainings };
        }),
      };
    }
    case 'UPDATE_TRAINING': {
      const { starterId, moduleName, trainingData } = action.payload;
      return {
        ...state,
        starters: state.starters.map((starter) => {
          if (starter.id !== starterId) return starter;

          // Handle reset history logging
          const existingTraining = starter.trainings[moduleName] || {};
          let updatedTraining = { ...existingTraining, ...trainingData };

          // If a training is being reset (marked as not completed) by a non-guest, log it.
          if (trainingData.completed === false && state.trainerName && !state.trainerName.startsWith('Guest')) {
            const resetEntry: ResetEntry = {
              resetBy: state.trainerName,
              resetDate: format(new Date(), 'yyyy-MM-dd'),
              previousCompletedDate: existingTraining.completedDate,
              previousStarterSignature: existingTraining.starterSignature,
            };

            const resetHistory = existingTraining.resetHistory ? [...existingTraining.resetHistory, resetEntry] : [resetEntry];
            updatedTraining = { ...updatedTraining, resetHistory };
            
            // Also clear the final sign-off if one existed
            starter.finalSignOff = undefined;
          }

          const newStarterState = {
            ...starter,
            trainings: {
              ...starter.trainings,
              [moduleName]: updatedTraining,
            },
          };

          return newStarterState;
        }),
      };
    }
    case 'OPEN_SIGNATURE_MODAL':
      return { ...state, isSignatureModalOpen: true, signingContext: action.payload };
    case 'CLOSE_SIGNATURE_MODAL':
      return { ...state, isSignatureModalOpen: false, signingContext: null };
    case 'OPEN_FINAL_SIGN_OFF_MODAL':
        return { ...state, isFinalSignOffModalOpen: true, finalSignOffContext: action.payload };
    case 'CLOSE_FINAL_SIGN_OFF_MODAL':
        return { ...state, isFinalSignOffModalOpen: false, finalSignOffContext: null };
    case 'ADD_FINAL_SIGN_OFF': {
      const { starterId, signatureData } = action.payload;
      return {
        ...state,
        starters: state.starters.map((starter) =>
          starter.id === starterId
            ? { ...starter, finalSignOff: signatureData }
            : starter
        ),
      };
    }
    case 'OPEN_DELETE_MODAL':
      return { ...state, isDeleteModalOpen: true, deleteContext: action.payload };
    case 'CLOSE_DELETE_MODAL':
      return { ...state, isDeleteModalOpen: false, deleteContext: null };
    case 'OPEN_COMPLETED_DETAILS_MODAL':
        return { ...state, isCompletedDetailsModalOpen: true, completedDetailsContext: action.payload };
    case 'CLOSE_COMPLETED_DETAILS_MODAL':
        return { ...state, isCompletedDetailsModalOpen: false, completedDetailsContext: null };
    case 'OPEN_ADDITIONAL_TRAINING_MODAL':
        return { ...state, isAdditionalTrainingModalOpen: true, additionalTrainingContext: action.payload };
    case 'CLOSE_ADDITIONAL_TRAINING_MODAL':
        return { ...state, isAdditionalTrainingModalOpen: false, additionalTrainingContext: null };
    case 'OPEN_EDIT_MODAL':
      return { ...state, isEditModalOpen: true, editContext: action.payload };
    case 'CLOSE_EDIT_MODAL':
      return { ...state, isEditModalOpen: false, editContext: null };
    case 'ADD_TRAINER': {
      const { name, password } = action.payload;
      return {
        ...state,
        trainerPasswords: {
          ...state.trainerPasswords,
          [name]: password,
        },
      };
    }
    case 'DELETE_TRAINER': {
      const { name } = action.payload;
      const newTrainerPasswords = { ...state.trainerPasswords };
      delete newTrainerPasswords[name];
      return {
        ...state,
        trainerPasswords: newTrainerPasswords,
      };
    }
    case 'UPDATE_TRAINER_PASSWORD': {
      const { name, password } = action.payload;
      return {
        ...state,
        trainerPasswords: {
          ...state.trainerPasswords,
          [name]: password,
        },
      };
    }
    case 'ADD_TRAINING_MODULE': {
      const { name, details } = action.payload;
      const newTrainingModules = { ...state.trainingModules, [name]: details };

      const newStarters = state.starters.map(starter => {
        const dekitDepartments = ['DEKIT AM', 'DEKIT PM', 'DEKIT NTS'];
        const isDeptDekit = starter.department ? dekitDepartments.includes(starter.department) : false;

        let shouldAddModule = false;
        // If the module is Dekit-specific, only add it to starters in a Dekit department.
        if (details.isDekit) {
            if (isDeptDekit) {
                shouldAddModule = true;
            }
        } else {
            // If the module is not Dekit-specific, add it to everyone.
            shouldAddModule = true;
        }

        if (shouldAddModule) {
            const updatedStarter = {
                ...starter,
                trainings: {
                    ...starter.trainings,
                    [name]: {
                        completed: false,
                        signedBy: null,
                        completedDate: null,
                        starterSignature: null,
                        renewalDate: null,
                    },
                },
                // If a final sign-off existed, it's no longer valid.
                finalSignOff: undefined, 
            };
            return updatedStarter;
        }
        return starter;
      });

      return { ...state, trainingModules: newTrainingModules, starters: newStarters };
    }
    case 'UPDATE_TRAINING_MODULE': {
      const { name, details } = action.payload;
      return {
        ...state,
        trainingModules: {
          ...state.trainingModules,
          [name]: details,
        },
      };
    }
    case 'DELETE_TRAINING_MODULE': {
      const { name } = action.payload;
      const newTrainingModules = { ...state.trainingModules };
      delete newTrainingModules[name];
      // Optionally, also remove from all starters
      const newStarters = state.starters.map(s => {
        const newTrainings = { ...s.trainings };
        if (newTrainings[name]) {
          delete newTrainings[name];
        }
        return { ...s, trainings: newTrainings };
      });
      return { ...state, trainingModules: newTrainingModules, starters: newStarters };
    }
    default:
      return state;
  }
}

type AppContextType = {
  state: AppState;
  login: (trainerName: string, password: string) => boolean;
  logout: () => void;
  addStarter: (starterData: Omit<Starter, 'id' | 'createdAt' | 'createdBy'>) => boolean;
  editStarter: (starterId: string, updatedData: Partial<Omit<Starter, 'id' | 'trainings' | 'createdAt'>>) => void;
  deleteStarter: (starterId: string) => void;
  updateTraining: (starterId: string, moduleName: string, trainingData: Partial<TrainingModule>) => void;
  openSignatureModal: (starterId: string, moduleName: string) => void;
  closeSignatureModal: () => void;
  openFinalSignOffModal: (starterId: string) => void;
  closeFinalSignOffModal: () => void;
  addFinalSignOff: (starterId: string, signatureData: NonNullable<Starter['finalSignOff']>) => void;
  openDeleteModal: (starterId: string) => void;
  closeDeleteModal: () => void;
  openCompletedDetailsModal: (starterId: string) => void;
  closeCompletedDetailsModal: () => void;
  openAdditionalTrainingModal: (starterId: string) => void;
  closeAdditionalTrainingModal: () => void;
  openEditModal: (starterId: string) => void;
  closeEditModal: () => void;
  openGuestNameModal: () => void;
  closeGuestNameModal: () => void;
  setGuestTrainerName: (name: string) => void;
  addTrainer: (name: string, password: string) => void;
  deleteTrainer: (name: string) => void;
  updateTrainerPassword: (name: string, password: string) => void;
  addTrainingModule: (name: string, details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean }) => void;
  updateTrainingModule: (name: string, details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean }) => void;
  deleteTrainingModule: (name: string) => void;
};

const AppContext = createContext<AppContextType | undefined>(undefined);

export function AppProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(appReducer, initialState);
  const { toast } = useToast();

  const login = (trainerName: string, password: string) => {
    if (state.trainerPasswords[trainerName] === password) {
      if (trainerName === 'Guest') {
        dispatch({ type: 'OPEN_GUEST_NAME_MODAL' });
      } else {
        dispatch({ type: 'LOGIN', payload: { trainerName } });
      }
      return true;
    }
    toast({
        variant: 'destructive',
        title: 'Login Failed',
        description: 'Invalid Password. Please try again.',
    });
    return false;
  };

  const logout = () => {
    dispatch({ type: 'LOGOUT' });
  };

  const setGuestTrainerName = (name: string) => {
    dispatch({ type: 'SET_GUEST_TRAINER_NAME', payload: { name } });
  }

  const addStarter = (starterData: Omit<Starter, 'id' | 'createdAt' | 'createdBy'>) => {
    if (!state.trainerName) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to add a new starter.',
        });
        return false;
    }

    let trainings = starterData.trainings;
    
    if (Object.keys(trainings).length === 0) {
      trainings = Object.keys(state.trainingModules).reduce(
        (acc, moduleName) => {
          if (!state.trainingModules[moduleName].isDekit) {
            acc[moduleName] = {
              completed: false,
              signedBy: null,
              completedDate: null,
              starterSignature: null,
              renewalDate: null,
            };
          }
          return acc;
        },
        {} as Record<string, any>
      );

      const dekitDepartments = ['DEKIT AM', 'DEKIT PM', 'DEKIT NTS'];
      if (starterData.department && dekitDepartments.includes(starterData.department)) {
        Object.keys(state.trainingModules).forEach(moduleName => {
          if (state.trainingModules[moduleName].isDekit) {
              trainings[moduleName] = {
                completed: false,
                signedBy: null,
                completedDate: null,
                starterSignature: null,
                renewalDate: null,
            };
          }
        });
      }
    }

    const newStarter: Starter = {
      ...starterData,
      id: `starter_${Date.now()}_${Math.random()}`,
      createdAt: Date.now(),
      createdBy: state.trainerName,
      trainings: trainings,
    };

    dispatch({ type: 'ADD_STARTER', payload: newStarter });
    return true;
  };
  
  const editStarter = (starterId: string, updatedData: Partial<Omit<Starter, 'id' | 'trainings' | 'createdAt'>>) => {
    dispatch({ type: 'EDIT_STARTER', payload: { starterId, updatedData } });
    toast({
        title: 'Starter Updated',
        description: 'Starter information has been successfully updated.',
    });
    dispatch({ type: 'CLOSE_EDIT_MODAL' });
  };

  const deleteStarter = (starterId: string) => {
    const starter = state.starters.find(s => s.id === starterId);
    if (!starter) return;

    dispatch({ type: 'DELETE_STARTER', payload: { starterId } });
    toast({
      title: 'Starter Deleted',
      description: `"${starter.name}" has been removed from the system.`,
    });
    dispatch({ type: 'CLOSE_DELETE_MODAL' });
  };


  const updateTraining = (starterId: string, moduleName: string, trainingData: Partial<TrainingModule>) => {
    const starter = state.starters.find(s => s.id === starterId);
    if (!starter) return;

    const newTrainings = {
      ...starter.trainings,
      [moduleName]: {
        ...starter.trainings[moduleName],
        ...trainingData,
      }
    };
    
    if (trainingData.completed) {
      const allComplete = Object.values(newTrainings).every(t => t.completed);
      if (allComplete && !starter.finalSignOff) {
        openFinalSignOffModal(starterId);
      }
    }

    dispatch({ type: 'UPDATE_TRAINING', payload: { starterId, moduleName, trainingData } });
  };
  
  const openSignatureModal = (starterId: string, moduleName: string) => {
    if (!state.trainerName) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in to sign off training.',
        });
        return;
    }
    dispatch({ type: 'OPEN_SIGNATURE_MODAL', payload: { starterId, moduleName } });
  };

  const closeSignatureModal = () => {
    dispatch({ type: 'CLOSE_SIGNATURE_MODAL' });
  };

  const openFinalSignOffModal = (starterId: string) => {
    if (!state.trainerName) {
        toast({
            variant: 'destructive',
            title: 'Authentication Error',
            description: 'You must be logged in for final sign-off.',
        });
        return;
    }
    dispatch({ type: 'OPEN_FINAL_SIGN_OFF_MODAL', payload: { starterId } });
  };

  const closeFinalSignOffModal = () => {
    dispatch({ type: 'CLOSE_FINAL_SIGN_OFF_MODAL' });
  };
  
  const addFinalSignOff = (starterId: string, signatureData: NonNullable<Starter['finalSignOff']>) => {
    dispatch({ type: 'ADD_FINAL_SIGN_OFF', payload: { starterId, signatureData } });
  };

  const openDeleteModal = (starterId: string) => {
    if (!state.trainerName || state.trainerName.startsWith('Guest')) {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You do not have permission to delete starters.',
      });
      return;
    }
    dispatch({ type: 'OPEN_DELETE_MODAL', payload: { starterId } });
  };

  const closeDeleteModal = () => {
    dispatch({ type: 'CLOSE_DELETE_MODAL' });
  };

  const openCompletedDetailsModal = (starterId: string) => {
    dispatch({ type: 'OPEN_COMPLETED_DETAILS_MODAL', payload: { starterId } });
  };

  const closeCompletedDetailsModal = () => {
    dispatch({ type: 'CLOSE_COMPLETED_DETAILS_MODAL' });
  };
  
  const openAdditionalTrainingModal = (starterId: string) => {
    dispatch({ type: 'OPEN_ADDITIONAL_TRAINING_MODAL', payload: { starterId } });
  };

  const closeAdditionalTrainingModal = () => {
    dispatch({ type: 'CLOSE_ADDITIONAL_TRAINING_MODAL' });
  };
  
  const openEditModal = (starterId: string) => {
    if (!state.trainerName || state.trainerName.startsWith('Guest')) {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You do not have permission to edit starters.',
      });
      return;
    }
    dispatch({ type: 'OPEN_EDIT_MODAL', payload: { starterId } });
  };

  const closeEditModal = () => {
    dispatch({ type: 'CLOSE_EDIT_MODAL' });
  };

  const openGuestNameModal = () => {
    dispatch({ type: 'OPEN_GUEST_NAME_MODAL' });
  };
  const closeGuestNameModal = () => {
    dispatch({ type: 'CLOSE_GUEST_NAME_MODAL' });
  };

  const addTrainer = (name: string, password: string) => {
    dispatch({ type: 'ADD_TRAINER', payload: { name, password } });
  };

  const deleteTrainer = (name: string) => {
    dispatch({ type: 'DELETE_TRAINER', payload: { name } });
  };
  
  const updateTrainerPassword = (name: string, password: string) => {
    dispatch({ type: 'UPDATE_TRAINER_PASSWORD', payload: { name, password } });
  };

  const addTrainingModule = (name: string, details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean }) => {
    dispatch({ type: 'ADD_TRAINING_MODULE', payload: { name, details } });
  };
  const updateTrainingModule = (name: string, details: { daysToRenew: number; pdfUrl?: string; isDekit?: boolean }) => {
    dispatch({ type: 'UPDATE_TRAINING_MODULE', payload: { name, details } });
  };
  const deleteTrainingModule = (name: string) => {
    dispatch({ type: 'DELETE_TRAINING_MODULE', payload: { name } });
  };

  const value = {
    state,
    login,
    logout,
    addStarter,
    editStarter,
    deleteStarter,
    updateTraining,
    openSignatureModal,
    closeSignatureModal,
    openFinalSignOffModal,
    closeFinalSignOffModal,
    addFinalSignOff,
    openDeleteModal,
    closeDeleteModal,
    openCompletedDetailsModal,
    closeCompletedDetailsModal,
    openAdditionalTrainingModal,
    closeAdditionalTrainingModal,
    openEditModal,
    closeEditModal,
    openGuestNameModal,
    closeGuestNameModal,
    setGuestTrainerName,
    addTrainer,
    deleteTrainer,
    updateTrainerPassword,
    addTrainingModule,
    updateTrainingModule,
    deleteTrainingModule,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error('useApp must be used within an AppProvider');
  }
  const { state, ...rest } = context;
  const trainerNames = Object.keys(state.trainerPasswords).sort();
  const trainingModules = state.trainingModules;
  const trainerPasswords = state.trainerPasswords;


  return { ...state, ...rest, trainerNames, trainingModules, trainerPasswords };
}
