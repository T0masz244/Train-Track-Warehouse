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
import { Input } from '../ui/input';
import { Label } from '../ui/label';

export function GuestNameModal() {
  const { isGuestNameModalOpen, closeGuestNameModal, setGuestTrainerName } = useApp();
  const [name, setName] = useState('');

  const handleContinue = () => {
    setGuestTrainerName(name);
  };
  
  const handleClose = () => {
    setName('');
    closeGuestNameModal();
  }

  return (
    <Dialog open={isGuestNameModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md" onInteractOutside={(e) => e.preventDefault()}>
        <DialogHeader>
          <DialogTitle>Enter Your Name</DialogTitle>
          <DialogDescription>
            Please enter your name to continue as a guest.
          </DialogDescription>
        </DialogHeader>
        <div className="py-4">
            <Label htmlFor="guest-name">Your Name</Label>
            <Input 
                id="guest-name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Jane Doe"
            />
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleContinue} disabled={!name.trim()}>
            Continue
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
