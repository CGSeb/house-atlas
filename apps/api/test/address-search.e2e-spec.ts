import { Test } from '@nestjs/testing';
import { type NestNodeApplication, NodeAdapter } from '@nestjs/platform-node';
import { AddressSearchResponseSchema } from '@house-atlas/shared';
import { AppModule } from '../src/app.module.js';

describe('GET /addresses/search (e2e, real PostGIS)', () => {
  let app: NestNodeApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();
    app = moduleRef.createNestApplication<NestNodeApplication>(
      new NodeAdapter(),
    );
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  const search = (query: string) =>
    app.inject({ method: 'GET', url: `/addresses/search?${query}` });

  it('finds nothing in a territory without addresses', async () => {
    const result = await search(`q=${encodeURIComponent("12 allée de l'Été")}`);

    expect(result.statusCode).toBe(200);
    expect(AddressSearchResponseSchema.parse(result.json())).toEqual({
      suggestions: [],
    });
  });

  it.each([
    ['an abbreviated word', 'q=rue%20st%20jean'],
    ['a house number', 'q=31%20rue%20floreal'],
    ['a house number glued to its suffix', 'q=2bis%20rue%20floreal'],
    ['a postcode followed by a city', 'q=31130%20balma'],
  ])('accepts %s', async (_, query) => {
    const result = await search(query);

    expect(result.statusCode).toBe(200);
    expect(result.json()).toEqual({ suggestions: [] });
  });

  it('finds nothing when the query holds no word', async () => {
    const result = await search('q=---');

    expect(result.statusCode).toBe(200);
    expect(result.json()).toEqual({ suggestions: [] });
  });

  it.each([
    ['is missing', 'other=1'],
    ['is too short', 'q=ab'],
    ['is too short once trimmed', 'q=%20ab%20'],
    ['is too long', `q=${'a'.repeat(121)}`],
    ['is repeated', 'q=abc&q=def'],
  ])('refuses a query that %s', async (_, query) => {
    expect((await search(query)).statusCode).toBe(400);
  });
});
