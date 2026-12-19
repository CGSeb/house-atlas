import type { CSSProperties } from 'react';

interface LegendButtonProps {
  name: string;
  value: string;
  pressed: boolean;
  onPress: () => void;
  className?: string;
  style?: CSSProperties;
}

export function LegendButton({
  name,
  value,
  pressed,
  onPress,
  className = '',
  style,
}: LegendButtonProps) {
  const tone = pressed
    ? 'bg-foreground text-surface-raised'
    : 'bg-surface-raised text-foreground hover:bg-surface-sunken';
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onPress}
      style={style}
      className={`w-max max-w-[250px] cursor-pointer rounded-md border-2 border-foreground px-3 py-1.5 text-left wrap-break-word focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${tone} ${className}`}
    >
      <span className="block text-sm leading-5">{name}</span>{' '}
      <span className="block text-lg leading-6 font-extrabold">{value}</span>
    </button>
  );
}
