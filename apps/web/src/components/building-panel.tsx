import type { Building } from '@house-atlas/shared';
import { type RefObject, useEffect, useRef } from 'react';
import { DwellingLink } from '@/components/dwelling-link';
import { PanelBody, PanelHeader } from '@/components/map-panel';
import { drawnHeightLabel } from '@/lib/building-height';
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

function addressSummary({ addresses }: Building): string {
  const [first] = addresses;
  if (first === undefined) return 'Aucune adresse';
  const others = otherAddresses(addresses);
  return others === null ? first.label : `${first.label} (${others})`;
}

function LargeLabel({ label }: { label: string | null }) {
  const colors = label === null ? undefined : labelColors(label, 'energy');
  return (
    <div className="flex items-center gap-4">
      <span
        aria-hidden="true"
        className={`grid size-14 shrink-0 place-items-center rounded-lg text-3xl font-extrabold ${colors === undefined ? 'border border-border' : ''}`}
        style={{
          backgroundColor: colors?.background ?? NO_DPE_BUILDING_COLOR,
          color: colors?.text ?? '#000000',
        }}
      >
        {colors === undefined ? '–' : label}
      </span>
      <div>
        <p className="font-semibold">
          {colors === undefined
            ? MISSING.diagnosis
            : `Étiquette énergie ${label}`}
        </p>
        <p className="text-muted">
          {colors === undefined
            ? 'Le bâtiment est blanc cassé sur la carte.'
            : 'Dernier DPE publié du bâtiment.'}
        </p>
      </div>
    </div>
  );
}

function BuildingFacts({ building }: { building: Building }) {
  const [first] = building.addresses;
  return (
    <>
      <LargeLabel label={building.energyLabel} />
      <dl className="grid grid-cols-[auto_1fr] gap-x-3 gap-y-1">
        <dt className="text-muted">Construction</dt>
        <dd>{building.constructionYear ?? MISSING.year}</dd>
        <dt className="text-muted">Hauteur</dt>
        <dd>{drawnHeightLabel(building)}</dd>
        <dt className="text-muted">Identifiant RNB</dt>
        <dd>{building.rnbId}</dd>
      </dl>
      {first === undefined ? null : <DwellingLink addressId={first.id} />}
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

  return (
    <section ref={panel} tabIndex={-1} aria-label="Bâtiment sélectionné">
      <PanelHeader
        eyebrow="Bâtiment"
        title={
          selection.status === 'ready'
            ? addressSummary(selection.building)
            : 'Bâtiment'
        }
        onClose={onClose}
      />
      <PanelBody>
        <SelectionBody selection={selection} />
      </PanelBody>
    </section>
  );
}
