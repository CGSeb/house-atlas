import { fireEvent, render, screen, within } from '@testing-library/react';
import { expect, it } from 'vitest';
import { stubWindowWidth } from '../../test/drawing-legends-fixtures';
import { ServiceStreets } from './service-streets';
import type { Service } from '@/lib/service-streets';

const resize = stubWindowWidth();
const cable = {
  id: 'cable',
  name: 'Internet',
  value: 'Fibre',
  explanation: 'Sous la rue',
  dashed: true,
};
const services: Service[] = [
  {
    id: 'rail',
    category: 'transport',
    kind: 'rail',
    metres: 1500,
    name: 'Gare',
    longName: 'Gare centrale',
    value: '1,5 km',
    explanation: 'En train',
  },
  {
    id: 'shop',
    category: 'shops',
    kind: 'shop',
    metres: 75,
    name: 'Poste',
    longName: 'Bureau de poste',
    value: '80 m',
    explanation: 'Courrier',
  },
  {
    id: 'bus',
    category: 'transport',
    kind: 'stop',
    lines: ['72', '73'],
    metres: 245,
    name: 'Bus',
    longName: 'Arrêt Mapad',
    value: '250 m',
    explanation: 'Vers le centre',
  },
  {
    id: 'metro',
    category: 'transport',
    kind: 'station',
    lines: ['A', 'B'],
    metres: 250,
    name: 'Métro',
    longName: 'Station Argoulets',
    value: '250 m',
    explanation: 'Vers la gare',
  },
];
const notes = { education: ['Pas de crèche', 'Pas de collège'] };
const labels = () =>
  screen.getAllByRole('button').map((button) => button.textContent);
it('groups street buttons in keyboard order before the cable and hides the scenery', () => {
  render(<ServiceStreets services={services} cable={cable} notes={notes} />);
  expect(screen.getByText('Bureau de poste')).toBeTruthy();
  expect(screen.getByText('Courrier')).toBeTruthy();
  expect(labels()).toEqual([
    'Bus 250 m',
    'Métro 250 m',
    'Gare 1,5 km',
    'Poste 80 m',
    'Internet Fibre',
  ]);
  expect(
    screen
      .getAllByRole('group')
      .map((group) => group.getAttribute('aria-label')),
  ).toEqual(['Transports', 'Éducation', 'Santé', 'Commerces et services']);
  const street = within(screen.getByRole('group', { name: 'Éducation' }));
  expect(street.queryByRole('button')).toBeNull();
  expect(street.getByText('Pas de crèche')).toBeDefined();
  expect(street.getByText('Pas de collège')).toBeDefined();
  for (const label of [
    '72',
    'A',
    'Moins de 250 m',
    '250 à 500 m',
    '500 m à 1 km',
    'Plus de 1 km',
  ])
    expect(
      screen.getByText(label).closest('[aria-hidden="true"]'),
    ).toBeTruthy();
  expect(screen.queryByText('73')).toBeNull();
  expect(screen.getByText('Bureau de poste')).toBeDefined();
  fireEvent.click(screen.getByRole('button', { name: /Gare/ }));
  expect(
    screen
      .getByRole('button', { pressed: true })
      .classList.contains('bg-foreground'),
  ).toBe(true);
  expect(screen.getByText('Gare centrale')).toBeDefined();
  expect(screen.getByText('En train')).toBeDefined();
  resize(false);
  expect(labels()).toEqual([
    'Internet Fibre',
    'Bureau de poste Commerces et services 80 m',
    'Arrêt Mapad Transports 250 m',
    'Station Argoulets Transports 250 m',
    'Gare centrale Transports 1,5 km',
  ]);
  expect(screen.getByText('En train')).toBeDefined();
  expect(document.querySelector('svg')).toBeNull();
  expect(
    screen
      .getByText('Pas de collège')
      .compareDocumentPosition(screen.getByRole('list')) &
      Node.DOCUMENT_POSITION_PRECEDING,
  ).toBeTruthy();
});
it('shows only the cable without streets', () => {
  render(<ServiceStreets services={[]} cable={{ ...cable, dashed: false }} />);
  expect(screen.queryByRole('group')).toBeNull();
  expect(document.querySelector('.border-solid')).toBeTruthy();
  expect(screen.queryByText('Plus de 1 km')).toBeNull();
  expect(labels()).toEqual(['Internet Fibre']);
  resize(false);
  expect(labels()).toEqual(['Internet Fibre']);
});

it('lays out five services per band in successive rows on a wide screen', () => {
  const many: Service[] = [1200, 600, 300, 100]
    .flatMap((base) =>
      Array.from({ length: 5 }, (_, i) => ({
        id: String(base + i),
        name: 'École ' + (base + i),
        longName: 'École primaire ' + (base + i),
        metres: base + i,
        value: base + ' m',
        category: 'education' as const,
        kind: 'school' as const,
        explanation: 'École',
      })),
    )
    .reverse();
  render(<ServiceStreets services={many} cable={cable} />);
  const schools = within(screen.getByRole('group', { name: 'Éducation' }));
  expect(
    schools.getAllByRole('button').map((button) => button.textContent),
  ).toEqual(
    many
      .toSorted((a, b) => a.metres - b.metres)
      .map((item) => item.name + ' ' + item.value),
  );
  expect(document.querySelector('.border-dashed')).toBeTruthy();
  fireEvent.click(screen.getByRole('button', { name: 'Internet Fibre' }));
  expect(screen.getByText('Sous la rue')).toBeDefined();
});

it('shows the chosen detail once in the side panel, by mouse and by keyboard', () => {
  render(<ServiceStreets services={services} cable={cable} notes={notes} />);
  expect(screen.getAllByText('Courrier')).toHaveLength(1);
  const gare = screen.getByRole('button', { name: /Gare/ });
  gare.focus();
  fireEvent.click(document.activeElement ?? document.body);
  expect(document.activeElement).toBe(gare);
  expect(screen.getAllByText('En train')).toHaveLength(1);
  expect(screen.getByRole('status').textContent).toBe('Gare centrale : 1,5 km');
  fireEvent.click(gare);
  expect(screen.getByRole('status').textContent).toBe('Gare centrale : 1,5 km');
});

it('keeps an explicit choice when the width changes', () => {
  render(<ServiceStreets services={services} cable={cable} notes={notes} />);
  fireEvent.click(screen.getByRole('button', { name: /Gare/ }));
  resize(false);
  expect(screen.getByRole('button', { pressed: true }).textContent).toContain(
    'Gare centrale',
  );
  expect(screen.getAllByText('En train')).toHaveLength(1);
  resize(true);
  expect(screen.getByRole('button', { pressed: true }).textContent).toContain(
    'Gare',
  );
  expect(screen.getAllByText('En train')).toHaveLength(1);
});

it('puts the Internet detail in the panel when no street is drawn', () => {
  render(<ServiceStreets services={[]} cable={{ ...cable, dashed: false }} />);
  expect(screen.getAllByText('Sous la rue')).toHaveLength(1);
});

it('presents a new choice from the beginning of the detail', () => {
  render(<ServiceStreets services={services} cable={cable} notes={notes} />);
  expect(screen.getByLabelText('Détail du service choisi').tabIndex).toBe(0);
  screen.getByLabelText('Détail du service choisi').scrollTop = 120;
  fireEvent.click(screen.getByRole('button', { name: /Gare/ }));
  expect(screen.getByLabelText('Détail du service choisi').scrollTop).toBe(0);
});
