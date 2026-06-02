module.exports = function (api) {
  api.cache(true);
  return {
    presets: [
      ['babel-preset-expo', { jsxImportSource: 'nativewind' }],
      'nativewind/babel',
    ],
    plugins: [
      // Inline .sql files as strings — required by Drizzle's Expo migration runner.
      ['inline-import', { extensions: ['.sql'] }],
      // react-native-worklets/plugin replaces react-native-reanimated/plugin
      // in Reanimated v4. MUST be listed last.
      'react-native-worklets/plugin',
    ],
  };
};
