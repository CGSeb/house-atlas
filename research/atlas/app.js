// Atlas des données : graphe des sources et de leurs clés de jointure.
// Les données viennent de ../data/sources.yaml ; rien n'est codé en dur ici.

const DATA_URL = '../data/sources.yaml';

const STATUS = {
  confirme: 'Confirmé',
  partiel: 'Partiellement vérifié',
  non_verifie: 'Non vérifié',
};

const $ = (id) => document.getElementById(id);
const cssVar = (name) => getComputedStyle(document.documentElement).getPropertyValue(name).trim();

/** Petit constructeur de DOM : el('a', {href}, 'texte', autreNoeud). */
function el(tag, attrs = {}, ...children) {
  const node = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs)) {
    if (k === 'class') node.className = v;
    else if (k.startsWith('on')) node.addEventListener(k.slice(2), v);
    else node.setAttribute(k, v);
  }
  for (const c of children) if (c != null) node.append(c);
  return node;
}

const KIND = {
  id: 'identifiant',
  texte: 'adresse en texte, à géocoder',
  compose: 'à reconstituer depuis plusieurs colonnes',
  coord: 'coordonnées',
  geom: 'géométrie',
};

// Dans le YAML, une clé ou une inclusion est soit un simple id (non vérifié),
// soit un objet avec la colonne ou la table lue dans le schéma (vérifié).
const keyList = (s) => (s.keys || []).map((k) =>
  (typeof k === 'string' ? { key: k, verified: false } : { ...k, verified: true }));
const incList = (s) => (s.includes || []).map((i) =>
  (typeof i === 'string' ? { id: i, verified: false } : { ...i, verified: true }));
const keyIds = (s) => keyList(s).map((k) => k.key);
const incIds = (s) => incList(s).map((i) => i.id);

let cy;
let data;
const themeIndex = new Map(); // id du thème -> rang (pour la couleur)
const active = { themes: new Set(), keys: new Set(), status: new Set(Object.keys(STATUS)), includes: true, unverified: true };

async function main() {
  const res = await fetch(DATA_URL);
  if (!res.ok) throw new Error(`Chargement de ${DATA_URL} impossible (HTTP ${res.status}).`);
  data = jsyaml.load(await res.text());
  validate(data);

  data.themes.forEach((t, i) => { themeIndex.set(t.id, i); active.themes.add(t.id); });
  data.keys.forEach((k) => active.keys.add(k.id));

  cy = cytoscape({
    container: $('cy'),
    elements: buildElements(data),
    style: buildStyle(),
    minZoom: 0.2,
    maxZoom: 3,
  });
  runLayout();

  buildFilters();
  bindEvents();
  showOverview();
}

/** Arrête tout de suite si le YAML référence un thème, une clé ou une source inconnus. */
function validate(d) {
  const themes = new Set(d.themes.map((t) => t.id));
  const keys = new Set(d.keys.map((k) => k.id));
  const ids = new Set();
  const errors = [];
  for (const s of d.sources) {
    if (ids.has(s.id)) errors.push(`id en double : ${s.id}`);
    ids.add(s.id);
    if (!themes.has(s.theme)) errors.push(`${s.id} : thème inconnu « ${s.theme} »`);
    if (!(s.status in STATUS)) errors.push(`${s.id} : statut inconnu « ${s.status} »`);
    for (const k of keyList(s)) {
      if (!keys.has(k.key)) errors.push(`${s.id} : clé inconnue « ${k.key} »`);
      if (k.verified && !(k.kind in KIND)) errors.push(`${s.id} : type de clé inconnu « ${k.kind} »`);
    }
  }
  for (const s of d.sources) {
    for (const i of incIds(s)) if (!ids.has(i)) errors.push(`${s.id} : source incluse inconnue « ${i} »`);
  }
  if (errors.length) throw new Error('sources.yaml invalide :\n' + errors.join('\n'));
}

function buildElements(d) {
  const els = [];
  for (const k of d.keys) {
    els.push({ data: { id: `key:${k.id}`, label: k.label, kind: 'key', ref: k.id } });
  }
  for (const s of d.sources) {
    els.push({ data: { id: s.id, label: s.name, kind: 'source', theme: s.theme, status: s.status } });
    for (const k of keyList(s)) {
      els.push({
        data: { id: `${s.id}>key:${k.key}`, source: s.id, target: `key:${k.key}`, kind: 'carries' },
        classes: k.verified ? '' : 'unverified',
      });
    }
    for (const i of incList(s)) {
      els.push({
        data: { id: `${s.id}>>${i.id}`, source: s.id, target: i.id, kind: 'includes' },
        classes: i.verified ? '' : 'unverified',
      });
    }
  }
  return els;
}

