import base, { orphanExceptions } from '../../dependency-cruiser.base.mjs';

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  ...base,
  forbidden: [
    ...base.forbidden.map((rule) =>
      rule.name === 'no-orphans'
        ? {
            ...rule,
            from: {
              ...rule.from,
              pathNot: [...orphanExceptions, '^src/db/schema\\.ts$'],
            },
          }
        : rule,
    ),
    {
      name: 'feature-modules-stay-encapsulated',
      severity: 'error',
      comment:
        'A feature folder may only use another feature through its Nest module or its exported service. Shared infrastructure goes in src/db or a dedicated folder.',
      from: { path: '^src/([^/]+)/' },
      to: {
        path: '^src/[^/]+/',
        pathNot: ['^src/$1/', '^src/db/', '\\.(module|service)\\.ts$'],
      },
    },
    {
      name: 'controllers-stay-thin',
      severity: 'error',
      comment:
        'A controller maps HTTP to a service call: data access belongs in the service, never in the controller.',
      from: { path: '\\.controller\\.ts$' },
      to: { path: ['^src/db/', 'node_modules/(drizzle-orm|pg)/'] },
    },
    {
      name: 'controllers-only-in-their-module',
      severity: 'error',
      comment:
        'Only a Nest module registers a controller; nothing else calls a controller directly.',
      from: {
        pathNot: ['\\.module\\.ts$', '\\.(spec|e2e-spec)\\.ts$'],
      },
      to: { path: '\\.controller\\.ts$' },
    },
    {
      name: 'no-front-code-in-api',
      severity: 'error',
      comment: 'The API never imports browser or React code.',
      from: {},
      to: { path: 'node_modules/(react|react-dom|next|maplibre-gl)/' },
    },
  ],
};

export default config;
