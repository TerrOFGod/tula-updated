module.exports = {
  moduleFileExtensions: ['js', 'json', 'ts'],
  rootDir: 'src',
  testRegex: '.*\\.spec\\.ts$',
  transform: {
    '^.+\\.(t|j)s$': 'ts-jest',
  },
  collectCoverageFrom: ['**/*.(t|j)s'],
  coverageDirectory: '../coverage',
  testEnvironment: 'node',
  moduleNameMapper: {
    '^shared$': '<rootDir>/../../shared/src/index.ts',
    '^shared/(.*)$': '<rootDir>/../../shared/src/$1',
    '^@/lib/(.*)$': '<rootDir>/core/$1',
  },
};
