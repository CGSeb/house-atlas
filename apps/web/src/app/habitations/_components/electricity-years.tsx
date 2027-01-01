import type { BuildingElectricity } from '@house-atlas/shared';
import { formatWholeNumber } from '@/lib/count-format';
import { barShare, kilowattHoursLabel } from '../_lib/electricity-format';

type ElectricityYear = BuildingElectricity['years'][number];

function YearBar({ share, latest }: { share: number; latest: boolean }) {
  return (
    <div aria-hidden className="w-[calc(100%-6rem)] max-w-[60%] shrink-0">
      <div
        className={`h-4 ${latest ? 'bg-foreground' : 'bg-muted/60'}`}
        style={{ width: `${share}%` }}
      />
    </div>
  );
}

export function ElectricityYears({ years }: { years: ElectricityYear[] }) {
  const maximum = Math.max(...years.map(({ perDwelling }) => perDwelling));
  return (
    <table className="w-full border-collapse self-start text-left min-[960px]:col-start-2 min-[960px]:row-span-2 min-[960px]:row-start-1">
      <caption className="sr-only">Par année</caption>
      <thead className="text-sm text-muted">
        <tr>
          <th scope="col" className="py-1 pr-3 font-normal">
            Année
          </th>
          <th scope="col" className="w-full py-1 font-normal">
            Par logement
          </th>
          <th scope="col" className="py-1 pl-3 text-right font-normal">
            Compteurs
          </th>
        </tr>
      </thead>
      <tbody>
        {years.map(({ year, perDwelling, meterCount }, index) => (
          <tr key={year}>
            <th scope="row" className="py-1 pr-3 font-semibold tabular-nums">
              {year}
            </th>
            <td className="py-1">
              <div className="flex items-center gap-2">
                <YearBar
                  share={barShare(perDwelling, maximum)}
                  latest={index === 0}
                />
                <span
                  className={`whitespace-nowrap tabular-nums ${index === 0 ? 'font-semibold' : ''}`}
                >
                  {kilowattHoursLabel(perDwelling)}
                </span>
              </div>
            </td>
            <td className="py-1 pl-3 text-right tabular-nums">
              {formatWholeNumber(meterCount)}
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
