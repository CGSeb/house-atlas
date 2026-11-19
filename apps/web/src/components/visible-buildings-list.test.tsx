import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { VisibleBuildingsList } from './visible-buildings-list';

const buildings = [
  { rnbId: 'NEAR', energyLabel: 'D' },
  { rnbId: 'MIDDLE', energyLabel: null },
  { rnbId: 'FAR', energyLabel: 'B' },
];

const button = (name: RegExp): HTMLElement =>
  screen.getByRole('button', { name });

describe('VisibleBuildingsList', () => {
  afterEach(cleanup);

  it('names each building by its identifier and energy label', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
      />,
    );
    expect(
      screen.getAllByRole('button').map((item) => item.textContent),
    ).toEqual([
      'Bâtiment NEAR, étiquette énergie D',
      'Bâtiment MIDDLE, aucun DPE publié',
      'Bâtiment FAR, étiquette énergie B',
    ]);
    expect(
      screen.getByText(/^3 bâtiments visibles sur la carte\./),
    ).toBeDefined();
  });

  it('is a single tab stop on the selected building, walked with the arrow keys', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId="MIDDLE"
        onChoose={vi.fn<(rnbId: string) => void>()}
      />,
    );
    expect(button(/MIDDLE/).tabIndex).toBe(0);
    expect(button(/NEAR/).tabIndex).toBe(-1);
    expect(button(/MIDDLE/).getAttribute('aria-current')).toBe('true');
    fireEvent.keyDown(button(/MIDDLE/), { key: 'ArrowDown' });
    expect(document.activeElement).toBe(button(/FAR/));
    fireEvent.keyDown(button(/FAR/), { key: 'Home' });
    expect(document.activeElement).toBe(button(/NEAR/));
  });

  it('gives the focus away when it leaves the page while holding it', () => {
    const onLeave = vi.fn<() => void>();
    const view = render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onLeave={onLeave}
      />,
    );
    view.rerender(
      <VisibleBuildingsList
        buildings={buildings.slice(1)}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onLeave={onLeave}
      />,
    );
    button(/FAR/).focus();
    view.unmount();
    expect(onLeave).toHaveBeenCalledOnce();
  });

  it('keeps the focus where it is when it leaves the page without it', () => {
    const onLeave = vi.fn<() => void>();
    const view = render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onLeave={onLeave}
      />,
    );
    view.unmount();
    expect(onLeave).not.toHaveBeenCalled();
  });
});
