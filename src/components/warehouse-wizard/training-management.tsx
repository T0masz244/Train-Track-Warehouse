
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
import { BookCopy, Edit, PlusCircle, Trash2 } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Alert, AlertDescription, AlertTitle } from '../ui/alert';
import { Separator } from '../ui/separator';
import { ScrollArea } from '../ui/scroll-area';
import { useState } from 'react';
import { Checkbox } from '../ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
  DialogClose,
} from '@/components/ui/dialog';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  daysToRenew: z.coerce.number().min(0, 'Renewal days must be 0 or more.'),
  pdfUrl: z.string().url('Must be a valid URL.').optional().or(z.literal('')),
  isDekit: z.boolean().default(false),
});

export function TrainingManagement() {
  const { trainingModules, addTrainingModule, updateTrainingModule, deleteTrainingModule, trainerName } = useApp();
  const { toast } = useToast();
  const [editingModule, setEditingModule] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      daysToRenew: 0,
      pdfUrl: '',
      isDekit: false,
    },
  });

  const handleEditClick = (name: string) => {
    const module = trainingModules[name];
    if (module) {
      setEditingModule(name);
      form.reset({
        name: name,
        daysToRenew: module.daysToRenew,
        pdfUrl: module.pdfUrl || '',
        isDekit: module.isDekit || false,
      });
    }
  };

  const handleCancelEdit = () => {
    setEditingModule(null);
    form.reset({
      name: '',
      daysToRenew: 0,
      pdfUrl: '',
      isDekit: false,
    });
  };

  function onSubmit(values: z.infer<typeof formSchema>) {
    if (editingModule) {
      // Update logic
      updateTrainingModule(editingModule, values);
      toast({
        title: 'Training Module Updated',
        description: `"${values.name}" has been updated.`,
      });
    } else {
      // Add logic
      if (trainingModules[values.name]) {
        form.setError('name', { type: 'manual', message: 'This module name already exists.' });
        return;
      }
      addTrainingModule(values.name, values);
      toast({
        title: 'Training Module Added',
        description: `"${values.name}" has been added.`,
      });
    }
    handleCancelEdit();
  }

  const handleDeleteModule = (name: string) => {
    deleteTrainingModule(name);
    toast({
      variant: 'destructive',
      title: 'Training Module Deleted',
      description: `"${name}" has been removed.`,
    });
  };

  return (
    <div className="space-y-6">
      <Alert>
        <BookCopy className="h-4 w-4" />
        <AlertTitle>Training Module Management</AlertTitle>
        <AlertDescription>
          Add, edit, or remove training modules for all starters.
        </AlertDescription>
      </Alert>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Module Name</FormLabel>
                <FormControl>
                  <Input placeholder="e.g., Fire Safety" {...field} disabled={!!editingModule} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="daysToRenew"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Days to Renew (0 for no renewal)</FormLabel>
                <FormControl>
                  <Input type="number" placeholder="e.g., 365" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="pdfUrl"
            render={({ field }) => (
              <FormItem>
                <FormLabel>PDF URL (Optional)</FormLabel>
                <FormControl>
                  <Input placeholder="https://example.com/doc.pdf" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
           <FormField
            control={form.control}
            name="isDekit"
            render={({ field }) => (
              <FormItem className="flex flex-row items-start space-x-3 space-y-0 rounded-md border p-4">
                <FormControl>
                  <Checkbox
                    checked={field.value}
                    onCheckedChange={field.onChange}
                  />
                </FormControl>
                <div className="space-y-1 leading-none">
                  <FormLabel>
                    DEKIT Specific Training
                  </FormLabel>
                  <FormMessage />
                </div>
              </FormItem>
            )}
          />

          <div className="flex gap-2">
            <Button type="submit" className="flex-1 font-semibold">
              <PlusCircle className="mr-2 h-4 w-4" />
              {editingModule ? 'Update Module' : 'Add Module'}
            </Button>
            {editingModule && (
              <Button variant="outline" onClick={handleCancelEdit}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </Form>

      <Separator />
      <div>
        <h3 className="text-sm font-medium mb-2">Existing Modules</h3>
        <ScrollArea className="h-48 rounded-md border">
          <div className="p-4">
            {Object.keys(trainingModules).sort().map((name) => (
              <div key={name} className="flex items-center justify-between py-2 border-b last:border-b-0">
                <span className="text-sm">{name}</span>
                <div className="flex items-center gap-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground h-8 w-8 p-0"
                    onClick={() => handleEditClick(name)}
                  >
                    <Edit className="h-4 w-4" />
                    <span className="sr-only">Edit {name}</span>
                  </Button>

                  <Dialog>
                    <DialogTrigger asChild>
                      <Button
                          variant="ghost"
                          size="sm"
                          className="text-destructive hover:bg-destructive/10 h-8 w-8 p-0"
                      >
                          <Trash2 className="h-4 w-4" />
                          <span className="sr-only">Delete {name}</span>
                      </Button>
                    </DialogTrigger>
                    <DialogContent>
                        <DialogHeader>
                            <DialogTitle>Are you sure?</DialogTitle>
                        </DialogHeader>
                        <p>This will permanently delete the "{name}" training module for all starters. This action cannot be undone.</p>
                        <DialogFooter>
                            <DialogClose asChild>
                                <Button variant="outline">Cancel</Button>
                            </DialogClose>
                            <DialogClose asChild>
                                <Button variant="destructive" onClick={() => handleDeleteModule(name)}>Delete</Button>
                            </DialogClose>
                        </DialogFooter>
                    </DialogContent>
                  </Dialog>
                </div>
              </div>
            ))}
          </div>
        </ScrollArea>
      </div>
    </div>
  );
}
