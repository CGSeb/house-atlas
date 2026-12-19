import {
  Building2,
  Euro,
  type LucideIcon,
  TriangleAlert,
  Zap,
} from 'lucide-react';

const TOPICS: readonly { icon: LucideIcon; title: string; text: string }[] = [
  {
    icon: Zap,
    title: 'Énergie',
    text: 'L’étiquette DPE du logement ou du bâtiment, et ce qu’elle veut dire.',
  },
  {
    icon: Building2,
    title: 'Bâtiment',
    text: 'Année, matériaux, niveaux, logements, copropriété.',
  },
  {
    icon: TriangleAlert,
    title: 'Risques',
    text: 'Argiles, inondation, séismes, radon et catastrophes reconnues.',
  },
  {
    icon: Euro,
    title: 'Prix et loyers',
    text: 'Prix médian des ventes du quartier et loyers estimés de la commune.',
  },
];

export function SheetOverview() {
  return (
    <section
      aria-label="Ce que contient une fiche"
      className="mx-auto grid w-full max-w-5xl grid-cols-1 gap-4 px-4 pt-6 pb-12 min-[720px]:grid-cols-2 min-[720px]:px-6 min-[1024px]:grid-cols-4"
    >
      {TOPICS.map(({ icon: Icon, title, text }) => (
        <article
          key={title}
          className="rounded-xl border border-border bg-surface-raised p-4.5"
        >
          <span className="grid size-9 place-items-center rounded-lg bg-surface-sunken text-foreground">
            <Icon aria-hidden className="size-5" />
          </span>
          <h2 className="mt-2.5 mb-1 font-semibold">{title}</h2>
          <p className="text-sm text-muted">{text}</p>
        </article>
      ))}
    </section>
  );
}