function buildStyle() {
  const ink = cssVar('--text-primary');
  const surface = cssVar('--surface');
  const edge = cssVar('--edge');
  const style = [
    {
      selector: 'node[kind="source"]',
      style: {
        width: 22, height: 22,
        label: 'data(label)',
        'font-size': 11,
        color: ink,
        'text-valign': 'bottom',
        'text-margin-y': 4,
        'text-wrap': 'wrap',
        'text-max-width': 110,
        'text-outline-color': surface,
        'text-outline-width': 2,
        'border-color': ink,
        'border-width': 0,
      },
    },
    // L'état de vérification passe par le contour, pas par la couleur.
    { selector: 'node[status="partiel"]', style: { 'border-width': 2, 'border-style': 'dashed' } },
    { selector: 'node[status="non_verifie"]', style: { 'border-width': 2, 'border-style': 'dotted' } },
    {
      selector: 'node[kind="key"]',
      style: {
        shape: 'round-rectangle',
        width: 'label', height: 'label',
        padding: 9,
        'background-color': ink,
        label: 'data(label)',
        color: surface,
        'font-size': 13,
        'font-weight': 600,
        'text-valign': 'center',
      },
    },
    {
      selector: 'edge',
      style: { width: 1, 'line-color': edge, 'curve-style': 'bezier', opacity: 0.7 },
    },
    {
      selector: 'edge[kind="includes"]',
      style: {
        'line-style': 'dashed',
        'line-color': cssVar('--text-secondary'),
        'target-arrow-shape': 'triangle',
        'target-arrow-color': cssVar('--text-secondary'),
        'arrow-scale': 0.8,
        width: 1.5,
      },
    },
    // Jointure renseignée de mémoire, pas encore lue dans un schéma.
    { selector: 'edge.unverified', style: { 'line-style': 'dotted', opacity: 0.45 } },
    { selector: '.hidden', style: { display: 'none' } },
    { selector: '.faded', style: { opacity: 0.12, 'text-opacity': 0.12 } },
    { selector: 'edge.lit', style: { width: 2, opacity: 1, 'line-color': ink, 'target-arrow-color': ink } },
    { selector: 'node.picked', style: { 'overlay-color': ink, 'overlay-opacity': 0.12, 'overlay-padding': 6 } },
  ];
  for (const [id, i] of themeIndex) {
    style.push({ selector: `node[theme="${id}"]`, style: { 'background-color': cssVar(`--series-${i + 1}`) } });
  }
  return style;
}

function runLayout() {
  cy.elements(':visible').layout({
    name: 'cose',
    animate: false,
    padding: 40,
    nodeRepulsion: () => 90000,
    idealEdgeLength: (e) => (e.data('kind') === 'includes' ? 140 : 90),
    edgeElasticity: (e) => (e.data('kind') === 'includes' ? 20 : 100),
    gravity: 0.4,
    numIter: 2500,
    nodeDimensionsIncludeLabels: true,
  }).run();
  cy.fit(cy.elements(':visible'), 40);
}

// ---------- Filtres ----------

function checkboxRow(container, { label, swatch, count, checked, onchange }) {
  const input = el('input', { type: 'checkbox' });
  input.checked = checked;
  input.addEventListener('change', () => onchange(input.checked));
  container.append(el('label', { class: 'row' }, input, swatch, label, el('span', { class: 'count' }, String(count))));
}

function buildFilters() {
  const toggle = (set, id) => (on) => { on ? set.add(id) : set.delete(id); applyFilters(); };

  for (const t of data.themes) {
    const sw = el('span', { class: 'swatch' });
    sw.style.background = `var(--series-${themeIndex.get(t.id) + 1})`;
    checkboxRow($('f-themes'), {
      label: t.label, swatch: sw, checked: true,
      count: data.sources.filter((s) => s.theme === t.id).length,
      onchange: toggle(active.themes, t.id),
    });
  }
  for (const k of data.keys) {
    checkboxRow($('f-keys'), {
      label: k.label, swatch: el('span', { class: 'swatch key' }), checked: true,
      count: data.sources.filter((s) => keyIds(s).includes(k.id)).length,
      onchange: toggle(active.keys, k.id),
    });
  }
  for (const [id, label] of Object.entries(STATUS)) {
    checkboxRow($('f-status'), {
      label, swatch: el('span', { class: `swatch status ${id}` }), checked: true,
      count: data.sources.filter((s) => s.status === id).length,
      onchange: toggle(active.status, id),
    });
  }
  $('f-includes').addEventListener('change', (e) => { active.includes = e.target.checked; applyFilters(); });
  $('f-unverified').addEventListener('change', (e) => { active.unverified = e.target.checked; applyFilters(); });
  $('summary').textContent =
    `${data.sources.length} sources reliées par ${data.keys.length} clés de jointure. Cliquez sur un nœud pour voir ses liens.`;
}

