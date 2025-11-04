import type { Metadata } from 'next';
import './globals.css';
import { Toaster } from '@/components/ui/toaster';
import { AppProvider } from './contexts/app-provider';
import { Plus_Jakarta_Sans } from 'next/font/google';
import Image from 'next/image';

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ['latin'],
  display: 'swap',
  variable: '--font-plus-jakarta-sans',
});


export const metadata: Metadata = {
  title: 'Warehouse Wizard',
  description: 'Warehouse Training Tracker',
  icons: {
    icon: 'data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><text y=%22.9em%22 font-size=%2290%22>📦</text></svg>',
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" suppressHydrationWarning className={plusJakartaSans.variable}>
      <head />
      <body className="font-body antialiased flex flex-col min-h-screen" suppressHydrationWarning>
        <AppProvider>
          <div className="flex-grow">
            {children}
          </div>
          <Toaster />
          <footer className="bg-primary text-primary-foreground p-4">
            <div className="max-w-7xl mx-auto flex justify-center items-center">
                <Image
                src="/footerfile.svg"
                alt="Footer Logo"
                width={100}
                height={25}
                className="object-contain filter invert brightness-0"
                />
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
