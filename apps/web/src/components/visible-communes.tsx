import { PanelBody, PanelHeader } from '@/components/map-panel';
import type { VisibleCommune } from '@/lib/commune-map';
import { useRovingList } from '@/lib/use-roving-list';

interface VisibleCommunesProps {
  communes: VisibleCommune[];
  selectedCode: string | null;
  onSelect: (commune: VisibleCommune) => void;
}

export function VisibleCommunes({
  communes,
  selectedCode,
  onSelect,
}: VisibleCommunesProps) {
  const { list, itemProps } = useRovingList(
    communes.map(({ code }) => code),
    selectedCode,
  );
  if (communes.length === 0) return null;
  return (
    <nav aria-label="Communes visibles">
      <PanelHeader title="Communes visibles">
        <p className="text-sm text-muted">
          Cliquez une commune sur la carte ou dans la liste.
        </p>
      </PanelHeader>
      <PanelBody>
        <ul ref={list}>
          {communes.map((commune) => (
            <li key={commune.code}>
              <button
                type="button"
                {...itemProps(commune.code)}
                aria-current={
                  commune.code === selectedCode ? 'true' : undefined
                }
                onClick={() => onSelect(commune)}
                className="w-full cursor-pointer rounded-lg px-3 py-2 text-left font-semibold hover:bg-surface-sunken focus-visible:bg-surface-sunken aria-[current=true]:bg-surface-sunken aria-[current=true]:text-accent"
              >
                {commune.name}
              </button>
            </li>
          ))}
        </ul>
      </PanelBody>
    </nav>
  );
}
