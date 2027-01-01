import { Children, type ReactNode, isValidElement } from 'react';
import { CARD_TONES, type CardTone } from '@/lib/card-tones';

interface CardGroupProps {
  title?: string | undefined;
  tone?: CardTone;
  children: ReactNode;
}

function keyOf(child: ReactNode, index: number): string {
  return isValidElement(child) && child.key !== null
    ? child.key
    : String(index);
}

export function CardGroup({
  title,
  tone = 'neutral',
  children,
}: CardGroupProps) {
  return (
    <div>
      {title === undefined ? null : (
        <h3
          className={`mb-2 text-sm font-semibold tracking-wide uppercase ${CARD_TONES[tone].title}`}
        >
          {title}
        </h3>
      )}
      <ul className="grid grid-cols-1 gap-2.5 sm:grid-cols-[repeat(auto-fill,minmax(12rem,1fr))]">
        {Children.toArray(children).map((child, index) => (
          <li key={keyOf(child, index)}>{child}</li>
        ))}
      </ul>
    </div>
  );
}
