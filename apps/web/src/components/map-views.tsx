import { Button } from '@/components/button';
import type { MapView } from '@/lib/map-view';

interface MapViewsProps {
  view: MapView;
  onChange: (view: Exclude<MapView, 'overview'>) => void;
}

export function MapViews({ view, onChange }: MapViewsProps) {
  return (
    <div className="absolute top-5 left-8 z-10 flex gap-2 max-panel:top-3 max-panel:left-3">
      <Button
        className="rounded-full!"
        aria-pressed={view === 'houses'}
        variant={view === 'houses' ? 'primary' : 'secondary'}
        onClick={() => onChange('houses')}
      >
        Les maisons
      </Button>
      <Button
        className="rounded-full!"
        aria-pressed={view === 'neighbourhoods'}
        variant={view === 'neighbourhoods' ? 'primary' : 'secondary'}
        onClick={() => onChange('neighbourhoods')}
      >
        Les quartiers
      </Button>
    </div>
  );
}
