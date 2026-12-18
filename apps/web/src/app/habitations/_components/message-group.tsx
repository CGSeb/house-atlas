import { CARD_TONES } from '@/lib/card-tones';

export function MessageGroup({
  title,
  message,
}: {
  title: string;
  message: string;
}) {
  return (
    <div>
      <h3
        className={`mb-2 text-sm font-semibold tracking-wide uppercase ${CARD_TONES.energy.title}`}
      >
        {title}
      </h3>
      <p>{message}</p>
    </div>
  );
}