function applyFilters() {
  cy.batch(() => {
    cy.nodes('[kind="source"]').forEach((n) => {
      n.toggleClass('hidden', !(active.themes.has(n.data('theme')) && active.status.has(n.data('status'))));
    });
    cy.nodes('[kind="key"]').forEach((n) => n.toggleClass('hidden', !active.keys.has(n.data('ref'))));
    cy.edges().forEach((e) => {
      const off = (e.data('kind') === 'includes' && !active.includes)
        || (e.hasClass('unverified') && !active.unverified);
      e.toggleClass('hidden', off);
    });
  });
  const picked = cy.$('node.picked');
  // On teste la classe et non visible() : Cytoscape recalcule les styles en différé.
  if (picked.nonempty() && !picked.hasClass('hidden')) select(picked); else clearSelection();
}

// ---------- Sélection et panneau de détail ----------

function clearSelection() {
  cy.elements().removeClass('faded lit picked');
  showOverview();
}

function select(node) {
  const hood = node.closedNeighborhood();
  cy.batch(() => {
    cy.elements().removeClass('lit picked').addClass('faded');
    hood.removeClass('faded');
    hood.edges().addClass('lit');
    node.addClass('picked');
  });
  if (node.data('kind') === 'key') showKey(node.data('ref')); else showSource(node.id());
}

function focusNode(id) {
  const node = cy.getElementById(id);
  if (node.empty() || !node.visible()) return;
  select(node);
  cy.animate({ center: { eles: node }, duration: 250 });
}

const sourceById = (id) => data.sources.find((s) => s.id === id);
const isShown = (s) => active.themes.has(s.theme) && active.status.has(s.status);

function sourceLinks(sources) {
  const ul = el('ul', { class: 'links' });
  for (const s of [...sources].sort((a, b) => a.name.localeCompare(b.name, 'fr'))) {
    ul.append(el('li', {}, el('button', { type: 'button', onclick: () => focusNode(s.id) }, s.name)));
  }
  return ul;
}

function themeTag(themeId) {
  const sw = el('span', { class: 'swatch' });
  sw.style.background = `var(--series-${themeIndex.get(themeId) + 1})`;
  return el('span', { class: 'tag' }, sw, data.themes.find((t) => t.id === themeId).label);
}

function showOverview() {
  const panel = $('panel');
  panel.replaceChildren(
    el('h2', {}, 'Comment lire le graphe'),
    el('p', { class: 'muted' },
      'Les ronds sont des sources de données, colorés par thème. Les rectangles sombres sont les clés de jointure.'),
    el('p', { class: 'muted' },
      'Un trait relie une source à chaque clé qu’elle porte : deux sources reliées à la même clé peuvent être croisées.'),
    el('p', { class: 'muted' },
      'Une flèche en tirets part d’une source vers une autre qu’elle intègre déjà.'),
    el('p', { class: 'muted' },
      'Un trait plein est une jointure vérifiée dans le schéma du jeu de données. Un trait en petits points est une jointure supposée, pas encore vérifiée.'),
    el('p', { class: 'muted' },
      'Le contour d’un rond indique l’état de la vérification : aucun contour si la source est confirmée, tirets si elle l’est partiellement, pointillés si elle n’a pas pu être vérifiée.'),
    el('h3', {}, 'Clés les plus partagées'),
  );
  const ul = el('ul', { class: 'links' });
  const ranked = data.keys
    .map((k) => ({ k, n: data.sources.filter((s) => keyIds(s).includes(k.id)).length }))
    .sort((a, b) => b.n - a.n);
  for (const { k, n } of ranked) {
    ul.append(el('li', {},
      el('button', { type: 'button', onclick: () => focusNode(`key:${k.id}`) }, k.label),
      ` : ${n} sources`));
  }
  panel.append(ul);
}

