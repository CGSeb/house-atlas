import handler from '../src/pages/api/tiles/[layer]/[z]/[x]/[y]';

interface CapturedTile {
  status: number;
  headers: Record<string, string>;
  body: Uint8Array;
}

export async function requestTile(
  query: Record<string, string>,
  headers: Record<string, string> = {},
): Promise<CapturedTile> {
  const captured: CapturedTile = {
    status: 200,
    headers: {},
    body: new Uint8Array(0),
  };
  const res = {
    statusCode: 200,
    setHeader(name: string, value: string): void {
      captured.headers[name.toLowerCase()] = value;
    },
    end(body?: Uint8Array): void {
      captured.body = body ?? new Uint8Array(0);
    },
  };
  await handler({ query, headers }, res);
  captured.status = res.statusCode;
  return captured;
}
