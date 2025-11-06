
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
    icon: [
      { url: '/favicon.png', type: 'image/png' },
    ],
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
                width={80}
                height={20}
                className="object-contain filter invert brightness-0"
                style={{ height: 'auto' }}
                />
            </div>
          </footer>
        </AppProvider>
      </body>
    </html>
  );
}
