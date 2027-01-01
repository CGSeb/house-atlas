import { SiteFooter } from '@/components/site-footer';
import { SearchHeader } from '../_components/search-header';

export default function QuartiersLayout({
  children,
}: LayoutProps<'/quartiers'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SearchHeader />
      {children}
      <SiteFooter />
    </div>
  );
}
