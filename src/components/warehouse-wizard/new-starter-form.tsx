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
import { DatePicker } from '../ui/date-picker';
import { DEPARTMENTS } from '@/lib/data';
import { PlusCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '../ui/select';

const formSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters.'),
  employeeId: z.string().min(1, 'Employee number is required.'),
  startDate: z.date({ required_error: 'A start date is required.' }),
  agency: z.string({ required_error: 'Please select an agency.'}).min(1, 'Please select an agency.'),
  department: z.string({ required_error: 'Please select a department.' }).min(1, 'Please select a department.'),
});

export function NewStarterForm() {
  const { addStarter, starters } = useApp();
  const { toast } = useToast();

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      name: '',
      employeeId: '',
    },
  });

  function onSubmit(values: z.infer<typeof formSchema>) {
    const isDuplicate = starters.some(
      (starter) => starter.employeeId === values.employeeId
    );

    if (isDuplicate) {
      form.setError('employeeId', {
        type: 'manual',
        message: 'This employee number already exists.',
      });
      return;
    }
    
    if (addStarter) {
        const success = addStarter({
          name: values.name,
          employeeId: values.employeeId,
          startDate: values.startDate.toISOString().substring(0, 10),
          trainings: {}, // Trainings will be set in the provider
          agency: values.agency,
          department: values.department,
        });
        
        if (success) {
            form.reset();
            form.setValue('agency', '');
            form.setValue('department', '');
        }
    } else {
        toast({
            variant: 'destructive',
            title: 'Error',
            description: 'Could not add starter. Please try again.',
        });
    }

  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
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
          name="startDate"
          render={({ field }) => (
            <FormItem className="flex flex-col">
              <FormLabel>Start Date</FormLabel>
              <FormControl>
                <DatePicker
                  date={field.value}
                  setDate={field.onChange}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
         <FormField
          control={form.control}
          name="agency"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Agency</FormLabel>
              <Select onValueChange={field.onChange} value={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select an agency" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="Extra Staff">Extra Staff</SelectItem>
                  <SelectItem value="Best Connection">Best Connection</SelectItem>
                </SelectContent>
              </Select>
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
        <Button type="submit" className="w-full font-semibold">
          <PlusCircle className="mr-2 h-4 w-4" />
          Add Starter
        </Button>
      </form>
    </Form>
  );
}
