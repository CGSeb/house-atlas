import { Suspense } from 'react';
import { ApiBanner } from '@/components/api-banner';
import { SheetHeader } from './_components/sheet-header';

export default function HabitationsLayout({
  children,
}: LayoutProps<'/habitations'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SheetHeader />
      <Suspense fallback={null}>
        <ApiBanner />
      </Suspense>
      {children}
    </div>
  );
}
