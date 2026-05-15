module.exports = function (api) {
  api.cache(true);
  return {
    presets: ["babel-preset-expo"],
    plugins: [
      [
        "module-resolver",
        {
          alias: {
            "@": "./src",
            public: "./src/public",
            common: "./src/common",
            screens: "./src/screens",
            shared: "./src/shared",
            stores: "./src/stores",
            services: "./src/services",
            hooks: "./src/hooks",
            components: "./src/components",
            context: "./src/contexts",
            features: "./src/features",
          },
        },
      ],
      "react-native-reanimated/plugin", // Must be last
    ],
  };
};
