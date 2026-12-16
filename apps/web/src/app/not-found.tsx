import { PageNotFound } from '@/components/page-not-found';
import { SearchHeader } from './_components/search-header';

export default function NotFound() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SearchHeader />
      <PageNotFound />
    </div>
  );
}
