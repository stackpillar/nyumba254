const config = require('../../packages/config/eslint/react-native.js');

module.exports = {
  ...config,
  parserOptions: {
    ...config.parserOptions,
    project: ['./tsconfig.json'],
    tsconfigRootDir: __dirname,
  },
};
