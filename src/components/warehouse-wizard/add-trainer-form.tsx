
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
import { UserPlus } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  pin: z.string().length(4, 'PIN must be exactly 4 digits.').regex(/^\d{4}$/, 'PIN must be 4 digits.'),
});

export function AddTrainerForm() {
  const { addTrainer, trainerPins } = useApp();
  const { toast } = useToast();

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

  return (
    <Form {...form}>
       <div className="space-y-6">
        <Alert>
            <AlertTitle>Trainer Management</AlertTitle>
            <AlertDescription>
                Add new trainers to the system. They will have full access to add starters and sign off training.
            </AlertDescription>
        </Alert>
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
      </div>
    </Form>
  );
}
