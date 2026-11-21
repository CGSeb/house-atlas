import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import { SourceDisclosure } from './source-disclosure';

describe('SourceDisclosure', () => {
  afterEach(cleanup);

  it('folds the source on one line and unfolds it in full on click', () => {
    render(
      <SourceDisclosure name="DPE – ADEME" date="20/11/2026">
        Base publique des DPE de l’ADEME.
      </SourceDisclosure>,
    );
    const summary = screen.getByText(/Source : DPE – ADEME · 20\/11\/2026/);
    const details = summary.closest('details');

    expect(summary.tagName).toBe('SUMMARY');
    expect(details?.open).toBe(false);

    fireEvent.click(summary);

    expect(details?.open).toBe(true);
    expect(screen.getByText('Base publique des DPE de l’ADEME.')).toBeDefined();
  });
});
