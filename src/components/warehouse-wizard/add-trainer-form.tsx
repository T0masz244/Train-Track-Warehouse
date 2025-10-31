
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
import { UserPlus, UserX } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  pin: z.string().length(4, 'PIN must be exactly 4 digits.').regex(/^\d{4}$/, 'PIN must be 4 digits.'),
});

export function AddTrainerForm() {
  const { addTrainer, deleteTrainer, trainerPins, trainerName } = useApp();
  const { toast } = useToast();
  const mainTrainers = ["Bharat", "Laura", "Tatjana", "Tom"];
  const isMainTrainer = trainerName && mainTrainers.includes(trainerName);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      pin: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (trainerPins[values.name]) {
        form.setError('name', {
            type: 'manual',
            message: 'This trainer name already exists.',
        });
        return;
    }
    
    addTrainer(values.name, values.pin);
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

  const otherTrainers = Object.keys(trainerPins).filter(name => name !== 'Guest').sort();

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
            name="pin"
            render={({ field }) => (
                <FormItem>
                <FormLabel>4-Digit PIN</FormLabel>
                <FormControl>
                    <Input type="password" placeholder="e.g., 5678" {...field} maxLength={4} />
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
                    ))}
                </div>
            </ScrollArea>
        </div>
      </>
    )}

  </div>
  );
}
