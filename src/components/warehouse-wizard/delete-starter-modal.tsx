'use client';
import { useApp } from '@/app/contexts/app-provider';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Button } from '../ui/button';

export function DeleteStarterModal() {
  const { isDeleteModalOpen, closeDeleteModal, deleteContext, starters, deleteStarter } = useApp();
  
  const starter = starters.find(s => s.id === deleteContext?.starterId);

  const handleDelete = () => {
    if (deleteContext?.starterId) {
      deleteStarter(deleteContext.starterId);
    }
  };

  return (
    <AlertDialog open={isDeleteModalOpen} onOpenChange={(open) => !open && closeDeleteModal()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Are you absolutely sure?</AlertDialogTitle>
          <AlertDialogDescription>
            This action cannot be undone. This will permanently delete the record for <span className="font-bold">{starter?.name}</span> and remove all associated training data.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancel</AlertDialogCancel>
          <AlertDialogAction asChild>
            <Button onClick={handleDelete} variant="destructive">
                Yes, delete starter
            </Button>
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
