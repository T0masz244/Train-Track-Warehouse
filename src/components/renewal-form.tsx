'use client';

import { zodResolver } from '@hookform/resolvers/zod';
import { Bot, Loader2, Sparkles } from 'lucide-react';
import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { z } from 'zod';

import { getRenewalDateAction } from '@/app/actions';
import { Button } from '@/components/ui/button';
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
  Sheet,
  SheetContent,
  SheetDescription,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from '@/components/ui/sheet';
import { Textarea } from '@/components/ui/textarea';
import type { GenerateRenewalDateOutput } from '@/ai/flows/generate-renewal-date';

const formSchema = z.object({
  localRegulations: z
    .string()
    .min(10, { message: 'Please provide some details about local regulations.' }),
});

type RenewalFormProps = {
  taskTitle: string;
};

export function RenewalForm({ taskTitle }: RenewalFormProps) {
  const [open, setOpen] = useState(false);
  const [result, setResult] = useState<GenerateRenewalDateOutput | null>(null);
  const [error, setError] = useState<string | null>(null);

  const form = useForm<z.infer<typeof formSchema>>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      localRegulations: 'Standard OSHA guidelines require annual renewal.',
    },
  });

  async function onSubmit(values: z.infer<typeof formSchema>) {
    setError(null);
    setResult(null);

    const response = await getRenewalDateAction({
      taskType: taskTitle,
      localRegulations: values.localRegulations,
    });

    if (response.success && response.data) {
      setResult(response.data);
    } else {
      setError(response.error ?? 'An unknown error occurred.');
    }
  }

  return (
    <Sheet open={open} onOpenChange={setOpen}>
      <SheetTrigger asChild>
        <Button size="sm" variant="outline">
          <Sparkles className="mr-2 h-4 w-4" />
          Generate Renewal
        </Button>
      </SheetTrigger>
      <SheetContent className="sm:max-w-lg">
        <SheetHeader>
          <SheetTitle>Generate Renewal Date</SheetTitle>
          <SheetDescription>
            Use AI to automatically generate a renewal date for the task:
            <span className="font-bold text-foreground"> {taskTitle}</span>.
          </SheetDescription>
        </SheetHeader>
        <div className="py-8">
          <Form {...form}>
            <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
              <FormField
                control={form.control}
                name="localRegulations"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Local Regulations or Company Policy</FormLabel>
                    <FormControl>
                      <Textarea
                        placeholder="e.g., OSHA requires annual renewal, company policy requires it every 2 years."
                        {...field}
                      />
                    </FormControl>
                    <FormDescription>
                      Provide context for the AI to determine the correct renewal period.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <Button type="submit" disabled={form.formState.isSubmitting}>
                {form.formState.isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  'Generate'
                )}
              </Button>
            </form>
          </Form>

          {(form.formState.isSubmitting || result || error) && (
            <div className="mt-8 pt-6 border-t">
              <h3 className="font-semibold text-lg flex items-center gap-2">
                <Bot className="h-6 w-6 text-primary" />
                AI Response
              </h3>
              {form.formState.isSubmitting && (
                <div className="mt-4 flex items-center gap-2 text-muted-foreground">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Thinking...
                </div>
              )}
              {error && (
                <div className="mt-4 text-sm text-destructive bg-destructive/10 p-3 rounded-md">
                  {error}
                </div>
              )}
              {result && (
                <div className="mt-4 space-y-4 text-sm">
                  <div className="bg-muted p-3 rounded-md">
                    <p className="font-medium text-foreground">Suggested Renewal Date:</p>
                    <p className="text-2xl font-bold text-primary font-headline">
                      {new Date(result.renewalDate).toLocaleDateString(
                        'en-US',
                        {
                          year: 'numeric',
                          month: 'long',
                          day: 'numeric',
                        }
                      )}
                    </p>
                  </div>
                  <div className="bg-muted/50 p-3 rounded-md">
                    <p className="font-medium text-foreground">Reasoning:</p>
                    <p className="text-muted-foreground">{result.reasoning}</p>
                  </div>
                  <Button onClick={() => setOpen(false)}>Accept and Close</Button>
                </div>
              )}
            </div>
          )}
        </div>
      </SheetContent>
    </Sheet>
  );
}
