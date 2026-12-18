import {
  type SocialHousingRecord,
  buildingSocialHousing,
} from './building-social-housing.js';

const socialHousingOf = (record: Partial<SocialHousingRecord>) =>
  buildingSocialHousing({
    socialDwellingCount: null,
    hasAccessibleSocialDwelling: null,
    ...record,
  });

describe('buildingSocialHousing', () => {
  it('has no social housing without a count', () => {
    expect(socialHousingOf({})).toBeNull();
    expect(socialHousingOf({ hasAccessibleSocialDwelling: true })).toBeNull();
  });

  it('never gives a count below 2', () => {
    expect(
      socialHousingOf({
        socialDwellingCount: 1,
        hasAccessibleSocialDwelling: true,
      }),
    ).toBeNull();
  });

  it.each([true, false, null])(
    'gives the count and an accessibility of %s',
    (hasAccessibleSocialDwelling) => {
      expect(
        socialHousingOf({
          socialDwellingCount: 12,
          hasAccessibleSocialDwelling,
        }),
      ).toEqual({
        dwellingCount: 12,
        hasAccessibleDwelling: hasAccessibleSocialDwelling,
      });
    },
  );
});
