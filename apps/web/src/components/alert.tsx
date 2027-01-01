import type { LucideIcon } from 'lucide-react';
import type { ReactNode } from 'react';

interface AlertProps {
  icon: LucideIcon;
  children: ReactNode;
  link?: { href: string; label: string } | undefined;
  announce?: boolean;
}

export function Alert({
  icon: Icon,
  children,
  link,
  announce = false,
}: AlertProps) {
  return (
    <div
      role={announce ? 'alert' : undefined}
      className="flex items-start gap-3 rounded-xl bg-warning-surface px-4 py-3 text-warning"
    >
      <Icon aria-hidden className="size-5 flex-none text-accent" />
      <p>
        {children}
        {link === undefined ? null : (
          <>
            {' '}
            <a href={link.href} className="font-semibold underline">
              {link.label}
            </a>
          </>
        )}
      </p>
    </div>
  );
}
