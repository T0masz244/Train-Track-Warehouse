import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"
import { format, parseISO, isValid } from 'date-fns';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function getRenewalStatus(renewalDateString?: string | null) {
  if (!renewalDateString) return null;

  const renewalDate = new Date(renewalDateString);
  const today = new Date();
  today.setHours(0, 0, 0, 0); // Compare dates only
  
  const differenceInDays = Math.ceil((renewalDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24));

  if (differenceInDays < 0) {
      return { status: 'Expired', days: differenceInDays, class: 'bg-expired' };
  } else if (differenceInDays <= 30) {
      return { status: 'Due Soon', days: differenceInDays, class: 'bg-due-soon' };
  } else {
      return { status: 'Active', days: differenceInDays, class: 'text-muted-foreground' };
  }
}

export function formatDate(dateInput: string | null | undefined | Date): string {
    if (!dateInput) return 'N/A';

    let date: Date;

    if (typeof dateInput === 'string') {
        date = parseISO(dateInput);
    } else {
        date = dateInput;
    }

    if (!isValid(date)) {
        console.error('Invalid date for formatting:', dateInput);
        return 'Invalid Date';
    }

    return format(date, 'dd/MM/yyyy');
}
