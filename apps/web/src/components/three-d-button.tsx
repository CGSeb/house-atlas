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
      className="h-auto! w-full! cursor-pointer rounded-t-[inherit]! bg-surface-raised px-3! py-2! text-xs font-semibold whitespace-nowrap text-foreground last:rounded-b-[inherit]! aria-pressed:bg-accent! aria-pressed:text-surface-raised"
    >
      Forcer la vue 2D
    </button>
  );
}
