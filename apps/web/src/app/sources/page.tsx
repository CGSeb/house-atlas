import type { Metadata } from 'next';
import { Section } from '@/components/section';
import { SiteFooter } from '@/components/site-footer';
import { SearchHeader } from '../_components/search-header';
import { DATA_SOURCES, type DataSource } from './_lib/data-sources';

export const metadata: Metadata = {
  title: 'Sources des données · House Atlas',
  robots: { index: false, follow: false },
};

function SourceCard({ source }: { source: DataSource }) {
  return (
    <li>
      <Section title={source.name}>
        <div className="space-y-1 text-sm">
          <p>
            <span className="text-muted">Producteur :</span> {source.producer}
          </p>
          <p>Utilisée pour {source.use}.</p>
          <p>
            <span className="text-muted">Licence :</span> {source.licence}
          </p>
          <p>
            <a
              href={source.url}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Site officiel de ${source.name} (nouvel onglet)`}
              className="text-foreground underline"
            >
              Site officiel
            </a>
          </p>
        </div>
      </Section>
    </li>
  );
}

export default function SourcesPage() {
  return (
    <div className="flex min-h-dvh flex-col">
      <SearchHeader />
      <main className="mx-auto w-full max-w-3xl flex-1 space-y-6 px-4 py-6 min-[720px]:px-6">
        <h1 className="text-xl font-extrabold">Sources des données</h1>
        <p>
          House Atlas assemble des données publiques françaises. Chaque
          information du site nomme sa source ; voici leur détail.
        </p>
        <ul className="space-y-4">
          {DATA_SOURCES.map((source) => (
            <SourceCard key={source.name} source={source} />
          ))}
        </ul>
      </main>
      <SiteFooter onSources />
    </div>
  );
}
