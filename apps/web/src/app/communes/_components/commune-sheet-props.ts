import type {
  Commune,
  CommunePrices,
  CommuneRents,
  Territory,
} from '@house-atlas/shared';
import type { ReactNode } from 'react';
import type { DataState } from '@/lib/use-neighbourhood-data';

export interface CommuneSheetProps {
  commune: Commune;
  prices: DataState<CommunePrices>;
  rents: DataState<CommuneRents>;
  territory: Territory | null;
  baseMap?: ReactNode;
}
