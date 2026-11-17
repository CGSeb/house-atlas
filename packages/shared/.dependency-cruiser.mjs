import base from '../../dependency-cruiser.base.mjs';

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  ...base,
  forbidden: [
    ...base.forbidden,
    {
      name: 'shared-stays-portable',
      severity: 'error',
      comment:
        'The shared package runs in the API and in the browser: no Node.js modules and no framework.',
      from: { path: '^src/' },
      to: {
        dependencyTypesNot: ['type-only'],
        path: 'node_modules/(react|react-dom|next|@nestjs/[^/]+|drizzle-orm|pg|maplibre-gl)/',
      },
    },
    {
      name: 'shared-has-no-node-modules',
      severity: 'error',
      comment:
        'The shared package also runs in the browser: no Node.js built-in modules.',
      from: { path: '^src/' },
      to: { dependencyTypes: ['core'] },
    },
    {
      name: 'shared-only-zod',
      severity: 'error',
      comment:
        'Keep the contract package light: its only runtime dependency is Zod.',
      from: { path: '^src/' },
      to: { dependencyTypes: ['npm'], pathNot: ['node_modules/zod/'] },
    },
  ],
};

export default config;
