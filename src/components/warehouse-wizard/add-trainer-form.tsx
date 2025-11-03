
'use client';

import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';
import { KeyRound, UserPlus, UserX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from '../ui/dialog';
import { useState } from 'react';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});

const passwordFormSchema = z.object({
  password: z.string().min(8, 'Password must be at least 8 characters.'),
});


function ResetPasswordDialog({ trainerName, currentPassword, onPasswordReset }: { trainerName: string; currentPassword?: string; onPasswordReset: (password: string) => void }) {
    const [open, setOpen] = useState(false);
    const form = useForm<z.infer<typeof passwordFormSchema>>({
        resolver: zodResolver(passwordFormSchema),
        defaultValues: { password: '' },
    });

    const handleReset = (values: z.infer<typeof passwordFormSchema>) => {
        if (currentPassword && values.password === currentPassword) {
            form.setError('password', {
                type: 'manual',
                message: 'New password cannot be the same as the old password.',
            });
            return;
        }
        onPasswordReset(values.password);
        form.reset();
        setOpen(false);
    };

    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="text-muted-foreground h-8 w-8 p-0">
                    <KeyRound className="h-4 w-4" />
                    <span className="sr-only">Reset Password for {trainerName}</span>
                </Button>
            </DialogTrigger>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>Reset Password for {trainerName}</DialogTitle>
                    <DialogDescription>
                        Enter a new password for this user. It must be at least 8 characters long and different from the current password.
                    </DialogDescription>
                </DialogHeader>
                <Form {...form}>
                    <form onSubmit={form.handleSubmit(handleReset)} className="space-y-4 py-4">
                        <FormField
                            control={form.control}
                            name="password"
                            render={({ field }) => (
                                <FormItem>
                                <FormLabel>New Password</FormLabel>
                                <FormControl>
                                    <Input type="password" placeholder="e.g., newpassword123" {...field} />
                                </FormControl>
                                <FormMessage />
                                </FormItem>
                            )}
                        />
                        <DialogFooter>
                            <Button type="submit">Reset Password</Button>
                        </DialogFooter>
                    </form>
                </Form>
            </DialogContent>
        </Dialog>
    );
}

export function AddTrainerForm() {
  const { addTrainer, deleteTrainer, trainerPasswords, trainerName, updateTrainerPassword } = useApp();
  const { toast } = useToast();
  const mainTrainers = ["Bharat", "Laura", "Tatjana", "Tom"];
  const isMainTrainer = trainerName && mainTrainers.includes(trainerName);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      password: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (trainerPasswords[values.name]) {
        form.setError('name', {
            type: 'manual',
            message: 'This trainer name already exists.',
        });
        return;
    }
    
    addTrainer(values.name, values.password);
    toast({
      title: 'Trainer Added',
      description: `"${values.name}" has been added as a trainer.`,
    });
    form.reset();
  }
  
  const handleDeleteTrainer = (nameToDelete: string) => {
    if (!isMainTrainer) {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You do not have permission to delete trainers.',
      });
      return;
    }
    if (nameToDelete === trainerName) {
        toast({
            variant: 'destructive',
            title: 'Action Not Allowed',
            description: 'You cannot delete your own account.',
        });
        return;
    }
    deleteTrainer(nameToDelete);
    toast({
        title: 'Trainer Deleted',
        description: `"${nameToDelete}" has been removed from the system.`,
    });
  };

  const handlePasswordReset = (nameToUpdate: string, newPassword: string) => {
     if (!isMainTrainer) {
      toast({
        variant: 'destructive',
        title: 'Permission Denied',
        description: 'You do not have permission to reset passwords.',
      });
      return;
    }
    updateTrainerPassword(nameToUpdate, newPassword);
    toast({
      title: 'Password Updated',
      description: `The password for "${nameToUpdate}" has been successfully reset.`,
    });
  };

  const otherTrainers = Object.keys(trainerPasswords).filter(name => name !== 'Guest').sort();

  return (
    <div className="space-y-6">
    <Alert>
        <AlertTitle>Trainer Management</AlertTitle>
        <AlertDescription>
            Add new trainers or remove existing ones. Only primary accounts have access to this section.
        </AlertDescription>
    </Alert>
    <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
                <FormItem>
                <FormLabel>New Trainer's Full Name</FormLabel>
                <FormControl>
                    <Input placeholder="e.g., Alex Smith" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <FormField
            control={form.control}
            name="password"
            render={({ field }) => (
                <FormItem>
                <FormLabel>Password (min. 8 characters)</FormLabel>
                <FormControl>
                    <Input type="password" placeholder="e.g., password1234" {...field} />
                </FormControl>
                <FormMessage />
                </FormItem>
            )}
            />
            <Button type="submit" className="w-full font-semibold">
            <UserPlus className="mr-2 h-4 w-4" />
            Add Trainer
            </Button>
        </form>
    </Form>
    
    {isMainTrainer && (
      <>
        <Separator />
        <div>
            <h3 className="text-sm font-medium mb-2">Existing Trainers</h3>
            <ScrollArea className="h-48 rounded-md border">
                <div className="p-4">
                    {otherTrainers.map(name => (
                        <div key={name} className="flex items-center justify-between py-2 border-b last:border-b-0">
                            <span className="text-sm">{name}</span>
                            <div className="flex items-center gap-2">
                                <ResetPasswordDialog 
                                    trainerName={name}
                                    currentPassword={trainerPasswords[name]}
                                    onPasswordReset={(newPassword) => handlePasswordReset(name, newPassword)}
                                />
                                <Button 
                                    variant="ghost" 
                                    size="sm" 
                                    className="text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                                    onClick={() => handleDeleteTrainer(name)}
                                    disabled={mainTrainers.includes(name)}
                                >
                                    <UserX className="h-4 w-4" />
                                    <span className="sr-only">Delete {name}</span>
                                </Button>
                            </div>
                        </div>
                    ))}
                </div>
            </ScrollArea>
        </div>
      </>
    )}

  </div>
  );
}
