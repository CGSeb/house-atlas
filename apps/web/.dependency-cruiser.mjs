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
              pathNot: [...orphanExceptions, '^src/app/.+\\.(tsx?|css|ico)$'],
            },
          }
        : rule,
    ),
    {
      name: 'components-do-not-import-routes',
      severity: 'error',
      comment:
        'Components are reused by routes: they never import from src/app.',
      from: { path: '^src/components/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'no-server-code-in-web',
      severity: 'error',
      comment:
        'The front talks to the API over HTTP: no database or Nest code.',
      from: {},
      to: { path: 'node_modules/(@nestjs/[^/]+|drizzle-orm|pg)/' },
    },
  ],
};

export default config;
