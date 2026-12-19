import { type ReactNode, useId } from 'react';
import { HomeStreet } from './home-street';

interface HomeSceneProps {
  search: ReactNode;
}

export function HomeScene({ search }: HomeSceneProps) {
  const titleId = useId();
  return (
    <section
      aria-labelledby={titleId}
      className="flex min-h-[calc(100dvh-3.75rem)] flex-col bg-sky text-foreground"
    >
      <div className="mx-auto w-full max-w-[800px] px-4 pt-10 pb-10 min-[720px]:px-6 min-[720px]:pt-14">
        <h1
          id={titleId}
          className="text-center text-4xl leading-tight font-extrabold tracking-tight text-balance min-[720px]:text-[3.5rem]"
        >
          {"Regardez dans la maison avant d'y entrer"}
        </h1>
        <div className="mx-auto max-w-[632px]">
          <div className="mt-8">{search}</div>
          <p className="mt-3 text-base">
            {"Pour l'instant à Balma et Pechbusque."}
          </p>
        </div>
      </div>
      <div className="mt-auto">
        <HomeStreet />
      </div>
    </section>
  );
}
