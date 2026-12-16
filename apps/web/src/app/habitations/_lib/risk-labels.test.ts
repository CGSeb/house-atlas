import { describe, expect, it } from 'vitest';
import { plansAndDisastersLabel } from './risk-labels';

const plan = {
  name: 'PPR Hers-Mort aval',
  risks: ['Inondation'],
  state: 'inForce' as const,
  approvedOn: '2007-11-09',
};

describe('plansAndDisastersLabel', () => {
  it('counts the plans and every order of every disaster', () => {
    expect(
      plansAndDisastersLabel({
        preventionPlans: [plan, plan],
        disasters: [
          { label: 'Sécheresse', orders: 13, latestPublishedOn: '2023-06-10' },
          {
            label: 'Inondations et/ou coulées de boue',
            orders: 9,
            latestPublishedOn: '2025-07-16',
          },
        ],
      }),
    ).toBe(
      'Plans de prévention et catastrophes naturelles (2 plans, 22 arrêtés)',
    );
  });

  it('counts a single plan and order in the singular', () => {
    expect(
      plansAndDisastersLabel({
        preventionPlans: [plan],
        disasters: [
          { label: 'Tempête', orders: 1, latestPublishedOn: '1982-12-02' },
        ],
      }),
    ).toBe('Plans de prévention et catastrophes naturelles (1 plan, 1 arrêté)');
  });
});
