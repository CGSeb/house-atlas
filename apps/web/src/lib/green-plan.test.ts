import type { LayerSpecification, StyleSpecification } from 'maplibre-gl';
import { describe, expect, it } from 'vitest';
import { onGreenPlan } from './green-plan';

const fill = (
  id: string,
  sourceLayer: string,
  paint: Record<string, unknown> = { 'fill-color': '#FFFFFF' },
): LayerSpecification => ({
  id,
  type: 'fill',
  source: 'plan_ign',
  'source-layer': sourceLayer,
  paint,
});

const line = (id: string, sourceLayer: string): LayerSpecification => ({
  id,
  type: 'line',
  source: 'plan_ign',
  'source-layer': sourceLayer,
  paint: { 'line-color': '#B4B4B4', 'line-width': 2 },
});

const symbol = (id: string, sourceLayer: string): LayerSpecification => ({
  id,
  type: 'symbol',
  source: 'plan_ign',
  'source-layer': sourceLayer,
  layout: { 'text-field': '{texte}' },
  paint: { 'text-color': '#604A2F' },
});

function drawn(...layers: LayerSpecification[]): LayerSpecification[] {
  const style: StyleSpecification = { version: 8, sources: {}, layers };
  return onGreenPlan(undefined, style).layers;
}

function only(layer: LayerSpecification): LayerSpecification | undefined {
  return drawn(layer).find(({ id }) => id === layer.id);
}

function colorOf(layer: LayerSpecification): unknown {
  const result = only(layer);
  if (result === undefined) return 'removed';
  const paint: Record<string, unknown> = { ...result.paint };
  return (
    paint['fill-color'] ??
    paint['line-color'] ??
    paint['circle-color'] ??
    paint['background-color'] ??
    'unpainted'
  );
}

