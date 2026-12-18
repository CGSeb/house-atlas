import { CARD_TONES, type CardTone } from '@/lib/card-tones';

export function MessageGroup({
  title,
  message,
  tone = 'energy',
}: {
  title: string;
  message: string;
  tone?: CardTone;
}) {
  return (
    <div>
      <h3
        className={`mb-2 text-sm font-semibold tracking-wide uppercase ${CARD_TONES[tone].title}`}
      >
        {title}
      </h3>
      <p>{message}</p>
    </div>
  );
}
