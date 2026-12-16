import type {
  AddressRisks,
  AddressSuggestion,
  ListedRisk,
} from '@house-atlas/shared';
import type { ReactNode } from 'react';
import {
  clayLabel,
  disasterLabel,
  georisquesReportUrl,
  listedRiskLabel,
  preventionPlanLabel,
  radonLabel,
  seismicLabel,
} from '../_lib/risk-labels';
import type { BlockSource } from '../_lib/sheet-sources';
import type { RisksState } from '../_lib/use-address-risks';
import { SheetBlock } from './sheet-block';

interface RiskPartProps {
  title: string;
  explanation?: string;
  children: ReactNode;
}

function RiskPart({ title, explanation, children }: RiskPartProps) {
  return (
    <div className="space-y-1">
      <h3 className="font-medium">{title}</h3>
      {children}
      {explanation === undefined ? null : (
        <p className="text-muted">{explanation}</p>
      )}
    </div>
  );
}

function Lines({ lines, empty }: { lines: string[]; empty: string }) {
  if (lines.length === 0) return <p>{empty}</p>;
  return (
    <ul className="list-disc space-y-1 pl-5">
      {lines.map((line, index) => (
        <li key={`${index}-${line}`}>{line}</li>
      ))}
    </ul>
  );
}

interface ListedRisksProps {
  title: string;
  risks: ListedRisk[];
  empty: string;
}

function ListedRisks({ title, risks, empty }: ListedRisksProps) {
  return (
    <div>
      <h4 className="text-muted">{title}</h4>
      <Lines lines={risks.map(listedRiskLabel)} empty={empty} />
    </div>
  );
}

const DISCLAIMER =
  'Ces informations ne remplacent pas l’état des risques obligatoire lors d’une vente ou d’une location.';

function GroundParts({ risks }: { risks: AddressRisks }) {
  return (
    <>
      <RiskPart
        title="Argiles"
        explanation="Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons."
      >
        <p>{clayLabel(risks.clayExposure)}</p>
      </RiskPart>
      <RiskPart
        title="Sismicité"
        explanation="La France est découpée en 5 zones de sismicité, qui fixent les règles de construction parasismique."
      >
        <p>{seismicLabel(risks.seismicZone)}</p>
      </RiskPart>
      <RiskPart
        title="Radon"
        explanation="Le radon est un gaz radioactif naturel qui sort du sol et peut s’accumuler dans les bâtiments."
      >
        <p>{radonLabel(risks.radonClass)}</p>
      </RiskPart>
    </>
  );
}

function CommuneParts({ risks }: { risks: AddressRisks }) {
  return (
    <>
      <RiskPart title="Risques recensés pour la commune">
        <ListedRisks
          title="Risques naturels"
          risks={risks.naturalRisks}
          empty="Aucun risque naturel recensé pour la commune"
        />
        <ListedRisks
          title="Risques technologiques"
          risks={risks.technologicalRisks}
          empty="Aucun risque technologique recensé pour la commune"
        />
      </RiskPart>
      <RiskPart
        title="Plans de prévention de la commune"
        explanation="Un plan de prévention des risques (PPR) délimite les zones exposées et y fixe des règles de construction."
      >
        <Lines
          lines={risks.preventionPlans.map(preventionPlanLabel)}
          empty="Aucun plan de prévention des risques pour la commune"
        />
      </RiskPart>
      <RiskPart
        title="Catastrophes naturelles de la commune"
        explanation="Un arrêté de catastrophe naturelle reconnaît qu’un événement a causé des dégâts exceptionnels dans la commune ; il permet aux sinistrés d’être indemnisés par leur assurance."
      >
        <Lines
          lines={risks.disasters.map(disasterLabel)}
          empty="Aucun arrêté de catastrophe naturelle publié pour la commune"
        />
      </RiskPart>
    </>
  );
}

function RiskParts({
  risks,
  address,
}: {
  risks: AddressRisks;
  address: AddressSuggestion;
}) {
  return (
    <div className="space-y-4">
      <p className="font-medium">{DISCLAIMER}</p>
      <GroundParts risks={risks} />
      <CommuneParts risks={risks} />
      <p>
        <a
          href={georisquesReportUrl(address, risks.communeCode)}
          target="_blank"
          rel="noopener noreferrer"
          className="text-accent underline"
        >
          Voir le rapport Géorisques de cette adresse (nouvel onglet)
        </a>
      </p>
    </div>
  );
}

function RisksContent({
  state,
  address,
}: {
  state: RisksState;
  address: AddressSuggestion;
}) {
  switch (state.status) {
    case 'loading':
      return (
        <output className="block text-muted">Chargement des risques…</output>
      );
    case 'error':
      return (
        <p>Les risques de cette adresse sont indisponibles pour le moment.</p>
      );
    case 'ready':
      return <RiskParts risks={state.risks} address={address} />;
  }
}

interface RisksBlockProps {
  address: AddressSuggestion;
  source: BlockSource;
  state: RisksState;
}

export function RisksBlock({ address, source, state }: RisksBlockProps) {
  return (
    <SheetBlock id="risques" title="Risques" source={source}>
      <RisksContent state={state} address={address} />
    </SheetBlock>
  );
}
