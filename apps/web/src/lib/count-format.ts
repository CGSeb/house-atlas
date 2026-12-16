const wholeNumber = new Intl.NumberFormat('fr-FR', {
  maximumFractionDigits: 0,
});

export const formatWholeNumber = (count: number): string =>
  wholeNumber.format(count);

export const plural = (count: number, one: string, many: string): string =>
  `${formatWholeNumber(count)} ${count > 1 ? many : one}`;
