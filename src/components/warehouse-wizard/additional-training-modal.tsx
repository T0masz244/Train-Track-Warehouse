'use client';
import { useApp } from '@/app/contexts/app-provider';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Button } from '../ui/button';
import React, { useState } from 'react';
import { ADDITIONAL_TRAINING_MODULES_MAP } from '@/lib/data';
import { Label } from '../ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { useRouter } from 'next/navigation';

export function AdditionalTrainingModal() {
  const { 
    isAdditionalTrainingModalOpen, 
    closeAdditionalTrainingModal, 
    additionalTrainingContext, 
    starters, 
  } = useApp();
  const [selectedModule, setSelectedModule] = useState<string>('');
  const router = useRouter();

  const starter = starters.find(s => s.id === additionalTrainingContext?.starterId);

  const handleContinue = () => {
    if (!selectedModule || !starter) return;
    
    const urlSafeModule = encodeURIComponent(selectedModule);
    router.push(`/starters/${starter.id}/additional-training/${urlSafeModule}`);
    handleClose();
  };

  const handleClose = () => {
    setSelectedModule('');
    closeAdditionalTrainingModal();
  };

  const availableModules = Object.keys(ADDITIONAL_TRAINING_MODULES_MAP);

  return (
    <Dialog open={isAdditionalTrainingModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader className="text-center">
          <DialogTitle className="text-xl">Add Additional Training</DialogTitle>
           <DialogDescription>
            Select a new skill for <span className="font-semibold text-primary">{starter?.name}</span> to learn.
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid gap-6 my-4">
            <div className="space-y-2">
              <Label>Training Module</Label>
              <Select value={selectedModule} onValueChange={setSelectedModule}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a module..." />
                </SelectTrigger>
                <SelectContent>
                  {availableModules.length > 0 ? (
                    availableModules.map(moduleName => (
                      <SelectItem key={moduleName} value={moduleName}>
                        {moduleName}
                      </SelectItem>
                    ))
                  ) : (
                    <div className="p-4 text-center text-sm text-muted-foreground">No additional modules available.</div>
                  )}
                </SelectContent>
              </Select>
            </div>
        </div>

        <DialogFooter className="grid grid-cols-2 gap-2">
          <Button type="button" onClick={handleContinue} disabled={!selectedModule}>
            Continue
          </Button>
           <Button type="button" variant="outline" onClick={handleClose}>
            Cancel
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
