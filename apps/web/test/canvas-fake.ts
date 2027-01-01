type Drawn = Record<string, unknown>;

const original = Object.getOwnPropertyDescriptor(
  HTMLCanvasElement.prototype,
  'getContext',
);

function drawingOf(canvas: HTMLCanvasElement, drawn: Drawn[]) {
  const context = {
    canvas,
    font: '',
    fillStyle: '',
    strokeStyle: '',
    lineWidth: 0,
    textAlign: '',
    textBaseline: '',
    beginPath: () => undefined,
    roundRect: () => undefined,
    fill: () => drawn.push({ fill: context.fillStyle }),
    stroke: () =>
      drawn.push({ stroke: context.strokeStyle, width: context.lineWidth }),
    fillText: (text: string) =>
      drawn.push({ text, color: context.fillStyle, font: context.font }),
    measureText: () => ({ width: 40 }),
    getImageData: (_x: number, _y: number, width: number, height: number) => ({
      width,
      height,
    }),
  };
  return context;
}

export function stubCanvas(): Drawn[] {
  const drawn: Drawn[] = [];
  Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', {
    configurable: true,
    value(this: HTMLCanvasElement) {
      return drawingOf(this, drawn);
    },
  });
  return drawn;
}

export function restoreCanvas(): void {
  if (original !== undefined) {
    Object.defineProperty(HTMLCanvasElement.prototype, 'getContext', original);
  }
}
