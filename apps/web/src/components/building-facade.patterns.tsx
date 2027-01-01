export const patterns = {
  brick: (
    <>
      <rect width="40" height="28" className="fill-facade-pink" />
      <path
        d="M0 0H40 M0 14H40 M20 0V14 M0 14V28"
        className="stroke-surface-raised"
        strokeWidth="3"
      />
    </>
  ),
  agglomerate: (
    <>
      <rect width="46" height="36" className="fill-border" />
      <path
        d="M0 0H46 M0 18H46 M23 0V18 M0 18V36"
        className="stroke-wall-section"
        strokeWidth="2"
      />
    </>
  ),
  stone: (
    <>
      <rect width="48" height="40" className="fill-insulation" />
      <path
        d="M0 0H48 M0 19L15 23 37 15 48 19 M12 0L15 23 9 40 M37 15L33 0 M37 15L42 40"
        className="fill-none stroke-facade"
        strokeWidth="3"
      />
    </>
  ),
  concrete: (
    <>
      <rect width="30" height="30" className="fill-wall-section" />
      <path
        d="M5 8h3 M18 22h3 M23 5h2 M8 26h2"
        strokeWidth="3"
        className="stroke-border"
      />
    </>
  ),
  wood: (
    <>
      <rect width="44" height="20" className="fill-soil-top" />
      <path
        d="M0 0H44 M5 10Q18 6 36 11"
        strokeWidth="2"
        className="fill-none stroke-soil-middle"
      />
    </>
  ),
};
export const sizes = {
  brick: [40, 28],
  agglomerate: [46, 36],
  stone: [48, 40],
  concrete: [30, 30],
  wood: [44, 20],
} as const;
