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
import React, { useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from '../ui/form';
import { Input } from '../ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';
import { DEPARTMENTS } from '@/lib/data';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import * as z from 'zod';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  employeeId: z.string().min(1, 'Employee number is required.'),
  department: z.string({ required_error: 'Please select a department.' }).min(1, 'Please select a department.'),
});

export function EditStarterModal() {
  const { isEditModalOpen, closeEditModal, editContext, starters, editStarter } = useApp();
  const { toast } = useToast();
  
  const starter = starters.find(s => s.id === editContext?.starterId);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
  });

  useEffect(() => {
    if (starter) {
      form.reset({
        name: starter.name,
        employeeId: starter.employeeId,
        department: starter.department,
      });
    }
  }, [starter, form]);


  const onSubmit = (values: z.infer<typeof formSchema>) => {
    if (!starter) return;
    
    // Check if employeeId is being changed and if the new one is a duplicate
    const isDuplicate = starters.some(
      (s) => s.employeeId === values.employeeId && s.id !== starter.id
    );

    if (isDuplicate) {
      form.setError('employeeId', {
        type: 'manual',
        message: 'This employee number already exists.',
      });
      return;
    }
    
    editStarter(starter.id, values);
  };

  const handleClose = () => {
    form.reset();
    closeEditModal();
  };

  return (
    <Dialog open={isEditModalOpen} onOpenChange={(open) => !open && handleClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle>Edit Starter</DialogTitle>
          <DialogDescription>
            Update the details for <span className="font-semibold text-primary">{starter?.name}</span>.
          </DialogDescription>
        </DialogHeader>
        <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 py-4">
                <FormField
                control={form.control}
                name="name"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., John Doe" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="employeeId"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Employee Number</FormLabel>
                    <FormControl>
                        <Input placeholder="e.g., 123456" {...field} />
                    </FormControl>
                    <FormMessage />
                    </FormItem>
                )}
                />
                <FormField
                control={form.control}
                name="department"
                render={({ field }) => (
                    <FormItem>
                    <FormLabel>Department</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                        <SelectTrigger>
                            <SelectValue placeholder="Select a department" />
                        </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                        {DEPARTMENTS.map((dept) => (
                            <SelectItem key={dept} value={dept}>
                            {dept}
                            </SelectItem>
                        ))}
                        </SelectContent>
                    </Select>
                    <FormMessage />
                    </FormItem>
                )}
                />
                 <DialogFooter className="grid grid-cols-2 gap-2 pt-4">
                    <Button type="submit">Save Changes</Button>
                    <Button type="button" variant="outline" onClick={handleClose}>
                        Cancel
                    </Button>
                </DialogFooter>
            </form>
        </Form>
      </DialogContent>
    </Dialog>
  );
}
