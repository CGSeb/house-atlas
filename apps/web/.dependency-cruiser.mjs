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
      name: 'shared-code-does-not-import-routes',
      severity: 'error',
      comment:
        'src/components and src/lib are shared by routes: they never import from src/app.',
      from: { path: '^src/(components|lib)/' },
      to: { path: '^src/app/' },
    },
    {
      name: 'private-folders-stay-in-their-section',
      severity: 'error',
      comment:
        'A private folder (_components, _lib…) under src/app/<section>/ is only used inside that top-level section. Code needed by another section moves to src/app/_components, src/components or src/lib.',
      from: { path: '^src/app/([^/]+)/' },
      to: { path: '^src/app/[^/]+.*/_[^/]+/', pathNot: '^src/app/$1/' },
    },
    {
      name: 'root-routes-skip-section-private-folders',
      severity: 'error',
      comment:
        'Files at the root of src/app use src/app/_components, src/components or src/lib, never the private folders of a section.',
      from: { path: '^src/app/[^/]+$' },
      to: { path: '^src/app/[^/]+.*/_[^/]+/' },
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
