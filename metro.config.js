const { getDefaultConfig } = require("expo/metro-config");

const config = getDefaultConfig(__dirname);

// Register .wasm as an asset
config.resolver.assetExts.push("wasm");

module.exports = config;
