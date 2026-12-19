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

  it('names each building by its identifier and energy label while its address is unknown', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={vi.fn<() => void>()}
      />,
    );
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual([
      'Bâtiment NEAR, étiquette énergie D',
      'Bâtiment MIDDLE, aucun DPE publié',
      'Bâtiment FAR, étiquette énergie B',
    ]);
    expect(
      screen.getByText(/^3 bâtiments visibles sur la carte\./),
    ).toBeDefined();
  });

  it('writes the selected building in the accent color on the sunken surface', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId="FAR"
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={vi.fn<() => void>()}
      />,
    );
    expect(button(/FAR/).getAttribute('aria-current')).toBe('true');
    expect(button(/FAR/).className).toContain(
      'aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent',
    );
  });

  it('names each building by its first full address when it is known', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={vi.fn<() => void>()}
        addressOf={(rnbId) =>
          rnbId === 'NEAR' ? '14 Rue Floréal, 31130 Balma' : null
        }
      />,
    );
    expect(
      screen.getAllByRole('listitem').map((item) => item.textContent),
    ).toEqual([
      '14 Rue Floréal, 31130 Balma, étiquette énergie D',
      'Bâtiment MIDDLE, aucun DPE publié',
      'Bâtiment FAR, étiquette énergie B',
    ]);
  });

  it('takes the focus when it opens, and closes with its button', () => {
    const onClose = vi.fn<() => void>();
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId="MIDDLE"
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={onClose}
      />,
    );
    expect(document.activeElement).toBe(button(/MIDDLE/));
    fireEvent.click(screen.getByRole('button', { name: 'Fermer la liste' }));
    expect(onClose).toHaveBeenCalledOnce();
  });

  it('is a single tab stop on the selected building, walked with the arrow keys', () => {
    render(
      <VisibleBuildingsList
        buildings={buildings}
        selectedRnbId="MIDDLE"
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={vi.fn<() => void>()}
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
        onClose={vi.fn<() => void>()}
        onLeave={onLeave}
      />,
    );
    view.rerender(
      <VisibleBuildingsList
        buildings={buildings.slice(1)}
        selectedRnbId={null}
        onChoose={vi.fn<(rnbId: string) => void>()}
        onClose={vi.fn<() => void>()}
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
        onClose={vi.fn<() => void>()}
        onLeave={onLeave}
      />,
    );
    const outside = document.createElement('button');
    document.body.append(outside);
    outside.focus();
    view.unmount();
    expect(onLeave).not.toHaveBeenCalled();
    outside.remove();
  });
});