function showKey(keyId) {
  const k = data.keys.find((x) => x.id === keyId);
  const carriers = data.sources.filter((s) => keyIds(s).includes(keyId) && isShown(s));
  $('panel').replaceChildren(
    el('h2', {}, k.label),
    el('p', { class: 'muted' }, 'Clé de jointure'),
    el('p', {}, k.description),
    el('h3', {}, `Sources qui la portent (${carriers.length})`),
    sourceLinks(carriers),
  );
}

function showSource(id) {
  const s = sourceById(id);
  const panel = $('panel');
  const dl = el('dl');
  const row = (term, value) => { if (value) dl.append(el('dt', {}, term), el('dd', {}, value)); };
  const link = (url) => url && el('a', { href: url, target: '_blank', rel: 'noopener' }, new URL(url).hostname);

  row('Producteur', s.producer);
  row('Maille', s.grain);
  row('État', STATUS[s.status]);
  row('Données', link(s.url));
  row('API', link(s.api));
  row('Note', s.note);

  panel.replaceChildren(el('h2', {}, s.name), themeTag(s.theme), el('p', {}, s.content), dl);
  panel.children[2].style.marginTop = '10px';

  const includes = incIds(s).map(sourceById);
  if (includes.length) panel.append(el('h3', {}, `Intègre déjà (${includes.length})`), sourceLinks(includes));

  const includedBy = data.sources.filter((o) => incIds(o).includes(id));
  if (includedBy.length) panel.append(el('h3', {}, `Intégrée dans (${includedBy.length})`), sourceLinks(includedBy));

  const carried = el('ul', { class: 'links' });
  for (const k of keyList(s)) {
    const label = data.keys.find((x) => x.id === k.key).label;
    carried.append(el('li', {},
      el('strong', {}, label), ' : ',
      k.verified ? el('code', {}, k.column) : 'non vérifiée',
      k.verified ? el('span', { class: 'muted' }, ` (${KIND[k.kind]})`) : null));
  }
  panel.append(el('h3', {}, 'Clés portées'), carried);

  for (const carriedKey of keyList(s)) {
    const keyId = carriedKey.key;
    if (!active.keys.has(keyId)) continue;
    if (!carriedKey.verified && !active.unverified) continue;
    const k = data.keys.find((x) => x.id === keyId);
    const others = data.sources.filter((o) => o.id !== id && keyIds(o).includes(keyId) && isShown(o));
    panel.append(el('h3', {}, `Joignable par ${k.label} (${others.length})`), sourceLinks(others));
  }
}

// ---------- Événements ----------

function bindEvents() {
  cy.on('tap', 'node', (e) => select(e.target));
  cy.on('tap', (e) => { if (e.target === cy) clearSelection(); });

  const tip = $('tooltip');
  cy.on('mouseover', 'node', (e) => {
    const n = e.target;
    const text = n.data('kind') === 'key'
      ? data.keys.find((k) => k.id === n.data('ref')).description
      : sourceById(n.id()).content;
    tip.textContent = text;
    tip.style.display = 'block';
  });
  cy.on('mousemove', 'node', (e) => {
    tip.style.left = `${e.renderedPosition.x + 14}px`;
    tip.style.top = `${e.renderedPosition.y + 14}px`;
  });
  cy.on('mouseout', 'node', () => { tip.style.display = 'none'; });

  $('relayout').addEventListener('click', runLayout);
  $('fit').addEventListener('click', () => cy.fit(cy.elements(':visible'), 40));

  $('search').addEventListener('input', (e) => {
    const q = e.target.value.trim().toLowerCase();
    cy.elements().removeClass('faded lit picked');
    if (!q) return showOverview();
    const hits = cy.nodes('[kind="source"]').filter((n) => {
      const s = sourceById(n.id());
      return [s.name, s.producer, s.content].join(' ').toLowerCase().includes(q);
    });
    cy.elements().addClass('faded');
    hits.removeClass('faded');
    $('panel').replaceChildren(
      el('h2', {}, `${hits.length} résultat${hits.length > 1 ? 's' : ''}`),
      sourceLinks(hits.map((n) => sourceById(n.id()))),
    );
  });

  window.addEventListener('resize', () => {
    cy.resize();
    if (cy.$('node.picked').empty()) cy.fit(cy.elements(':visible'), 40);
  });

  // Cytoscape dessine sur un canvas : il faut lui redonner les couleurs quand le thème change.
  matchMedia('(prefers-color-scheme: dark)').addEventListener('change', () => cy.style(buildStyle()));
}

main().catch((err) => {
  console.error(err);
  document.querySelector('main').replaceChildren(el('pre', { id: 'error' }, String(err.message || err)));
});
