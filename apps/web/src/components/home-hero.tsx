import { type ReactNode, useId } from 'react';

interface HomeHeroProps {
  search: ReactNode;
}

export function HomeHero({ search }: HomeHeroProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="mx-auto w-full max-w-3xl px-4 pt-12 pb-8 text-center min-[720px]:px-6 min-[720px]:pt-24 min-[720px]:pb-12"
    >
      <p className="mb-6 inline-block rounded-full bg-surface-sunken px-3.5 py-1.5 text-sm font-medium text-foreground">
        Pilote : Balma et Pechbusque (Haute-Garonne)
      </p>
      <h1
        id={titleId}
        className="text-3xl leading-tight font-bold tracking-tight text-balance min-[720px]:text-5xl"
      >
        {"Tout ce que les données publiques disent d'une adresse"}
      </h1>
      <p className="mx-auto mt-4 mb-8 max-w-xl text-base text-muted min-[720px]:text-lg">
        Énergie, bâtiment, risques, services et prix du quartier, avec la source
        de chaque information.
      </p>
      <div className="mx-auto max-w-xl text-left">{search}</div>
    </section>
  );
}
