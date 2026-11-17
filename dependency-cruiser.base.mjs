export const orphanExceptions = [
  '\\.d\\.ts$',
  '(^|/)[^/]+\\.config\\.[cm]?[jt]s$',
  '(^|/)scripts/',
];

/** @type {import('dependency-cruiser').IConfiguration} */
const config = {
  forbidden: [
    {
      name: 'no-circular',
      severity: 'error',
      comment:
        'Circular imports make modules impossible to load or test on their own.',
      from: {},
      to: { circular: true },
    },
    {
      name: 'no-orphans',
      severity: 'error',
      comment:
        'A file nothing imports and that imports nothing is dead code or a forgotten entry point.',
      from: { orphan: true, pathNot: orphanExceptions },
      to: {},
    },
    {
      name: 'not-to-unresolvable',
      severity: 'error',
      comment:
        'The import cannot be resolved: a typo, a missing dependency or a missing build.',
      from: {},
      to: { couldNotResolve: true },
    },
    {
      name: 'no-undeclared-dependency',
      severity: 'error',
      comment:
        'Every package imported must be declared in the package.json of the workspace that imports it.',
      from: {},
      to: { dependencyTypes: ['npm-no-pkg', 'npm-unknown'] },
    },
    {
      name: 'not-to-dev-dep',
      severity: 'error',
      comment:
        'Production code must not import devDependencies: they are not installed in production.',
      from: {
        path: '^src/',
        pathNot: ['\\.(spec|test|e2e-spec)\\.tsx?$'],
      },
      to: {
        dependencyTypes: ['npm-dev'],
        dependencyTypesNot: ['type-only'],
        pathNot: ['node_modules/@types/'],
      },
    },
    {
      name: 'not-to-test',
      severity: 'error',
      comment: 'Production code must not import tests or test helpers.',
      from: { pathNot: ['\\.(spec|test|e2e-spec)\\.tsx?$', '^test/'] },
      to: { path: ['\\.(spec|test|e2e-spec)\\.tsx?$', '^test/'] },
    },
    {
      name: 'no-app-to-app',
      severity: 'error',
      comment:
        'Apps never import each other: what they share goes in @house-atlas/shared.',
      from: {},
      to: { path: 'node_modules/@house-atlas/(api|web)/' },
    },
    {
      name: 'not-to-deprecated',
      severity: 'error',
      comment: 'Deprecated packages or Node.js modules: use their replacement.',
      from: {},
      to: { dependencyTypes: ['deprecated'] },
    },
  ],
  options: {
    doNotFollow: { path: ['node_modules'] },
    exclude: {
      path: ['(^|/)dist/', '(^|/)\\.next/', '(^|/)next-env\\.d\\.ts$'],
    },
    preserveSymlinks: true,
    tsPreCompilationDeps: true,
    tsConfig: { fileName: 'tsconfig.json' },
    enhancedResolveOptions: {
      exportsFields: ['exports'],
      conditionNames: ['import', 'require', 'node', 'default', 'types'],
      mainFields: ['module', 'main', 'types', 'typings'],
      extensions: [
        '.ts',
        '.tsx',
        '.d.ts',
        '.js',
        '.jsx',
        '.mjs',
        '.cjs',
        '.json',
      ],
    },
    skipAnalysisNotInRules: true,
  },
};

export default config;
