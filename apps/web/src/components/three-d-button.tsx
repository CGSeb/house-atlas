interface ThreeDButtonProps {
  pressed: boolean;
  onToggle: () => void;
}

export function ThreeDButton({ pressed, onToggle }: ThreeDButtonProps) {
  return (
    <button
      type="button"
      title="Vue 3D"
      aria-pressed={pressed}
      onClick={onToggle}
      className="grid cursor-pointer place-items-center text-xs font-semibold text-black aria-pressed:bg-accent! aria-pressed:text-surface-raised"
    >
      <span>
        <span className="sr-only">Vue </span>3D
      </span>
    </button>
  );
}
