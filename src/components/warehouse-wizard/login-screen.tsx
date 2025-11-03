
'use client';

import { useApp } from '@/app/contexts/app-provider';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import { Terminal } from 'lucide-react';
import React, { useState } from 'react';
import Image from 'next/image';

export function LoginScreen() {
  const { login, trainerNames } = useApp();
  const [trainerName, setTrainerName] = useState('');
  const [password, setPassword] = useState('');

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (trainerName && password) {
      login(trainerName, password);
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
       <header className="p-2 bg-primary text-primary-foreground w-full shadow-lg flex justify-between items-center">
         <div className="flex-1 flex justify-start">
            <div className="relative h-12 w-48">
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
            <h1 className="text-lg font-bold text-center">Warehouse Training Tracker</h1>
         </div>
         <div className="flex-1"></div>
       </header>
      <main className="flex-grow flex items-center justify-center p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center">
            <CardTitle className="text-3xl font-bold text-foreground">
              Trainer Login
            </CardTitle>
            <CardDescription>
              Please identify yourself to access the tracker.
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleLogin} className="space-y-6">
              <div className="space-y-2">
                <Label htmlFor="trainer-name-select">Select Your Name</Label>
                <Select value={trainerName} onValueChange={setTrainerName} required>
                  <SelectTrigger id="trainer-name-select">
                    <SelectValue placeholder="--- Select Trainer ---" />
                  </SelectTrigger>
                  <SelectContent>
                    {trainerNames.map((name) => (
                      <SelectItem key={name} value={name}>
                        {name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="trainer-password">Enter Password</Label>
                <Input
                  type="password"
                  id="trainer-password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  required
                  placeholder="Enter your password"
                />
              </div>
              <Button
                type="submit"
                className="w-full py-3 text-base font-semibold"
              >
                Log In
              </Button>
            </form>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
