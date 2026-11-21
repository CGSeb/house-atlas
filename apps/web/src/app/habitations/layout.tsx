import { SheetHeader } from './_components/sheet-header';

export default function HabitationsLayout({
  children,
}: LayoutProps<'/habitations'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SheetHeader />
      {children}
    </div>
  );
}
