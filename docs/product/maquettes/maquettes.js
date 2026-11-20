const ENERGY = {
  A: '#319834',
  B: '#33cc31',
  C: '#cbfc34',
  D: '#fbfe06',
  E: '#fbcc05',
  F: '#fc9935',
  G: '#fc0205',
};

function formatNumber(value) {
  return new Intl.NumberFormat('fr-FR')
    .format(Math.round(value))
    .replace(/ /g, ' ');
}

function formatDecimal(value) {
  return value.toFixed(1).replace('.', ',');
}

function priceTile(title, price) {
  if (!price) {
    return `<div class="tile"><div class="tile-label">${title}</div><div class="tile-value muted" style="font-size:16px">Données insuffisantes</div><div class="tile-context">moins de 5 ventes</div></div>`;
  }
  return `<div class="tile"><div class="tile-label">${title} · prix médian</div><div class="tile-value">${formatNumber(price.medianPricePerSqm)} <small>€/m²</small></div><div class="tile-context">sur ${formatNumber(price.sales)} ventes, 2021-2025</div></div>`;
}

function stackBar(energyLabels) {
  const total = energyLabels.counts.reduce((sum, c) => sum + c.count, 0) || 1;
  const segments = energyLabels.counts
    .filter((c) => c.count > 0)
    .map((c) => {
      const share = (c.count / total) * 100;
      return `<span style="width:${share}%;background:${ENERGY[c.label]}" title="${c.label} : ${c.count}">${share > 6 ? c.label : ''}</span>`;
    })
    .join('');
  const legend = energyLabels.counts
    .map(
      (c) =>
        `<span><b>${c.label}</b> ${Math.round((c.count / total) * 100)} %</span>`,
    )
    .join('');
  return `<div class="stack-bar" role="img" aria-label="${energyLabels.counts.map((c) => `${c.label} : ${c.count}`).join(', ')}">${segments}</div><div class="legend-row">${legend}</div>`;
}

function miniBarGradient(energyLabels) {
  const total = energyLabels.counts.reduce((sum, c) => sum + c.count, 0) || 1;
  let at = 0;
  const stops = energyLabels.counts.map((c) => {
    const from = at;
    at += (c.count / total) * 100;
    return `${ENERGY[c.label]} ${from}% ${at}%`;
  });
  return `linear-gradient(90deg, ${stops.join(', ')})`;
}
