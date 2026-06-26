export default {
  testEnvironment: 'node',
  transform: {}, // native ESM, no Babel (run with --experimental-vm-modules)
  testMatch: ['**/tests/**/*.test.js'],
  testTimeout: 30000,
};
