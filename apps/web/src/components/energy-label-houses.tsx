import type { Neighbourhood } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import { energyColor } from '@/lib/energy-labels';
import { type LabelHouse, labelHouses } from '@/lib/label-houses';

interface EnergyLabelHousesProps {
  energyLabels: Neighbourhood['energyLabels'];
}

const MIN_WALL = '2px';

function House({ label, wall }: LabelHouse) {
  return (
    <>
      <svg
        focusable="false"
        data-part="roof"
        viewBox="0 0 64 24"
        preserveAspectRatio="none"
        className="block h-5 w-full overflow-visible min-[720px]:h-7"
      >
        <polygon
          points="2,23 32,2 62,23"
          strokeWidth={2}
          strokeLinejoin="round"
          vectorEffect="non-scaling-stroke"
          className="stroke-foreground"
          style={{ fill: energyColor(label) }}
        />
      </svg>
      <div
        data-part="wall"
        className="w-[78%] border-2 border-b-0 border-foreground bg-surface-raised"
        style={{
          height: `calc(var(--wall-full) * ${wall.toFixed(4)})`,
          minHeight: MIN_WALL,
        }}
      />
    </>
  );
}

function Column(house: LabelHouse) {
  return (
    <div
      data-label={house.label}
      className="flex w-full max-w-18 flex-col items-center justify-end"
    >
      <span className="mb-1 text-sm font-extrabold tabular-nums min-[720px]:text-lg">
        {formatWholeNumber(house.count)}
      </span>
      {house.count > 0 && <House {...house} />}
    </div>
  );
}

export function EnergyLabelHouses({ energyLabels }: EnergyLabelHousesProps) {
  const houses = labelHouses(energyLabels);
  return (
    <div className="w-full text-foreground">
      <div
        aria-hidden="true"
        data-drawing="label-houses"
        className="[--wall-full:9rem] min-[720px]:[--wall-full:14rem]"
      >
        <div className="flex items-end justify-around gap-1 px-2 min-[720px]:gap-3">
          {houses.map((house) => (
            <Column key={house.label} {...house} />
          ))}
        </div>
        <div className="h-3 bg-grass" />
        <div
          data-part="letters"
          className="flex justify-around gap-1 bg-facade px-2 py-1 min-[720px]:gap-3"
        >
          {houses.map(({ label }) => (
            <span
              key={label}
              className="w-full max-w-18 text-center text-base font-extrabold"
            >
              {label}
            </span>
          ))}
        </div>
      </div>
      <ul className="sr-only">
        {houses.map(({ label, reading }) => (
          <li key={label}>{reading}</li>
        ))}
      </ul>
    </div>
  );
}
