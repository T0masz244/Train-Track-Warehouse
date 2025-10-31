import { BookCopy } from 'lucide-react';

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { modules } from '@/lib/data';
import { AddModuleForm } from '@/components/add-module-form';

export default function ModulesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Training Modules</CardTitle>
            <CardDescription>
              Define and manage training modules for various warehouse tasks.
            </CardDescription>
          </div>
          <AddModuleForm />
        </div>
      </CardHeader>
      <CardContent>
        <Accordion type="single" collapsible className="w-full">
          {modules.map((module) => (
            <AccordionItem value={module.id} key={module.id}>
              <AccordionTrigger className="text-lg font-semibold hover:no-underline">
                <div className="flex items-center gap-3">
                  <BookCopy className="h-5 w-5 text-primary" />
                  {module.title}
                </div>
              </AccordionTrigger>
              <AccordionContent className="pl-10">
                <p className="text-muted-foreground mb-4">{module.description}</p>
                <ul className="list-disc space-y-2 pl-5">
                  {module.tasks.map((task) => (
                    <li key={task.id}>
                      <span className="font-semibold">{task.title}:</span>{' '}
                      <span className="text-muted-foreground">{task.description}</span>
                    </li>
                  ))}
                </ul>
              </AccordionContent>
            </AccordionItem>
          ))}
        </Accordion>
      </CardContent>
    </Card>
  );
}
