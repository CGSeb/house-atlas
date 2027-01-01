import { type PermitRecord, dwellingPermit } from './dwelling-permits.js';

const record = (values: Partial<PermitRecord> = {}): PermitRecord => ({
  number: 'PC03104421C0001',
  kind: 'building',
  authorizedOn: '2021-03-04',
  nature: 'newConstruction',
  createdDwellings: 1,
  createdHousingArea: 120,
  createdPremisesArea: null,
  progress: 'completed',
  hasParcelLink: true,
  ...values,
});

describe('dwellingPermit', () => {
  it('gives a complete permit linked by its parcel', () => {
    expect(dwellingPermit(record())).toEqual({
      number: 'PC03104421C0001',
      kind: 'building',
      authorizedOn: '2021-03-04',
      nature: 'newConstruction',
      createdDwellings: 1,
      createdHousingArea: 120,
      createdPremisesArea: null,
      progress: 'completed',
      link: 'parcel',
    });
  });

  it('gives an address link when no link is by the parcel', () => {
    expect(dwellingPermit(record({ hasParcelLink: false }))?.link).toBe(
      'address',
    );
  });

  it.each([['priorDeclaration'], ['demolition'], ['development']] as const)(
    'gives the kind %s',
    (kind) => {
      expect(dwellingPermit(record({ kind }))?.kind).toBe(kind);
    },
  );

  it('leaves out a permit of a kind it does not know', () => {
    expect(dwellingPermit(record({ kind: 'other' }))).toBeNull();
  });

  it('leaves an empty or unknown nature and progress empty', () => {
    expect(
      dwellingPermit(record({ nature: null, progress: 'cancelled' })),
    ).toEqual(expect.objectContaining({ nature: null, progress: null }));
    expect(dwellingPermit(record({ nature: 'other', progress: null }))).toEqual(
      expect.objectContaining({ nature: null, progress: null }),
    );
  });
});
