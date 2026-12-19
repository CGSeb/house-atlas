import {
  DPE_LETTERS,
  type DpeLetter,
  type LabelScale,
  labelColors,
} from '@/lib/energy-labels';

export interface ScaleNote {
  letter: DpeLetter;
  text: string;
  reading: string;
}

interface DpeScaleProps {
  scale: LabelScale;
  title: string;
  label: string | null;
  missing: string;
  hint: string;
  notes?: readonly ScaleNote[] | undefined;
  marker?: string | undefined;
}

interface ScaleBarProps {
  letter: DpeLetter;
  index: number;
  scale: LabelScale;
  current: boolean;
  dimmed: boolean;
  note: ScaleNote | undefined;
  marker: string;
}

function SideNote({
  current,
  note,
  marker,
}: Pick<ScaleBarProps, 'current' | 'note' | 'marker'>) {
  const pointer = current ? (
    <span className="ml-3 text-sm font-semibold whitespace-nowrap">
      ◀ {marker}
    </span>
  ) : null;
  if (note === undefined) return pointer;
  const count = (
    <span className="ml-3 text-xs whitespace-nowrap">{note.text}</span>
  );
  if (pointer === null) return count;
  return (
    <span className="grid leading-tight">
      {pointer}
      {count}
    </span>
  );
}

function ScaleBar({
  letter,
  index,
  scale,
  current,
  dimmed,
  note,
  marker,
}: ScaleBarProps) {
  const colors = labelColors(letter, scale);
  return (
    <div className="flex items-center text-foreground">
      <div
        className={`flex shrink-0 items-center rounded-l-sm rounded-r-xl pl-2 font-extrabold ${current ? 'my-0.5 h-9 text-lg ring-2 ring-foreground' : 'h-5.5 text-xs'} ${dimmed ? 'opacity-35' : 'opacity-100'}`}
        style={{
          width: `${34 + index * 11}%`,
          backgroundColor: colors?.background,
          color: colors?.text,
        }}
      >
        {letter}
      </div>
      <SideNote current={current} note={note} marker={marker} />
    </div>
  );
}

function figureName(
  title: string,
  current: DpeLetter | undefined,
  counted: boolean,
): string {
  if (current === undefined && counted)
    return `${title}, sur une échelle de A à G`;
  return `${title} : ${current ?? 'non renseignée'}, sur une échelle de A à G`;
}

export function DpeScale({
  scale,
  title,
  label,
  missing,
  hint,
  notes = [],
  marker = 'ce logement',
}: DpeScaleProps) {
  const current = DPE_LETTERS.find((letter) => letter === label);
  const counted = notes.length > 0;
  const noteOf = (letter: DpeLetter) =>
    notes.find((note) => note.letter === letter);
  return (
    <figure aria-label={figureName(title, current, counted)}>
      <figcaption className="mb-2 font-semibold">{title}</figcaption>
      <div
        aria-hidden="true"
        className={`grid gap-0.75 ${counted ? 'pr-32' : 'pr-28'}`}
      >
        {DPE_LETTERS.map((letter, index) => (
          <ScaleBar
            key={letter}
            letter={letter}
            index={index}
            scale={scale}
            current={letter === current}
            dimmed={
              current === undefined
                ? noteOf(letter) === undefined
                : letter !== current
            }
            note={noteOf(letter)}
            marker={marker}
          />
        ))}
      </div>
      {notes.map((note) => (
        <p key={note.letter} className="sr-only">
          {note.reading}
        </p>
      ))}
      {current === undefined && !counted ? (
        <p className="mt-2">{missing}</p>
      ) : null}
      <p className="mt-2 text-xs text-muted">{hint}</p>
    </figure>
  );
}
