
'use client';

import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import { LogOut } from 'lucide-react';
import Image from 'next/image';

export function Header() {
  const { trainerName, logout } = useApp();

  return (
    <header className="bg-primary text-primary-foreground shadow-lg p-4">
      <div className="max-w-7xl mx-auto flex justify-between items-center">
        <div className="flex-1 flex justify-start">
            <div className="relative h-10 w-32">
                <Image
                src="/new-logo.png"
                alt="Brand Logo"
                fill
                priority
                className="object-contain filter invert brightness-0"
                />
            </div>
        </div>
        <div className="flex-1 flex justify-center">
            <h1 className="text-2xl font-bold text-center">Warehouse Training Tracker</h1>
        </div>
        <div className="flex-1 flex justify-end">
            <div className="text-sm font-medium flex items-center space-x-3">
                {trainerName ? (
                <>
                    <span className="font-bold text-yellow-300">
                    Trainer: {trainerName}
                    </span>
                    <Button
                    size="sm"
                    variant="destructive"
                    onClick={logout}
                    className="text-xs h-auto px-2 py-1 rounded-full"
                    >
                    <LogOut className="mr-1 h-3 w-3" />
                    Logout
                    </Button>
                </>
                ) : (
                <span className="font-bold text-yellow-300 opacity-80">
                    Not Logged In
                </span>
                )}
            </div>
        </div>
      </div>
    </header>
  );
}