describe('the green IGN plan', () => {
  it('lays the plan on green ground, so a missing tile shows the ground', () => {
    expect(drawn()).toEqual([
      {
        id: 'plan-background',
        type: 'background',
        paint: { 'background-color': '#bcd3a6' },
      },
    ]);
  });

  it('paints the ground of the plan green', () => {
    expect(colorOf(fill('bckgrd', 'fond_opaque'))).toBe('#bcd3a6');
    expect(
      colorOf({
        id: 'background',
        type: 'background',
        paint: { 'background-color': '#eef1ee' },
      }),
    ).toBe('#bcd3a6');
  });

  it('paints the built-up areas, and the non-green zones of activity', () => {
    expect(colorOf(fill('zone batie', 'bati_zone_surf'))).toBe('#c6d9b2');
    expect(colorOf(fill("zone d'activité", 'bati_zone_surf'))).toBe('#c6d9b2');
    expect(colorOf(fill('bati ZAI - Gris clair', 'bati_zai'))).toBe('#c6d9b2');
    expect(colorOf(fill('bati ZAI - Autres', 'bati_zai'))).toBe('#c6d9b2');
  });

  it('makes a repainted surface opaque, its outline the same color', () => {
    expect(
      only(
        fill('zone batie', 'bati_zone_surf', {
          'fill-color': '#E8E2D1',
          'fill-opacity': {
            stops: [
              [12, 1],
              [14, 0.5],
            ],
          },
          'fill-outline-color': '#787878',
        }),
      ),
    ).toMatchObject({
      paint: {
        'fill-color': '#c6d9b2',
        'fill-opacity': 1,
        'fill-outline-color': '#c6d9b2',
      },
    });
  });

  it('paints the vegetation, the green zones of activity and the wooded relief', () => {
    for (const layer of [
      fill('ocs - vegetation - forêt ouverte', 'ocs_vegetation_surf'),
      fill('ocs - vegetation - vigne', 'ocs_vegetation_surf'),
      fill('bati ZAI - Vert clair 14à18', 'bati_zai'),
      fill('bati ZAI - Vert clair 16à18', 'bati_zai'),
      fill('bati ZAI - Vert foncé', 'bati_zai'),
      fill('orographie : relief - zone boisee', 'oro_relief'),
    ]) {
      expect(colorOf(layer)).toBe('#a3c08b');
    }
  });

  it('paints the water', () => {
    expect(colorOf(fill('hydro surfacique', 'hydro_surf'))).toBe('#8fc1d4');
    expect(colorOf(line('réseau hydro - cours d’eau', 'hydro_reseau'))).toBe(
      '#8fc1d4',
    );
    expect(colorOf(line('réseau hydro - canal sup', 'hydro_reseau_sup'))).toBe(
      '#8fc1d4',
    );
    expect(colorOf(line('réseau hydro - sou', 'hydro_reseau_sou'))).toBe(
      '#8fc1d4',
    );
  });

  it('draws every road white with a green-grey edge, tunnels and bridges included', () => {
    for (const sourceLayer of [
      'routier_route',
      'routier_route_sou',
      'routier_route_sup',
    ]) {
      expect(
        colorOf(line('Routier - filet extérieur - autoroute', sourceLayer)),
      ).toBe('#9db58a');
      expect(
        colorOf(line('Routier - filet interieur - route locale', sourceLayer)),
      ).toBe('#ffffff');
      expect(
        colorOf(line('Routier - filet interieur - autoroute', sourceLayer)),
      ).toBe('#ffffff');
    }
  });

  it('draws the paths in sand', () => {
    for (const sourceLayer of [
      'routier_chemin',
      'routier_chemin_sou',
      'routier_chemin_sup',
    ]) {
      expect(colorOf(line('Chemin - sentier', sourceLayer))).toBe('#efe7d2');
    }
  });

  it('paints the IGN buildings, town halls, stations, churches and shops included', () => {
    for (const id of [
      'bati surfacique quelconque - Zoom 16,17,18',
      'bati surfacique mairie - Zoom 14',
      'bati surfacique fonctionnel gare - Zoom 14,15',
      'bati religieux surfacique - Zoom 14',
      'bati surfacique fonctionnel industriel ou commercial - Zoom 14,15',
    ]) {
      expect(colorOf(fill(id, 'bati_surf'))).toBe('#e9e6d6');
    }
  });

  it('keeps the IGN colors of cemeteries, sports grounds, runways and water works', () => {
    for (const id of [
      'cimetiere surfacique 1',
      'bati surfacique fonctionnel sportif',
      'bati sportif surfacique fond',
      'bati transport surfacique - piste',
      'bati hydro surfacique - Barrage',
    ]) {
      expect(colorOf(fill(id, 'bati_surf', { 'fill-color': '#F0F0F0' }))).toBe(
        '#F0F0F0',
      );
    }
  });

  it('keeps the IGN colors of railways, boundaries, sand, power lines and texts', () => {
    for (const layer of [
      line('ferré - voie', 'ferre'),
      line('limite - commune', 'limite_lin'),
      line('bati lin - ligne electrique', 'bati_lin'),
      fill('ocs - Zone', 'ocs_nature_sol_surf', { 'fill-color': '#D0D0D0' }),
    ]) {
      expect(only(layer)).toEqual(layer);
    }
    const streetName = symbol(
      'toponyme - odonyme',
      'toponyme_routier_odonyme_lin',
    );
    expect(only(streetName)).toEqual(streetName);
  });

  it('keeps a pattern, which a color cannot replace', () => {
    const marsh = fill('ocs - vegetation - marais', 'ocs_vegetation_surf', {
      'fill-pattern': 'Marais',
    });
    expect(only(marsh)).toEqual(marsh);
  });

  it('removes the contour lines, the relief, the parcels and their numbers', () => {
    for (const layer of [
      line('oro - courbe et cuvette normale', 'oro_courbe'),
      symbol('toponyme - cote de courbe normale', 'oro_courbe'),
      symbol('toponyme - courbe maitresse', 'toponyme_oro_ponc'),
      fill('orographie : relief - 1500m', 'oro_relief'),
      fill('parcellaire - parcelle surface', 'parcellaire_parcelle'),
      line('parcellaire - parcelle bordure', 'parcellaire_parcelle'),
      line('parcellaire - section', 'parcellaire_section'),
      symbol(
        'toponyme - parcellaire - section',
        'toponyme_parcellaire_section',
      ),
      symbol(
        'toponyme - parcellaire - parcelle',
        'toponyme_parcellaire_parcelle',
      ),
    ]) {
      expect(colorOf(layer)).toBe('removed');
    }
  });

  it('keeps the street numbers and the summit names', () => {
    for (const layer of [
      symbol(
        'toponyme - parcellaire - adresse',
        'toponyme_parcellaire_adresse_ponc',
      ),
      symbol('toponyme - oro ponc 1', 'toponyme_oro_ponc'),
      symbol('toponyme - oro lineaire 1', 'toponyme_oro_lin'),
    ]) {
      expect(only(layer)).toEqual(layer);
    }
  });

  it('keeps the IGN colors of a layer it does not know', () => {
    const unknown = fill('nouvelle couche', 'nouvelle_couche', {
      'fill-color': '#123456',
    });
    expect(only(unknown)).toEqual(unknown);
  });

  it('keeps the plan layers in their order, after the ground', () => {
    expect(
      drawn(
        fill('bckgrd', 'fond_opaque'),
        line('Chemin - sentier', 'routier_chemin'),
      ).map(({ id }) => id),
    ).toEqual(['plan-background', 'bckgrd', 'Chemin - sentier']);
  });
});
