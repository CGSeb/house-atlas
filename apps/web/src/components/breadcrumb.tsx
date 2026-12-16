import type { ReactNode } from 'react';

export interface BreadcrumbItem {
  key: string;
  content: ReactNode;
  current?: boolean;
}

export function Breadcrumb({ items }: { items: readonly BreadcrumbItem[] }) {
  return (
    <nav aria-label="Fil d’Ariane" className="text-sm text-muted">
      <ol className="flex flex-wrap gap-x-1.5">
        {items.map((item, index) => (
          <li
            key={item.key}
            aria-current={item.current === true ? 'page' : undefined}
          >
            {index === 0 ? null : (
              <span aria-hidden className="mr-1.5">
                ›
              </span>
            )}
            {item.content}
          </li>
        ))}
      </ol>
    </nav>
  );
}
