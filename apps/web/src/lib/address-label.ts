const POSTCODE_AND_COMMUNE = /^(.+), \d{5} [^,]+$/;

export function streetOf(label: string): string {
  return POSTCODE_AND_COMMUNE.exec(label)?.[1] ?? label;
}
