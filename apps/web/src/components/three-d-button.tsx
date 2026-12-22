interface ThreeDButtonProps {
  pressed: boolean;
  onToggle: () => void;
}

export function ThreeDButton({ pressed, onToggle }: ThreeDButtonProps) {
  return (
    <button
      type="button"
      title="Forcer la vue 2D"
      aria-pressed={pressed}
      onClick={onToggle}
      className="h-auto! w-auto! cursor-pointer border-t border-border bg-surface-raised px-2 py-1.5 text-xs font-semibold whitespace-nowrap text-black aria-pressed:bg-accent! aria-pressed:text-surface-raised"
    >
      Forcer la vue 2D
    </button>
  );
}
