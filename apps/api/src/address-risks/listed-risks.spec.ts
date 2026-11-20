import { groupListedRisks } from './listed-risks.js';

const row = (code: string, label: string, familyCode = code) => ({
  code,
  label,
  familyCode,
});

describe('groupListedRisks', () => {
  it('splits natural from technological families, in code order, with their subtypes', () => {
    const grouped = groupListedRisks([
      row('AUTRE', 'Autre risque'),
      row('23', 'Rupture de barrage'),
      row('21', 'Risque industriel'),
      row('116', 'Par remontées de nappes naturelles', '11'),
      row('12', 'Mouvement de terrain'),
      row('11', 'Inondation'),
      row('112', "Par une crue à débordement lent de cours d'eau", '11'),
    ]);

    expect(grouped).toEqual({
      naturalRisks: [
        {
          code: '11',
          label: 'Inondation',
          subtypes: [
            "Par une crue à débordement lent de cours d'eau",
            'Par remontées de nappes naturelles',
          ],
        },
        { code: '12', label: 'Mouvement de terrain', subtypes: [] },
      ],
      technologicalRisks: [
        { code: '21', label: 'Risque industriel', subtypes: [] },
        { code: '23', label: 'Rupture de barrage', subtypes: [] },
        { code: 'AUTRE', label: 'Autre risque', subtypes: [] },
      ],
    });
  });

  it('leaves out earthquake and radon, which have their own line', () => {
    const grouped = groupListedRisks([row('13', 'Séisme'), row('18', 'Radon')]);

    expect(grouped).toEqual({ naturalRisks: [], technologicalRisks: [] });
  });
});
