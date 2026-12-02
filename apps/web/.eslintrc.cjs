const config = require('../../packages/config/eslint/nextjs.js');

module.exports = {
  ...config,
  parserOptions: {
    ...config.parserOptions,
    project: ['./tsconfig.json'],
    tsconfigRootDir: __dirname,
  },
};
