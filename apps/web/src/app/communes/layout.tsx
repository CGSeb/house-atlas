import { SearchHeader } from '../_components/search-header';

export default function CommunesLayout({ children }: LayoutProps<'/communes'>) {
  return (
    <div className="flex min-h-dvh flex-col">
      <SearchHeader />
      {children}
    </div>
  );
}
