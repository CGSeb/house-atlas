import { BUILDING, type CellBox, svgNumber } from '@/lib/building-layout';
import {
  type DpeLetter,
  type LabelScale,
  labelColors,
} from '@/lib/energy-labels';

export interface CellLabel {
  cell: number;
  letter: DpeLetter;
  scale?: LabelScale;
}

export const CELL_LETTER_SIZE = 24;
const FURNITURE_WIDTH = 60;

function Sofa() {
  return (
    <rect
      x={-14}
      y={-12}
      width={28}
      height={10}
      rx={3}
      className="fill-grass"
    />
  );
}

function Lamp() {
  return (
    <>
      <rect x={-1} y={-50} width={2} height={12} className="fill-foreground" />
      <path d="M -9 -32 A 9 9 0 0 1 9 -32 Z" className="fill-insulation" />
    </>
  );
}

function Table() {
  return (
    <>
      <rect x={-12} y={-20} width={24} height={4} className="fill-foreground" />
      <rect x={-10} y={-16} width={3} height={16} className="fill-foreground" />
      <rect x={7} y={-16} width={3} height={16} className="fill-foreground" />
    </>
  );
}

function Bed() {
  return (
    <>
      <rect x={-16} y={-20} width={3} height={20} className="fill-foreground" />
      <rect x={-13} y={-10} width={28} height={10} className="fill-furniture" />
    </>
  );
}

const FURNITURE = [Sofa, Lamp, Table, Bed];

function Furniture({ box }: { box: CellBox }) {
  const Piece = FURNITURE[box.index % FURNITURE.length] ?? Sofa;
  const scale = Math.min(1, box.width / FURNITURE_WIDTH);
  const bottom = box.y + BUILDING.cellHeight;
  return (
    <g
      data-part="furniture"
      transform={`translate(${svgNumber(box.x + box.width / 2)} ${bottom}) scale(${svgNumber(scale)})`}
    >
      <Piece />
    </g>
  );
}

function Letter({ box, label }: { box: CellBox; label: CellLabel }) {
  const colors = labelColors(label.letter, label.scale ?? 'energy');
  return (
    <g data-part="labelled-cell">
      <rect
        x={box.x + 1.5}
        y={box.y + 1.5}
        width={box.width - 3}
        height={BUILDING.cellHeight - 3}
        strokeWidth={3}
        className="stroke-foreground"
        style={{ fill: colors?.background }}
      />
      <text
        x={box.x + box.width / 2}
        y={box.y + BUILDING.cellHeight / 2}
        textAnchor="middle"
        dominantBaseline="central"
        fontSize={CELL_LETTER_SIZE}
        className="font-extrabold"
        style={{ fill: colors?.text }}
      >
        {label.letter}
      </text>
    </g>
  );
}

export function BuildingCell({
  box,
  furnished,
  label,
}: {
  box: CellBox;
  furnished: boolean;
  label?: CellLabel | undefined;
}) {
  return (
    <g data-part="cell">
      <rect
        x={box.x}
        y={box.y}
        width={box.width}
        height={BUILDING.cellHeight}
        className="fill-surface-raised"
      />
      {label !== undefined && <Letter box={box} label={label} />}
      {label === undefined && furnished && <Furniture box={box} />}
    </g>
  );
}
