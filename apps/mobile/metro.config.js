const { getSentryExpoConfig } = require("@sentry/react-native/metro");
const { FileStore } = require("metro-cache");
const path = require("node:path");

module.exports = (() => {
  // eslint-disable-next-line no-undef
  const config = getSentryExpoConfig(__dirname);

  config.cacheStores = [
    new FileStore({
      root: path.join(__dirname, "node_modules", ".cache", "metro"),
    }),
  ];

  config.resolver.assetExts = config.resolver.assetExts.filter(
    (ext) => ext !== "svg",
  );
  config.resolver.sourceExts.push("svg");
  config.transformer = {
    ...config.transformer,
    babelTransformerPath: require.resolve("react-native-svg-transformer"),
  };

  return config;
})();
