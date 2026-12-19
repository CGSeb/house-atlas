import type { Building } from '@house-atlas/shared';
import { type RefObject, useEffect, useRef } from 'react';
import { DwellingLink } from '@/components/dwelling-link';
import {
  PanelBody,
  PanelFacts,
  PanelHeader,
  PanelHeadline,
  PanelSource,
} from '@/components/map-panel';
import { streetOf } from '@/lib/address-label';
import { drawnHeightLabel } from '@/lib/building-height';
import { dayLabel } from '@/lib/day-label';
import { labelColors } from '@/lib/energy-labels';
import { NO_DPE_BUILDING_COLOR } from '@/lib/map-colors';
import { MISSING } from '@/lib/missing-data';
import {
  type BuildingSelection,
  otherAddresses,
} from '@/lib/use-building-selection';

interface BuildingPanelProps {
  selection: BuildingSelection;
  onClose: () => void;
  focusRequest?: number | null;
}

const KINDS = {
  house: { eyebrow: 'La maison', open: 'Ouvrir la maison' },
  building: { eyebrow: 'Le bâtiment', open: 'Ouvrir la fiche' },
} as const;

function kindOf({ addresses, usage }: Building) {
  return addresses.length === 1 && usage === 'individualHousing'
    ? KINDS.house
    : KINDS.building;
}

function addressTitle({ addresses }: Building): string {
  const [first] = addresses;
  if (first === undefined) return 'Aucune adresse';
  const street = streetOf(first.label);
  const others = otherAddresses(addresses);
  return others === null ? street : `${street} (${others})`;
}

function diagnosisSentence(diagnosisDate: string | null): string {
  return diagnosisDate === null
    ? 'Diagnostic non daté.'
    : `Diagnostic du ${dayLabel(diagnosisDate)}.`;
}

function EnergyLabel({ building }: { building: Building }) {
  const label = building.energyLabel;
  const colors = label === null ? undefined : labelColors(label, 'energy');
  if (colors === undefined) {
    return (
      <div className="grid gap-2">
        <PanelHeadline
          className="rounded-lg border border-border px-4 py-3 text-foreground"
          style={{ backgroundColor: NO_DPE_BUILDING_COLOR }}
        >
          {MISSING.diagnosis}
        </PanelHeadline>
        <p className="text-base">Le bâtiment est blanc cassé sur la carte.</p>
      </div>
    );
  }
  return (
    <div className="grid gap-2">
      <PanelHeadline
        className="rounded-lg px-4 py-3"
        style={{ backgroundColor: colors.background, color: colors.text }}
      >
        {`Étiquette ${label}`}
      </PanelHeadline>
      <p className="text-base">
        {`Pour l'énergie, sur une échelle de A à G. ${diagnosisSentence(building.diagnosisDate)}`}
      </p>
    </div>
  );
}

function factsOf(building: Building): [string, string][] {
  const facts: [string, string][] = [
    ['Construction', String(building.constructionYear ?? MISSING.year)],
    ['Hauteur', drawnHeightLabel(building)],
  ];
  if (building.addresses.length === 0) {
    facts.push(['Identifiant RNB', building.rnbId]);
  }
  return facts;
}

function BuildingFacts({ building }: { building: Building }) {
  const [first] = building.addresses;
  return (
    <>
      <EnergyLabel building={building} />
      <PanelFacts facts={factsOf(building)} />
      <PanelSource>Source : DPE (ADEME), BDNB (CSTB)</PanelSource>
      {first === undefined ? null : (
        <DwellingLink addressId={first.id} label={kindOf(building).open} />
      )}
    </>
  );
}

function SelectionBody({ selection }: { selection: BuildingSelection }) {
  switch (selection.status) {
    case 'loading':
      return (
        <output className="block text-muted">Chargement du bâtiment…</output>
      );
    case 'error':
      return (
        <output className="block">
          Les informations de ce bâtiment sont indisponibles pour le moment.
        </output>
      );
    case 'ready':
      return <BuildingFacts building={selection.building} />;
  }
}

function useEscapeToClose(
  panel: RefObject<HTMLElement | null>,
  onClose: () => void,
): void {
  useEffect(() => {
    const close = (event: KeyboardEvent): void => {
      if (event.key !== 'Escape') return;
      if (panel.current?.contains(document.activeElement)) onClose();
    };
    document.addEventListener('keydown', close);
    return () => document.removeEventListener('keydown', close);
  }, [panel, onClose]);
}

export function BuildingPanel({
  selection,
  onClose,
  focusRequest = null,
}: BuildingPanelProps) {
  const panel = useRef<HTMLElement>(null);
  useEscapeToClose(panel, onClose);

  useEffect(() => {
    if (focusRequest !== null) panel.current?.focus();
  }, [focusRequest]);

  const building = selection.status === 'ready' ? selection.building : null;
  return (
    <section ref={panel} tabIndex={-1} aria-label="Bâtiment sélectionné">
      <PanelHeader
        eyebrow={
          building === null ? KINDS.building.eyebrow : kindOf(building).eyebrow
        }
        eyebrowTone="accent"
        title={building === null ? 'Bâtiment' : addressTitle(building)}
        onClose={onClose}
      />
      <PanelBody>
        <SelectionBody selection={selection} />
      </PanelBody>
    </section>
  );
}
