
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
            <div className="relative h-12 w-40 md:h-16 md:w-52">
                <Image
                src="/new-logo.png"
                alt="Brand Logo"
                fill
                priority
                className="object-contain filter invert brightness-0"
                sizes="(max-width: 768px) 10rem, 13rem"
                />
            </div>
        </div>
        <div className="flex-1 flex justify-center">
             <h1 className="text-xl md:text-2xl font-bold text-center hidden sm:block">Warehouse Training Tracker</h1>
        </div>
        <div className="flex-1 flex justify-end items-center gap-4">
            {trainerName ? (
            <>
                <div className='text-right hidden sm:block'>
                    <p className="text-sm font-medium">Trainer</p>
                    <p className="font-bold text-yellow-300 text-sm">
                    {trainerName}
                    </p>
                </div>
                <Button
                size="sm"
                variant="destructive"
                onClick={logout}
                className="text-xs h-auto px-3 py-2 rounded-md"
                >
                <LogOut className="mr-1 h-3 w-3" />
                Logout
                </Button>
            </>
            ) : (
            <span className="font-bold text-yellow-300 opacity-80 text-sm">
                Not Logged In
            </span>
            )}
        </div>
      </div>
      <h1 className="sm:hidden text-lg font-bold text-center mt-2">Warehouse Training Tracker</h1>
    </header>
  );
}
