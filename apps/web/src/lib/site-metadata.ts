import type { Metadata } from 'next';

/** Pages stay out of search engines unless one opts in: DVF reuse forbids external indexing. */
export const siteMetadata: Metadata = {
  title: 'House Atlas',
  description:
    "Fiches d'habitation, carte et statistiques de quartier à partir des données publiques françaises.",
  robots: { index: false, follow: false },
};
