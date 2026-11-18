const TONES = {
  ok: 'bg-emerald-500',
  degraded: 'bg-amber-500',
  down: 'bg-red-500',
} as const;

interface StatusIndicatorProps {
  tone: keyof typeof TONES;
  label: string;
}

/** A colored dot with the text that says the same thing. */
export function StatusIndicator({ tone, label }: StatusIndicatorProps) {
  return (
    <span className="flex items-center gap-2 text-sm text-muted">
      <span className={`size-2 rounded-full ${TONES[tone]}`} aria-hidden />
      {label}
    </span>
  );
}
