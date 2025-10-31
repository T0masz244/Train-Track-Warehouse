import Link from 'next/link';

import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { trainees } from '@/lib/data';
import { AddTraineeForm } from '@/components/add-trainee-form';

export default function TraineesPage() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Trainees</CardTitle>
            <CardDescription>
              Manage and track the progress of all trainees.
            </CardDescription>
          </div>
          <AddTraineeForm />
        </div>
      </CardHeader>
      <CardContent>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Start Date</TableHead>
              <TableHead>Progress</TableHead>
              <TableHead>
                <span className="sr-only">Actions</span>
              </TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {trainees.map((trainee) => (
              <TableRow key={trainee.id}>
                <TableCell className="font-medium">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-9 w-9">
                      <AvatarImage
                        src={trainee.avatar.imageUrl}
                        alt="Avatar"
                        data-ai-hint={trainee.avatar.imageHint}
                      />
                      <AvatarFallback>
                        {trainee.name.substring(0, 2).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    {trainee.name}
                  </div>
                </TableCell>
                <TableCell>{trainee.email}</TableCell>
                <TableCell>{trainee.startDate}</TableCell>
                <TableCell>
                  <div className="flex items-center gap-3">
                    <Progress value={trainee.progress} className="w-[60%]" />
                    <span>{trainee.progress}%</span>
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <Button asChild variant="outline" size="sm">
                    <Link href={`/trainees/${trainee.id}`}>View Details</Link>
                  </Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </CardContent>
    </Card>
  );
}
