import type {
  AmenityKind,
  DwellingInternet,
  NearbyServices,
} from '@house-atlas/shared';
import {
  Baby,
  Blocks,
  BookOpen,
  Croissant,
  GraduationCap,
  type LucideIcon,
  Mail,
  Pill,
  School,
  ShoppingBasket,
  Siren,
  Stethoscope,
} from 'lucide-react';
import { CardGroup } from '@/components/card-group';
import {
  AMENITY_GROUPS,
  amenityDetail,
  amenityLabel,
  amenityMissing,
} from '../_lib/nearby-services-format';
import type { BlockSource } from '../_lib/sheet-sources';
import type { NearbyServicesState } from '../_lib/use-nearby-services';
import { InternetGroup } from './internet-group';
import { PlaceCard } from './place-card';
import { SheetBlock } from './sheet-block';
import { TransitCards } from './transit-cards';

const ICONS: Record<Exclude<AmenityKind, 'trainStation'>, LucideIcon> = {
  nursery: Baby,
  nurserySchool: Blocks,
  elementarySchool: BookOpen,
  middleSchool: School,
  highSchool: GraduationCap,
  generalPractitioner: Stethoscope,
  pharmacy: Pill,
  emergency: Siren,
  bakery: Croissant,
  grocery: ShoppingBasket,
  postOffice: Mail,
};

function AmenityGroups({ services }: { services: NearbyServices }) {
  return AMENITY_GROUPS.map(({ title, tone, kinds }) => (
    <div key={title}>
      <CardGroup title={title} tone={tone}>
        {kinds.map((kind) => {
          const amenity = services.amenities[kind];
          return (
            <PlaceCard
              key={kind}
              icon={ICONS[kind]}
              tone={tone}
              label={amenityLabel(kind)}
              distance={amenity.nearest?.distance ?? null}
              missing={amenityMissing(kind)}
              detail={amenityDetail(amenity)}
            />
          );
        })}
      </CardGroup>
      {tone === 'education' ? (
        <p className="mt-2 text-muted">
          L’école la plus proche n’est pas forcément celle du secteur de
          l’adresse : la commune fixe la carte scolaire.
        </p>
      ) : null}
    </div>
  ));
}

function NearbyServicesList({ services }: { services: NearbyServices }) {
  return (
    <div className="space-y-5">
      <p className="text-muted">
        Distances à vol d’oiseau, le trajet réel est plus long.
      </p>
      <TransitCards services={services} />
      <AmenityGroups services={services} />
    </div>
  );
}

interface NearbyServicesBlockProps {
  internet: DwellingInternet | null;
  state: NearbyServicesState;
  source: BlockSource;
}

export function NearbyServicesBlock({
  internet,
  state,
  source,
}: NearbyServicesBlockProps) {
  return (
    <SheetBlock title="Services" source={source}>
      <div className="space-y-5">
        <InternetGroup internet={internet} />
        <NearbyServicesContent state={state} />
      </div>
    </SheetBlock>
  );
}

function NearbyServicesContent({ state }: { state: NearbyServicesState }) {
  return (
    <>
      {state.status === 'loading' ? (
        <output className="block text-muted">
          Chargement des services à proximité…
        </output>
      ) : null}
      {state.status === 'error' ? (
        <p role="alert">
          Les services proches de cette adresse sont indisponibles pour le
          moment.
        </p>
      ) : null}
      {state.status === 'ready' ? (
        <NearbyServicesList services={state.services} />
      ) : null}
    </>
  );
}
