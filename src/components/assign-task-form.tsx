'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Loader2, PlusCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from '@/hooks/use-toast';
import { modules } from '@/lib/data';
import type { Trainee } from '@/lib/types';
import { ScrollArea } from './ui/scroll-area';

const formSchema = z.object({
  moduleId: z.string({ required_error: 'Please select a training module.' }).min(1, 'Please select a training module.'),
  taskIds: z
    .array(z.string())
    .refine((value) => value.length > 0, {
      message: 'You have to select at least one task.',
    }),
});

type AssignTaskFormProps = {
  trainee: Trainee;
};

export function AssignTaskForm({ trainee }: AssignTaskFormProps) {
  const [open, setOpen] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      moduleId: '',
      taskIds: [],
    },
  });

  const selectedModuleId = form.watch('moduleId');

  useEffect(() => {
    form.setValue('taskIds', []);
  }, [selectedModuleId, form]);

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setIsSubmitting(true);
    await new Promise((resolve) => setTimeout(resolve, 1000));
    console.log('Assigning to', trainee.id, values);
    setIsSubmitting(false);
    setOpen(false);
    toast({
      title: 'Tasks Assigned',
      description: `New tasks have been assigned to ${trainee.name}.`,
    });
    form.reset();
  }

  const tasksForSelectedModule =
    modules.find((m) => m.id === selectedModuleId)?.tasks || [];

  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        <Button size="sm">
          <PlusCircle className="mr-2 h-4 w-4" /> Assign New Task
        </Button>
      </DialogTrigger>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>Assign Task to {trainee.name}</DialogTitle>
          <DialogDescription>
            Select a module and the tasks to assign.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6 py-4">
            <FormField
              control={form.control}
              name="moduleId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Training Module</FormLabel>
                  <Select
                    onValueChange={field.onChange}
                    defaultValue={field.value}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select a module" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {modules.map((module) => (
                        <SelectItem key={module.id} value={module.id}>
                          {module.title}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
            {selectedModuleId && tasksForSelectedModule.length > 0 && (
              <FormField
                control={form.control}
                name="taskIds"
                render={() => (
                  <FormItem>
                    <div className="mb-4">
                      <FormLabel>Tasks</FormLabel>
                      <FormDescription>
                        Select the tasks you want to assign from this module.
                      </FormDescription>
                    </div>
                    <ScrollArea className="h-48 rounded-md border p-4">
                      <div className="space-y-3">
                        {tasksForSelectedModule.map((item) => (
                          <FormField
                            key={item.id}
                            control={form.control}
                            name="taskIds"
                            render={({ field }) => {
                              return (
                                <FormItem
                                  key={item.id}
                                  className="flex flex-row items-start space-x-3 space-y-0"
                                >
                                  <FormControl>
                                    <Checkbox
                                      checked={field.value?.includes(item.id)}
                                      onCheckedChange={(checked) => {
                                        return checked
                                          ? field.onChange([
                                              ...(field.value || []),
                                              item.id,
                                            ])
                                          : field.onChange(
                                              field.value?.filter(
                                                (value) => value !== item.id
                                              )
                                            );
                                      }}
                                    />
                                  </FormControl>
                                  <FormLabel className="font-normal cursor-pointer">
                                    {item.title}
                                  </FormLabel>
                                </FormItem>
                              );
                            }}
                          />
                        ))}
                      </div>
                    </ScrollArea>
                    <FormMessage />
                  </FormItem>
                )}
              />
            )}
            <DialogFooter>
              <Button
                type="submit"
                disabled={isSubmitting || !selectedModuleId}
              >
                {isSubmitting && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                Assign Tasks
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
