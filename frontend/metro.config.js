const { getDefaultConfig } = require('expo/metro-config');
const path = require('path');

const config = getDefaultConfig(__dirname);

// ./web contient le site d'origine (référence de design, non bundlé) : Metro ne doit pas l'indexer.
const escapeRegExp = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
config.resolver.blockList = [new RegExp(`^${escapeRegExp(path.join(__dirname, 'web'))}[\\\\/].*`)];

module.exports = config;
