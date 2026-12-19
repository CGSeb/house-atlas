import type { Meta, StoryObj } from '@storybook/nextjs-vite';
import {
  type DrawingColumn,
  DrawingColumns,
  DrawingRightHalf,
} from './drawing-columns';

const meta: Meta<typeof DrawingColumns> = {
  component: DrawingColumns,
  parameters: { layout: 'fullscreen' },
};

export default meta;

type Story = StoryObj<typeof DrawingColumns>;

const WIDE = { viewport: { value: 'wide', isRotated: false } };
const PHONE = { viewport: { value: 'phone', isRotated: false } };

const SOURCE = (
  <p className="text-xs text-muted">Source : RNB, BDNB (CSTB), 18/12/2026</p>
);

const TEXT_COLUMNS: DrawingColumn[] = [
  {
    key: 'registre',
    title: 'Le registre',
    body: {
      text: 'Toute copropriété qui compte des logements doit être immatriculée au registre national des copropriétés.',
    },
  },
  {
    key: 'ete',
    title: 'L’été en ville',
    body: {
      text: 'Ce quartier n’a pas été étudié pour les îlots de chaleur.',
    },
  },
];

const ROW_COLUMNS: DrawingColumn[] = [
  {
    key: 'construction',
    title: 'Construction',
    body: {
      rows: [
        { label: 'Usage', value: 'Habitat individuel' },
        { label: 'Année, selon les fichiers fonciers', value: '2000' },
      ],
    },
  },
  {
    key: 'logements-sociaux',
    title: 'Logements sociaux',
    body: {
      rows: [
        { label: 'Nombre', value: '10, soit tous les logements' },
        { label: 'Accessibilité', value: 'Aucun logement accessible signalé' },
      ],
    },
  },
  {
    key: 'identifiant',
    title: 'Identifiant',
    body: {
      groups: [
        {
          title: 'Bâtiment',
          body: {
            rows: [
              {
                label: 'Référentiel national des bâtiments',
                value: '1K3ZEF251TEQ',
              },
            ],
          },
        },
        {
          title: 'Autorisations',
          body: {
            text: 'Le dossier d’une autorisation se consulte en mairie.',
          },
        },
      ],
    },
  },
  {
    key: 'sans-titre',
    body: {
      text: 'Une quatrième colonne, sans titre, passe à la rangée suivante.',
    },
  },
];

const FOLDING_COLUMNS: DrawingColumn[] = [
  {
    key: 'argiles',
    title: 'Argiles',
    fold: { name: 'Argiles', value: 'Exposition forte' },
    body: {
      text: 'Un sol argileux gonfle quand il est humide et se rétracte quand il sèche, ce qui peut fissurer les maisons.',
    },
  },
  {
    key: 'inondation',
    title: 'Inondation',
    fold: { name: 'Inondation', value: 'Par une crue lente' },
    body: {
      rows: [
        { label: 'Plans de prévention', value: '2 plans' },
        {
          label: 'Catastrophes naturelles à Balma depuis 1982',
          value: '24 arrêtés',
        },
      ],
    },
  },
  {
    key: 'radon',
    title: 'Radon',
    fold: { name: 'Radon', value: '1, faible' },
    body: { text: 'Le radon est un gaz radioactif naturel issu du sol.' },
  },
];

const NOTE = (
  <p>
    <strong className="font-extrabold">
      Ces informations portent sur un ensemble de 3 bâtiments accolés.
    </strong>{' '}
    La hauteur est celle du bâtiment de l’adresse.
  </p>
);

const ASIDE = (
  <div className="space-y-1">
    <p className="text-lg font-extrabold">581 diagnostics dans le quartier</p>
    <p>Une maison par étiquette énergie, plus haute quand il y en a plus.</p>
  </div>
);

export const TextWide: Story = {
  globals: WIDE,
  args: { columns: TEXT_COLUMNS, source: SOURCE },
};

export const TextPhone: Story = { ...TextWide, globals: PHONE };

export const RowsWide: Story = {
  globals: WIDE,
  args: { columns: ROW_COLUMNS, source: SOURCE },
};

export const RowsPhone: Story = { ...RowsWide, globals: PHONE };

export const FoldingRowsWide: Story = {
  globals: WIDE,
  args: { columns: FOLDING_COLUMNS, source: SOURCE },
};

export const FoldingRowsPhone: Story = { ...FoldingRowsWide, globals: PHONE };

export const NoteWide: Story = {
  globals: WIDE,
  args: { note: NOTE, columns: ROW_COLUMNS.slice(0, 3), source: SOURCE },
};

export const NotePhone: Story = { ...NoteWide, globals: PHONE };

export const RightHalfWide: Story = {
  globals: WIDE,
  args: { aside: ASIDE, columns: TEXT_COLUMNS, source: SOURCE },
  render: (args) => (
    <>
      <div className="grid h-64 grid-cols-1 bg-sky min-[960px]:grid-cols-2">
        <div className="grid place-items-center">
          <div
            aria-hidden
            className="h-32 w-48 border-2 border-foreground bg-facade"
          />
        </div>
        <div className="border-foreground p-6 min-[960px]:border-l-2">
          <DrawingRightHalf>{ASIDE}</DrawingRightHalf>
        </div>
      </div>
      <DrawingColumns {...args} />
    </>
  ),
};

export const RightHalfPhone: Story = { ...RightHalfWide, globals: PHONE };
