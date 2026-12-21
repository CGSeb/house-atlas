'use client';

import type { Service } from '@/lib/service-streets';
import { StopSign } from './stop-sign';

export function Building({ service }: { service: Service }) {
  switch (service.kind) {
    case 'stop':
      return (
        <g stroke="none">
          <StopSign x={48} y={90} scale={0.69} text={service.lines[0] ?? ''} />
        </g>
      );
    case 'station':
      return (
        <>
          <path d="M10 44H86V90H10Z" fill="currentColor" stroke="none" />
          <path d="M6 44H90" strokeWidth="6" />
          <text
            x="48"
            y="77"
            textAnchor="middle"
            stroke="none"
            className="fill-surface-raised text-xl font-extrabold"
          >
            {service.lines[0]}
          </text>
        </>
      );
    case 'rail':
      return (
        <>
          <path d="M28 44V18H68V44" fill="currentColor" />
          <circle cx="48" cy="31" r="8" />
          <path d="M4 44H92V90H4Z" />
          <path d="M40 90V63H56V90" className="fill-foreground" />
        </>
      );
    case 'school':
    case 'health':
    case 'shop':
      return <Facade service={service} />;
  }
}
function Facade({ service }: { service: Service }) {
  return (
    <>
      <path d="M16 90V40H80V90Z" />
      <path d="M40 90V66H56V90" className="fill-foreground" />
      {service.kind !== 'shop' && (
        <path
          d="M22 50h12v13H22ZM62 50h12v13H62Z"
          fill="currentColor"
          stroke="none"
        />
      )}
      {service.kind === 'school' && (
        <path d="M8 40L48 12L88 40Z" fill="currentColor" />
      )}
      {service.kind === 'health' && (
        <>
          <rect
            x="32"
            y="8"
            width="32"
            height="32"
            fill="currentColor"
            stroke="none"
          />
          <path
            d="M48 14V34M38 24H58"
            strokeWidth="5"
            className="stroke-surface-raised"
          />
        </>
      )}
      {service.kind === 'shop' &&
        [12, 30, 48, 66].map((x) => (
          <path
            key={x}
            d={'M' + x + ' 34h18v14q-9 12 -18 0Z'}
            fill={x % 4 === 0 ? 'currentColor' : 'var(--surface-raised)'}
            strokeWidth="2"
          />
        ))}
    </>
  );
}
