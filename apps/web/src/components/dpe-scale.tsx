import { type LabelScale, labelColors } from '@/lib/energy-labels';

const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F', 'G'] as const;

interface DpeScaleProps {
  scale: LabelScale;
  title: string;
  label: string | null;
  missing: string;
  hint: string;
}

function ScaleBar({
  letter,
  index,
  scale,
  current,
}: {
  letter: (typeof LETTERS)[number];
  index: number;
  scale: LabelScale;
  current: boolean;
}) {
  const colors = labelColors(letter, scale);
  return (
    <div
      className={`relative flex items-center rounded-l-sm rounded-r-xl pl-2 font-bold ${current ? 'my-0.5 h-9 text-lg opacity-100 ring-2 ring-foreground' : 'h-5.5 text-xs opacity-35'}`}
      style={{
        width: `${34 + index * 11}%`,
        backgroundColor: colors?.background,
        color: colors?.text,
      }}
    >
      {letter}
      {current ? (
        <span className="absolute left-full ml-3 text-sm font-semibold whitespace-nowrap text-foreground">
          ◀ ce logement
        </span>
      ) : null}
    </div>
  );
}

export function DpeScale({
  scale,
  title,
  label,
  missing,
  hint,
}: DpeScaleProps) {
  const current = LETTERS.find((letter) => letter === label);
  const reading = current ?? 'non renseignée';
  return (
    <figure aria-label={`${title} : ${reading}, sur une échelle de A à G`}>
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      <div aria-hidden="true" className="grid gap-0.75 pr-28">
        {LETTERS.map((letter, index) => (
          <ScaleBar
            key={letter}
            letter={letter}
            index={index}
            scale={scale}
            current={letter === current}
          />
        ))}
      </div>
      {current === undefined ? <p className="mt-2">{missing}</p> : null}
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </figure>
  );
}
