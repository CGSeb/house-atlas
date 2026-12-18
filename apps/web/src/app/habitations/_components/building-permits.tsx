'use client';

import type { DwellingPermit } from '@house-atlas/shared';
import {
  FileCheck,
  Hammer,
  HardHat,
  LandPlot,
  type LucideIcon,
} from 'lucide-react';
import { type Ref, useEffect, useRef, useState } from 'react';
import { Button } from '@/components/button';
import { CardGroup } from '@/components/card-group';
import { FactCard } from '@/components/fact-card';
import {
  PERMITS,
  moreLabel,
  noPermitMessage,
  permitDateLabel,
  permitKindLabel,
  permitLines,
} from '../_lib/permit-format';
import { MessageGroup } from './message-group';

const ICONS: Record<DwellingPermit['kind'], LucideIcon> = {
  building: HardHat,
  priorDeclaration: FileCheck,
  demolition: Hammer,
  development: LandPlot,
};

function PermitCard({
  permit,
  ref,
}: {
  permit: DwellingPermit;
  ref?: Ref<HTMLDivElement> | undefined;
}) {
  return (
    <div
      ref={ref}
      tabIndex={ref === undefined ? undefined : -1}
      className="h-full rounded-xl focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent"
    >
      <FactCard
        icon={ICONS[permit.kind]}
        tone="building"
        label={permitKindLabel(permit.kind)}
        value={permitDateLabel(permit)}
      >
        {permitLines(permit).map((line) => (
          <span key={line} className="col-start-2 text-sm text-muted">
            {line}
          </span>
        ))}
      </FactCard>
    </div>
  );
}

function PermitCards({ permits }: { permits: DwellingPermit[] }) {
  const [expanded, setExpanded] = useState(false);
  const firstAdded = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (expanded) firstAdded.current?.focus();
  }, [expanded]);
  const hiddenCount = permits.length - PERMITS.visibleCount;
  const shown = expanded ? permits : permits.slice(0, PERMITS.visibleCount);
  return (
    <>
      <CardGroup title={PERMITS.title} tone="building">
        {shown.map((permit, index) => (
          <PermitCard
            key={`${permit.number}-${String(index)}`}
            permit={permit}
            ref={index === PERMITS.visibleCount ? firstAdded : undefined}
          />
        ))}
      </CardGroup>
      {expanded || hiddenCount <= 0 ? null : (
        <Button onClick={() => setExpanded(true)}>
          {moreLabel(hiddenCount)}
        </Button>
      )}
    </>
  );
}

export function PermitsGroup({
  permits,
  parcelCount,
}: {
  permits: DwellingPermit[];
  parcelCount: number;
}) {
  if (permits.length === 0) {
    return (
      <MessageGroup
        title={PERMITS.title}
        message={noPermitMessage(parcelCount)}
        tone="building"
      />
    );
  }
  return (
    <div className="space-y-4">
      <PermitCards permits={permits} />
      <div className="space-y-2">
        {PERMITS.notes.map((note) => (
          <p key={note} className="text-muted">
            {note}
          </p>
        ))}
      </div>
    </div>
  );
}
