import type { ReactNode } from 'react';
import { Section } from '@/components/section';
import type { BlockSource } from '../_lib/sheet-sources';

interface SheetBlockProps {
  title: string;
  source: BlockSource;
  children: ReactNode;
  edgeToEdge?: boolean | undefined;
}

export function SheetBlock({
  title,
  source,
  children,
  edgeToEdge,
}: SheetBlockProps) {
  return (
    <Section
      title={title}
      edgeToEdge={edgeToEdge}
      source={{
        title: source.title,
        name: source.name,
        date: source.date,
        details: source.details.map((detail) => <p key={detail}>{detail}</p>),
      }}
    >
      <div className="text-sm">{children}</div>
    </Section>
  );
}
