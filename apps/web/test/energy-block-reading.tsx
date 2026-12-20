import type {
  DwellingBuildingDetails,
  DwellingCollective,
  DwellingDiagnosis,
} from '@house-atlas/shared';
import { render, screen, within } from '@testing-library/react';
import { DiagnosisBlock } from '../src/app/habitations/_components/diagnosis-block';

interface ShowOptions {
  buildingDetails?: DwellingBuildingDetails | null;
  constructionYear?: number | null;
  collective?: DwellingCollective | null;
}

export function showEnergy(
  diagnosis: DwellingDiagnosis | null,
  {
    constructionYear = 2000,
    collective = null,
    buildingDetails = null,
  }: ShowOptions = {},
): HTMLElement {
  render(
    <DiagnosisBlock
      diagnosis={diagnosis}
      collective={collective}
      constructionYear={constructionYear}
      rnbId={null}
      buildingDetails={buildingDetails}
      source={{
        title: 'Source',
        name: 'DPE – ADEME',
        date: undefined,
        details: ['DPE – ADEME'],
      }}
    />,
  );
  return screen.getByRole('region', { name: 'Énergie' });
}

export const scale = (name: RegExp): HTMLElement =>
  screen.getByRole('figure', { name });

export const marked = (figure: HTMLElement): string | null | undefined =>
  within(figure).queryByText(/^◀/)?.textContent;

export const follows = (later: HTMLElement, earlier: HTMLElement): boolean =>
  (earlier.compareDocumentPosition(later) &
    Node.DOCUMENT_POSITION_FOLLOWING) !==
  0;

export const originNote = (): string | null | undefined =>
  screen.queryByText(/viennent du/)?.parentElement?.textContent;
