import { type SQL, sql } from 'drizzle-orm';
import { irisZone } from './schema.js';

export const neighbourhoodArea = (code: string): SQL =>
  sql`SELECT ${irisZone.code} AS code, ${irisZone.geom} AS geom FROM ${irisZone} WHERE ${irisZone.code} = ${code}`;

export const communeArea = (code: string): SQL =>
  sql`SELECT ${irisZone.communeCode} AS code, ST_Union(${irisZone.geom}) AS geom FROM ${irisZone} WHERE ${irisZone.communeCode} = ${code} GROUP BY ${irisZone.communeCode}`;

export const communeNeighbourhoodAreas = (code: string): SQL =>
  sql`SELECT ${irisZone.code} AS code, ${irisZone.geom} AS geom FROM ${irisZone} WHERE ${irisZone.communeCode} = ${code}`;
