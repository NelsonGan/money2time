/** @type {import('jest').Config} */
module.exports = {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/__tests__'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  moduleNameMapper: {
    '^~/lib/i18n$': '<rootDir>/__tests__/__mocks__/i18n.ts',
    '^~/services/haptics$': '<rootDir>/__tests__/__mocks__/haptics.ts',
    '^~/modules/pdf-thumbnail$': '<rootDir>/__tests__/__mocks__/pdfThumbnail.ts',
    '^~/lib/db/client$': '<rootDir>/__tests__/__mocks__/dbClient.ts',
    '^expo-localization$': '<rootDir>/__tests__/__mocks__/expo-localization.ts',
    '^drizzle-orm$': '<rootDir>/__tests__/__mocks__/drizzle.ts',
    '^drizzle-orm/sqlite-core$': '<rootDir>/__tests__/__mocks__/drizzle.ts',
    '\\.(png|jpg|jpeg|gif|webp|svg)$': '<rootDir>/__tests__/__mocks__/imageAsset.ts',
    '^~/(.*)$': '<rootDir>/$1',
  },
  // @noble/* (the Web Dashboard's crypto) and supercluster with its kdbush
  // (the spending map's clustering) ship ES modules only, and Skia's counter of
  // canvas ids (bootstrap/skiaViewIds.ts) is reached in its sources; compile
  // them like the app's own. The leading `(?!\.pnpm/)` lets pnpm's virtual store
  // paths fall through to the nested `node_modules/<pkg>` segment.
  transformIgnorePatterns: [
    '/node_modules/(?!\\.pnpm/)(?!(@noble/|supercluster/|kdbush/|@shopify/react-native-skia/src/))',
  ],
  transform: {
    '^.+\\.[tj]sx?$': [
      'ts-jest',
      {
        tsconfig: {
          jsx: 'react',
          esModuleInterop: true,
          allowJs: true,
          isolatedModules: true,
        },
        diagnostics: false,
      },
    ],
  },
};
