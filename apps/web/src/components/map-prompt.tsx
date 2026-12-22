import { PanelHeader } from '@/components/map-panel';

interface MapPromptProps {
  drawing: boolean;
  communes: number;
  neighbourhoods: number;
}

function promptOf({
  drawing,
  communes,
  neighbourhoods,
}: MapPromptProps): string {
  if (drawing) return 'Chargement de la carte…';
  if (communes === 0 && neighbourhoods === 0)
    return 'Zoomez sur le territoire couvert pour voir les quartiers et les communes.';
  if (communes > 0 && neighbourhoods > 0)
    return 'Choisissez un quartier ou une commune sur la carte.';
  return communes > 0
    ? 'Choisissez une commune sur la carte.'
    : 'Choisissez un quartier sur la carte.';
}

export function MapPrompt(props: MapPromptProps) {
  return <PanelHeader title={promptOf(props)} />;
}
