import type { Neighbourhood } from '@house-atlas/shared';
import { KeyFigure } from '@/components/key-figure';
import { Section } from '@/components/section';
import { formatWholeNumber } from '@/lib/count-format';
import {
  HEAT_ISLAND_PAGE_LEVELS,
  type HeatIsland,
  heatIslandIntensity,
} from '@/lib/heat-island';

const STUDIED_AREAS = 1955;

type HeatIslandArea = Pick<Neighbourhood, 'kind' | 'heatIsland'>;

function Studied({
  heatIsland,
  wholeCommune,
}: {
  heatIsland: HeatIsland;
  wholeCommune: boolean;
}) {
  return (
    <>
      <div className="grid grid-cols-2 gap-2 min-[720px]:grid-cols-4">
        <KeyFigure
          label="Écart maximal estimé"
          value={heatIslandIntensity(heatIsland)}
          unit="°C"
          context={HEAT_ISLAND_PAGE_LEVELS[heatIsland.level]}
        />
      </div>
      <p className="mt-3">
        C’est l’écart de température de l’air avec une zone où l’effet de la
        ville est négligeable, au plus fort d’une année type de 2010-2020. C’est
        un calcul, pas une mesure sur place.
      </p>
      <p className="mt-2">
        {wholeCommune
          ? 'Le chiffre vaut pour toute la commune.'
          : 'Le chiffre vaut pour un grand quartier de l’Insee : des quartiers voisins peuvent avoir le même.'}
      </p>
      <p className="mt-2">
        Les {formatWholeNumber(STUDIED_AREAS)} grands quartiers étudiés en
        France vont de +4,5 à +10,1 °C. House Atlas dit l’écart moins marqué
        sous 6,5 °C et plus marqué à partir de 7,5 °C.
      </p>
    </>
  );
}

function notStudiedMessage(wholeCommune: boolean): string {
  const subject = wholeCommune
    ? 'Cette commune n’a pas été étudiée'
    : 'Ce quartier n’a pas été étudié';
  return `${subject} : l’estimation ne couvre qu’une partie des villes de France. Cela ne veut pas dire qu’il n’y fait pas plus chaud.`;
}

export function NeighbourhoodHeatIsland({
  neighbourhood,
}: {
  neighbourhood: HeatIslandArea;
}) {
  const { heatIsland } = neighbourhood;
  const wholeCommune = neighbourhood.kind === 'wholeCommune';
  return (
    <Section
      id="ilot-de-chaleur"
      title="Îlot de chaleur"
      lede="En ville, l’air est plus chaud qu’aux alentours : les bâtiments et les sols gardent la chaleur, et la végétation manque pour rafraîchir."
    >
      <div className="text-sm">
        {heatIsland === null ? (
          <p>{notStudiedMessage(wholeCommune)}</p>
        ) : (
          <Studied heatIsland={heatIsland} wholeCommune={wholeCommune} />
        )}
        <p className="mt-3 text-xs text-muted">
          Source : BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024).
        </p>
      </div>
    </Section>
  );
}
