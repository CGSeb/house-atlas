import type { ButtonHTMLAttributes, Ref } from 'react';

const VARIANTS = {
  primary:
    'border-foreground bg-foreground text-surface-raised hover:opacity-90',
  secondary:
    'border-border bg-surface-raised text-foreground hover:bg-surface-sunken',
  quiet:
    'border-transparent bg-transparent text-foreground hover:bg-surface-sunken',
} as const;

interface ButtonProps extends Omit<
  ButtonHTMLAttributes<HTMLButtonElement>,
  'type'
> {
  variant?: keyof typeof VARIANTS;
  ref?: Ref<HTMLButtonElement>;
}

export function buttonStyle(variant: keyof typeof VARIANTS): string {
  return `inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border px-4 text-sm font-medium focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-accent ${VARIANTS[variant]}`;
}

export function Button({
  variant = 'secondary',
  className = '',
  ...props
}: ButtonProps) {
  return (
    <button
      {...props}
      type="button"
      className={`${buttonStyle(variant)} ${className}`}
    />
  );
}
