const POSTCODE_AND_COMMUNE = /^(.+), \d{5} [^,]+$/;
const COMMUNE_AFTER_POSTCODE = /^(?:.+), \d{5} ([^,]+)$/;

export function streetOf(label: string): string {
  return POSTCODE_AND_COMMUNE.exec(label)?.[1] ?? label;
}

export function communeOf(label: string): string | null {
  return COMMUNE_AFTER_POSTCODE.exec(label)?.[1] ?? null;
}
