import { dayLabel } from '@/lib/day-label';
import { latestRetrieval, sourceLabel } from './format';

export interface BlockSource {
  title: 'Source' | 'Sources';
  name: string;
  date: string | undefined;
  details: string[];
}

interface BlockSourceSpec {
  title?: 'Sources';
  name: string;
  parts: readonly SourcePart[];
}

interface SourcePart {
  name: string;
  ids: readonly string[];
}

const BLOCK_SOURCES = {
  energy: {
    title: 'Sources',
    name: 'DPE – ADEME, BDNB (CSTB)',
    parts: [
      { name: 'DPE – ADEME', ids: ['dpe'] },
      {
        name: 'BDNB (CSTB), à partir des données locales de l’énergie (SDES)',
        ids: ['bdnb'],
      },
    ],
  },
  building: {
    title: 'Sources',
    name: 'RNB, BDNB (CSTB)',
    parts: [
      {
        name: 'Référentiel national des bâtiments ; BDNB (CSTB), à partir des fichiers fonciers (DGFiP), de la BD TOPO (IGN), du répertoire des logements locatifs des bailleurs sociaux (SDES) et des autorisations d’urbanisme Sitadel (SDES)',
        ids: ['rnb', 'bdnb'],
      },
    ],
  },
  renovation: {
    name: 'BDNB (CSTB)',
    parts: [
      {
        name: 'BDNB (CSTB), à partir des études BatEnR du Cerema (cadastre solaire, données géothermiques du BRGM), de France Chaleur Urbaine, des données locales de l’énergie (SDES), de la base Mérimée (ministère de la Culture) et du Géoportail de l’urbanisme',
        ids: ['bdnb'],
      },
    ],
  },
  condominium: {
    name: 'RNIC (Anah)',
    parts: [
      {
        name: 'Registre national d’immatriculation des copropriétés (Anah), fichier du 3e trimestre 2025',
        ids: ['rnic'],
      },
    ],
  },
  services: {
    title: 'Sources',
    name: 'ARCEP, BPE (Insee), Éducation nationale, Tisséo',
    parts: [
      {
        name: 'Ma connexion internet (ARCEP), situation au 30 septembre 2026',
        ids: ['arcep'],
      },
      {
        name: 'Base permanente des équipements 2025 (Insee), Annuaire de l’éducation (ministère de l’Éducation nationale), réseau Tisséo (licence ODbL)',
        ids: ['bpe', 'education', 'tisseo'],
      },
    ],
  },
  risks: {
    title: 'Sources',
    name: 'Géorisques, Cartes de bruit stratégiques — route et ferroviaire (Cerema)',
    parts: [
      {
        name: 'Géorisques (BRGM, ministère de la Transition écologique)',
        ids: ['clay', 'hazard-zoning', 'gaspar'],
      },
      {
        name: 'Cartes de bruit stratégiques — route et ferroviaire (Cerema)',
        ids: ['noise'],
      },
    ],
  },
  references: {
    title: 'Sources',
    name: 'BAN, RNB, Cadastre, IRIS',
    parts: [
      { name: 'Base Adresse Nationale', ids: ['ban'] },
      { name: 'Référentiel national des bâtiments', ids: ['rnb'] },
      { name: 'Cadastre (Etalab)', ids: ['parcels'] },
      { name: 'IRIS – Insee', ids: ['iris'] },
    ],
  },
  neighbourhood: {
    title: 'Sources',
    name: 'DVF (DGFiP), ANIL, DPE – ADEME, BDNB (CSTB)',
    parts: [
      { name: 'DVF (Demandes de valeurs foncières), DGFiP', ids: ['dvf'] },
      {
        name: 'Estimations ANIL, à partir des données du Groupe SeLoger et de leboncoin (carte des loyers 2025, ministère du Logement)',
        ids: ['rent-map'],
      },
      { name: 'DPE – ADEME', ids: ['dpe'] },
      {
        name: 'BDNB (CSTB), projet de recherche Sat4BDNB (2022-2024)',
        ids: ['bdnb'],
      },
    ],
  },
} satisfies Record<string, BlockSourceSpec>;

export type SheetBlockKey = keyof typeof BLOCK_SOURCES;

export function blockSource(
  retrievedOn: Readonly<Record<string, string>>,
  block: SheetBlockKey,
): BlockSource {
  const spec: BlockSourceSpec = BLOCK_SOURCES[block];
  const latest = latestRetrieval(
    retrievedOn,
    spec.parts.flatMap((part) => part.ids),
  );
  return {
    title: spec.title ?? 'Source',
    name: spec.name,
    date: latest === null ? undefined : dayLabel(latest),
    details: spec.parts.map((part) =>
      sourceLabel(part.name, latestRetrieval(retrievedOn, part.ids)),
    ),
  };
}
