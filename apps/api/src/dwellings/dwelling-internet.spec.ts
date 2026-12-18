import { type InternetRecord, dwellingInternet } from './dwelling-internet.js';

const record = (
  access: Partial<NonNullable<InternetRecord['access']>> | null = {},
): InternetRecord => ({
  buildingCount: 1,
  access:
    access === null
      ? null
      : {
          technology: 'fibre',
          buildingCount: 1,
          downloadClass: 'THD1G',
          operators: [],
          ...access,
        },
});

describe('dwellingInternet', () => {
  it('is null for an address the ARCEP does not know', () => {
    expect(dwellingInternet([])).toBeNull();
  });

  it('gives no access to a known address without one', () => {
    expect(dwellingInternet([record(null)])).toEqual({
      buildingCount: 1,
      accesses: [],
    });
  });

  it.each([
    ['HD05', { min: 0.512, max: 4 }],
    ['HD3', { min: 2, max: 10 }],
    ['BHD8', { min: 6, max: 25 }],
    ['THD30', { min: 20, max: 100 }],
    ['THD100', { min: 100, max: 1000 }],
    ['THD1G', { min: 1000, max: null }],
  ])('reads the download class %s', (downloadClass, download) => {
    expect(
      dwellingInternet([record({ downloadClass })])?.accesses[0]?.download,
    ).toEqual(download);
  });

  it('orders the accesses by technology and the operators by name, ignoring case and accents', () => {
    const internet = dwellingInternet([
      record({ technology: 'satellite' }),
      record({ technology: 'radio' }),
      record({ technology: 'fixed4g' }),
      record({ technology: 'fastRadio' }),
      record({ technology: 'copper' }),
      record({ technology: 'cable' }),
      record({ operators: ['orange', 'Free', 'Énergie', 'Bouygues', 'eco'] }),
    ]);

    expect(internet?.accesses.map(({ technology }) => technology)).toEqual([
      'fibre',
      'cable',
      'copper',
      'fastRadio',
      'radio',
      'fixed4g',
      'satellite',
    ]);
    expect(internet?.accesses[0]?.operators).toEqual([
      'Bouygues',
      'eco',
      'Énergie',
      'Free',
      'orange',
    ]);
  });

  it('leaves out an access of unknown technology or download class', () => {
    expect(
      dwellingInternet([
        record({ technology: 'lifi' }),
        record({ downloadClass: 'THD10G' }),
      ]),
    ).toEqual({ buildingCount: 1, accesses: [] });
  });
});
