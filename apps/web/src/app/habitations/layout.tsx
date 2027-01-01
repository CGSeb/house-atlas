import { SiteFooter } from '@/components/site-footer';

export default function HabitationsLayout({
  children,
}: LayoutProps<'/habitations'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      {children}
      <SiteFooter />
    </div>
  );
}
