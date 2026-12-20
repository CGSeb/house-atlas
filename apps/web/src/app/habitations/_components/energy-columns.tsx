import { SHEET_COLUMN } from '@/lib/sheet-column';
import { DpeScale, type ScaleNote } from '@/components/dpe-scale';
import { DrawingColumns } from '@/components/drawing-columns';
import { type DrawingRow, DrawingRows } from '@/components/drawing-rows';
import type { DescribedDiagnosis } from '../_lib/diagnosis-details-format';
import {
  consumptionFootnote,
  consumptionRows,
  consumptionTitle,
  originNote,
} from '../_lib/energy-format';
import { UNKNOWN_LABEL } from '../_lib/format';

interface ScaleReading {
  label: string | null;
  notes?: readonly ScaleNote[];
}

export interface EnergyTop {
  energy: ScaleReading;
  climate: ScaleReading;
  marker: string;
  diagnosisRows: readonly DrawingRow[];
}

interface EnergyColumnsProps {
  top: EnergyTop;
  described: DescribedDiagnosis | null;
}

function RowsGroup({
  title,
  rows,
  footnote,
}: {
  title: string;
  rows: readonly DrawingRow[];
  footnote?: string;
}) {
  return (
    <div className="space-y-3">
      <h3 className="text-section-title font-extrabold">{title}</h3>
      <DrawingRows rows={rows} />
      {footnote === undefined ? null : (
        <p className="text-xs text-muted">{footnote}</p>
      )}
    </div>
  );
}

function DiagnosisAndConsumption({ top, described }: EnergyColumnsProps) {
  return (
    <div className="space-y-8">
      <RowsGroup title="Le diagnostic" rows={top.diagnosisRows} />
      {described === null ? null : (
        <RowsGroup
          title={consumptionTitle(described)}
          rows={consumptionRows(described)}
          footnote={consumptionFootnote(described)}
        />
      )}
    </div>
  );
}

function OriginNote({ described }: { described: DescribedDiagnosis | null }) {
  const note = described === null ? null : originNote(described);
  if (note === null) return null;
  return (
    <p>
      <strong className="font-semibold">{note.lead}</strong>
      {note.rest}
    </p>
  );
}

function hasNote(described: DescribedDiagnosis | null): boolean {
  return described !== null && originNote(described) !== null;
}

export function EnergyColumns({ top, described }: EnergyColumnsProps) {
  const { energy, climate, marker } = top;
  const columns = [
    {
      key: 'energie',
      body: {
        text: (
          <DpeScale
            scale="energy"
            title="Étiquette énergie"
            label={energy.label}
            missing={UNKNOWN_LABEL}
            hint="Logement économe en haut, énergivore en bas."
            notes={energy.notes}
            marker={marker}
          />
        ),
      },
    },
    {
      key: 'climat',
      body: {
        text: (
          <DpeScale
            scale="climate"
            title="Étiquette climat"
            label={climate.label}
            missing={UNKNOWN_LABEL}
            hint="Peu d’émissions en haut, beaucoup en bas."
            notes={climate.notes}
            marker={marker}
          />
        ),
      },
    },
    {
      key: 'diagnostic',
      body: {
        text: <DiagnosisAndConsumption top={top} described={described} />,
      },
    },
  ];
  return (
    <div className="space-y-3">
      <DrawingColumns
        columns={columns}
        {...(hasNote(described)
          ? { note: <OriginNote described={described} /> }
          : {})}
      />
      <p className={`${SHEET_COLUMN} text-xs text-muted`}>
        Le DPE estime la consommation d’énergie d’un logement (étiquette
        énergie) et ses émissions de gaz à effet de serre (étiquette climat), de
        A, la meilleure, à G.
      </p>
    </div>
  );
}
