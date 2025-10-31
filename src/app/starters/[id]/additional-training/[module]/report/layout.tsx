import type { Metadata } from 'next';

export const metadata: Metadata = {
  title: 'Additional Training Report',
};

export default function ReportLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <>
        <style>{`
            @media print {
              body {
                -webkit-print-color-adjust: exact;
                print-color-adjust: exact;
              }
              @page {
                size: A4;
                margin: 20mm;
              }
              .no-print {
                display: none;
              }
            }
        `}</style>
        {children}
    </>
  );
}
