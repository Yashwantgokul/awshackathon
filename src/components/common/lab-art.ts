/** Glossy sticker art for the labs, in the same style as the graduation cap on Learn. */
export const labArt = {
  laptop: require('../../../assets/labs/laptop.png'),
  servers: require('../../../assets/labs/servers.png'),
  magnify: require('../../../assets/labs/magnify.png'),
  tree: require('../../../assets/labs/tree.png'),
  key: require('../../../assets/labs/key.png'),
};

/** Which sticker belongs to which practice path. */
export const labArtFor: Record<string, keyof typeof labArt> = {
  'design-lab': 'servers',
  'rca-arena': 'magnify',
  'dsa-quest': 'tree',
  'key-hunt': 'key',
};
