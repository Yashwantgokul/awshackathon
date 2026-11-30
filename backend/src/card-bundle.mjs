var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// node_modules/@dicebear/core/lib/utils/escape.js
var escape_exports = {};
__export(escape_exports, {
  xml: () => xml
});
function xml(content) {
  return content.replace(/&/g, "&amp;").replace(/'/g, "&apos;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

// node_modules/@dicebear/core/lib/utils/license.js
function xml2(style) {
  var _a, _b, _c, _d, _e, _f, _g;
  const title = (_a = style.meta) === null || _a === void 0 ? void 0 : _a.title;
  const creator = (_b = style.meta) === null || _b === void 0 ? void 0 : _b.creator;
  const source = (_c = style.meta) === null || _c === void 0 ? void 0 : _c.source;
  const license = (_e = (_d = style.meta) === null || _d === void 0 ? void 0 : _d.license) === null || _e === void 0 ? void 0 : _e.url;
  const rights = text(style);
  if (!title && !creator && !source && !license && !rights) {
    return "";
  }
  return '<metadata xmlns:rdf="http://www.w3.org/1999/02/22-rdf-syntax-ns#" xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance" xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/"><rdf:RDF><rdf:Description>' + (title ? `<dc:title>${xml(title)}</dc:title>` : "") + (creator ? `<dc:creator>${xml(creator)}</dc:creator>` : "") + (source ? `<dc:source xsi:type="dcterms:URI">${xml((_g = (_f = style.meta) === null || _f === void 0 ? void 0 : _f.source) !== null && _g !== void 0 ? _g : "")}</dc:source>` : "") + (license ? `<dcterms:license xsi:type="dcterms:URI">${xml(license)}</dcterms:license>` : "") + (rights ? `<dc:rights>${xml(rights)}</dc:rights>` : "") + "</rdf:Description></rdf:RDF></metadata>";
}
function text(style) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q;
  let title = ((_a = style.meta) === null || _a === void 0 ? void 0 : _a.title) ? `\u201E${(_b = style.meta) === null || _b === void 0 ? void 0 : _b.title}\u201D` : "Design";
  let creator = `\u201E${(_d = (_c = style.meta) === null || _c === void 0 ? void 0 : _c.creator) !== null && _d !== void 0 ? _d : "Unknown"}\u201D`;
  if ((_e = style.meta) === null || _e === void 0 ? void 0 : _e.source) {
    title += ` (${style.meta.source})`;
  }
  let result = "";
  if (((_g = (_f = style.meta) === null || _f === void 0 ? void 0 : _f.license) === null || _g === void 0 ? void 0 : _g.name) !== "MIT" && ((_h = style.meta) === null || _h === void 0 ? void 0 : _h.creator) !== "DiceBear" && ((_j = style.meta) === null || _j === void 0 ? void 0 : _j.title)) {
    result += "Remix of ";
  }
  result += `${title} by ${creator}`;
  if ((_l = (_k = style.meta) === null || _k === void 0 ? void 0 : _k.license) === null || _l === void 0 ? void 0 : _l.name) {
    result += `, licensed under \u201E${(_o = (_m = style.meta) === null || _m === void 0 ? void 0 : _m.license) === null || _o === void 0 ? void 0 : _o.name}\u201D`;
    if ((_q = (_p = style.meta) === null || _p === void 0 ? void 0 : _p.license) === null || _q === void 0 ? void 0 : _q.url) {
      result += ` (${style.meta.license.url})`;
    }
  }
  return result;
}

// node_modules/@dicebear/core/lib/utils/prng.js
var MIN = -2147483648;
var MAX = 2147483647;
var MAX_SEED_LENGTH = 1024;
function xorshift(value) {
  value ^= value << 13;
  value ^= value >> 17;
  value ^= value << 5;
  return value;
}
function hashSeed(seed) {
  let hash = 0;
  for (let i = 0; i < seed.length; i++) {
    hash = (hash << 5) - hash + seed.charCodeAt(i) | 0;
    hash = xorshift(hash);
  }
  return hash;
}
function create(seed = "") {
  seed = seed.toString().slice(0, MAX_SEED_LENGTH);
  let value = hashSeed(seed) || 1;
  const next = () => value = xorshift(value);
  const integer = (min, max) => {
    return Math.floor((next() - MIN) / (MAX - MIN) * (max + 1 - min) + min);
  };
  return {
    seed,
    next,
    bool(likelihood = 50) {
      return integer(1, 100) <= likelihood;
    },
    integer(min, max) {
      return integer(min, max);
    },
    pick(arr, fallback) {
      var _a;
      if (arr.length === 0) {
        next();
        return fallback;
      }
      return (_a = arr[integer(0, arr.length - 1)]) !== null && _a !== void 0 ? _a : fallback;
    },
    shuffle(arr) {
      const internalPrng = create(next().toString());
      const workingArray = [...arr];
      for (let i = workingArray.length - 1; i > 0; i--) {
        const j = internalPrng.integer(0, i);
        [workingArray[i], workingArray[j]] = [workingArray[j], workingArray[i]];
      }
      return workingArray;
    },
    string(length, characters = "abcdefghijklmnopqrstuvwxyz1234567890") {
      const internalPrng = create(next().toString());
      let str = "";
      for (let i = 0; i < length; i++) {
        str += characters[internalPrng.integer(0, characters.length - 1)];
      }
      return str;
    }
  };
}

// node_modules/@dicebear/core/lib/utils/svg.js
function getViewBox(result) {
  let viewBox = result.attributes["viewBox"].split(" ");
  let x = parseInt(viewBox[0]);
  let y = parseInt(viewBox[1]);
  let width = parseInt(viewBox[2]);
  let height = parseInt(viewBox[3]);
  return {
    x,
    y,
    width,
    height
  };
}
function addBackground(result, primaryColor, secondaryColor, type, rotation) {
  let { width, height, x, y } = getViewBox(result);
  const solidBackground = `<rect fill="${xml(primaryColor)}" width="${width}" height="${height}" x="${x}" y="${y}" />`;
  switch (type) {
    case "solid":
      return solidBackground + result.body;
    case "gradientLinear":
      return `<rect fill="url(#backgroundLinear)" width="${width}" height="${height}" x="${x}" y="${y}" /><defs><linearGradient id="backgroundLinear" gradientTransform="rotate(${rotation} 0.5 0.5)"><stop stop-color="${xml(primaryColor)}"/><stop offset="1" stop-color="${xml(secondaryColor)}"/></linearGradient></defs>` + result.body;
  }
}
function addScale(result, scale) {
  let { width, height, x, y } = getViewBox(result);
  let percent = scale ? (scale - 100) / 100 : 0;
  let translateX = (width / 2 + x) * percent * -1;
  let translateY = (height / 2 + y) * percent * -1;
  return `<g transform="translate(${translateX} ${translateY}) scale(${scale / 100})">${result.body}</g>`;
}
function addTranslate(result, x, y) {
  let viewBox = getViewBox(result);
  let translateX = (viewBox.width + viewBox.x * 2) * ((x !== null && x !== void 0 ? x : 0) / 100);
  let translateY = (viewBox.height + viewBox.y * 2) * ((y !== null && y !== void 0 ? y : 0) / 100);
  return `<g transform="translate(${translateX} ${translateY})">${result.body}</g>`;
}
function addRotate(result, rotate) {
  let { width, height, x, y } = getViewBox(result);
  return `<g transform="rotate(${xml(`${rotate}`)}, ${width / 2 + x}, ${height / 2 + y})">${result.body}</g>`;
}
function addFlip(result) {
  let { width, x } = getViewBox(result);
  return `<g transform="scale(-1 1) translate(${width * -1 - x * 2} 0)">${result.body}</g>`;
}
function addViewboxMask(result, radius) {
  let { width, height, x, y } = getViewBox(result);
  let rx = radius ? width * radius / 100 : 0;
  let ry = radius ? height * radius / 100 : 0;
  return `<mask id="viewboxMask"><rect width="${width}" height="${height}" rx="${rx}" ry="${ry}" x="${x}" y="${y}" fill="#fff" /></mask><g mask="url(#viewboxMask)">${result.body}</g>`;
}
function createAttrString(result) {
  const attributes = {
    xmlns: "http://www.w3.org/2000/svg",
    ...result.attributes
  };
  return Object.keys(attributes).map((attr) => `${xml(attr)}="${xml(attributes[attr])}"`).join(" ");
}
function randomizeIds(result) {
  const prng = create(Math.random().toString());
  const ids = {};
  return result.body.replace(/(id="|url\(#)([a-z0-9-_]+)([")])/gi, (match, m1, m2, m3) => {
    ids[m2] = ids[m2] || prng.string(8);
    return `${m1}${ids[m2]}${m3}`;
  });
}

// node_modules/@dicebear/core/lib/schema.js
var schema = {
  type: "object",
  $schema: "http://json-schema.org/draft-07/schema#",
  properties: {
    seed: {
      type: "string"
    },
    flip: {
      type: "boolean",
      default: false
    },
    rotate: {
      type: "integer",
      minimum: 0,
      maximum: 360,
      default: 0
    },
    scale: {
      type: "integer",
      minimum: 0,
      maximum: 200,
      default: 100
    },
    radius: {
      type: "integer",
      minimum: 0,
      maximum: 50,
      default: 0
    },
    size: {
      type: "integer",
      minimum: 1
    },
    backgroundColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      }
    },
    backgroundType: {
      type: "array",
      items: {
        type: "string",
        enum: ["solid", "gradientLinear"]
      },
      default: ["solid"]
    },
    backgroundRotation: {
      type: "array",
      items: {
        type: "integer",
        minimum: -360,
        maximum: 360
      },
      default: [0, 360]
    },
    translateX: {
      type: "integer",
      minimum: -100,
      maximum: 100,
      default: 0
    },
    translateY: {
      type: "integer",
      minimum: -100,
      maximum: 100,
      default: 0
    },
    clip: {
      type: "boolean",
      default: true
    },
    randomizeIds: {
      type: "boolean",
      default: false
    }
  }
};

// node_modules/@dicebear/core/lib/utils/options.js
function defaults(schema5) {
  var _a;
  let result = {};
  let props = (_a = schema5.properties) !== null && _a !== void 0 ? _a : {};
  Object.keys(props).forEach((key) => {
    let val = props[key];
    if (typeof val === "object" && void 0 !== val.default) {
      if (Array.isArray(val.default)) {
        result[key] = [...val.default];
      } else if (typeof val.default === "object") {
        result[key] = { ...val.default };
      } else {
        result[key] = val.default;
      }
    }
  });
  return result;
}
function merge(style, options2) {
  var _a;
  let result = {
    ...defaults(schema),
    ...defaults((_a = style.schema) !== null && _a !== void 0 ? _a : {}),
    ...options2
  };
  return JSON.parse(JSON.stringify(result));
}

// node_modules/@dicebear/core/lib/utils/color.js
function convertColor(color) {
  return "transparent" === color ? color : `#${color}`;
}
function getBackgroundColors(prng, backgroundColor, backgroundType) {
  var _a;
  let shuffledBackgroundColors = prng.shuffle(backgroundColor);
  if (shuffledBackgroundColors.length <= 1) {
    shuffledBackgroundColors = backgroundColor;
    prng.next();
  } else if (backgroundColor.length == 2 && backgroundType == "gradientLinear") {
    shuffledBackgroundColors = backgroundColor;
    prng.next();
  } else {
    shuffledBackgroundColors = prng.shuffle(backgroundColor);
  }
  if (shuffledBackgroundColors.length === 0) {
    shuffledBackgroundColors = ["transparent"];
  }
  const primary = shuffledBackgroundColors[0];
  const secondary = (_a = shuffledBackgroundColors[1]) !== null && _a !== void 0 ? _a : shuffledBackgroundColors[0];
  return {
    primary: convertColor(primary),
    secondary: convertColor(secondary)
  };
}

// node_modules/@dicebear/core/lib/core.js
function createAvatar(style, options2 = {}) {
  var _a, _b, _c, _d, _e;
  options2 = merge(style, options2);
  const prng = create(options2.seed);
  const result = style.create({ prng, options: options2 });
  const backgroundType = prng.pick((_a = options2.backgroundType) !== null && _a !== void 0 ? _a : [], "solid");
  const { primary: primaryBackgroundColor, secondary: secondaryBackgroundColor } = getBackgroundColors(prng, (_b = options2.backgroundColor) !== null && _b !== void 0 ? _b : [], backgroundType);
  const backgroundRotation = prng.integer(((_c = options2.backgroundRotation) === null || _c === void 0 ? void 0 : _c.length) ? Math.min(...options2.backgroundRotation) : 0, ((_d = options2.backgroundRotation) === null || _d === void 0 ? void 0 : _d.length) ? Math.max(...options2.backgroundRotation) : 0);
  if (options2.size) {
    result.attributes.width = options2.size.toString();
    result.attributes.height = options2.size.toString();
  }
  if (options2.scale !== void 0 && options2.scale !== 100) {
    result.body = addScale(result, options2.scale);
  }
  if (options2.flip) {
    result.body = addFlip(result);
  }
  if (options2.rotate) {
    result.body = addRotate(result, options2.rotate);
  }
  if (options2.translateX || options2.translateY) {
    result.body = addTranslate(result, options2.translateX, options2.translateY);
  }
  if (primaryBackgroundColor !== "transparent" && secondaryBackgroundColor !== "transparent") {
    result.body = addBackground(result, primaryBackgroundColor, secondaryBackgroundColor, backgroundType, backgroundRotation);
  }
  if (options2.radius || options2.clip) {
    result.body = addViewboxMask(result, (_e = options2.radius) !== null && _e !== void 0 ? _e : 0);
  }
  if (options2.randomizeIds) {
    result.body = randomizeIds(result);
  }
  const attributes = createAttrString(result);
  const metadata = xml2(style);
  const svg = `<svg ${attributes}>${metadata}${result.body}</svg>`;
  return {
    toString: () => svg,
    toJson: () => {
      var _a2;
      return {
        svg,
        extra: {
          primaryBackgroundColor,
          secondaryBackgroundColor,
          backgroundType,
          backgroundRotation,
          ...(_a2 = result.extra) === null || _a2 === void 0 ? void 0 : _a2.call(result)
        }
      };
    },
    toDataUri: () => {
      return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
    }
  };
}

// node_modules/@dicebear/lorelei/lib/index.js
var lib_exports = {};
__export(lib_exports, {
  create: () => create2,
  meta: () => meta,
  schema: () => schema2
});

// node_modules/@dicebear/lorelei/lib/components/index.js
var components_exports = {};
__export(components_exports, {
  beard: () => beard,
  earrings: () => earrings,
  eyebrows: () => eyebrows,
  eyes: () => eyes,
  freckles: () => freckles,
  glasses: () => glasses,
  hair: () => hair,
  hairAccessories: () => hairAccessories,
  head: () => head,
  mouth: () => mouth,
  nose: () => nose
});

// node_modules/@dicebear/lorelei/lib/components/hair.js
var hair = {
  variant48: (components, colors) => {
    var _a, _b;
    return `<path d="m614 167 8 5c1 1 2 2 1 4l-6 3-32 14c-14 7-28 16-40 26l18-1c32 0 63 10 90 26 22 14 41 32 53 55 11 20 16 43 14 65l1 5a163 163 0 0 1 17 63c0 13-3 27-9 39-4 9-9 18-16 25-8 6-16 13-26 14-3 0-8-1-9-4-2-2-1-6-1-9l11-56c-8 9-17 17-28 23-4 3-8 3-12 3l-1-5c1-11 0-22-1-33-5-28-14-57-32-79l3 30c0 20-4 41-12 59-6 15-15 29-27 39-3 2-6 4-10 4-2 0-4-1-3-3 3-16 4-32 4-49-10 21-28 36-47 46-6 3-12 6-19 2v-9a293 293 0 0 0 8-79c-8 15-19 29-31 41-13 12-27 23-42 32-9 5-20 11-31 11-5 0-9-1-13-3v-1l3-16c2-12 3-25 2-37l-5 20c-4 10-9 19-16 27l-8 5c-2 0-3 0-3-2l6-12c7-14 11-28 12-44a327 327 0 0 1-39 62l-5 6-1 18-1 17c14 18 24 39 31 61a203 203 0 0 1-12 121c5 16 5 34 0 50-8 23-23 43-41 59-14 12-30 23-47 29-10 4-22 7-33 5-4 0-6-2-9-4 2-3 4-6 4-10 2-6 1-13 0-19-2-13-7-25-14-36l-18-27c-5-9-10-18-12-28l-1-22-4 15c-3 12-3 25-1 37 1 7 4 14 8 20l8 10c-3 1-6-1-9-3-7-4-12-10-15-17a91 91 0 0 1 13-92c8-11 19-19 31-24l17-4c10-3 20-4 31-3-24-28-43-61-55-96a247 247 0 0 1 14-191 226 226 0 0 1 124-106c22-9 45-16 68-19 15-2 32-3 46 1a155 155 0 0 1 115-57c12-1 25 0 36 3ZM664 622c7-1 15 2 21 6 7 5 12 12 17 19l10 18c9 16 15 34 16 53 0 18-4 37-14 52-8 9-16 18-27 23l11 13c2 1 4 4 3 6 0 2-3 2-5 3-13 3-26-1-37-7-14-6-26-17-33-31l10 24c2 4 5 7 4 12-2 0-4 0-6-2-7-4-12-11-16-17-6-10-10-21-12-32-3-16-1-33 3-48l4-17c6-21 15-41 28-58 5-8 13-16 23-17Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M593 164c7 0 15 1 22 4l9 5c-1 4-4 4-6 6l-33 14c-14 7-28 16-40 26a169 169 0 0 1 139 50 123 123 0 0 1 29 130c-9 26-28 50-52 65-4 3-8 3-13 3l-1-2c2-15 0-29-3-44-4-26-14-50-30-71 4 21 4 43-1 64-4 20-13 42-28 57-4 4-9 9-14 10-2 0-6 1-6-1l2-16c2-11 2-22 2-34a99 99 0 0 1-57 50l-9-2c-1-4 0-8 1-13a309 309 0 0 0 7-75c-10 20-26 37-43 52-11 9-23 18-36 24-8 4-16 8-25 8-5 0-9-1-13-3a168 168 0 0 0 5-55c-1 7-3 15-6 22-3 9-8 17-14 25l-8 6c-2 0-3 1-4-1 1-5 4-9 6-13 7-14 11-29 12-44a273 273 0 0 1-42 67c-2 1-2 3-2 4l-3 42v46c0 4 1 9-1 12-2 2-5 2-8 3-9 2-17-1-25-4s-15-8-21-15c-6-6-11-13-15-21l-7-6a138 138 0 0 1-51-111c0-27 8-53 19-77a254 254 0 0 1 181-131c17-2 36-3 53 1l16-17a151 151 0 0 1 114-40Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant47: (components, colors) => {
    var _a, _b;
    return `<path d="M466 220h27a276 276 0 0 1 178 82c2 2 5 4 6 7s1 6-1 8c-4 4-10 5-15 6-25 3-50 4-75 5h-78l-39-1-27-1c-23-1-45-3-66-6 3 20 0 40-7 59a161 161 0 0 1-40 65l-14 10 5 39v27l10 7c-4 2-10 0-14 0 5 4 9 9 12 14l7 10-5-1c-7-3-15-4-22-6l-19-7c0 4-1 8-5 10-3 3-7 1-11 0l-4 5c-4 2-5 5-9 5s-7-4-9-8l-10-19a248 248 0 0 1 1-149 229 229 0 0 1 73-105c42-35 96-54 151-56Z" fill="${escape_exports.xml(`${colors.hair}`)}"/><path d="M304 548c6 1 12 4 17 7 3 2 6 4 7 8l-15-5c-5-2-11-2-16-5l1-3c1-2 4-2 6-2Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M466 220h17a310 310 0 0 1 148 49c16 11 32 24 45 38 2 2 3 6 1 9s-6 5-9 6c-8 2-17 2-26 3l-23 2-30 1h-87l-37-1c-30-1-60-3-89-7 2 16 1 33-4 49a158 158 0 0 1-43 75l-14 10 5 39v27l10 7c-4 2-9 0-14 0 4 4 9 8 12 13l7 12-6-2-18-6-25-8-27-8c-4-2-7-6-10-9h-6c-4-1-6-4-7-8a237 237 0 0 1 51-208c25-29 57-52 92-65 28-11 57-17 87-18ZM309 550c7 0 14 2 20 6 6 3 12 6 15 12-4 0-8 0-11-2l-23-10-5-3c0-3 2-3 4-3ZM316 567h6c10 2 17 7 25 12 3 2 7 5 9 9-4 2-9 2-13 0-9-3-17-6-24-12l-4-3c-1-2 0-4 1-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant46: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M432 130a43 43 0 0 0-30-7c-2 1-5 1-6 3l5 1 11 3c7 3 13 9 17 16 9 10 14 23 17 36l-10-10a125 125 0 0 0-83-27l-14 2-10 2c-11 2-21 8-30 14-26 20-50 44-67 73-7 13-13 26-14 41-1 10 1 19 5 28 4 10 12 17 21 21a210 210 0 0 0-36 109 341 341 0 0 0 67 223c10 13 22 26 36 36-14 6-27 16-34 29-2 6-3 11-1 17l1 2h1l3-3 8-8c11-8 25-11 38-11 7-1 13 0 20 1h2l9 2 7 2 7 1h5c5 1 11 1 17-1l1-7c-7-26-22-47-40-67l-11-11c-10-10-20-20-29-32-6-7-11-16-16-25l-3-6c7 4 14 7 21 8 6 1 14 1 19-3 2-2 2-6 2-9v-1a2119 2119 0 0 0 0-47 884 884 0 0 1 5-47 359 359 0 0 0 42-66c-1 15-6 31-13 45l-2 2-3 10c3 2 6-1 8-3 9-9 16-21 20-33l2-7 2-7v21l-4 24-1 2v5c5 2 9 4 14 3 11-1 21-6 30-11a224 224 0 0 0 73-73 415 415 0 0 1-7 75l-2 11c0 2 2 3 3 3h2c3 2 6 1 9-1h1c6-2 12-6 17-10 15-9 27-22 35-37 0 16-1 31-4 47 0 2 0 4 2 4 5 0 9-2 13-5 15-14 25-33 31-52 7-25 7-50 3-75 8 9 14 21 19 32a203 203 0 0 1 14 81c0 1 0 4 2 4 8 0 13-3 19-7l1-2 20-17 1 6 5 21c2 4 3 8 7 11 2 1 5 0 7-1 10-7 18-18 23-30 7-17 8-36 4-53-2-11-6-23-12-32l-1-3-2-6c-1-13-3-27-8-39-10-28-30-51-54-67a179 179 0 0 0-114-29 203 203 0 0 1 57-33l17-8h1c1-1 4-2 4-4-7-8-19-9-28-10-25-2-51 1-74 11-21 10-41 25-57 43 4-17 3-35-3-52-6-15-16-28-30-36ZM253 250c4-18 11-35 21-50l-13 15c-9 12-16 25-22 38-4 10-6 22-4 33 1 7 3 14 8 19l12 7 8-10c-5-6-9-12-11-20-3-11-2-21 1-32Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M593 164c7 0 15 1 22 4l9 5c-1 4-4 4-6 6l-33 14c-14 7-28 16-40 26a169 169 0 0 1 139 50 123 123 0 0 1 29 130c-9 26-28 50-52 65-4 3-8 3-13 3l-1-2c2-15 0-29-3-44-4-26-14-50-30-71 4 21 4 43-1 64-4 20-13 42-28 57-4 4-9 9-14 10-2 0-6 1-6-1l2-16c2-11 2-22 2-34a99 99 0 0 1-57 50l-9-2c-1-4 0-8 1-13a309 309 0 0 0 7-75c-10 20-26 37-43 52-11 9-23 18-36 24-8 4-16 8-25 8-5 0-9-1-13-3a168 168 0 0 0 5-55c-1 7-3 15-6 22-3 9-8 17-14 25l-8 6c-2 0-3 1-4-1 1-5 4-9 6-13 7-14 11-29 12-44a273 273 0 0 1-42 67c-2 1-2 3-2 4l-3 42v46c0 4 1 9-1 12-2 2-5 2-8 3-9 2-17-1-25-4s-15-8-21-15c-6-6-11-13-15-21l-7-6a138 138 0 0 1-51-111c0-27 8-53 19-77a254 254 0 0 1 181-131c17-2 36-3 53 1l16-17a151 151 0 0 1 114-40Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant45: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M348 80h-9c-7-1-13-1-20 1-23 5-43 20-56 40-10 13-16 29-18 46l-1 1c-11 5-22 13-29 22a70 70 0 0 0-17 41c-1 14 3 28 11 40 6 10 15 19 26 25l-1 2c-10 7-18 14-26 23-19 21-33 47-43 74a275 275 0 0 0-12 118c4 19 10 38 21 55a182 182 0 0 0 78 67 435 435 0 0 0 141 234v1l10 6c2 0 3 1 4-1v-3l-1-1-9-18-5-8c-10-20-20-39-28-59-11-25-18-51-23-77a998 998 0 0 1-12-112c-2-16-1-32-1-48a2087 2087 0 0 0 3-10l1-1c8-6 14-13 21-20l1-1 10-11-8 35-1 3a394 394 0 0 1-15 49c0 3 2 5 4 6 3 3 8 3 12 3 9 0 18-2 27-4 12-3 24-8 34-16 15-9 27-22 38-35l-1 3a266 266 0 0 1-19 45c-2 4-5 9-6 14 0 2 2 3 3 3 3 1 7 0 11-2h1c16-6 29-16 42-27a252 252 0 0 0 53-68c14-24 26-50 32-78l1-3 1-3a231 231 0 0 1-11 96 215 215 0 0 1-49 87l-4 4-1 3c3 1 6-1 8-2l1-1c18-12 33-30 44-49a276 276 0 0 0 38-127c1-20 0-40-2-60s-6-41-16-59l2 1a340 340 0 0 1 58 58l3 3c-4 28-6 56-4 84l1 12c2 21 4 43 8 64 2 12 6 24 11 36l4 9 9 23 18 48a351 351 0 0 1 14 128 145 145 0 0 1-8 50l2 1c8-5 15-12 21-19a263 263 0 0 0 31-161c-5-45-15-88-26-131v-5c19-30 30-66 27-102-1-11-4-21-7-31 7 12 12 24 17 36l6 29a158 158 0 0 1-4 57l-2 11h4c5-3 8-10 10-15 6-14 8-30 9-45 2-21-5-42-14-61-9-20-20-40-34-57l-1-1c13 8 26 17 36 29a192 192 0 0 1 23 29c3 0 1-5 0-6a128 128 0 0 0-42-57c-13-10-28-18-43-24l-1-1-4-2-10-17c-19-24-44-43-71-58a298 298 0 0 0-124-36l18-8c14-8 26-19 35-32 5-7 9-16 7-25 0-2-2-5-4-3l-4 5-2 4c-9 13-22 22-35 31l1-3 1-1c5-11 8-23 5-35-3-10-7-20-16-26-8-7-19-8-29-7l-3 1h-4a89 89 0 0 0-57-17c-22 1-43 12-58 28l-3 1-1-1c-12-3-25-2-36 2a85 85 0 0 0-35 27l6-12 1-2a105 105 0 0 1 64-43l8-1h4c1-1-1-2-2-2l-1-1-12-2Zm151 40c-5-4-11-5-17-5l1 3 1 2c5 9 6 21 5 31a91 91 0 0 1-11 35l-2 3 16-3v-1l5-4 1-2c9-11 15-25 12-39-1-7-5-15-11-20Zm-253 65c-11 9-20 21-26 34-4 10-6 21-4 32-3-11-4-22 0-32 6-15 17-25 30-34Zm-45 171 2-5-1 2a239 239 0 0 0-30 174 136 136 0 0 0 36 59c6 7 13 13 20 18l-5-5-1-3c-20-26-32-58-38-91a273 273 0 0 1 17-149Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M559 212c40 10 78 29 108 56 14 11 26 25 36 40l5 8c10 9 19 19 27 29a236 236 0 0 1 49 97c1 8 2 15 1 23-1 15-3 30-9 44-2 5-5 12-10 15h-4l2-9a154 154 0 0 0 1-76c-4-17-11-33-20-48l4 12c5 21 5 45-1 67-4 20-13 38-24 56-5 5-9 12-15 16-3 2-6 1-9 2-2-2-1-4-1-6l-1-20c-2-35-14-69-31-100a318 318 0 0 0-77-88l-9-7a244 244 0 0 1 17 68c1 17 2 34 1 51-2 30-6 59-17 87-6 15-13 28-21 42-11 18-26 35-43 47-3 1-7 4-10 3l1-3 17-19c22-26 34-60 42-93 6-25 7-50 4-75l-1 6a376 376 0 0 1-44 99 227 227 0 0 1-77 71l-14 5c-2 1-6 1-7-2 1-6 5-12 7-18a267 267 0 0 0 19-45c-13 16-28 31-46 41-16 9-35 14-53 14-5 0-11-1-14-5-3-2-1-6 0-10l10-32c5-16 9-32 12-49l-16 18-19 17-1 23a756 756 0 0 0 32 212c11 30 26 57 41 85l6 12c1 2-1 4-3 3a335 335 0 0 1-61-55 433 433 0 0 1-97-326l-2-4a181 181 0 0 1-13-130c10-32 27-60 50-83 27-27 61-47 97-60 58-20 122-22 181-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant44: (components, colors) => {
    var _a, _b;
    return `<path d="M458 198c21-1 43 5 61 15l17 11c8-5 17-7 27-7 15 0 30 5 43 14 11 9 20 22 25 35 5-1 10-3 15-2 8 1 17 5 24 10 8 6 15 14 18 23 2 8 2 16 0 23 5 0 10 0 14 3 7 3 10 9 12 16 3 12 1 23-1 35-2 8-4 16-9 23-5 6-12 11-20 12-3 0-6 0-9-2-5-2-9-1-13-5-6-5-7-13-6-21 1-16 5-33 15-45l-10-2c-4-3-7-7-9-11-7-11-13-24-17-37 0 10-2 19-8 27-3 4-8 7-13 6-3 0-5-4-6-6l-11-16c-7-7-14-14-23-20 4 11 5 24 2 35-1 4-4 9-8 11-3 1-5-2-7-4-8-6-14-14-21-20l-14-9c-18-10-36-16-56-20l-20-4c9 8 17 17 21 28 1 5 3 11 1 16-2 2-5 3-8 3l-16-3a214 214 0 0 0-105 1c9 2 17 4 25 8 7 4 15 9 19 16 1 2 3 6 1 8-6 5-15 7-23 9l-27 9c-15 7-30 17-44 27 11-2 22-3 33-2s23 3 30 12c1 4-3 6-5 8-17 12-37 23-52 38l-19 22 15-1c9 0 19 2 27 7 3 2 8 6 8 10-3 8-10 14-17 19-11 7-21 14-33 19 0 6 0 13-2 19-4 9-8 17-16 22-3 3-8 3-12 2-5-2-9-7-11-11-7-11-10-26-7-40 0-5 3-10 5-15l-4-6c-8-15-11-33-7-50 3-11 9-21 17-28-5-13-8-26-5-40 2-15 8-30 19-41 7-7 16-12 26-15-1-6-2-11-1-16 1-14 8-26 18-36 7-8 17-14 27-19 20-10 44-10 65-6 5-11 12-20 21-27 13-10 28-15 44-15ZM310 619c10 2 18 8 24 16 5 9 9 18 12 28 5 3 11 6 15 11s6 11 7 17c2 7 4 14 4 21-1 8-4 16-11 21-4 4-9 5-14 4-7-2-13-7-18-13-4 6-9 11-16 12-9 3-18-1-24-6-10-7-16-19-19-31l-3-28 2-22c2-7 6-13 11-18 4-5 9-8 14-11 5-2 11-2 16-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M484 200c21 4 41 14 57 28 8-7 18-10 29-10a75 75 0 0 1 63 53c5-5 13-5 19-4 18 3 32 17 37 34 1 7 1 14-1 20-3 6-8 11-14 14-5 1-11 0-16-3l-7-9c-7-12-12-24-16-37 0 6 0 12-3 18-2 6-5 11-10 14-3 2-7 2-10 0l-5-6-10-15c-7-7-14-14-23-20 3 11 5 22 2 33-1 4-2 8-5 11l-6 2-21-20c-11-10-24-16-37-22-15-6-31-11-47-13l-10-2c9 8 17 16 20 27 2 5 4 12 2 17-2 2-5 3-8 3l-15-3a218 218 0 0 0-106 1c11 2 20 5 29 11 6 3 12 7 15 13 1 2 3 6 1 8-6 5-15 7-23 9l-27 9c-15 7-30 17-44 27 11-2 22-3 33-2s23 3 30 12c1 4-3 7-5 9-16 10-34 20-48 33-9 8-16 17-23 26 11-2 22-2 33 2 6 2 12 5 15 10 2 2 2 4 1 7-5 10-15 16-25 21-10 7-21 13-33 17-5 2-11 3-16 3-4 0-8-3-10-6-7-5-10-14-8-22 1-5 4-9 7-13-11-8-18-21-18-35 0-9 2-18 7-25 5-9 12-15 20-21-4-5-6-10-8-17-3-10-4-22-1-32 3-13 12-24 23-30 10-7 21-11 33-13v-8c-3-6-3-13-2-20 1-12 8-23 18-31 13-10 29-14 45-15 14-1 29 0 42 4l7-16c6-11 16-20 28-24 14-5 30-5 45-2Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant43: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M593 164c7 0 15 1 22 4l9 5c-1 4-4 4-6 6l-33 14c-14 7-28 16-40 26a169 169 0 0 1 139 50 123 123 0 0 1 29 130c-9 26-28 50-52 65-4 3-8 3-13 3l-1-2c2-15 0-29-3-44-4-26-14-50-30-71 4 21 4 43-1 64-4 20-13 42-28 57-4 4-9 9-14 10-2 0-6 1-6-1l2-16c2-11 2-22 2-34a99 99 0 0 1-57 50l-9-2c-1-4 0-8 1-13a309 309 0 0 0 7-75c-10 20-26 37-43 52-11 9-23 18-36 24-8 4-16 8-25 8-5 0-9-1-13-3a168 168 0 0 0 5-55c-1 7-3 15-6 22-3 9-8 17-14 25l-8 6c-2 0-3 1-4-1 1-5 4-9 6-13 7-14 11-29 12-44a273 273 0 0 1-42 67c-2 1-2 3-2 4l-3 42v46c0 4 1 9-1 12-2 2-5 2-8 3-9 2-17-1-25-4s-15-8-21-15c-6-6-11-13-15-21l-7-6a138 138 0 0 1-51-111c0-27 8-53 19-77a254 254 0 0 1 181-131c17-2 36-3 53 1l16-17a151 151 0 0 1 114-40Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant42: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="m503 157 1-3c-3-2-7-1-10 0-10 4-18 13-23 22s-9 19-10 30v13l1 2c-6-14-16-26-28-36-17-12-36-22-56-25-24-5-48-4-71 4-20 8-38 19-51 36-12 19-19 41-25 62-6 23-15 45-27 66-5 11-13 20-20 29l-30 35-24 26a289 289 0 0 0-63 135c-3 19-2 38 5 56 6 17 18 33 33 44 11 8 23 14 35 20l8 4c2 12 0 25-7 35-9 14-25 22-41 26-2 1-4 0-5-1l-4-1c-2 1-2 4-2 6 2 4 6 8 10 10 7 4 16 5 24 5l26-4c0 12 4 24 12 34 6 6 13 10 20 14a76 76 0 0 0 31 8c2 0 5 0 5-2v-9l-1-2-2-20c10 11 23 19 37 23 12 3 25 5 38 5 12 1 24 0 35-6 4-2 8-4 10-7l-5-15-3-21a63 63 0 0 0 68 30c17-4 30-12 43-22a32 32 0 0 1-6 11l-1 3c6 0 11-3 15-7 4-5 6-12 8-18 1-9-1-19-3-28l-8-19-19-40a1593 1593 0 0 1-31-68 508 508 0 0 1-23-110c-1-11-2-22-5-33v-1l1-5 20-37c-1 15-5 30-12 44l-2 3c-2 4-4 7-4 12 4-1 6-1 8-4 9-9 16-20 20-32l4-17v-1a199 199 0 0 1-3 45l-2 9c3 2 7 4 11 4 10 0 21-4 29-9a215 215 0 0 0 77-75c0 22-1 45-5 67l-2 8-2 11c0 2 2 3 3 3h2c5 2 11-1 15-3h1c19-11 37-26 46-46 0 13 0 25-2 37l-1 6-1 7c0 2 2 2 3 2h1c4 0 8-4 12-6 10-10 17-21 23-33 6-14 10-28 12-43 2-17 1-34-2-50 17 21 26 47 31 74 2 14 3 27 2 41l1 2c4 0 8 0 12-2 10-6 19-14 27-23 0 14-1 29-4 43l-2 6c-1 5-2 9-1 14 9 2 19-3 26-9 8-7 16-14 21-24 9-14 14-30 14-46a196 196 0 0 0 1 13c0 11-2 23-4 34l-3 8-2 4c5-2 8-5 10-9 6-8 8-19 9-29 4-27-5-56-20-79l-1-1c-4-6-8-12-10-19a131 131 0 0 0-64-102 178 178 0 0 0-111-27h-1a205 205 0 0 1 58-33l13-6h1l7-5-2-2c-3-3-6-5-10-6a154 154 0 0 0-78 4c-18 6-35 16-50 28 3-15 10-29 19-42ZM105 612c-15-16-25-36-27-58-2 17-1 34 4 50 5 15 15 27 27 36l26 15 6 3-14-23-12-12-10-11Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M593 164c7 0 15 1 22 4l9 5c-1 4-4 4-6 6l-33 14c-14 7-28 16-40 26a169 169 0 0 1 139 50 123 123 0 0 1 29 130c-9 26-28 50-52 65-4 3-8 3-13 3l-1-2c2-15 0-29-3-44-4-26-14-50-30-71 4 21 4 43-1 64-4 20-13 42-28 57-4 4-9 9-14 10-2 0-6 1-6-1l2-16c2-11 2-22 2-34a99 99 0 0 1-57 50l-9-2c-1-4 0-8 1-13a309 309 0 0 0 7-75c-10 20-26 37-43 52-11 9-23 18-36 24-8 4-16 8-25 8-5 0-9-1-13-3a168 168 0 0 0 5-55c-1 7-3 15-6 22-3 9-8 17-14 25l-8 6c-2 0-3 1-4-1 1-5 4-9 6-13 7-14 11-29 12-44a273 273 0 0 1-42 67c-2 1-2 3-2 4l-3 42v46c0 4 1 9-1 12-2 2-5 2-8 3-9 2-17-1-25-4s-15-8-21-15c-6-6-11-13-15-21l-7-6a138 138 0 0 1-51-111c0-27 8-53 19-77a254 254 0 0 1 181-131c17-2 36-3 53 1l16-17a151 151 0 0 1 114-40Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant41: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="m387 120-1 4-1 1-6 21-3 27v-1c6-8 13-15 21-21 9-6 20-11 30-12 6-1 13-1 17 3l3 1 6 2-1 1c-12 1-23 8-32 15a77 77 0 0 0-27 52l1 1a303 303 0 0 1 238 28 226 226 0 0 1 74 71l1 3 28 29a243 243 0 0 1 46 83c6 18 5 37 2 56-2 10-4 20-8 29-2 4-5 9-9 11h-4l2-9v-2c5-21 7-44 3-65-4-20-12-39-22-57 3 9 6 18 7 28 2 20 0 41-6 61-5 16-13 31-22 45l1 19c1 10 1 21 3 31 4 24 12 48 19 71l1 3 1 2a241 241 0 0 1 12 102c-2 9-6 21-14 26h-1v-1c2-6 3-12 3-19v-1c1-14 1-27-1-41l-11-48-1-4v-2c-1-1-1 1-1 1 3 18 4 40 5 59 1 22 1 44-5 65-3 11-8 22-14 32-5 8-12 16-19 23-5 4-11 8-18 9l-2 1-3 1h-1l-3-1 1-1 1-2 2-7 1-4c5-15 7-30 9-46l1-9a370 370 0 0 0-15-121l-4-13-1-1v-8l-1-4-1-2-13-35c-12-38-18-77-18-116v-14a588 588 0 0 1 7-85c-18-23-38-44-62-61l-1-1c7 12 10 27 13 40s4 26 5 39a313 313 0 0 1-9 104c-6 20-14 38-24 56a157 157 0 0 1-50 57c-2 1-5 3-8 2l1-2 4-6 15-17a218 218 0 0 0 37-78l4-16a221 221 0 0 0 4-72l-1 4-1 3a298 298 0 0 1-85 146 148 148 0 0 1-43 28l-10 2c-2-1-4-2-4-4l7-15v-2c8-14 14-29 19-44v-1c-15 17-32 34-53 44-13 7-27 10-42 11-6 0-11 0-16-2l1 9 1 5c5 28 12 55 19 82l2 8 7 26a901 901 0 0 1 15 56c1 5 2 10 1 14-2 8-5 15-10 22l17 32a2072 2072 0 0 1 8 14l2 5c1 2-1 4-3 3-5-1-9-5-13-8l-2-1-26-23c-1-2-2-1-2 0h-1c-12 9-29 15-44 13-12-2-23-8-30-18l-4-1-8-2c-10-4-18-14-23-24h-1l2 21 3 12 3 9c1 3 1 6-2 8l-4 1-2-1c-9 1-18-3-25-9a130 130 0 0 1-41-57c-7-20-10-41-9-62l-5 25-1 6v2c-2 13-4 25-3 38a115 115 0 0 0 5 30v3l-2-2-1-1c-8-12-12-26-12-40-2-18-1-36 2-54 3-19 9-38 14-57l1-5c6-21 11-40 10-62-1-23-4-45-7-68l-4-28-1-1-1-3-10-11c-15-16-23-36-28-58a221 221 0 0 1-2-63l2-15a300 300 0 0 1 77-157 127 127 0 0 1 105-39c15 1 31 4 44 11l2 1 3 1v-3c-2-8-1-16 0-24a68 68 0 0 1 18-35c2-2 3-4 6-5Zm-140 83v1c-22 21-38 48-50 75-18 42-28 87-30 133-1 28-1 56 2 84-18-23-25-53-25-82a294 294 0 0 1 35-135c12-23 28-44 47-61l21-15Zm107 345c4-14 8-28 10-42l-15 16-7 8c-2 13-2 26-1 39v5l1 12v-1c5-12 9-24 12-37Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M559 212c40 10 78 29 108 56 14 11 26 25 36 40l5 8c10 9 19 19 27 29a236 236 0 0 1 49 97c1 8 2 15 1 23-1 15-3 30-9 44-2 5-5 12-10 15h-4l2-9a154 154 0 0 0 1-76c-4-17-11-33-20-48l4 12c5 21 5 45-1 67-4 20-13 38-24 56-5 5-9 12-15 16-3 2-6 1-9 2-2-2-1-4-1-6l-1-20c-2-35-14-69-31-100a318 318 0 0 0-77-88l-9-7a244 244 0 0 1 17 68c1 17 2 34 1 51-2 30-6 59-17 87-6 15-13 28-21 42-11 18-26 35-43 47-3 1-7 4-10 3l1-3 17-19c22-26 34-60 42-93 6-25 7-50 4-75l-1 6a376 376 0 0 1-44 99 227 227 0 0 1-77 71l-14 5c-2 1-6 1-7-2 1-6 5-12 7-18a267 267 0 0 0 19-45c-13 16-28 31-46 41-16 9-35 14-53 14-5 0-11-1-14-5-3-2-1-6 0-10l10-32c5-16 9-32 12-49l-16 18-19 17-1 23a756 756 0 0 0 32 212c11 30 26 57 41 85l6 12c1 2-1 4-3 3a335 335 0 0 1-61-55 433 433 0 0 1-97-326l-2-4a181 181 0 0 1-13-130c10-32 27-60 50-83 27-27 61-47 97-60 58-20 122-22 181-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant40: (components, colors) => {
    var _a, _b;
    return `<path d="M602 226c34 16 66 38 90 67l14 20c1 3 3 4 5 6 17 16 32 33 44 54 12 18 22 39 27 60 5 17 3 36 1 53l-7 25c-2 4-5 10-9 13-2 1-5 2-5-1l2-9a148 148 0 0 0 1-76c-4-17-12-32-20-47l4 12c8 31 3 66-10 96v2l20 33a286 286 0 0 1 40 126c2 20 2 40 0 60a205 205 0 0 1-23 71c-1 2-4 6-7 6l-2-3 3-12v-14c-1-16-5-32-11-47-2 16-6 32-10 48-6 22-14 44-24 66-10 19-22 38-37 53-18 19-41 33-65 39-15 4-31 5-46 4-10 0-19-2-27-7l-57-14-60-9c-23-2-45 0-67-1-8 0-16 0-23-2h-5c-3 0-5-2-8-4-19-10-36-24-51-40-21-22-37-47-51-73a459 459 0 0 1-46-168l-4 33c-2 36 3 72 14 107a632 632 0 0 0 46 107l5 10h-1c-3-1-6-5-9-7a290 290 0 0 1-58-103 355 355 0 0 1-16-157c3-29 9-58 19-85l4-11c1-18 4-35 7-53 9-43 23-86 47-123 9-14 19-28 31-40l15-13a291 291 0 0 1 160-74c54-7 110 1 160 22Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M559 212c40 10 78 29 108 56 14 11 26 25 36 40l5 8c10 9 19 19 27 29a236 236 0 0 1 49 97c1 8 2 15 1 23-1 15-3 30-9 44-2 5-5 12-10 15h-4l2-9a154 154 0 0 0 1-76c-4-17-11-33-20-48l4 12c5 21 5 45-1 67-4 20-13 38-24 56-5 5-9 12-15 16-3 2-6 1-9 2-2-2-1-4-1-6l-1-20c-2-35-14-69-31-100a318 318 0 0 0-77-88l-9-7a244 244 0 0 1 17 68c1 17 2 34 1 51-2 30-6 59-17 87-6 15-13 28-21 42-11 18-26 35-43 47-3 1-7 4-10 3l1-3 17-19c22-26 34-60 42-93 6-25 7-50 4-75l-1 6a376 376 0 0 1-44 99 227 227 0 0 1-77 71l-14 5c-2 1-6 1-7-2 1-6 5-12 7-18a267 267 0 0 0 19-45c-13 16-28 31-46 41-16 9-35 14-53 14-5 0-11-1-14-5-3-2-1-6 0-10l10-32c5-16 9-32 12-49l-16 18-19 17-1 23a756 756 0 0 0 32 212c11 30 26 57 41 85l6 12c1 2-1 4-3 3a335 335 0 0 1-61-55 433 433 0 0 1-97-326l-2-4a181 181 0 0 1-13-130c10-32 27-60 50-83 27-27 61-47 97-60 58-20 122-22 181-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant39: (components, colors) => {
    var _a, _b;
    return `<path d="M501 141c6-1 11 0 17 1 7 2 12 7 18 11 6 6 9 13 10 21 2-6 3-13 7-18 4-4 9-6 14-7 6-2 13-3 20-3 7 1 14 2 19 6 4 4 5 9 6 14l4 22c5-6 10-13 16-18 6-6 15-8 23-8 9 0 15 3 23 7 6 3 12 11 11 18 0 6-2 11-3 17 4-2 8-3 12-2 7 1 13 5 16 11 4 14 1 29-5 42 7-1 14 0 20 3 5 2 9 6 11 11 1 6-1 12-5 16-5 8-12 15-20 21 3 3 7 6 9 11s2 12-3 16c-3 4-8 5-12 6-13 4-26 6-39 4s-25-7-36-13l-5-6c-17 3-36 3-54 4-23 1-45 0-68-1l-51-4-43-4c-3 0-5 2-8 3-13 7-26 12-38 21l-14 13c-2 5-1 10 0 14 1 7 3 14 0 20l-11 13c-9 13-16 28-18 43-2 20 0 39 2 58 1 5-1 10-2 15l-7 8c4-1 9-3 12 1 0 4-5 7-8 9l10-2 6 2c-1 7-7 9-12 13 3 3 5 4 3 8-5 6-11 10-18 13l-7 2c-2-1-2-4-3-6l-22 6c-3 1-7 2-10 1l-5-6a203 203 0 0 1-27-123c1-23 6-46 14-68l-7-8c-4-5-5-12-7-17-3-9-4-18-1-27 2-6 6-11 11-16-3-3-7-6-9-10-3-7-2-14-2-21 1-6 3-13 8-17 5-3 11-2 17-2-3-6-7-13-5-20 1-6 6-12 10-16 6-7 14-12 24-11 9 0 17 5 25 8l-3-15c0-9 2-17 7-24 5-6 12-9 20-11 15-5 33 6 38 21 1-14 10-30 24-35 5-2 10-2 15-1 2-4 5-7 8-9 9-4 19-4 28-3 5 1 9 3 13 6 7 4 10 14 15 20 1-7 2-14 6-20 3-6 10-8 16-8Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M502 141c9 0 18 0 25 6 6 4 12 8 15 14l4 13c2-6 3-14 8-19 5-4 11-6 17-7 8-2 17-2 25-1 5 1 9 4 12 8 3 3 4 8 4 12l4 21 13-16c10-10 27-13 40-7 5 2 10 4 14 8s7 8 6 14c0 6-2 11-3 17 4-2 8-3 12-2 7 1 13 5 16 11 4 14 1 29-5 42 7-1 14 0 20 3 5 2 9 6 11 11 1 6-1 12-5 16-5 8-12 15-20 21 4 4 8 8 10 14 1 6-1 12-6 15-7 5-17 6-25 7-3 0-8 1-9-3 0-2 2-3 4-4-4-4-8-7-10-11l-5-8 1-6-7-1-20 10c-23 8-48 8-71 9-33 1-66 0-99-3l-65-6c-3 0-5 2-8 3-13 7-26 12-38 21l-14 13c-2 5-1 10 0 14 1 7 3 13 1 20l-6 6c-5 4-8 9-11 15-6 9-10 19-12 30-4 20-1 43 1 63 1 5-1 10-2 15l-7 8c4-1 9-3 12 1 0 4-5 7-8 9l10-2 6 2c-1 7-7 9-12 13l3 4c1 2 0 4-1 5-5 6-11 10-18 13-2 1-5 2-7 0s-1-5-1-7c-2 0-4 1-6-1-2-4 1-8 3-11h-6v-5l5-7c-5 2-9 3-14 1l-34-22c-2-1-5-2-6-5l-4-11a259 259 0 0 1 11-127l-7-8c-4-5-5-12-7-18-3-9-5-17-1-26 2-7 6-11 11-16-4-3-7-7-9-12-3-6-2-14-2-20 1-6 3-13 8-16s11-2 17-2c-3-6-6-12-5-19 0-6 5-12 9-16 6-8 15-13 25-12 9 0 17 5 25 8-2-5-4-10-3-15 0-9 2-17 7-24 6-8 17-12 27-12 13 0 26 9 31 22 1-15 10-30 24-35 5-2 10-2 15-1 2-4 5-7 8-9 9-4 19-4 28-3 5 1 9 3 13 6 7 4 10 14 15 20 1-7 2-14 6-20s10-8 17-8Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant38: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M421 119c11 6 21 13 28 23 10 11 17 23 19 38 2 13 0 27-5 39 16-6 34-9 51-10 35-1 70 5 102 17 26 10 49 25 66 48 11 13 17 29 21 46 1 7 2 15 1 22l-1 7c0 3 0 7-2 10-4 13-15 23-27 27-3 1-7 2-10 0-2-1-2-4-3-6l-1-2-9-23-10-34-3-11-10-1a441 441 0 0 1-21-1c-3 0-5-2-8-4l-9-7-3-2-5 12c-3 2-6 2-9 1l-17-4c-27-4-54-5-81-3a633 633 0 0 0-75 8 615 615 0 0 0-19-6l1 9 2 18c-1 4-1 7-3 10l-7 14-14 28c-7 17-12 34-16 52-1 3-2 5-4 6a74 74 0 0 1-12 2c5 9 5 19 5 29-1 12-2 26-9 37 8 10 10 23 11 36 0 18-1 35-8 52-2 4-5 9-9 11h-5l-2-10-1-5c-2-14-9-28-20-38 7 25 18 49 32 72 10 18 21 34 33 51l5 8 4 5 11 16 2 4 4 6c0 5-5 10-9 12-3 0-7-2-10-4l-7-6a67 67 0 0 1-7-4l-6-3c-6-2-12-1-18 1-7 2-13 6-18 10h-2c-6 5-11 11-15 19-1 2-3 2-4 0-4-3-3-9-2-14 3-7 8-14 13-20 7-7 17-11 26-14-35-34-59-79-74-125a393 393 0 0 1-20-138v-5c2-21 5-42 12-63l6-17 4-8c-12-2-24-9-31-19s-10-22-9-34a148 148 0 0 1 55-99c15-21 35-38 59-49 19-9 41-13 62-10a73 73 0 0 1 61 64l1 8a215 215 0 0 0 1 5c1-6 2-13 1-19-2-12-8-22-15-32-10-12-20-22-33-30-5-4-12-6-18-8l-6-2 5-2c14-2 27 2 38 9Zm136 108c31 3 62 13 88 30a111 111 0 0 1 44 51c-8-10-16-20-26-29a196 196 0 0 0-58-35c-15-7-32-13-48-17Zm-318 21c-6 13-12 28-12 42 0 11 6 22 15 28l13 7 3-6a78 78 0 0 1-19-40c-2-10-1-21 0-31Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M508 220a271 271 0 0 1 97 24c14 7 29 14 42 23 8 5 16 11 22 18l22 25c-9 4-18 3-27 2-17-2-34-4-51-3l-8-1-7-5-12-8c0 4-1 7-3 11-2 2-4 3-7 3-4-1-7-3-11-3a470 470 0 0 0-155 3h-11l-18-6c1 9 4 18 3 26-1 4-1 8-3 11-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 26-9 36 7 9 10 21 10 33 1 19 0 37-7 55-2 4-5 9-10 11-1 1-4 1-4-1-2-4-2-9-3-13-2-15-9-29-20-40-8-7-17-14-26-19-6-2-11-4-16-8l-6-8c-12-32-16-67-12-101a285 285 0 0 1 37-113c10-16 22-30 35-43 10-9 20-17 31-23l14-5 32-11 19-2h43c23 0 44-2 67 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant37: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="m448 193 15 2 9 2c9 1 17 3 25 7 8-4 18-6 27-7a148 148 0 0 1 77 14 125 125 0 0 1 45 33l19 4c11 4 22 9 32 16 10 9 18 20 24 32l6 17 1 4v2a232 232 0 0 0 34 70c7 10 14 21 19 32 6 12 11 25 9 39-1 13-6 25-16 34l-3 15c-4 11-10 23-20 31 3 6 6 12 7 19 2 15 0 31-7 45-2 3-4 4-7 5l-1-8-1-5c-2-14-11-27-21-37a47 47 0 0 1-9 45c-7 9-18 16-28 22-5 2-10 4-15 2l-2-3c-1-2-3-3-3-5-2-7-2-15-2-23v-6c0-16 2-31 4-47-10-4-18-12-24-21-9-12-12-26-13-41-2-30 6-60 25-84l-6-5-4-4c-18-15-26-35-32-57-3-12-4-26 0-37-4 0-9-1-10-5-1-7 3-14 7-19l-13 7-5 2-10 6c-6 3-12 7-19 9-2 1-4-1-6-2l-5-3c-13-9-26-17-40-23 3 4 6 9 6 14-1 3-1 6-4 7l-13-1-5-1h-28c-8 19-12 38-16 58a532 532 0 0 1-29 91c-8 17-19 32-32 46-8 8-16 14-25 20 18 11 30 28 39 46 17 33 29 68 31 105 1 19-3 38-11 55-5 13-16 24-29 30-8 4-18 5-27 5-8-1-15-4-21-8a76 76 0 0 0-40 7l-1 1c-4 3-8 5-11 10-5 6-8 13-10 21v1c0 2 0 3-2 3-3-5-4-11-4-17 0-9 5-17 9-25l12-11c-5-2-10-5-14-9a69 69 0 0 1-22-38c-5 1-10 2-15 1-16-1-31-8-42-19-6-6-12-14-16-22l-3-3-2-1-14-17c-9-15-14-33-13-51s6-36 16-51l11-11c-7-13-12-28-12-43v-12a101 101 0 0 1 27-123c10-9 22-17 35-18 14-22 30-43 49-60a235 235 0 0 1 96-49c22-6 44-7 67-5Zm224 72c13 7 25 16 32 29 5 11 7 22 10 33l5 20a175 175 0 0 0 27 50c8 12 16 24 22 36 4 10 6 21 4 32l-7-22c-6-15-14-27-22-41l-1-2-9-12-1-1-6-10-7-10-1-6-1-2a168 168 0 0 0-45-94Zm-224 46 10-25c-14 1-27 3-41 6-8 15-15 29-20 46-6 23-7 47-9 70v6c-1 18-3 36-8 53a201 201 0 0 0 47-86l10-32 10-36 1-2Zm-218 7-11 29v1l-1 3c-18 18-31 44-38 69a90 90 0 0 1 27-86c7-6 15-12 23-16Zm-52 220c3-10 8-19 15-27l-9 9a88 88 0 0 0-6 84l-3-27c-1-13-1-26 3-39Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="M468 196a218 218 0 0 0-234 122 323 323 0 0 0-25 186l4 19c1 3 3 6 5 6l4 1h1c5 6 12 10 20 12 12 4 26 4 38 2-3 16 1 34 7 49 5 12 13 25 23 34a67 67 0 0 0 51 14c5-1 9-4 13-8v-1l2-5h-3c-3 0-5 0-8-2-11-6-19-17-25-28-10-20-15-43-15-65 13-6 24-16 33-27l7-5 4-2c9-6 17-14 25-22 17-20 30-43 39-67a443 443 0 0 0 16-63c4-20 8-41 17-60a185 185 0 0 1 34 1l12 1c3-1 4-4 4-7 0-5-3-10-6-14a272 272 0 0 1 45 26c2 2 5 3 7 2a172 172 0 0 0 26-13l6-4 14-7c-3 5-7 12-7 18 0 3 3 5 6 5 11 1 21-1 32-4l4-1c4-1 8 2 11 4 9 9 15 22 16 34a118 118 0 0 1 0 35l-1 11-1 15-2 37c2 16 8 32 20 43 9 9 22 12 34 9 6-2 12-6 16-10 5-4 7-9 7-16l-11 4-14 4v-8c4-3 8-7 10-11l-2-9-1-7-3-23-3-25-1-7c-2-14-4-27-9-41a162 162 0 0 0-42-68c-6-4-11-7-18-9a136 136 0 0 0-39-36c-17-8-34-14-52-17-15-2-32-3-46 1l-16 5c-9-4-19-6-29-8Zm-20 115c3-8 5-17 10-25-14 1-27 3-41 6-7 13-14 27-18 41a232 232 0 0 0-10 71c-2 21-3 43-9 63 19-20 34-45 42-71 6-15 10-30 14-46 4-13 7-26 12-38v-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant36: (components, colors) => {
    var _a, _b;
    return `<path d="M269 153c13-1 27 1 40 4 17 5 34 11 50 20a91 91 0 0 1 44 43h41l47-1a284 284 0 0 1 150 43l22 16 22 24a58 58 0 0 1 8 67c-2 4-7 6-11 3s-6-8-9-13l-16-26-10-23-35-1c-4 0-8-1-11-4l-14-10c-1 4-3 9-6 12-3 4-9 0-13-1-22-4-44-6-67-6-24 0-47 3-71 6l-23 4-8-2-18-5 3 17-1 14c0 4-3 8-5 12l-19 37c-6 17-12 34-16 52 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 25-9 36 7 9 9 20 10 32 2 19 0 38-7 55-2 5-5 10-10 12-1 1-4 1-4-1-2-3-2-7-2-11l-3-13-18-1c-8-2-16-7-21-14l-9-10a233 233 0 0 1-28-159c6-39 21-76 44-107a330 330 0 0 0-87 53c-6-6-8-14-8-22 1-19 9-36 21-51-19 10-35 22-51 35-3 2-5 5-9 5l-7-10c-3-11 1-24 7-33 9-16 25-29 39-40 4-4 10-8 13-13 1-2 0-6-2-7l-9-3c-2-1-2-3 0-5 12-13 29-17 45-22 30-7 61-9 91-3-17-7-34-13-52-16h-11l1-2c3-3 8-4 12-4Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M508 220a271 271 0 0 1 97 24c14 7 29 14 42 23 8 5 16 11 22 18l22 25c-9 4-18 3-27 2-17-2-34-4-51-3l-8-1-7-5-12-8c0 4-1 7-3 11-2 2-4 3-7 3-4-1-7-3-11-3a470 470 0 0 0-155 3h-11l-18-6c1 9 4 18 3 26-1 4-1 8-3 11-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 26-9 36 7 9 10 21 10 33 1 19 0 37-7 55-2 4-5 9-10 11-1 1-4 1-4-1-2-4-2-9-3-13-2-15-9-29-20-40-8-7-17-14-26-19-6-2-11-4-16-8l-6-8c-12-32-16-67-12-101a285 285 0 0 1 37-113c10-16 22-30 35-43 10-9 20-17 31-23l14-5 32-11 19-2h43c23 0 44-2 67 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant35: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M412 193c18-2 36 0 54 3h1c10 2 21 4 30 8 11-5 23-8 35-8a167 167 0 0 1 78 19 134 134 0 0 1 36 30v1l6 2 3 1c8 2 16 6 23 10 18 12 34 28 50 44 13 15 26 31 32 51 6 21 4 43 0 64l16 17a192 192 0 0 1 39 50c8 16 11 34 11 51s-5 34-14 49l-11 15-17 25c-6 14-5 28-3 42l1 9 1 13a533 533 0 0 0 17 41c6 18 8 36 1 54-6 13-16 22-27 30a323 323 0 0 1-48 25c-17 9-33 21-48 34a151 151 0 0 1-17 27l-5 4c-7 12-15 22-27 28-16 8-32 8-49 9-11 0-21-1-32-4-16-3-32-11-48-18-14-6-28-13-42-17-11-3-22-5-33-1-7 2-13 7-18 12l-9 7c-7 5-14 8-22 9-15 1-31-2-46-6-13-3-26-6-38-13l-9-5-11-7c-4-1-9 0-13 1l-21 9-11 5c-12 5-24 9-37 12a59 59 0 0 1-65-38c-4-11-4-22-1-33 1-9 5-17 9-26 4-8 8-16 10-25 1-6 0-13-3-19l-13-12c-5-4-10-7-14-12-6-10-8-21-7-32 0-17 4-35 12-51 5-10 13-17 20-26a167 167 0 0 0 23-31c-1-7-3-14-6-20a507 507 0 0 0-25-51c-7-16-7-34-4-52 3-15 8-30 15-43a443 443 0 0 1 44-71l16-22 2-3 4-8a227 227 0 0 1 110-129c29-16 62-26 95-28Zm310 127c9 10 18 22 22 36 5 14 5 29 4 44l-2-3a124 124 0 0 1-13-40c-2-13-6-25-11-37ZM145 477h-1c-3 13-6 26-6 40 0 9 3 19 7 27l10 20 15 30c2-19-2-38-11-55l-5-8c-3-7-7-14-9-22-3-10-2-22 0-32Zm639 247c3 8 6 16 7 24 2 11 1 22-4 31-4 11-14 18-23 24l-19 11a319 319 0 0 0-58 39c3-7 6-15 11-22s11-13 18-18l13-8 12-7c10-7 19-16 26-27 5-7 10-15 13-23l4-24Zm-639 46-4-1c6 6 11 13 13 22 2 11-1 21-5 32l-5 11c-5 10-9 19-9 30-3 24 19 48 43 48-10-2-20-7-27-14-7-8-10-19-10-30 2-12 7-22 12-33v-2l4-6c4-10 9-20 10-30 1-7 0-14-5-19-3-3-7-4-11-6l-6-2Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="M468 196a218 218 0 0 0-234 122 323 323 0 0 0-25 186l4 19c1 3 3 6 5 6l4 1h1c5 6 12 10 20 12 12 4 26 4 38 2-3 16 1 34 7 49 5 12 13 25 23 34a67 67 0 0 0 51 14c5-1 9-4 13-8v-1l2-5h-3c-3 0-5 0-8-2-11-6-19-17-25-28-10-20-15-43-15-65 13-6 24-16 33-27l7-5 4-2c9-6 17-14 25-22 17-20 30-43 39-67a443 443 0 0 0 16-63c4-20 8-41 17-60a185 185 0 0 1 34 1l12 1c3-1 4-4 4-7 0-5-3-10-6-14a272 272 0 0 1 45 26c2 2 5 3 7 2a172 172 0 0 0 26-13l6-4 14-7c-3 5-7 12-7 18 0 3 3 5 6 5 11 1 21-1 32-4l4-1c4-1 8 2 11 4 9 9 15 22 16 34a118 118 0 0 1 0 35l-1 11-1 15-2 37c2 16 8 32 20 43 9 9 22 12 34 9 6-2 12-6 16-10 5-4 7-9 7-16l-11 4-14 4v-8c4-3 8-7 10-11l-2-9-1-7-3-23-3-25-1-7c-2-14-4-27-9-41a162 162 0 0 0-42-68c-6-4-11-7-18-9a136 136 0 0 0-39-36c-17-8-34-14-52-17-15-2-32-3-46 1l-16 5c-9-4-19-6-29-8Zm-20 115c3-8 5-17 10-25-14 1-27 3-41 6-7 13-14 27-18 41a232 232 0 0 0-10 71c-2 21-3 43-9 63 19-20 34-45 42-71 6-15 10-30 14-46 4-13 7-26 12-38v-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant34: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M614 163c10 5 13 18 9 28-5 13-15 23-26 32-10 8-21 16-32 22-10 7-21 13-32 18-4 2-9 5-14 5-3 0-6-3-7-6l-2-8a146 146 0 0 1-8-58c0-6 2-13 6-17 3-4 9-4 13-1l5 10c3 10 2 23 3 33l14-19a148 148 0 0 1 48-40c8-3 16-4 23 1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant33: (components, colors) => {
    var _a, _b;
    return `<path d="M366 180c12 1 23 4 33 10 13 6 25 17 31 30 27 0 54-2 81 0a287 287 0 0 1 136 46c8 6 16 12 22 19 5 5 11 10 15 16 6 8 11 16 15 26 8 17 12 36 9 55-2 11-6 22-13 30-3 4-9 5-12 1-7-8-13-19-19-28-14-26-27-51-42-76l-16-1c-3 0-5-2-8-5l-11-8c-1 4-2 8-5 11-1 2-4 3-6 3-4-1-7-3-11-3a344 344 0 0 0-103-4 550 550 0 0 0-63 7l-18-6c1 8 4 17 3 26-1 4 0 7-2 10l-13 23-11 24c-6 16-11 32-14 48-1 2-2 5-4 6l-12 2c5 8 5 18 5 28-1 13-2 27-9 38 7 10 10 21 10 33 2 19 0 39-8 56l-7 10c2 23 6 47 13 70 7 24 17 48 27 71l17 36c1 3 3 7 1 10-2 6-6 10-11 14-7 5-15 8-24 10-13 3-27 2-38-5-8-4-15-10-20-18a180 180 0 0 0 18 49c-10 1-20-1-29-6a76 76 0 0 1-33-38c-8-19-12-39-15-59-12 23-32 43-55 55-7 3-14 5-21 1l2-7c7-10 15-21 21-32 10-17 18-36 20-55 2-13 2-27 1-40l-5-45-8-77-4-50a685 685 0 0 1 6-124 264 264 0 0 1 85-156c16-13 35-22 54-28 15-4 30-5 45-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M508 220a271 271 0 0 1 97 24c14 7 29 14 42 23 8 5 16 11 22 18l22 25c-9 4-18 3-27 2-17-2-34-4-51-3l-8-1-7-5-12-8c0 4-1 7-3 11-2 2-4 3-7 3-4-1-7-3-11-3a470 470 0 0 0-155 3h-11l-18-6c1 9 4 18 3 26-1 4-1 8-3 11-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 26-9 36 7 9 10 21 10 33 1 19 0 37-7 55-2 4-5 9-10 11-1 1-4 1-4-1-2-4-2-9-3-13-2-15-9-29-20-40-8-7-17-14-26-19-6-2-11-4-16-8l-6-8c-12-32-16-67-12-101a285 285 0 0 1 37-113c10-16 22-30 35-43 10-9 20-17 31-23l14-5 32-11 19-2h43c23 0 44-2 67 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant32: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M466 196h1c10 2 21 4 30 8 11-5 22-8 34-8 21 0 42 3 62 11l21 11a994 994 0 0 0 22 12h1c10 6 18 13 26 21a202 202 0 0 1 56 117l1 2c0 2 0 3 2 4 16 13 26 32 32 52 4 14 2 30-3 44-6 17-16 32-29 44l-1 2 9 9c7 4 12 10 18 15 17 19 31 42 36 67 3 13 3 27 0 41-5 18-17 33-31 43-8 6-16 10-24 14 3 4 6 9 7 13 4 12 3 25-2 36s-13 19-22 26l-20 11c-4 1-9 2-13-1-2-1-2-3-1-5v-1l3-17c-13 16-30 28-49 35a138 138 0 0 1-57 6l-11-1c-9 0-16-2-24-4l-9-2a552 552 0 0 0-158-14l-4 2-2 2c-21 17-48 24-74 26-11 1-21 0-32-1-18-2-37-7-52-17l-2-1-4-2c-12-1-24-6-34-13-9-6-16-16-20-26-6-12-9-24-8-37 1-18 9-36 22-48-4-5-9-9-12-15-13-18-20-41-23-64-1-15 0-31 3-46a153 153 0 0 1 67-91c-9 3-17 9-25 14-13 9-25 21-34 34-6 8-11 16-14 26l-2 3-2 6c-2-1-2-3-2-5-1-6 0-12 2-17 5-22 18-41 35-56 14-13 31-22 49-27l1-1a265 265 0 0 1 49-148 217 217 0 0 1 211-89Zm293 388c5 9 9 20 11 31 2 10 1 21-2 31-5 14-15 27-27 36 13-18 20-40 21-62 1-12 0-24-2-36h-1ZM190 689c-7-2-14-7-20-11a77 77 0 0 0-15 49c2 21 14 42 33 52-9-13-15-27-15-43-1-12 2-25 8-36l7-9 2-2Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="M468 196a218 218 0 0 0-234 122 323 323 0 0 0-25 186l4 19c1 3 3 6 5 6l4 1h1c5 6 12 10 20 12 12 4 26 4 38 2-3 16 1 34 7 49 5 12 13 25 23 34a67 67 0 0 0 51 14c5-1 9-4 13-8v-1l2-5h-3c-3 0-5 0-8-2-11-6-19-17-25-28-10-20-15-43-15-65 13-6 24-16 33-27l7-5 4-2c9-6 17-14 25-22 17-20 30-43 39-67a443 443 0 0 0 16-63c4-20 8-41 17-60a185 185 0 0 1 34 1l12 1c3-1 4-4 4-7 0-5-3-10-6-14a272 272 0 0 1 45 26c2 2 5 3 7 2a172 172 0 0 0 26-13l6-4 14-7c-3 5-7 12-7 18 0 3 3 5 6 5 11 1 21-1 32-4l4-1c4-1 8 2 11 4 9 9 15 22 16 34a118 118 0 0 1 0 35l-1 11-1 15-2 37c2 16 8 32 20 43 9 9 22 12 34 9 6-2 12-6 16-10 5-4 7-9 7-16l-11 4-14 4v-8c4-3 8-7 10-11l-2-9-1-7-3-23-3-25-1-7c-2-14-4-27-9-41a162 162 0 0 0-42-68c-6-4-11-7-18-9a136 136 0 0 0-39-36c-17-8-34-14-52-17-15-2-32-3-46 1l-16 5c-9-4-19-6-29-8Zm-20 115c3-8 5-17 10-25-14 1-27 3-41 6-7 13-14 27-18 41a232 232 0 0 0-10 71c-2 21-3 43-9 63 19-20 34-45 42-71 6-15 10-30 14-46 4-13 7-26 12-38v-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant31: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M466 143c-6-10-15-19-28-20l4 6 2 4 7 13 2 2c5 12 8 24 9 37 0 7-2 13-4 20-3-17-12-30-22-42a97 97 0 0 0-38-24 106 106 0 0 0-62-5c-8 1-15 5-23 9-7 4-13 10-19 15a143 143 0 0 0-33 51c-6 15-13 30-22 44-7 12-17 23-27 32l-28 19a715 715 0 0 0-48 33c-23 20-40 47-49 77-4 15-7 31-5 46 2 8 4 15 8 22v8c-4 19-5 39 1 58a166 166 0 0 0 33 61l14 19c6 10 11 21 12 33 0 9-3 17-10 23a39 39 0 0 1-40 7l-5-3-4-2-1 2c-1 1-2 3-1 5l7 13c6 8 13 14 22 18 7 4 15 5 23 3 5-1 9-3 13-6 0 10 3 20 6 29 4 11 10 22 19 30 8 8 18 12 28 15 9 3 18 3 27 1 2-1 2-2 2-4l-3-7-1-2-8-20c18 13 39 19 61 21 14 1 29-1 42-6 3-1 7-3 8-6 2-3 0-6-1-9l-4-15-1-3c9 6 18 10 29 10 12 0 25-5 32-15l3-1a541 541 0 0 0-31-129 322 322 0 0 0-25-52l-2-6c0-15-2-32-11-44 7-11 8-25 9-37 0-10 0-20-5-29l4-1 8-1c2-1 3-4 4-6a350 350 0 0 1 30-80l7-14c2-3 2-6 3-10v-4l-2-14-1-9 20 6h10a532 532 0 0 1 153-4l7 2 5 2c2 0 5-1 6-3 3-3 4-7 5-11l3 2 9 7 7 4a62 62 0 0 0 14 1l16 16 1 1a403 403 0 0 1 54 79c4 3 9 1 11-3 7-16 8-34 5-51a126 126 0 0 0-38-66c-6-7-14-13-22-19l-42-22c-21-9-43-16-65-20-25-5-50-5-76-4 11-11 14-26 14-41 0-13-5-25-12-36ZM208 321c12-14 24-28 33-45l-16 17c-10 9-21 15-32 22l-11 7-3 1c-13 8-27 17-38 27-22 19-37 45-44 73-3 15-5 31-1 46 6-18 15-36 25-52 13-20 29-39 46-56l19-19 22-21Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M508 220a271 271 0 0 1 97 24c14 7 29 14 42 23 8 5 16 11 22 18l22 25c-9 4-18 3-27 2-17-2-34-4-51-3l-8-1-7-5-12-8c0 4-1 7-3 11-2 2-4 3-7 3-4-1-7-3-11-3a470 470 0 0 0-155 3h-11l-18-6c1 9 4 18 3 26-1 4-1 8-3 11-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 26-9 36 7 9 10 21 10 33 1 19 0 37-7 55-2 4-5 9-10 11-1 1-4 1-4-1-2-4-2-9-3-13-2-15-9-29-20-40-8-7-17-14-26-19-6-2-11-4-16-8l-6-8c-12-32-16-67-12-101a285 285 0 0 1 37-113c10-16 22-30 35-43 10-9 20-17 31-23l14-5 32-11 19-2h43c23 0 44-2 67 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant30: (components, colors) => {
    var _a, _b;
    return `<path d="M665 172c3 4 4 10 4 15 1 19-5 36-15 52l12-3c14-3 29-2 43 2 10 3 22 9 28 18 2 3 5 7 4 11h-3c-4-4-9-8-15-10-12-6-25-8-38-8-9 0-19 1-28 4l6 2c14 6 26 15 36 25 14 13 26 30 30 48 4 14 2 27-2 40l5 13a253 253 0 0 1 9 103l-2 10c8 0 15 0 22 4a43 43 0 0 1 21 41l-1 2-2-3c-4-8-9-16-16-22-6-4-12-6-19-6 13 13 19 31 19 49 0 10-1 20-6 29-1 2-2 6-6 5l-1-5c0-9 0-17-3-25-3-11-10-20-20-26-1-1-2-2-3 0l-14 19c-6 5-10 12-15 18l-2 3 5 23a201 201 0 0 1-4 72c-6 15-16 28-27 40 5 9 9 18 10 29 0 11 1 23-1 34-3 9-8 17-16 22 5 7 8 15 10 23 1 6 2 13 0 20 0 2-1 4-4 4-2 1-3-1-3-2l-7-22c2 6 1 13 1 19-2 13-6 26-14 37-3 5-7 9-12 11-3 1-6-1-8-3-5-4-9-10-13-15-6-9-13-19-14-31v-14c-8-1-15-5-20-12-6-7-11-14-12-24-2-21 5-41 17-57 3-5 7-9 12-12l-10-9a97 97 0 0 1-25-50c-2-17 1-36 7-52s14-31 23-45l8-10c-5-7-7-16-9-25l-3-18v-29c0-13 0-27 5-39-3 1-6 2-9 1-2 0-2-1-1-2l9-21 4-20c1-27-5-54-14-80v16c-1 18-6 37-15 53-5 9-11 17-19 24-11 9-24 17-38 20-3 1-8 2-10-2 10-7 20-12 29-20 7-7 13-14 18-22 5-9 10-18 12-28 3-10 5-21 5-32-3 12-7 23-13 34-12 22-29 43-49 59-8 7-18 13-28 18-6 2-14 6-21 5-2 0-5 0-5-3l4-17c4-16 7-32 7-49a166 166 0 0 1-47 58c-18 14-37 26-58 34-4 14-5 29-6 43 7 4 12 10 17 16 15 19 24 42 27 65 2 15-1 29-5 43a220 220 0 0 1-16 37c15 4 28 17 32 32 4 14 3 29-2 42-6 18-18 31-33 42 10 8 13 21 15 33 3 12 3 25 1 38-1 7-3 15-8 20-1 2-2 4-5 4-6 1-12-3-18-5-13-7-23-17-30-30 3 9 8 16 13 24 4 5 9 10 15 14 1 1 0 3-1 4-4 1-8 0-12-1-8-2-16-7-21-14-6-7-10-17-13-26-4-18-2-38 6-55-9 1-17 2-26-1-9-2-16-8-20-16a75 75 0 0 1-7-57c-3 3-5 6-6 10-7 13-8 28-4 43 0 2 2 5-1 5-2 0-4-2-5-4-6-9-9-20-9-31 0-15 6-29 17-39l3-4c-11-1-22-4-31-12a70 70 0 0 1-22-37c-5-20-5-41-3-60 3-28 13-55 30-78v-1c-8-8-13-17-17-27-7-19-8-38-5-58 4-30 18-59 36-83l16-22c15-20 34-36 55-49 25-17 54-29 83-38a376 376 0 0 1 199-1l4 1c11-4 21-10 30-18 10-8 18-20 26-30 3-5 6-11 10-15 2-1 5-3 6 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M664 170c4 3 5 10 5 15 1 19-5 38-15 54l19-4c15-2 31 1 45 7 9 4 19 10 22 20 1 2 2 6-1 5-8-5-15-11-23-14-19-6-40-5-59 0l17 8c18 10 34 25 45 43 8 13 13 27 12 42 0 16-7 31-16 44a150 150 0 0 1-60 48h-6l10-11c5-5 8-10 11-16 5-10 5-21 4-32-3-22-12-43-25-60l-7-9 5 23c1 20-2 42-10 61-7 14-18 27-30 38-7 5-15 10-24 11-1 1-5 0-5-2l8-14c5-11 6-23 6-35 0-25-6-49-14-72v16c-1 18-6 37-15 53-5 9-12 17-20 24-10 10-23 17-37 20-3 1-8 2-10-2l17-11c11-8 21-17 29-29 6-11 12-22 15-35l3-27c-3 12-7 23-13 34-12 21-27 40-45 56-10 8-20 16-32 21-7 3-14 6-21 5-2 0-5-1-5-3l1-7c6-19 10-39 10-59-8 16-18 31-31 44-21 21-46 37-74 48-2 5-2 11-3 16-3 23-4 47 0 69s14 43 29 60l2 3c-3 0-6-2-8-4a96 96 0 0 1-34-48l2 39v9c0 2-2 3-3 2l-5-5a109 109 0 0 1-58-71l-2-4c-17-15-31-33-40-53-12-24-17-52-14-79 4-27 15-52 31-74 22-30 51-52 84-69a351 351 0 0 1 256-25l6 1c11-4 21-10 30-17 13-11 23-27 32-41 3-3 4-7 9-7ZM328 777v2c4 0 7-1 10 1l12 1c9 2 17 8 22 16 4 8 6 17 7 25 3 12 3 24 2 36-2 7-4 15-9 21-1 2-2 4-4 4-4 1-8 0-11-2a74 74 0 0 1-38-33c2 7 6 13 10 19 4 7 10 13 16 17 1 1 3 2 2 4-1 3-6 3-9 2-11-2-21-8-27-18a81 81 0 0 1-6-77l9-14 4-1c3-1 7-4 10-3ZM654 792c6 3 10 11 12 17 4 8 6 18 5 27 0 3-1 6-3 8-2 1-5 0-5-2l-6-22v19c-2 14-6 27-14 38-3 4-6 8-11 10h-3c-5-1-8-5-11-8l-13-19c-4-6-8-13-9-21s1-16 2-24c4 0 8-1 11-3l13-4c7-2 13-6 19-9l13-7Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant29: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M435 191a208 208 0 0 1 62 13c9-4 18-6 28-7a151 151 0 0 1 110 37l6 4c10 3 19 7 28 12h1l7 4c13 7 26 13 36 23a105 105 0 0 1 33 93c-2 12-7 23-13 33l1 2c8 17 16 33 18 51 1 10 1 19-2 28a55 55 0 0 1-24 27l-4 3c15 2 30 10 41 21 4 5 9 11 10 17 1 3 1 6-1 8-2 1-2 0-3-1v-1c-1-4-5-7-8-10h-1c-5-5-12-9-18-11 8 7 14 15 18 24 5 13 4 27 0 40-3 8-7 15-15 19l-2 1c-2 2-4 3-6 0v-10c1-15-3-30-13-41-9-11-22-17-35-21l-6-3-7-3c-2 0-4-1-5-4 0-5 3-10 7-13 7-6 16-10 25-10l1-4 1-1c-1-6 0-12 1-19v-2h-1c-3 1-6 1-9-1-6-2-11-6-15-11l-13-23-4-8-5-10-6-21-3-6-1-1-7-19v-1l-6-18-5-20-2-5-15-36-6-9-6-11c-1-7 3-13 7-19a333 333 0 0 1-28 15c-6 3-12 7-19 9-2 1-4-1-6-2l-5-3c-13-9-26-17-40-23 3 4 6 9 6 14-1 3-1 6-4 7l-13-1h-4c-10-2-19-2-29-1-9 19-13 40-17 60l-2 11c-4 18-9 35-15 52-8 24-21 47-38 66a132 132 0 0 1-30 25l-5 4c-9 12-21 21-34 28a123 123 0 0 0 23 77c5 7 11 14 20 17l4 1h4l-2 5v1c-4 4-8 6-13 8a71 71 0 0 1-53-17l-2-1-1 6-5 22-1 7v4c-1 24 0 48 4 72l1 5c1 8 2 16 5 23l1 4c-4-2-6-7-9-10l-7-18 1 13c2 15 3 29 1 43-1 7-2 14-5 20-1 4-4 5-8 5-8 1-16-1-23-4-12-5-23-10-33-18v1l-2 3c-1 3-5 3-8 3-5-3-9-8-13-13-17-23-27-51-24-80 3-23 9-48 23-67-15 12-27 28-34 46a158 158 0 0 0-8 95l2 5-3-2c-5-3-8-9-11-14-4-12-5-26-5-38a131 131 0 0 1 85-123l4-3c-9 0-17-4-24-10a94 94 0 0 1-26-40c-9-24-10-50-8-75a402 402 0 0 1 51-160c13-27 31-52 53-73 25-24 55-42 88-52 22-7 44-10 67-9Zm240 76c13 7 25 13 35 25 15 15 23 35 25 56 1 15-2 30-8 44l-2-3-4-8-3-14-6-33a166 166 0 0 0-40-69l3 2Zm-224 34 7-15c-14 1-27 3-41 6-8 14-15 30-20 46-5 19-7 38-8 58v7c-1 21-3 44-9 64 19-20 34-45 42-71 6-15 10-31 14-46 5-16 9-33 15-49ZM204 406h-1a303 303 0 0 0 14 146c6 18 14 36 23 53-8-1-16-7-22-12a98 98 0 0 1-27-53c-5-27-4-56 0-83 3-17 7-35 12-51h1Zm474 268c-6-6-14-8-22-7-9 1-17 4-24 10l-13 18-4 6-3 5c-6 8-10 17-13 26-5 11-7 22-5 34 2 13 10 25 20 34 3 4 8 8 13 8 13-4 24-14 33-24 6-7 11-15 15-24l1 8 2 8c1 2 2 5 5 5 2 0 4-2 5-4l1-1c8-13 12-29 12-44 0-13-4-26-11-37l-4-9-8-12Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="M468 196a218 218 0 0 0-234 122 323 323 0 0 0-25 186l4 19c1 3 3 6 5 6l4 1h1c5 6 12 10 20 12 12 4 26 4 38 2-3 16 1 34 7 49 5 12 13 25 23 34a67 67 0 0 0 51 14c5-1 9-4 13-8v-1l2-5h-3c-3 0-5 0-8-2-11-6-19-17-25-28-10-20-15-43-15-65 13-6 24-16 33-27l7-5 4-2c9-6 17-14 25-22 17-20 30-43 39-67a443 443 0 0 0 16-63c4-20 8-41 17-60a185 185 0 0 1 34 1l12 1c3-1 4-4 4-7 0-5-3-10-6-14a272 272 0 0 1 45 26c2 2 5 3 7 2a172 172 0 0 0 26-13l6-4 14-7c-3 5-7 12-7 18 0 3 3 5 6 5 11 1 21-1 32-4l4-1c4-1 8 2 11 4 9 9 15 22 16 34a118 118 0 0 1 0 35l-1 11-1 15-2 37c2 16 8 32 20 43 9 9 22 12 34 9 6-2 12-6 16-10 5-4 7-9 7-16l-11 4-14 4v-8c4-3 8-7 10-11l-2-9-1-7-3-23-3-25-1-7c-2-14-4-27-9-41a162 162 0 0 0-42-68c-6-4-11-7-18-9a136 136 0 0 0-39-36c-17-8-34-14-52-17-15-2-32-3-46 1l-16 5c-9-4-19-6-29-8Zm-20 115c3-8 5-17 10-25-14 1-27 3-41 6-7 13-14 27-18 41a232 232 0 0 0-10 71c-2 21-3 43-9 63 19-20 34-45 42-71 6-15 10-30 14-46 4-13 7-26 12-38v-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant28: (components, colors) => {
    var _a, _b;
    return `<path d="M506 219c30 6 60 19 84 38 7 5 15 11 20 18 1 3 3 5 3 8-1 3-5 2-7 1l-18-13c-19-16-41-28-65-35 12 6 24 15 29 27 1 2 3 6 0 7l-11-4a280 280 0 0 0-76-19c8 3 15 6 22 11 2 1 4 2 4 4h-17c-20-1-41-1-61 2-15 2-29 6-43 12l-7 4-18 13c-7 5-12 12-16 19-4 9-7 18-5 28l4 22-1 4c-16 14-27 32-35 52-4 11-6 22-7 33 0 10 0 20 2 30l8 32 7 22 2 8-6 6-15 18c-2 2-3 5-6 5-3 1-7 1-8-2a266 266 0 0 1-40-107c-2-13-4-26-4-39a193 193 0 0 1 49-131c13-16 29-29 47-40a253 253 0 0 1 185-34Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M463 214c36 1 71 9 103 27 14 7 27 16 38 27 3 4 7 7 8 12 1 2 1 4-1 5a319 319 0 0 0-56-24c1 4 3 8 0 12l-26-8-44-9c2 2 5 3 6 6-10 1-20 0-30-1-31-1-61 3-90 14l-4 3-12 7c-6 4-11 8-15 13-8 8-14 19-16 31-2 8 0 17 2 25l2 10-6 6a142 142 0 0 0-33 56c-4 13-4 28-4 42 1 17 6 33 11 49l8 26-1 1-11-4c-10-5-20-10-29-17-6-4-13-10-13-18l5 3c-24-34-34-76-28-117 5-34 20-66 42-93 22-26 49-46 80-60 35-17 75-24 114-24Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant27: (components, colors) => {
    var _a, _b;
    return `<path d="M397 64c6 5 11 12 15 19 11 18 21 37 28 56 6 13 9 28 11 42l5-6a179 179 0 0 1 85-62 331 331 0 0 1 87-18c6 0 11-1 17 1l6 3c2 1 1 2 0 3l-6 9-17 16-25 34-22 37a201 201 0 0 1 134 37l5 8c1 1 3 2 3 4-1 2-4 2-6 2-6 1-13 1-19 3-14 4-28 10-40 17 13-3 26-5 39-1 2 1 6 2 6 4-1 2-3 2-5 2l-13 2a266 266 0 0 0-81 34c-11 7-19 16-28 24l-5 6c-3 1-5 0-7-2l-19-16a351 351 0 0 0-107-57l-25-9-4 1c-18 7-34 16-50 27-15 11-29 23-41 37-8 9-15 20-23 28l-17 7c-7 4-15 7-23 9-7 3-15 6-22 6-3 0-8 0-8-4-1-5 2-10 5-14 8-12 18-21 31-27-12-12-23-25-36-36l-13-13c0-3 3-5 4-7 13-9 29-15 45-17 14-2 28 0 42 2-6-7-11-16-16-24l-22-34c-10-12-22-24-30-37l-3-9c1-2 4-2 6-2 27-2 55 4 80 14 13 6 24 15 35 25a813 813 0 0 1 26-84l7-27 5-11c1-2 4-3 6-2Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M398 64a390 390 0 0 1 43 76c5 14 8 28 10 42 17-25 40-45 67-59a275 275 0 0 1 120-28c5 0 11 1 14 5-1 4-4 7-7 10a472 472 0 0 0-64 88c30-3 60 2 89 13 15 6 32 12 44 23 4 4 7 9 9 13-3 2-7 2-11 3-9 0-18 3-27 6l-28 13c12-3 24-5 37-2 3 1 7 1 9 5-4 3-10 3-15 4a213 213 0 0 0-116 63c-2 3-5 1-8 0-7-5-13-12-19-18a354 354 0 0 0-106-57l-33-9-27-7h-8c-12 2-24 8-34 14-20 11-35 29-47 48l-12 20-13 31c-9 4-19 8-28 10-4 1-7 0-10-1v-6l8-12c7-10 17-18 27-26-7-5-13-12-19-18-8-8-15-17-24-24l-7-7c0-3 3-5 4-7 13-10 30-15 46-17 13-2 28 0 41 3a390 390 0 0 0-38-58c-10-13-23-26-31-40-1-2-3-6-1-9h5c27-2 55 4 80 14 13 6 24 15 35 25a833 833 0 0 1 26-82l7-29 5-12c2-2 5-2 7-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant26: (components, colors) => {
    var _a, _b;
    return `<path d="M580 141c9 1 19 4 27 9 7 5 15 9 21 15l19 15c6 6 10 14 13 21s5 14 4 22c-1 5-3 9-6 13-6 9-11 18-19 26 14 8 28 17 39 29 14 18 24 39 26 62 1 11 0 23-3 34-2 6-10 8-15 4-4-2-5-6-7-10s-5-7-6-11c-8-15-17-30-24-46l-7-14-24-1-12-1-8-5-11-8c-1 4-2 8-5 11-1 3-4 3-7 2l-13-3-45-5c-28-1-57 2-86 6l-24 4-9-2-17-5c1 7 3 15 3 23-1 5 0 10-3 14-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 5 19 5 29-1 12-2 26-9 37 7 9 10 21 10 33 1 18 0 37-7 54-2 5-5 10-10 12-1 1-4 2-4-1-2-5-2-11-3-16l-16-6-28-10-10-4c-3-2-5-6-7-9-10-20-17-41-21-63a296 296 0 0 1 17-150c-14 1-29 1-41-5-9-5-16-13-21-21-4-8-7-16-9-25v-21c2-13 7-26 12-39l13-24c3-5 6-11 10-15 7-9 17-16 26-22 14-9 28-17 43-23 13-6 28-9 42-6 10 2 19 6 27 9 9 4 17 10 23 17 7 7 11 17 9 27l-7 22c11-2 23-3 35-2h19l51-1c-1-9 1-19 3-28 3-10 9-19 17-25 23-18 54-26 83-25Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M508 220a271 271 0 0 1 97 24c14 7 29 14 42 23 8 5 16 11 22 18l22 25c-9 4-18 3-27 2-17-2-34-4-51-3l-8-1-7-5-12-8c0 4-1 7-3 11-2 2-4 3-7 3-4-1-7-3-11-3a470 470 0 0 0-155 3h-11l-18-6c1 9 4 18 3 26-1 4-1 8-3 11-7 14-15 27-21 42-7 17-13 35-17 53 0 2-1 4-3 5l-12 2c5 9 6 20 5 30-1 12-3 26-9 36 7 9 10 21 10 33 1 19 0 37-7 55-2 4-5 9-10 11-1 1-4 1-4-1-2-4-2-9-3-13-2-15-9-29-20-40-8-7-17-14-26-19-6-2-11-4-16-8l-6-8c-12-32-16-67-12-101a285 285 0 0 1 37-113c10-16 22-30 35-43 10-9 20-17 31-23l14-5 32-11 19-2h43c23 0 44-2 67 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant25: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M365 270c2 2 4 4 4 7 0 7-6 12-8 18 0 4 0 8 2 11 5 10 13 15 19 23 3 2 4 7 1 10l-13 8-6 10c-6 12-10 26-12 39l-2 14c-2 4-4 7-8 10-8 4-14 10-20 16-5 7-10 14-13 23-3 11-1 25 2 37 2 0 6 0 8 3-4 7-13 11-21 15 6-1 11-3 17-1 1 1 4 1 3 3-3 6-10 9-16 13-8 3-16 3-24 1l-15-4c-2-1-5-1-7-3-11-11-19-24-24-39a168 168 0 0 1-1-97c9-31 25-59 47-82 12-12 26-22 41-29s30-10 46-6ZM333 526c0 2-2 4-4 5-5 6-14 8-22 9-3 1-8 1-11-1 1-4 5-7 8-9 9-5 19-8 29-4Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant24: (components, colors) => {
    var _a, _b;
    return `<path d="M498 134c4 0 8 0 12 2 3 1 4 5 3 8-1 2-4 4-7 5l-8 9a98 98 0 0 1 62 1c14 5 28 12 40 21 10 7 20 15 31 21 14 8 30 14 46 17l40 8c19 3 37 8 54 17 15 7 30 16 40 29 7 10 9 22 5 34-5 11-15 19-22 29-2 4-6 9-6 13 1 5 6 9 9 12l34 19c8 5 15 11 20 19 6 7 9 16 8 25 0 6-2 13-5 18-3 7-10 12-16 17l-21 22c-6 8-11 20-7 30 2 5 4 11 10 13l21 10c23 15 38 43 38 71 0 19-7 37-20 51a62 62 0 0 1-47 18c-4-1-8-1-12 1-6 2-9 9-9 16 2 14 8 27 11 41 2 10 2 21-1 32-3 8-7 16-13 22-7 6-16 10-26 10-11 0-21-5-32-8a58 58 0 0 0-51 15c0 8 4 16 12 20 3 2 6 1 10 1 2 0 3 3 3 5-1 5-3 10-6 14a104 104 0 0 1-54 30l-15 1c-9 1-19 0-29-1-24-2-49-6-74-7-12 0-25 3-37 4l-17 4-29 4a264 264 0 0 1-103-15c-9-4-17-8-23-15-8-7-12-18-12-28l4-24c1-4 1-10-2-13-4-5-10-9-16-10-8-2-17-3-23-8-7-4-9-12-9-19-1-12 4-23 10-34l20-31 4-12 5-40c-9-5-19-10-27-17-6-4-10-9-14-15a72 72 0 0 1-15-44c-1-7 1-15-2-22-2-8-8-12-12-19l-15-20c-6-10-10-22-13-33-7-26-8-54 0-79 7-21 19-40 35-55l34-28 11-14c5-10 8-20 15-29 8-14 23-24 38-29 7-2 15-4 22-3 8 2 15 4 22 8a150 150 0 0 1 80-87c13-5 27-9 41-8Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M507 135c3 0 6 2 7 6 0 4-4 6-6 8-4 2-7 5-10 9a99 99 0 0 1 60 1c15 5 29 12 42 21 10 7 21 15 32 21 8 5 17 9 26 12 18 6 36 8 55 12a226 226 0 0 1 82 32c8 6 15 13 19 22 5 9 5 21 0 30-5 10-14 17-20 26-2 4-6 9-6 13 1 5 5 8 8 11 15 11 34 17 47 30 10 8 17 20 16 33 0 8-3 17-8 23-5 7-12 13-18 19-8 7-16 15-21 24-3 7-5 17-1 24 3 8 12 13 19 16 5 2 10 4 14 8 1 3 1 7-1 10-5 6-13 11-21 13-16 5-33 4-49-1-13-3-24-8-34-16-9-6-16-15-21-25-10-16-13-35-14-54v-33l-1-6c-6-5-13-9-21-10-11-2-22-3-33-8-7-3-12-9-16-15s-5-13-7-20l-6-17c-1-4-5-8-10-11-4-3-10-2-14-1-7 3-14 5-22 5-15 0-31-2-45-10-8-5-14-13-17-22-4-7-4-14-6-22-6 8-12 17-21 23 5 17 2 35-7 50-7 13-17 24-28 34l-31 22c-18 13-36 24-50 41-6 9-13 20-13 31 0 6 4 9 6 14 4 7 6 17 5 25-3 11-12 20-16 30-3 9-5 19-2 28 2 8 7 15 14 19l13 5h11c3 0 4 3 3 5l-5 8-17 7c-9 3-19 4-29 4-8 0-17-2-25-4-9-3-18-8-27-13-7-4-15-9-21-15a76 76 0 0 1-24-60c0-6 0-11-2-17-2-8-8-12-12-19l-14-19a153 153 0 0 1-15-108 129 129 0 0 1 41-65l29-23c5-4 8-9 11-15 6-9 9-19 15-28 8-14 23-24 39-29 6-2 14-4 21-3 8 2 15 4 22 8a149 149 0 0 1 74-84c6-3 12-6 18-7 12-4 25-5 38-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant23: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M558 223a340 340 0 0 0-141 0h-5c-23-1-46 3-67 12-23 10-42 25-59 43-27 30-47 67-61 104a538 538 0 0 0-26 96c-13 34-24 68-33 103-7 27-12 55-12 82 0 19 2 37 8 55 6 16 15 32 29 42l5 3 3 2v1c5 24 9 47 16 71l1 4 4 14c1 2 4 1 5-1l1-7-1-3a822 822 0 0 1-2-69c3 16 9 32 17 47l15 19a38 38 0 0 0 17 12c2 0 4 1 6-1l-1-9-1-6 2 1c12 8 25 15 40 17h20c7 0 13-3 20-5 26-5 53-8 79-11a417 417 0 0 1 125 4h1c8 7 17 10 28 12 16 3 33 3 49 0 4-1 10-2 14 0l2 1c2 1 3 3 6 2 5-1 9-7 12-11 6-10 10-22 13-33v-1l2 9c2 6 3 13 3 19v17c5 0 8-2 11-5 5-4 8-10 10-16 3-13 5-25 6-38a841 841 0 0 0 0-45l2 8c3 17 6 34 4 51l-8 26-1 3-2 4c3 0 5-3 7-4 6-7 9-16 11-25 3-8 4-17 3-26 0-20-3-38-7-58v-1l-1-5c-3-16-6-32-6-48l2-16 1-10v-1l8 21 2 7c1 1 3 2 5 1l2-7 1-2c5-17 7-34 8-51a224 224 0 0 0-5-47c4 17 6 34 7 51v1c0 16 0 31-2 46l3-2v-2c6-11 8-24 8-36 1-14 1-29-1-43l-8-36-2-8a463 463 0 0 1-13-120l-1-27-3-1-1-25 1-6 1-2c1-4 6-7 10-5 4 3 4 7 4 11v17a2790 2790 0 0 1 3 54c4-5 7-12 9-18 6-18 6-38 4-56-2-14-7-27-15-38-9-14-22-26-35-37-16-14-35-26-55-35l-2-1-7-4 12 4 3 1c18 6 38 13 54 23 11 7 19 16 28 25l4 6 2 2h1c0-7-4-14-8-19-5-8-12-15-20-20-12-10-27-16-41-22-33-13-68-20-102-25l-11-2-14-2ZM191 541v-1c-11 38-22 76-24 115-1 22 2 44 9 65 5 12 12 24 22 33a906 906 0 0 1-9-193l1-9 1-10Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M492 216c35 0 70 7 103 17 23 6 45 14 66 24 23 12 45 25 63 44 15 13 27 28 35 46 3 8 5 17 6 26 1 13 0 26-2 39-2 10-6 22-13 30l-2-6c0-20-5-40-12-59 1 19-3 40-15 55-4 4-8 5-12 7s-9 2-13 2c-7-1-15-4-22-7-2-2-5-3-6-6-4-13-5-27-9-40l-6-17c-2 10-4 19-8 28-3 11-8 21-15 30l-8 7-3-14-4-17c-5-21-14-42-26-61v29c-2 16-3 31-10 45-3 7-4 14-10 18-8 4-18 5-27 5-13 0-28 2-41-1-6-2-8-7-11-12l-14-31-11-20c-2 22-2 43-1 64-1 2 0 4-2 5-1 2-3 1-5 0-9-4-16-11-23-18-9-12-19-24-25-37l2 17c3 12 7 24 12 35l2 8-5-2c-7-5-12-12-17-19-7-12-11-27-12-41-5 19-7 39-8 59l-2 10c-1 3-3 4-6 5l-33 5h-11a670 670 0 0 0 13 152l15 61c1 3 0 5-2 7-15-8-26-23-36-38v63l-3 6a245 245 0 0 1-64-94l-6-16a397 397 0 0 1-27-151c1-40 9-80 26-116a217 217 0 0 1 76-91l31-17c11-4 22-9 34-10 10-1 21-3 31 0 4 1 8-1 12-2 20-4 41-6 61-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant22: (components, colors) => {
    var _a, _b;
    return `<path d="M534 142c7-1 14-1 21 1s14 6 18 12c7 8 9 18 9 28l31-16c20-9 43-15 65-14 12 1 24 4 34 11 9 6 16 17 16 28 0 8-4 16-8 23-9 15-22 28-36 38 8 6 14 15 14 26 1 7-2 13-5 19 8 14 16 29 18 45 2 12-2 24-8 35-6 10-15 18-26 21-2 0-3-2-4-4l-4-18c-4-19-9-37-15-56-9 1-17 1-26-1-8-2-16-4-23-9a85 85 0 0 1-62 30c-14 0-29-7-41-15-10-7-19-14-23-26l-25 14-41 17-33 14c-10 4-19 10-27 18-6 6-11 13-14 21l-1 13c-3 8-7 13-11 20-8 10-13 23-15 36-3 16-2 34 2 50 2 11 6 21 7 32 4 3 9 6 12 10l-17-1-13-3-2 2c9 3 19 5 27 11 3 3 6 5 8 9-8 0-15 0-22-2-9-2-17-4-25-8-4 2-8 7-13 7-6-2-10-8-14-12-5-4-9-10-12-15l-7-14-10-26a220 220 0 0 1 5-119c7-22 15-44 27-64 15-24 38-44 63-57 12-6 25-12 39-14 1-12 7-24 17-32a74 74 0 0 1 81-4c4-15 12-27 23-37 12-13 29-22 46-24Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M534 142c7-1 14-1 21 1s14 6 18 12c7 8 9 18 9 28l31-16c20-9 42-14 64-14 12 1 25 4 35 11 9 6 16 17 16 28 0 8-4 16-8 23-9 15-22 28-36 38 9 7 15 18 14 30-1 8-6 17-11 23-7 8-17 12-27 14a76 76 0 0 1-55-9c-7 9-15 16-25 21-13 7-27 11-42 9-17-3-32-11-45-22-6-5-11-11-14-19l-23 13-44 19c-15 5-30 11-43 19-12 7-24 18-29 31-3 6 0 13-3 18-3 7-7 11-11 17-6 10-11 22-14 33-3 18-2 36 2 53 2 11 6 21 7 32 4 3 9 6 12 10-11 0-21-2-31-4a206 206 0 0 1-53-16c-3 0-4-3-6-5l-9-24c-6-21-6-42-6-64a265 265 0 0 1 37-122c15-24 38-44 63-57 12-6 25-12 39-14 1-13 7-24 18-32 12-10 28-14 43-14 13-1 25 4 37 10 3-14 11-26 21-35 12-14 30-24 48-26ZM289 541c9 1 18 4 27 7 6 2 13 6 18 11l2 4c-9 1-18-1-26-3s-17-5-24-10c-2-1-5-3-4-6s4-3 7-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant21: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="m555 134-4-1-18 3a266 266 0 0 0-97 46c-12 8-23 18-32 29a121 121 0 0 0-43-36l-17-9-7-2c-2 0-4 3-5 5 0 3 2 7 4 10l4 6 8 13 12 17 11 15a248 248 0 0 0-21 9l-14 7-10 5c-10 4-20 10-29 15l-4 2-19 12-3 3c-10 7-20 13-28 22-10 10-19 21-25 34a203 203 0 0 0-21 76l-1 6-4 38v75c0 10 1 20-1 29l-8 53c-6 31-11 62-13 94a185 185 0 0 0 38 138l11 8-3-6-4-5-8-18-2-3a291 291 0 0 1-16-51 206 206 0 0 0 52 79c9 8 19 15 31 18 4 0 7 0 9-3v-8l-1-7-2-9c14 11 29 18 46 21 10 3 21 2 31 0l14-1 8-1 49-4a1209 1209 0 0 1 118-8c15 1 30 4 45 7h10l6-1c13-2 25-5 38-9a179 179 0 0 0 46-25 164 164 0 0 1-19 44l-3 5c6 2 11 4 16 3 14-2 25-10 36-18l6-3 5-2a134 134 0 0 0 59-55c12-22 20-48 21-74 0-23-3-45-10-67l-14-37-3-9a2009 2009 0 0 1-20-53 455 455 0 0 1-21-75v-1c3-16 5-33 5-50-1-16-6-31-12-46a276 276 0 0 1 42 92 241 241 0 0 1 3 74c0 5-1 11 2 15l4-5 4-9 2-7c11-25 15-54 13-82-2-35-14-70-33-100-20-34-47-62-78-86a353 353 0 0 0-215-71l21-22v-1a140 140 0 0 1 41-34l13-7 6-6-2-1Zm215 484-6-14 1 4c3 20 7 40 8 61 2 27 2 54-2 80-3 21-8 43-19 62-5 10-12 19-19 28a174 174 0 0 0 61-120c0-18-2-36-7-54l-17-47Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="m550 141 7-6c-5-3-10-2-15-1h-2c-25 6-49 14-71 26-25 14-47 30-65 51a119 119 0 0 0-40-34 390 390 0 0 1-22-12h-8c-2 2-2 5-1 7a36 36 0 0 0 5 11 707 707 0 0 1 22 31l11 17h-2l-17 8-6 3-12 6-19 10-11 6-23 13-1 1-25 17c-10 8-19 18-26 28-8 13-10 27-13 41l-1 4-6 45-3 33-1 20-2 32-1 21c0 15-2 30-3 44a4695 4695 0 0 0-3 44c0 27 1 54 6 81 3 15 9 30 16 44a115 115 0 0 0 28 39l6 5 7-7 24-37a296 296 0 0 0 61 80 255 255 0 0 0 44 30c3 1 6 3 9 2 2 0 2-2 2-4l-6-6-6-6a305 305 0 0 1-38-105 557 557 0 0 1-7-148c8 30 20 59 36 85l2 3 16 25 1 1c3 4 5 7 9 9l-2-9-1-4a452 452 0 0 1-14-208 366 366 0 0 0 134-130c11-15 21-30 30-46l6 4c4 24 2 47-1 70v8c-3 20-8 39-17 57l-1 3-3 5c2 1 3 2 5 1 4-1 6-4 9-7l16-31c11-29 13-60 12-90a406 406 0 0 1 71 83 273 273 0 0 1 25 68 257 257 0 0 1-3 134c-1 3-2 6-1 9 5 0 9-3 12-6 6-6 11-14 16-21l1-1a204 204 0 0 0 33-75 582 582 0 0 0 10-84c-1-16-5-30-11-45a287 287 0 0 1 44 110c2 15 3 31 2 46v6l-1 11v2c0 3 0 5 3 7l3-7 4-7 2-6c11-26 15-56 13-85-3-37-16-73-36-103-20-31-46-58-75-80a357 357 0 0 0-215-72l5-5 25-28a122 122 0 0 1 32-24l12-7ZM438 385c16-23 32-47 45-72l-6 6-17 16a234 234 0 0 0-63 104c15-16 29-35 41-54Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant20: (components, colors) => {
    var _a, _b;
    return `<path d="M533 126c2 2 0 5-1 7-6 16-19 26-34 35-17 12-37 19-57 25l7-1c23-4 47-7 70-14 22-7 43-17 63-27 6-3 11-7 17-9 4-2 8 1 9 5 2 6 0 13-2 19-4 13-11 24-20 33l31 10c28 12 53 28 80 40 13 6 27 13 41 16 11 3 22 4 34 4l16-1c2 1 4 1 4 3 1 5-1 11-3 16-4 10-10 19-17 28-9 13-21 24-35 32 6 9 11 17 19 24 10 11 23 19 37 24l5 2c1 2 0 3-1 4-2 4-6 6-10 8-8 2-16 4-24 4 4 16 4 33-3 48l-8 13c3 14 8 27 17 39 4 6 10 11 15 16l4 4c-2 3-2 6-5 8-5 7-13 11-21 14 15 15 24 35 28 55 2 11 2 24-3 34-1 3-4 7-7 7-1 0-2-1-1-2l1-9c1-8-1-16-3-24-2-11-6-21-12-31l-6-9c5 16 6 32 3 48a84 84 0 0 1-46 66c5 8 12 16 22 20 6 3 13 5 20 6l6 1c2 3-3 5-4 7-5 7-12 12-19 17-14 8-29 12-45 14l14 2c11 1 21-1 31-5 2 0 5-2 6 0s-2 6-4 7c-9 9-22 13-35 14s-27-3-38-10c-3 6-8 11-12 16-7 7-14 13-23 18-14 7-30 11-45 9-9-1-19-4-27-10l-5-7c-14-7-29-15-44-20a149 149 0 0 0-94-2 359 359 0 0 0-66 25c-13 9-28 14-44 15-9 1-19 1-28-4 0-1-3-3-1-3a103 103 0 0 0 58-17c-13 4-26 6-39 6s-27-2-38-10c-3-3-8-6-9-10l15-6 21-9-15-3a99 99 0 0 1-47-35l-4-8c-1 4-2 7-5 10h-3c-8-2-13-8-17-15-6-11-11-23-14-35-3-13-4-27 0-41-7 2-15 2-22 1-9-1-19-4-25-12-2-4-5-8-6-13l1-1 1 1 9 6c6 3 12 3 18 2a69 69 0 0 1-32-59c0-5 1-10 3-14 2-3 7-4 9-1l7 8c5 4 11 8 18 7 5 0 11-1 15-4 5-3 9-8 11-13 3-9 5-17 5-26l-3-42-2-25c0-15-3-29-2-44 0-12 2-24 5-36 2-9 6-17 11-25l17-23c-11-1-23 0-34 3l-19 4c3-12 12-19 21-25l21-11c12-6 26-7 39-4-7-14-6-29-3-44 4-16 12-31 25-42 3-3 9-7 14-6l4-1c1 2-2 5-3 8-3 8-6 17-7 26-2 13-2 27 3 39l3 6 4-9 7-10c6-13 17-22 29-30 15-10 31-18 48-24 14-5 29-7 43-11 13-3 26-8 38-13a280 280 0 0 0 66-34c5-2 9-6 13-10Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M604 142c4 3 4 10 3 15-3 16-11 31-22 42 24 6 46 16 68 28l37 19c14 7 29 15 45 19 10 3 21 4 31 4l18-1 7 1v11c-2 7-6 14-10 21-11 18-25 34-43 45l-12 6c13 10 28 21 36 36 2 3 5 8 3 12-4 4-11 5-16 6-10 1-21 2-31 1-18-2-35-5-52-9-26-6-51-14-73-28l10 17c1 2 3 6 0 8-4 3-9 5-14 5a176 176 0 0 1-160-53c-2 11-5 23-9 34-2 6-5 13-10 18l-6 5-14-10c-7-7-12-15-16-24-7 15-17 27-28 40l-23 24-14 13-2 2-6 42c-1 20-1 40 1 60 0 3 1 8-2 10-2 2-5 1-7 0l-17-6c-13-7-25-17-35-28a241 241 0 0 1-34-74 165 165 0 0 1 52-162c-7-5-11-11-13-19a81 81 0 0 1 25-77c4-3 9-7 14-6l5-1-5 13c-6 15-9 31-6 48 1 6 3 13 6 18l5-11c6-7 14-14 22-19 21-14 44-23 67-31 22-7 45-11 68-14 24-4 49-7 72-14 20-7 40-16 60-26 6-3 11-7 17-9 2-2 5-3 8-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant19: (components, colors) => {
    var _a, _b;
    return `<path d="M530 219a446 446 0 0 1 133 39c20 11 40 23 57 39 10 9 19 18 27 29 9 12 15 26 17 41 2 18 2 37-4 55-2 7-5 14-10 20l-2-5c0-21-4-41-12-60l-1 19v23c0 15 2 31 5 46l13 70 12 75c3 24 5 46-1 69-3 12-7 23-14 33-3 6-7 10-11 15l-6 2 1-12c2-16 1-31 0-46l-7 12c-7 11-15 20-24 28-11 9-22 17-35 22l-17 4c-19 5-39 4-59 0-36-7-71-17-107-24l-32-4h-39l-42 3c-7 8-16 11-26 14-12 2-25 1-36-4-17-6-30-17-41-31l7 16c2 2 5 6 4 9-1 2-3 2-5 3-7 3-15 1-21-2-16-7-29-19-39-32a214 214 0 0 1-40-115l-1 27c0 16 3 32 8 47 4 11 9 20 12 31l-4-2-7-12c-12-21-17-48-17-72 0-33 10-65 21-96l19-61 11-44c4-15 9-29 15-43a196 196 0 0 1 98-103c11-5 21-10 33-13 14-4 28-6 43-6 5-1 9 0 13 1 5 1 10-2 14-2 32-7 65-7 97-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M492 216c35 0 70 7 103 17 23 6 45 14 66 24 23 12 45 25 63 44 15 13 27 28 35 46 3 8 5 17 6 26 1 13 0 26-2 39-2 10-6 22-13 30l-2-6c0-20-5-40-12-59 1 19-3 40-15 55-4 4-8 5-12 7s-9 2-13 2c-7-1-15-4-22-7-2-2-5-3-6-6-4-13-5-27-9-40l-6-17c-2 10-4 19-8 28-3 11-8 21-15 30l-8 7-3-14-4-17c-5-21-14-42-26-61v29c-2 16-3 31-10 45-3 7-4 14-10 18-8 4-18 5-27 5-13 0-28 2-41-1-6-2-8-7-11-12l-14-31-11-20c-2 22-2 43-1 64-1 2 0 4-2 5-1 2-3 1-5 0-9-4-16-11-23-18-9-12-19-24-25-37l2 17c3 12 7 24 12 35l2 8-5-2c-7-5-12-12-17-19-7-12-11-27-12-41-5 19-7 39-8 59l-2 10c-1 3-3 4-6 5l-33 5h-11a670 670 0 0 0 13 152l15 61c1 3 0 5-2 7-15-8-26-23-36-38v63l-3 6a245 245 0 0 1-64-94l-6-16a397 397 0 0 1-27-151c1-40 9-80 26-116a217 217 0 0 1 76-91l31-17c11-4 22-9 34-10 10-1 21-3 31 0 4 1 8-1 12-2 20-4 41-6 61-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant18: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="m489 157-8-1h-7l-9 1a154 154 0 0 0-65 27 127 127 0 0 0-43 55c-6-4-12-4-19-5l-4-1c-12-1-25 2-35 8l-17 16-17 25-17 26-18 20c-13 14-24 28-33 45a100 100 0 0 0-12 57v14c0 9-2 17-6 25-5 7-10 15-16 21-15 18-26 39-29 62-1 11 0 22 3 33 2 7 5 15 10 21a51 51 0 0 0 27 15c3 1 5 1 7 3 6 6 13 10 20 13-4 8-8 15-10 24a113 113 0 0 0 0 78c1 4 4 8 8 12l-2-5-2-8-1-16v-1l1-21 2-14 2-9-1 7c0 8-1 15 1 24 1 11 7 22 15 31 10 12 24 21 39 26 10 4 22 6 32 3-3-3-4-8-5-12l-1-1c-3-14 0-29 4-43 5 13 14 25 24 36 7 9 16 18 27 21 9 3 19 4 28 2h19a1567 1567 0 0 0 61-3c32-1 64 1 95 6l23 4a507 507 0 0 0 26 5c5 1 10 3 15 2l9 1h7c20 2 41-4 59-11 12-5 24-11 34-20 8-6 15-13 18-23l3 3 11 13 2 4 1 4c1 1 4 2 6 1l3-2 10-10c6-10 9-21 8-32l1 2c3 4 6 9 8 15l1 2 3 6c2-7 3-13 2-20-2-16-12-31-25-40a232 232 0 0 0 55-28 46 46 0 0 0 13-16l3-6c3-2 5-4 6-8l-6 2-7 3a29 29 0 0 1-34-18c-3-9-2-18 1-26 4-10 10-19 18-26l12-12c11-10 21-20 30-33 8-11 13-25 13-39a346 346 0 0 1-3-16c6 7 11 15 11 25s-5 20-10 28l-16 22-5 5-6 7c5-1 9-3 13-6h1c14-9 25-23 32-38 4-8 6-17 5-26-2-11-8-22-16-30-12-14-27-25-43-34l-30-15c-8-4-16-8-22-14-6-5-12-12-15-19l-7-16c-3-7-4-14-4-21l-3-13c-1-9-5-17-10-24-6-8-14-13-23-18l-36-19c13-1 28 1 41 6l16 10 1 1 4 1c1-6-4-13-9-16-10-10-25-14-38-16-14-2-27 0-40 4 10-16 16-35 15-54v-1c0-5-1-11-6-15l-2 7-5 12c-7 17-18 31-33 42l-18-6-9-2-13-4c-7-2-13-6-20-9l-2-1-11-7-11-6c-8-5-17-9-27-12-15-3-31-4-46 0l-20 8c9-8 20-16 31-22a55 55 0 0 1 12-4l4-3 1-1-1-1-4-3ZM161 523l2-9c-8 12-14 25-15 40-1 14 3 28 13 39a134 134 0 0 1 0-70Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m663 170 4 3c2 5 2 11 2 16 0 18-6 35-15 50 13-4 26-6 40-4 13 2 28 6 38 16 5 4 10 10 9 16l-6-3c-7-5-14-9-22-11-19-6-38-5-56 0l17 8c23 13 42 32 52 56 5 13 7 26 4 39s-9 26-17 36a151 151 0 0 1-51 42c-4 3-9 5-14 5l10-12c9-7 15-18 16-29 2-13 0-26-4-38-5-19-15-35-28-50 8 27 6 56-4 81-6 14-15 26-26 36-7 7-16 13-26 16-3 0-6 1-8-1l7-13c4-9 6-18 6-27 2-22-2-44-8-65l-5-18c1 20-1 39-8 57a94 94 0 0 1-61 56c-4 1-9 3-13-1 6-4 12-7 17-12 9-6 17-13 24-21l11-18c8-16 12-34 12-52-2 12-7 23-12 34-11 19-24 36-40 51-14 14-30 25-49 31-4 1-8 2-11 1l-4-2c0-7 3-13 4-19 4-16 7-32 7-48a181 181 0 0 1-56 65c-16 11-32 20-50 27a253 253 0 0 0-1 89c4 20 14 39 27 54l4 5c-6 0-9-4-13-7a97 97 0 0 1-30-46l2 37c0 5 1 10-1 15l-4-3-11-7c-10-7-19-14-27-23-11-12-19-27-23-43l-3-6c-14-13-27-28-36-45-10-19-16-39-17-60-2-32 7-63 24-90 19-31 48-55 79-73a354 354 0 0 1 280-28c3 1 6 4 10 2a102 102 0 0 0 52-63l2-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant17: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M512 165c2-3 2-7-1-8l-7 1-2 1-22 11c-27 16-50 39-67 64l-4 3h-2c-12 4-24 8-36 10l-6 1c-7 1-15 2-22 5-20 7-39 18-54 33l-8 9-14 13c-16 18-29 38-41 59a356 356 0 0 0-40 155c0 18-1 37 1 55 2 21 6 43 15 63a150 150 0 0 0 53 62l6 4 10 9c-3 12-6 24-14 34a69 69 0 0 1-37 23c-9 3-18 5-27 4 0 2 3 4 5 5 11 5 21 4 32 1l-30 16-4 1-17 6h-1l-3 3c-1 2 0 4 1 6l11 10c10 6 20 12 31 15 20 8 42 9 63 4 12-2 22-8 32-15 3 9 12 13 21 13l8-1 13-2 31-7 50-11 32-3h42c18 0 36 3 54 8l11 4c7 3 14 6 23 7 17 2 34-3 49-10 5-2 8-4 11-9a131 131 0 0 0 76-15c2-1 4-4 2-6l-4-4-2-1a168 168 0 0 1-54-71c-4-11-8-24-6-36 0-5 2-9 6-12l7-2h1l-3-60c28-27 51-60 62-99l-1 12a112 112 0 0 1-36 67c-2 2-4 4-7 4 0 3 2 5 4 6 6 1 12-2 16-5 14-9 26-22 32-38 8-20 11-43 11-64 0-25-3-50-8-74-3-12-5-23-9-34v-7c5-19 4-40-2-59-7-25-22-46-42-62-10-9-22-16-35-22a183 183 0 0 0-82-15l6-3 10-4c14-5 29-8 44-9a118 118 0 0 1 32 2l4 1 8 1v-2c0-2-1-5-3-6l-16-10c-13-5-25-9-38-12-24-6-50-4-74 0-21 3-41 10-60 18l-8 4-10 5 14-23 13-14 3-1 3-2ZM208 482l1-9-3 13a382 382 0 0 0-2 114 160 160 0 0 0 39 78 304 304 0 0 1-36-189l1-7Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M631 178a213 213 0 0 1 54 22c3 2 3 5 4 8l-13-2c-10-1-20-3-30-2-22 1-43 6-62 16 16 0 31 0 47 4 29 6 56 18 77 39 17 16 30 36 36 59 5 19 6 39 1 59a127 127 0 0 1-73 84l-20 9-5-2c1-10 4-18 6-27l2-24c0-11-2-22-4-33l-9 20c-9 17-24 32-41 41-12 8-27 13-41 17-18 5-37 7-56 9h-19c-3 0-3-2-5-4l7-10c5-9 11-18 15-28l7-25c4-14 5-28 5-43a299 299 0 0 1-108 125c-12 8-26 13-39 18-6 2-11 4-17 1l2-13 4-30c-7 15-13 32-16 49-5 28-1 55 5 83l2 15c-8 2-16 1-24-2-26-10-49-32-59-59 0-4-4-4-6-6-10-5-18-14-23-23-9-14-15-31-17-48a204 204 0 0 1 30-136c11-20 25-37 41-53a146 146 0 0 1 75-38 432 432 0 0 0 57-16c27-10 51-24 77-36a229 229 0 0 1 133-18Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant16: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M629 155c-11-6-24-9-37-9-17 1-34 4-50 11-19 9-38 22-49 40-5 7-10 16-9 25a91 91 0 0 0-47-16c-28-3-56 4-81 14a286 286 0 0 0-162 190l-2 3a342 342 0 0 0-41 198 370 370 0 0 0 51 158 3136 3136 0 0 0 19 111c2 3 3 7 7 8l6 1 6-3c8-9 14-19 20-30 5 7 11 13 20 16 11 3 24 3 35-1h6l2-1c12 0 24-2 35-4a761 761 0 0 1 52-8l17-2 39-6a598 598 0 0 1 94 1l4 1c11 1 21 2 31 5l6 2 16 5c8 4 16 6 25 5 18-1 35-7 50-17 7-4 13-10 13-19l5 4c9 7 19 14 29 16h11l-3-10-1-4c-12-27-19-58-19-88a851 851 0 0 1 9-113l5-52 2-24a620 620 0 0 0 2-121l-3-23-2-15v-3l-2-18-1-9 1-5a151 151 0 0 0-62-125 180 180 0 0 0-74-32l12-1c24 1 48 5 70 14a106 106 0 0 1 57 53l5 16 1 4 2-2c1-14-3-28-10-40-8-12-17-23-28-31-20-16-46-24-71-27-25-4-52-4-76 4l-27 11-14 7c5-12 14-22 24-31 8-6 17-12 26-15a109 109 0 0 1 57-5l6 1c3-1 5-6 3-9l-6-3-4-2ZM188 463h-1a333 333 0 0 0-19 109 377 377 0 0 0 30 151l-3-28-2-13a1288 1288 0 0 1-8-169v-3l1-33v-5l2-9Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m618 150 17 7c2 2 5 4 5 7-1 3-4 6-7 5-10-3-21-3-32-2a95 95 0 0 0-80 57 127 127 0 0 1 100-9c19 6 37 15 54 26a153 153 0 0 1 62 138c-2 16-6 31-14 45-6 10-13 18-22 25s-18 11-27 16c-5 2-11 4-16 3l-4-1v-10c-1-13-4-27-7-40-6-22-14-43-24-64-8-14-16-30-28-41 10 21 15 45 13 69-1 19-6 37-12 55-7 17-16 34-29 48-6 6-14 12-22 13l6-12 7-27c2-13 4-26 4-39a158 158 0 0 1-59 78c-5 3-12 6-19 7-3 0-5-3-4-6l7-9c11-16 20-33 27-51 9-22 12-45 12-68a362 362 0 0 1-48 78c-15 15-31 27-50 37l-26 13c-4 1-8 3-11 0a783 783 0 0 0 13-72c1-18-1-36-4-54-1 8-4 16-8 23-9 18-23 34-38 48l-1 5c-2 14-3 29-2 43 1 15 4 28 8 42 2 8 6 15 9 23 1 2 2 4 1 7s-4 4-7 4a96 96 0 0 1-61-13c-3-2-5-5-10-5-28-1-56-13-75-34-13-16-20-36-23-56-3-29 2-57 12-84a281 281 0 0 1 149-155c26-10 55-17 83-14 16 1 34 6 47 16-1-9 3-17 8-24a128 128 0 0 1 78-49c15-3 33-4 48 1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant15: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M668 255a406 406 0 0 0-207-40c-18 2-36 4-53 11-20-2-39 2-58 9-11 4-21 8-31 14a206 206 0 0 0-79 85l-10 16-15 27c-8 18-14 35-18 54l-7 40-5 32a625 625 0 0 1-31 109l-6 19c-8 26-14 54-15 81-1 22 2 45 11 65 5 10 12 20 21 27 9 6 19 8 30 9l10 14 7 10 7 10c8 9 18 16 28 21h9c3-2 3-6 4-9v-24c15 16 36 29 59 31 12-1 25-2 37-5 2-1 4 0 6 1h2c11 6 24 10 37 9 3 0 6-1 8-3 1-2 1-3-1-5-6-3-10-7-15-12 32-8 65-13 98-11 26 1 52 6 77 12l18 3c9 3 17 5 26 5 21 1 42-6 60-17 19-11 36-24 50-41l-11 22-6 8a332 332 0 0 0-7 13c4 0 6-1 9-3l1-1c14-11 25-26 32-42l8-26c9 16 16 33 20 51l1 19a448 448 0 0 0 1 6c0 2 0 5 2 6h4c4-4 8-10 10-15a214 214 0 0 0 8-118l-1-11-5-29-3-19-5-24a766 766 0 0 1-6-38l-2-12v-2l-5-38v-3l-3-42 1-35v-8c2-16 4-34 0-49-2-10-6-19-11-28-4-9-9-18-17-24l-4-1 6 16 5 12c6 20 7 42 6 63l-4-11v-2l-19-53a1549 1549 0 0 0-42-99l-11-22-1-3c-1-2-2-5-5-5ZM197 532l2-20-4 17-1 3c-9 32-19 63-30 94v2c-10 28-17 57-19 87-2 18 0 38 6 55 4 10 10 21 19 28 6 5 13 7 21 9l-2-4a158 158 0 0 1-21-83c1-30 5-59 10-88l6-27 7-34 6-38v-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path fill-rule="evenodd" clip-rule="evenodd" d="M669 255a406 406 0 0 0-196-41 247 247 0 0 0-66 12c-14-2-29 0-42 4-26 8-50 24-70 42-33 29-58 65-73 106-8 22-13 45-13 68 0 20 5 40 16 58a74 74 0 0 0 36 30l2 2a741 741 0 0 0-3 53c-2 26-2 53-1 79 2 29 5 60 14 89 5 17 12 34 22 49 14 22 34 39 57 51 15 8 32 15 49 14 3 0 7-1 9-3 1-3-2-4-4-6l-2-1c-14-10-22-24-30-39-14-29-25-60-29-92-4-39-4-79-3-118v-1l1-39 2-61c10-2 19-6 27-11 13-6 24-16 34-26a178 178 0 0 0 55-117l1-22v-3a968 968 0 0 0 150 92 515 515 0 0 0 130 40l3 1 5-1 15-16v-1l2-4c3-25 0-52-8-76-12-39-37-73-69-98v-1c-7-5-13-10-21-13ZM442 373l-6 11-1 4c-12 22-25 43-44 60l-23 16c-6 5-13 8-21 11l-1 6v11l4-2h2c10-4 19-10 27-17 14-11 27-24 37-40 11-15 18-33 23-51l1-3 2-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant14: (components, colors) => {
    var _a, _b;
    return `<path fill-rule="evenodd" clip-rule="evenodd" d="M427 120c21 3 42 9 58 23 11 8 23 20 27 34 1-10 0-20-2-30-2-8-7-13-13-19 1-3 5-2 7-1 12 6 20 18 24 30 3 10 3 20 0 29-3 13-11 22-21 31a391 391 0 0 1 212 79l25 25c10 14 18 29 20 46 2 18 2 37-4 55-2 7-5 14-10 19l-3-1c7 22 10 45 13 67a1185 1185 0 0 1 6 77c-1 22-4 45-10 67-4 12-10 24-17 35l-5 4-1-7-6-31c-4 9-10 18-17 26-5 6-11 10-18 14l-3 3-9 6c-16 9-33 16-50 21a569 569 0 0 1-207 15v-1h-8c-19-3-38-8-55-15l-5-2-6-3c-6 6-11 12-15 19s-6 16-7 24c0 9 2 18 5 26v1l1 1c0 1 1 3-1 3-5-2-10-8-13-13-6-8-9-19-8-29 2-16 10-30 22-41l-11-7v1l-1 14-2 3-1 1-14-13c-18-19-33-41-43-65l-6-10-3-4a296 296 0 0 1-11-298c-8-11-11-25-11-39a115 115 0 0 1 63-106c6-4 14-6 21-7l1-1h4l4-7 2-4c11-17 28-31 47-39 17-7 36-8 55-6Zm-6 15c21 2 42 9 58 23 8 6 14 14 18 23a89 89 0 0 0-36-25c-17-7-36-11-54-12a118 118 0 0 0-51 6c19-12 42-17 65-15Zm316 243-1-1c0 8 0 16-2 24l2 6v2c5 10 9 20 11 31 2-3 1-6 1-10v-3a171 171 0 0 0-11-49Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M492 216c35 0 70 7 103 17 23 6 45 14 66 24 23 12 45 25 63 44 15 13 27 28 35 46 3 8 5 17 6 26 1 13 0 26-2 39-2 10-6 22-13 30l-2-6c0-20-5-40-12-59 1 19-3 40-15 55-4 4-8 5-12 7s-9 2-13 2c-7-1-15-4-22-7-2-2-5-3-6-6-4-13-5-27-9-40l-6-17c-2 10-4 19-8 28-3 11-8 21-15 30l-8 7-3-14-4-17c-5-21-14-42-26-61v29c-2 16-3 31-10 45-3 7-4 14-10 18-8 4-18 5-27 5-13 0-28 2-41-1-6-2-8-7-11-12l-14-31-11-20c-2 22-2 43-1 64-1 2 0 4-2 5-1 2-3 1-5 0-9-4-16-11-23-18-9-12-19-24-25-37l2 17c3 12 7 24 12 35l2 8-5-2c-7-5-12-12-17-19-7-12-11-27-12-41-5 19-7 39-8 59l-2 10c-1 3-3 4-6 5l-33 5h-11a670 670 0 0 0 13 152l15 61c1 3 0 5-2 7-15-8-26-23-36-38v63l-3 6a245 245 0 0 1-64-94l-6-16a397 397 0 0 1-27-151c1-40 9-80 26-116a217 217 0 0 1 76-91l31-17c11-4 22-9 34-10 10-1 21-3 31 0 4 1 8-1 12-2 20-4 41-6 61-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant13: (components, colors) => {
    var _a, _b;
    return `<path d="M663 170c2 0 3 2 4 3 2 6 3 12 2 18 0 17-6 33-14 48l10-3a86 86 0 0 1 68 15c4 3 9 10 8 16l-3-1-12-8c-8-4-16-7-24-8-14-2-28-1-41 2 16 5 29 14 42 24a172 172 0 0 1 53 94c3 14 4 27 5 41 1 20-1 42-2 62 0 16 1 32 4 48 3 11 7 21 12 30 7 11 14 22 23 31 11 13 24 24 32 39 8 16 13 34 13 52 0 12-1 24-5 36-1 3-1 7-4 8-2 2-4 0-4-3 3-13 4-27 4-41-1-18-7-34-17-49s-26-25-39-39l11 24 7 14c12 21 18 43 21 67 1 13 1 26-2 38-2 9-6 18-10 26l-11 13c-2 2-4 2-5 5-2 2-4 3-7 2-2-2-2-4-1-6 3-9 1-19-2-28-2 13-7 25-14 35-9 13-19 25-32 33-7 6-15 11-23 14-7 2-14 4-21 1-2 0-5 1-6-2v-11c-15 8-30 16-46 19-9 3-18 4-27 3-12 0-23-2-34-7-4-2-9-2-13-3-26-5-52-6-78-6-38-1-75 2-113 6l-17 1-17 1c-29 2-57 0-84-9-14-4-26-11-37-20-2 5-1 9-2 14l-1 8c-3 3-7 3-10 2-8-2-13-7-19-12-9-6-16-15-20-25l-7-21c-4-18-2-36 0-54 2-15 4-30 8-44-9 22-15 47-17 71-2 23 2 46 10 68 1 2 3 5 1 7h-4c-3-1-4-5-6-7a176 176 0 0 1-11-78c2-25 9-49 17-73l17-42c10-26 18-51 26-77 2-8 2-16 2-24l3-47c2-16 4-33 9-49l5-20c5-23 15-45 29-64 20-28 47-49 76-66 47-25 100-38 152-41 44-1 90 4 131 19a105 105 0 0 0 55-66l2-4Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m663 170 4 3c2 5 2 11 2 16 0 18-6 35-15 50 13-4 26-6 40-4 13 2 28 6 38 16 5 4 10 10 9 16l-6-3c-7-5-14-9-22-11-19-6-38-5-56 0l17 8c23 13 42 32 52 56 5 13 7 26 4 39s-9 26-17 36a151 151 0 0 1-51 42c-4 3-9 5-14 5l10-12c9-7 15-18 16-29 2-13 0-26-4-38-5-19-15-35-28-50 8 27 6 56-4 81-6 14-15 26-26 36-7 7-16 13-26 16-3 0-6 1-8-1l7-13c4-9 6-18 6-27 2-22-2-44-7-65l-6-18c1 20-1 39-8 57a94 94 0 0 1-61 56c-4 1-9 3-13-1 6-4 12-7 17-12 9-6 17-13 24-21l11-18c8-16 12-34 12-52-2 12-7 23-12 34-11 19-24 36-40 51-14 14-30 25-49 31-4 1-7 2-11 1l-4-2c0-7 3-13 4-19 4-16 7-32 7-48a181 181 0 0 1-56 65c-16 11-32 20-50 27a253 253 0 0 0-1 89c4 20 14 39 27 54l4 5c-6 0-9-4-13-7a97 97 0 0 1-29-46c-1 12 0 24 1 37 0 5 1 10-1 15l-4-3-11-7c-10-7-19-14-27-23-11-12-19-27-23-43l-3-6c-14-13-27-28-36-45-10-19-16-39-17-60-2-32 7-63 24-90 19-31 48-55 79-73a354 354 0 0 1 280-28c3 1 6 4 10 2a102 102 0 0 0 52-63l2-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant12: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M631 178a213 213 0 0 1 54 22c3 2 3 5 4 8l-13-2c-10-1-20-3-30-2-22 1-43 6-62 16 16 0 31 0 47 4 29 6 56 18 77 39 17 16 30 36 36 59 5 19 6 39 1 59a127 127 0 0 1-73 84l-20 9-5-2c1-10 4-18 6-27l2-24c0-11-2-22-4-33l-9 20c-9 17-24 32-41 41-12 8-27 13-41 17-18 5-37 7-56 9h-19c-3 0-3-2-5-4l7-10c5-9 11-18 15-28l7-25c4-14 5-28 5-43a299 299 0 0 1-108 125c-12 8-26 13-39 18-6 2-11 4-17 1l2-13 4-30c-7 15-13 32-16 49-5 28-1 55 5 83l2 15c-8 2-16 1-24-2-26-10-49-32-59-59 0-4-4-4-6-6-10-5-18-14-23-23-9-14-15-31-17-48a204 204 0 0 1 30-136c11-20 25-37 41-53a146 146 0 0 1 75-38 432 432 0 0 0 57-16c27-10 51-24 77-36a229 229 0 0 1 133-18Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant11: (components, colors) => {
    var _a, _b;
    return `<path d="M586 147c15-1 29 1 42 8 4 2 8 2 11 5 2 3 1 7-2 9-3 1-6-1-9-2h-28a95 95 0 0 0-79 57c15-7 30-13 47-14 14-2 28-1 42 2 29 7 56 21 78 41 20 18 35 41 43 66l3 11c10 20 17 43 18 66 2 36-9 73-33 101-11 13-23 23-38 32l4 44 1 17a143 143 0 0 1-111 128c-17 4-35 6-52 5h-33c-23 1-47 7-69 15l-24 7c-11 3-23 1-34 3a79 79 0 0 1-57-22c-8 2-15 5-23 4s-16-4-20-11c3-1 6-2 9-5 5-5 6-12 5-19-1-16-7-29-14-43l-17-36-14-30-23-52a211 211 0 0 1-3-160 282 282 0 0 1 148-154c26-10 55-17 83-14 16 1 34 6 47 16-1-9 4-18 9-26 12-18 33-32 53-40 13-6 26-8 40-9Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m618 150 17 7c2 2 5 4 5 7-1 3-4 6-7 5-10-3-21-3-32-2a95 95 0 0 0-80 57 127 127 0 0 1 100-9c19 6 37 15 54 26a153 153 0 0 1 62 138c-2 16-6 31-14 45-6 10-13 18-22 25s-18 11-27 16c-5 2-11 4-16 3l-4-1v-10c-1-13-4-27-7-40-6-22-14-43-24-64-8-14-16-30-28-41 10 21 15 45 13 69-1 19-6 37-12 55-7 17-16 34-29 48-6 6-14 12-22 13l6-12 7-27c2-13 4-26 4-39a158 158 0 0 1-59 78c-5 3-12 6-19 7-3 0-5-3-4-6l7-9c11-16 20-33 27-51 9-22 12-45 12-68a362 362 0 0 1-48 78c-15 15-31 27-50 37l-26 13c-4 1-8 3-11 0a783 783 0 0 0 13-72c1-18-1-36-4-54-1 8-4 16-8 23-9 18-23 34-38 48l-1 5c-2 14-3 29-2 43 1 15 4 28 8 42 2 8 6 15 9 23 1 2 2 4 1 7s-4 4-7 4a96 96 0 0 1-61-13c-3-2-5-5-10-5-28-1-56-13-75-34-13-16-20-36-23-56-3-29 2-57 12-84a281 281 0 0 1 149-155c26-10 55-17 83-14 16 1 34 6 47 16-1-9 3-17 8-24a128 128 0 0 1 78-49c15-3 33-4 48 1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant10: (components, colors) => {
    var _a, _b;
    return `<path d="M663 170c1 0 3 1 3 3 3 4 3 10 3 15 1 18-5 36-15 51 13-4 26-6 40-4 13 2 28 6 38 16 5 3 10 10 9 16l-6-2c-7-6-14-10-23-13-18-5-37-4-55 1 11 4 22 10 31 17 17 13 31 30 39 50 5 13 6 27 2 40l-2 7 3 9a244 244 0 0 1-2 120c-6 22-13 44-22 64-10 24-21 47-29 73-6 16-9 33-9 51l2 12 5 24a59 59 0 0 0 27 32c7 5 15 7 23 9 11 3 23 4 34 1 4-1 7-3 12-3-7 7-16 10-24 13-19 4-37-1-54-8l16 19c7 7 14 14 22 19l6 4-3 1c-2 7-9 10-15 13-8 2-16 2-24 2-10-1-21-3-31-6-8-3-14-8-20-14-7 13-19 24-33 30-7 4-15 7-23 4h-13c-13 0-25-2-38-3-21-1-42-5-62-7-21-2-43-2-64-2-23 1-45 4-66 12l-9 4c-14 7-29 13-45 13-16 1-33-2-46-12-3-2-7-5-8-9-1-3 2-6 4-8 9-7 17-15 23-24a91 91 0 0 1-80 15c-6-3-14-6-18-12-3-2-4-5-2-9 8 8 20 11 31 11l22-2c-12-2-23-5-33-12-10-6-20-16-26-27-2-5-4-13-1-18 2-2 3-2 5-2 3 6 6 11 12 15 6 3 13 3 19 0 9-3 16-12 21-20a141 141 0 0 0 20-70c1-11 0-23-1-34-3-31-11-63-17-94a362 362 0 0 1-7-95 210 210 0 0 1 31-107c21-34 52-60 87-79 45-23 96-36 147-38 44-2 90 3 132 18 23-11 42-31 52-54l5-16Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m663 170 4 3c2 5 2 11 2 16 0 18-6 35-15 50 13-4 26-6 40-4 13 2 28 6 38 16 5 4 10 10 9 16l-6-3c-7-5-14-9-22-11-19-6-38-5-56 0l17 8c23 13 42 32 52 56 5 13 7 26 4 39s-9 26-17 36a151 151 0 0 1-51 42c-4 3-9 5-14 5l10-12c9-7 15-18 16-29 2-13 0-26-4-38-5-19-15-35-28-50 8 27 6 56-4 81-6 14-15 26-26 36-7 7-16 13-26 16-3 0-6 1-8-1l7-13c4-9 6-18 6-27 2-22-2-44-7-65l-6-18c1 20-1 39-8 57a94 94 0 0 1-61 56c-4 1-9 3-13-1 6-4 12-7 17-12 9-6 17-13 24-21l11-18c8-16 12-34 12-52-2 12-7 23-12 34-11 19-24 36-40 51-14 14-30 25-49 31-4 1-7 2-11 1l-4-2c0-7 3-13 4-19 4-16 7-32 7-48a181 181 0 0 1-56 65c-16 11-32 20-50 27a253 253 0 0 0-1 89c4 20 14 39 27 54l4 5c-6 0-9-4-13-7a97 97 0 0 1-29-46c-1 12 0 24 1 37 0 5 1 10-1 15l-4-3-11-7c-10-7-19-14-27-23-11-12-19-27-23-43l-3-6c-14-13-27-28-36-45-10-19-16-39-17-60-2-32 7-63 24-90 19-31 48-55 79-73a354 354 0 0 1 280-28c3 1 6 4 10 2a102 102 0 0 0 52-63l2-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant09: (components, colors) => {
    var _a, _b;
    return `<path d="M441 200c18 0 35 3 52 8 8 2 15 4 22 9 13-12 32-14 48-10 10 2 18 7 25 13 8 7 18 13 22 23 11-1 23-1 33 3 9 5 17 13 24 21 5 8 9 17 8 27l21 3h11c2 1 4 3 4 6 0 6-1 13-3 19-5 14-14 25-26 34-16 12-36 18-56 20-25 3-51 2-75-5l12 20c2 2 3 5 0 7-1 2-3 2-5 2l-30-6c-23-8-45-18-67-30-12-7-23-12-33-22 0 6-1 12-3 17-1 3-4 5-6 3-4-3-9-5-12-9a98 98 0 0 0-44-22c3 3 6 5 7 9l-13 10-20 11c-7 4-13 8-19 14l-7 8c-1 5-2 11-1 16 1 12 5 22 9 33 0 4 2 7-1 10l-7 10c-4 5-7 10-8 16-3 13 0 28 3 41l10 36 3 9c7 4 16 9 19 17-9 0-16-3-24-6 9 6 19 13 25 22 3 3 5 6 6 10l-13-5c-9-4-16-10-24-15l-7-2-29-5-17-5-8-9c-5-4-8-9-10-15-4-9-9-19-10-30l-4-23a332 332 0 0 1 9-104c3-13 9-24 14-36 7-16 17-31 30-44l15-10c0-9 4-16 10-22 9-10 21-19 34-24 12-5 25-9 39-9 4-12 12-22 22-28 14-9 29-11 45-11Z" fill="${escape_exports.xml(`${colors.hair}`)}"/><path d="M313 585c5 1 9 5 12 8 4 3 8 8 10 13-5-2-10-6-14-9-4-2-8-4-10-8-2-2 0-4 2-4Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M449 200a185 185 0 0 1 66 17c12-11 28-13 43-11 11 2 21 7 29 13 8 7 18 14 23 24 10-1 22-1 32 3 8 4 14 10 20 17 5 5 10 12 12 19l1 12 17 3 12-1c4 0 6 4 6 7 1 6-1 12-2 18-5 15-15 27-27 36-16 11-36 17-55 19-25 3-51 2-76-5l10 15c1 3 4 5 4 8 1 3-2 6-5 6-8 0-16-2-23-4-13-3-25-8-38-13l-52-27c-7-4-13-8-19-14 0 6 0 11-2 16-1 3-3 6-6 4l-15-10a97 97 0 0 0-41-21l7 9c-6 7-14 10-22 15l-26 16c-4 3-9 7-11 12s-2 12-1 17c1 11 4 21 8 32 1 3 2 7 0 10l-8 10c-3 5-6 9-8 15v22c2 15 6 30 10 45l7 20c7 4 15 8 19 16-9 1-16-2-24-5l20 16c4 5 9 10 11 16-12-4-22-10-32-17-7-4-15-8-18-16l2-3c2-2 4-1 6-2-5-2-8-6-12-9-9-5-18-11-28-15-8-3-17-6-25-11-3-2-6-4-8-8-4-8-6-16-7-24a324 324 0 0 1 10-112c3-11 8-21 12-31 8-17 18-33 31-46l15-9c-1-9 4-16 10-23 9-10 21-18 33-23 13-5 26-9 39-9 2-7 6-12 10-17 7-9 18-15 29-18 12-4 25-4 37-4ZM311 585c3 0 6 2 8 3 6 5 13 11 16 18l-15-9-10-7c-1-2 0-4 1-5Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant08: (components, colors) => {
    var _a, _b;
    return `<path d="m723 184 8 9c10 13 17 29 21 45 5 23 6 46-3 69-6 15-16 28-29 38 2 9 3 19 3 28 0 20-6 38-14 56l-8 11c-3 3-8 3-10-1-7-8-10-18-13-28l-8-38c-24 8-50 9-75 6l-45-8c-30-6-61-12-92-14-30-3-61-1-91 5-3 0-4 2-6 3-10 6-19 15-24 26-4 7-4 15-3 23l2 12-10 15c-5 8-7 18-8 27l1 36c1 18-1 37-8 53l-2 5h-4l-9-8-19 7c-5 2-10 3-16 3-3 0-5-2-7-4-6-7-11-15-15-23a221 221 0 0 1-19-91c0-33 5-66 15-97 9-24 24-46 45-60 10-6 20-10 31-12 1-6 2-12 5-17 6-13 17-22 29-30 33-23 74-34 114-35 22 0 44 3 66 8l53 10c23 5 46 10 70 11 12 0 25 0 37-5 9-3 16-7 20-15 4-5 4-12 7-17 2-3 7-5 11-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M720 183c3 1 6 3 8 6a132 132 0 0 1 27 65c3 23-1 47-14 67-6 11-15 20-25 28-15 11-32 20-50 26-23 6-47 7-71 4l-43-8c-30-6-60-11-90-14-32-3-64-1-96 5-2 0-3 2-5 3-10 6-19 15-24 25-4 7-4 16-3 24l2 12-11 15c-6 12-7 25-7 38l2 31c0 16-3 32-9 47l-2 5h-4l-13-11c-10-6-19-11-30-15-7-4-13-7-19-13-7-6-12-15-15-24-6-15-7-29-7-45v-25c1-19 3-39 8-57 4-15 8-30 15-44 10-17 23-31 40-41 8-5 18-8 27-10 1-6 2-12 5-17 6-13 17-22 29-30 33-23 74-34 114-35 22 0 44 3 65 7l56 12c26 5 53 10 79 10 12-1 24-2 35-8 5-4 10-8 13-14 2-5 2-10 5-14 1-3 5-5 8-5Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant07: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M433 202h40c49 2 97 11 144 22 28 7 54 16 79 30 13 8 27 18 37 30 12 13 20 29 23 46 4 21 4 43-3 64-5 15-14 30-27 40-18 15-41 25-64 26-2 1-4 0-4-3l8-16a97 97 0 0 1-38 23c-4 1-10 2-14 0v-5c0-15-1-29-5-43-3-16-11-29-18-43 2 15 1 31-2 46-3 14-9 26-19 36-2 4-7 5-11 3l-2-7c-2-11-7-21-12-31-9-20-22-37-37-53a250 250 0 0 0-76-52 380 380 0 0 1-10 104c-4 14-10 28-19 40-3 4-7 10-12 12h-7c1-12 1-24-1-36-2-11-5-23-10-33-3 18-13 33-25 47-9 8-18 16-29 22v68l1 30c0 3-3 8-6 9-5-1-9-3-13-6-12-8-23-17-33-28a181 181 0 0 1-46-135 223 223 0 0 1 148-193c20-8 41-13 63-14Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant06: (components, colors) => {
    var _a, _b;
    return `<path d="M663 169c3 1 4 4 5 6l1 15c0 17-6 34-15 49 12-4 25-6 38-5 14 2 29 6 40 15 4 5 10 11 9 18l-4-2-17-10c-10-5-22-6-34-7-10 1-20 2-29 5 6 1 11 4 17 7 23 14 44 35 53 61 5 13 6 27 2 41-1 1-2 3-1 5 7 19 9 39 8 59-1 17-5 34-13 49-4 9-11 17-18 23-5 4-12 7-19 5-7-3-12-10-15-18-4-8-4-18-4-27 1-10 2-20 5-29-7 4-15 9-23 9l8-9c6-6 11-13 15-21 3-11 3-22 2-32-4-25-15-48-32-66a128 128 0 0 1-4 80c-5 13-14 25-25 35-7 8-18 16-29 18-2 0-6 0-6-2 3-7 8-14 10-22 4-12 4-25 3-38-1-18-4-35-9-51l-4-11v17c-1 16-5 32-11 47a97 97 0 0 1-58 49c-4 1-9 3-13-1l11-7c8-6 16-11 23-18s12-16 17-24c8-17 13-35 13-54-2 11-7 22-11 32-9 17-21 33-35 47-14 15-31 28-50 35-5 2-11 4-17 3l-3-3c0-7 3-13 5-19 3-16 6-32 6-48a170 170 0 0 1-59 67c-14 11-30 19-47 25-4 24-6 48-4 72 3 26 12 51 30 71 1 2 3 3 3 6-5-1-8-4-11-7a97 97 0 0 1-30-47c-1 16 1 31 1 47l-1 5c-9 1-18-3-26-7l-29-16c-12-10-24-23-31-38-8-17-17-34-23-52-11-32-17-65-12-99 4-26 13-51 28-72 20-26 45-48 74-64a351 351 0 0 1 288-27c22-10 41-29 51-51l6-19Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="m663 170 4 3c2 5 2 11 2 16 0 18-6 35-15 50 13-4 26-6 40-4 13 2 28 6 38 16 5 4 10 10 9 16l-6-3c-7-5-14-9-22-11-19-6-38-5-56 0l17 8c23 13 42 32 52 56 5 13 7 26 4 39s-9 26-17 36a151 151 0 0 1-51 42c-4 3-9 5-14 5l10-12c9-7 15-18 16-29 2-13 0-26-4-38-5-19-15-35-28-50 8 27 6 56-4 81-6 14-15 26-26 36-7 7-16 13-26 16-3 0-6 1-8-1l7-13c4-9 6-18 6-27 2-22-2-44-7-65l-6-18c1 20-1 39-8 57a94 94 0 0 1-61 56c-4 1-9 3-13-1 6-4 12-7 17-12 9-6 17-13 24-21l11-18c8-16 12-34 12-52-2 12-7 23-12 34-11 19-24 36-40 51-14 14-30 25-49 31-4 1-7 2-11 1l-4-2c0-7 3-13 4-19 4-16 7-32 7-48a181 181 0 0 1-56 65c-16 11-32 20-50 27a253 253 0 0 0-1 89c4 20 14 39 27 54l4 5c-6 0-9-4-13-7a97 97 0 0 1-29-46c-1 12 0 24 1 37 0 5 1 10-1 15l-4-3-11-7c-10-7-19-14-27-23-11-12-19-27-23-43l-3-6c-14-13-27-28-36-45-10-19-16-39-17-60-2-32 7-63 24-90 19-31 48-55 79-73a354 354 0 0 1 280-28c3 1 6 4 10 2a102 102 0 0 0 52-63l2-6Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant05: (components, colors) => {
    var _a, _b;
    return `<path d="M612 96c15-1 29 1 42 9 11 7 20 18 23 31 3 14 1 27-3 40-4 11-8 22-15 32l26-4c20-1 40 1 58 11 21 12 42 30 51 52 6 14 7 30 1 44s-17 26-30 35c4 12 5 25 2 38-3 14-8 30-19 41a93 93 0 0 1-52 22c-7 1-16 2-23 1-11-2-21-5-29-13l-17-22-6-21c-13-2-24-8-35-15a54 54 0 0 1-39 21c-13 0-26-5-37-10-15-8-28-19-40-31l-9 15c-16 26-39 47-66 60-19 10-39 15-60 13 6 11 7 24 6 36-1 10-6 19-14 26-6 5-14 7-21 9-2 8-5 16-10 23-8 10-21 16-34 17-12 0-23-4-33-10-12-9-22-22-26-36-2-10-2-20 1-29-15-1-30-6-40-17-6-6-10-14-13-22-4-15-2-30 2-45 9-27 28-51 52-67 9-6 18-11 29-14-6-8-10-17-8-27 1-14 10-26 20-35 13-13 30-20 48-23 14-3 30-3 43 2 0-6 1-10 3-16 4-13 12-25 21-36 15-17 32-32 52-42 5-3 10-5 16-6 10-2 22 0 31 6 6 5 11 12 14 19a194 194 0 0 1 138-62ZM323 618c15 5 25 20 27 35 1 8-2 16-7 23 6 0 12 2 17 6 5 5 8 13 9 20s-2 15-7 20c2 3 3 6 1 9-5 5-13 7-20 4-9-3-16-11-20-20-10 4-20 4-31 4l-14-4c-7-3-13-10-16-17-4-10-6-21-4-32 2-14 9-27 20-37 11-11 30-17 45-11Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M612 96c15-1 31 2 44 10 10 7 18 18 21 31 3 14 1 27-3 40-4 11-9 21-15 31 12-2 25-4 37-4s23 1 34 5c12 4 24 12 34 20 12 10 23 23 30 37 5 12 7 26 3 39s-12 25-22 34c-12 10-25 18-40 23-24 9-50 12-76 10-2 6-5 11-10 15-6 6-16 7-24 6-14-2-27-8-39-16a54 54 0 0 1-39 21c-13 0-26-5-37-10-15-8-28-19-40-31l-9 15c-16 26-39 47-66 60-19 10-39 15-60 13 6 11 7 24 6 36-1 11-6 20-14 27-6 4-14 7-21 8-2 11-7 20-15 28-8 7-19 12-30 12-10 0-19-3-28-7-14-9-25-23-30-39-2-10-2-20 1-29-15-1-30-6-40-17-7-7-11-15-13-24-4-14-2-29 2-43 9-27 28-51 52-67 9-6 18-11 29-14-5-6-8-13-9-21 0-9 3-18 8-26 6-9 14-17 23-23a102 102 0 0 1 81-13c0-5 0-9 2-14 3-9 8-18 13-27a162 162 0 0 1 65-55c10-5 21-7 32-3 11 3 20 13 25 24 12-13 26-24 41-34a199 199 0 0 1 97-28Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant04: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M604 142c4 3 4 10 3 15-3 16-11 31-22 42 24 6 46 16 68 28l37 19c14 7 29 15 45 19 10 3 21 4 31 4l18-1 7 1v11c-2 7-6 14-10 21-11 18-25 34-43 45l-12 6c13 10 28 21 36 36 2 3 5 8 3 12-4 4-11 5-16 6-10 1-21 2-31 1-18-2-35-5-52-9-26-6-51-14-73-28l10 17c1 2 3 6 0 8-4 3-9 5-14 5a176 176 0 0 1-160-53c-2 11-5 23-9 34-2 6-5 13-10 18l-6 5-14-10c-7-7-12-15-16-24-7 15-17 27-28 40l-23 24-14 13-2 2-6 42c-1 20-1 40 1 60 0 3 1 8-2 10-2 2-5 1-7 0l-17-6c-13-7-25-17-35-28a241 241 0 0 1-34-74 165 165 0 0 1 52-162c-7-5-11-11-13-19a81 81 0 0 1 25-77c4-3 9-7 14-6l5-1-5 13c-6 15-9 31-6 48 1 6 3 13 6 18l5-11c6-7 14-14 22-19 21-14 44-23 67-31 22-7 45-11 68-14 24-4 49-7 72-14 20-7 40-16 60-26 6-3 11-7 17-9 2-2 5-3 8-1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant03: (components, colors) => {
    var _a, _b;
    return `<path d="M632 187c17 9 33 22 41 40 9 17 10 35 7 53 15 14 22 34 24 54 1 9 2 20-2 30-1 3-3 8-7 11l-4 1-10-8c-9-12-16-24-23-37-7 10-17 19-28 24l-6-3c-9-5-14-17-23-21l-5 18c-1 3-3 6-6 6-6-1-12-3-17-6-22-10-45-20-69-27 2 6 3 12 1 18 0 2-2 4-4 6h-14a188 188 0 0 0-69 0c-6 1-12 5-19 7l-48 20-12 26c-5 12-9 25-12 37-1 3-2 7-1 10 2 4 7 5 9 9v5c-4 10-6 22-7 33-3 16-3 33-3 49v21c0 3-3 6-7 6-4 1-8 0-12-2l19 14c3 2 5 4 5 8-1 2-4 3-6 4 3 1 5 2 6 5 2 3 1 6-2 8-5 3-12 1-16-2-2-3-5-7-5-11 1-2 3-2 5-3-6-3-10-7-15-11-11-9-25-15-37-22l-11-7-4-7a322 322 0 0 1-24-121c1-20 5-41 11-61 5-13 11-26 20-36 7-10 16-18 28-22-3-10-4-20 0-29 4-15 15-27 29-35 18-10 37-16 57-20 27-5 56-8 83-12 26-4 52-11 78-18 19-5 38-10 58-11 16 0 32 2 47 9Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M617 181c12 4 24 10 34 18 12 10 22 23 27 38a105 105 0 0 1-16 90c-8 11-19 22-32 28-8-2-12-7-17-13-3-4-7-9-12-11l-4 16c-1 2-2 6-5 7-2 3-7 0-10-1l-36-16-42-15c2 6 2 12 1 18 0 2-2 4-4 6h-14c-14-3-29-4-43-3-23 1-46 8-69 13l-18 1-11 27c-8 17-14 34-19 52-1 3-2 7-1 10 2 4 7 5 9 8v5c-4 10-6 21-7 32-3 18-3 36-3 55v17c0 3-4 6-7 6-4 1-8 0-12-2l20 14c2 2 4 5 4 8-1 2-4 3-6 4 3 1 7 3 7 7s-3 6-6 7c-7 2-16-4-18-12 0-3 1-5 5-5-8-4-14-10-18-17-3-4-5-9-5-14 1-2 4 0 6 0-7-6-14-13-19-20-1-3-4-3-6-3l-24-6c-2-1-6-1-7-4l-5-17-8-43a370 370 0 0 1-1-71l7-31a118 118 0 0 1 49-59c-4-10-5-19-2-29 4-15 14-27 28-35 17-11 37-17 57-21 28-6 57-9 85-13 26-4 51-10 76-17l36-9c19-3 37-4 56 0Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant02: (components, colors) => {
    var _a, _b;
    return `<path d="m405 197-2 7-4 12c17-4 33-6 50-7 20-1 41 0 62 3 18 2 36 7 54 11l57 17c15 4 30 8 46 10 4 1 7 1 10 4l-3 4c-2 3-5 3-8 5 10 7 19 15 27 23l16 20c3 4 6 9 7 14v5l-13 7c4 12 8 24 8 37 0 10 1 21-3 31-1 3-1 6-4 7-4 1-7-2-9-5a328 328 0 0 1-42-64l-14-3 6 10c1 1 3 3 2 5-1 3-4 3-7 4-14 3-30 1-44-2-22-6-43-14-64-23l-24-13c-5-1-9-4-13-6-3-1-6-2-7-5l6-7-2-3c-3-1-7 1-11 1-6 0-12 1-17 3l2-12c0-2-3-4-4-2-4 2-6 5-9 8l-10 12-3 1-24-6-8 1c-2 1-2 3 0 4 3 4 6 7 8 12 0 9-5 17-10 24-9 11-19 21-31 29l-21 14c-4 2-6 5-6 8l-1 29c0 3 0 6-2 9-15 15-28 32-34 53-4 15-3 29-2 44v21l-1 9c-1 4-4 7-8 8-10 3-20 8-32 8-5 0-7 4-12 2s-6-7-8-11c-21-46-31-96-27-147 2-29 9-58 22-84 11-23 26-44 45-61a194 194 0 0 1 57-34l5-2a176 176 0 0 1 48-40c2-1 5-1 6 1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M404 197c2 2 0 5-1 7l-4 12a338 338 0 0 1 135 0c28 6 55 14 82 22 17 5 33 9 51 12 4 0 8 1 11 4l-4 5-7 4c15 11 30 24 41 39 4 6 8 12 10 19 1 3-1 4-3 6l-18 7c-18 7-38 5-57 1 2 4 3 7 6 9 1 2 3 3 2 6s-5 3-7 4c-14 3-30 1-44-2-22-6-44-14-65-24l-39-19-5-4 7-7-2-3-15 1-14 3 3-12c1-2-1-3-3-3l-5 4-13 13-3 5-5-1c-8-3-17-5-25-5-3 0-6 1-5 4 3 5 7 7 9 13 0 8-5 17-10 24-9 11-19 21-30 29l-22 14c-4 2-6 4-6 8l-1 30c0 3 0 7-3 9-14 14-27 32-32 51-4 14-4 27-3 41v27c-1 2-1 6-4 7l-7-2-19-7a85 85 0 0 1-38-40c-6-13-10-26-13-40a228 228 0 0 1 3-104 178 178 0 0 1 72-102c13-10 28-19 44-24l4-3a162 162 0 0 1 46-39c3-1 5-1 6 1Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  },
  variant01: (components, colors) => {
    var _a, _b;
    return `${(_b = (_a = components.head) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}<path d="M473 221a404 404 0 0 1 84 9c11 3 21 5 31 9l35 13c10 3 19 9 29 13l16 6 29 6c5 2 9 5 11 10 3 6 2 12 0 18l10 5c5 5 7 12 5 19-2 4-6 7-10 9a99 99 0 0 1-69 8l-44-10-62-17a239 239 0 0 0-163 3l-4 14c-4 16-7 32-8 48v17l-1 8c-3 7-9 14-13 21-12 18-23 37-32 56l-2 14v39c0 5 2 9-1 13-15-2-30-6-46-10-2 0-5 0-7-2l-7-9c-4-3-5-9-7-14-7-21-9-45-9-68 0-28 5-55 10-82 4-15 10-29 17-42 10-20 24-37 40-52 16-16 35-27 56-35a298 298 0 0 1 112-17ZM288 552c10 0 20 3 29 5 4 1 9 3 12 6 3 2 2 6-1 7-9 3-16 0-24-2-6-2-14-4-20-8-2-1-5-4-3-6s5-2 7-2ZM725 669c1 2 1 3-1 5l1-5Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`;
  }
};

// node_modules/@dicebear/lorelei/lib/components/hairAccessories.js
var hairAccessories = {
  flowers: (components, colors) => `<path d="M357 396c9-2 18 4 20 12 1 5 1 12-1 17-3 7-11 10-18 9-9 0-16-9-16-18 0-4 2-7 3-11 3-4 8-8 12-9Z" fill="${escape_exports.xml(`${colors.hairAccessories}`)}"/><path d="M358 405c7-2 12 3 13 9 2 8-5 15-13 14-7-2-11-10-8-17 2-3 5-5 8-6Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M326 398c-2-4-5-7-9-9-5-1-10 1-14 3-4 1-7 4-9 7-11-4-23 0-30 10-3-4-6-7-10-9-3-1-6 0-9 1l-4 1c-6 1-12 3-16 9-4 7-4 16 0 23 2 5 6 8 11 10-7 1-13 5-17 11l-2-1-9-3c-6 0-12 2-17 6-4 4-8 8-10 13-2 7-1 13 1 20-9 8-13 21-6 32 4 7 10 9 17 11 5 1 11 1 16-1 2 6 6 12 11 15 6 3 14 4 21 1 5-1 10-3 13-8 3-3 3-8 4-12 5-2 9-3 13-7 5-4 9-10 10-16s0-12-2-17c-3-6-9-10-15-12 1-5 2-9 1-14l6 2c2 6 4 11 8 15 7 5 15 7 23 6 6 0 11-4 14-9 2-3 3-7 3-11h1c7 1 14 1 19-4 7-6 9-18 6-27-3-8-9-11-17-14 2-7 2-15-2-22Zm-70 51 2-10-10 6 8 4Z" fill="${escape_exports.xml(`${colors.hairAccessories}`)}"/><path d="M236 409c3-2 7-2 10-2 7 2 12 9 11 16 0 6-3 11-8 14-9 5-22-2-22-13 0-6 4-13 9-15ZM309 398c5 0 10 3 12 8 4 6 3 14 1 22 6 2 10 6 12 12 3 5 1 12-3 16-5 4-11 5-17 4-2 7-7 13-14 16-5 1-11 0-15-4-5-4-7-10-8-16-4-1-7-1-10-4-5-4-5-12-2-17l8-6c-3-4-5-10-4-15s4-9 9-10c6-1 11 1 16 5 4-6 8-11 15-11ZM257 460c2 8 0 16-3 23 5 0 9 1 13 4 5 4 7 9 7 15 1 5-1 10-6 13-5 4-12 5-18 5 1 5 2 10-1 14-5 7-15 8-22 5-6-3-10-9-12-16-6 2-13 3-19 2-5-1-9-4-11-8-4-5-4-12 0-17l10-7c-4-7-7-17-4-25 1-5 6-9 12-8 6 0 12 3 17 7 3-7 8-14 16-16 8-3 18 0 21 9Z" fill="#fff"/>`
};

// node_modules/@dicebear/lorelei/lib/components/head.js
var head = {
  variant04: (components, colors) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    return `<path d="M495 231a231 231 0 0 1 219 204c1 10 2 21 0 30-1 4-1 7-4 8-3-10-3-19-4-29a220 220 0 0 0-239-205c-42 4-83 19-117 44l-17 13a221 221 0 0 0-78 164c0 23 7 43 15 64h17c3 1 4 4 2 6l-6 2c-15 1-31 7-42 17-8 9-14 19-16 31-3 15 0 32 8 45 9 15 24 27 40 33 14 5 29 7 43 5 4-1 8-2 11 0v3c-5 5-11 6-18 7-16 3-33-1-47-8a86 86 0 0 1-47-58c-4-18-1-37 9-53 8-12 20-21 34-26-7-14-10-28-12-43-2-18-2-35 0-53 1-13 4-25 8-38a227 227 0 0 1 99-122c41-28 92-43 142-41Z" fill="#000"/><path d="M535 244a220 220 0 0 1 171 200c1 10 1 19 4 29l-2 18v22c-3 4-4 9-4 14-2 8-2 15-2 23v65c0 21-3 42-11 61-4 13-10 24-18 35-10 12-21 22-34 31-11 9-24 17-37 24l-22 14-12 8 9-2c-3 11-3 24-4 36 0 8 1 16 7 22a235 235 0 0 0 81 45c6 7 11 16 13 25 1 9 0 18-4 27-6 10-14 18-23 24-13 10-28 17-43 22a417 417 0 0 1-217 11c-16-3-33-9-48-17-10-5-21-12-28-21-6-6-10-14-11-22-2-10 0-21 5-30 21-13 39-32 49-54 5-11 7-22 8-34 1-16 0-32-1-47-2-20-3-41-8-61 11 12 23 24 37 32 17 11 36 20 55 26 20 7 41 13 63 18l25 3c3 0 6 0 8-2 2-1 1-2 2-3l-17-2c-29-7-58-16-87-27-18-7-36-15-53-27-18-13-33-30-47-47l-11-16-1-1v-3c-3-2-7-1-11 0-14 2-29 0-43-5-16-6-31-18-40-33-8-13-11-30-8-45 2-12 8-22 16-31 11-10 27-16 42-17l6-2c2-2 1-5-2-6h-17c-8-21-15-41-15-64-1-14 2-27 5-41a221 221 0 0 1 73-123l17-13a230 230 0 0 1 185-39Z" fill="${escape_exports.xml(`${colors.skin}`)}"/><path d="M708 513c3 3 2 7 3 12v29c0 26 2 54 0 80-3 31-14 63-36 86-25 28-57 51-93 64l2 7v35c1 6 4 10 8 14l26 19 32 20 24 12c2 0 3 1 5 3l-19-5c-19-6-37-14-54-25-9-5-19-12-26-20-6-6-7-14-7-22 1-12 1-25 4-36l-9 2 12-8 22-14c13-7 26-15 37-24 13-9 24-19 34-31a178 178 0 0 0 29-96v-65c0-8 0-15 2-23 0-5 1-10 4-14ZM278 574c5 5 4 14 0 19l-3 7c1 3 5 5 7 6 6 3 12 7 19 9 0 4-3 5-7 5-6-1-13-3-18-6-7-3-13-8-13-16 0-6 5-9 6-14 2-4 0-7-1-11 4-1 7-2 10 1ZM328 667l11 16c14 17 29 34 47 47 17 12 35 20 53 27a714 714 0 0 0 104 29c-1 1 0 2-2 3-2 2-5 2-8 2l-25-3a478 478 0 0 1-118-44c-14-8-26-20-37-32 5 20 6 41 8 61 1 15 2 31 1 47-1 12-3 23-8 34-10 22-28 41-49 54l-14 8c2-4 6-6 9-9 13-11 24-25 34-39 6-10 12-21 14-33 4-19 3-39 3-58l-3-59 2-10c-10-11-19-26-22-41Z" fill="#000"/>${(_b = (_a = components.eyes) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}${(_d = (_c = components.eyebrows) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}${(_f = (_e = components.earrings) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}${(_h = (_g = components.freckles) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}${(_k = (_j = components.nose) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}${(_m = (_l = components.beard) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}${(_p = (_o = components.mouth) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}${(_r = (_q = components.glasses) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}`;
  },
  variant03: (components, colors) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    return `<path d="M495 234c28 1 56 6 84 15a201 201 0 0 1 100 65c19 25 31 55 35 86a361 361 0 0 1 2 101l-5 34-4 20c-1 2-1 2-3 2-2-4-2-8-2-12-1-15 1-29 2-44 1-24 3-48 1-72l-6-45c-7-28-20-54-40-75-18-18-40-33-63-43-22-9-44-15-67-19-18-3-36-4-54-4a277 277 0 0 0-128 29c-13 9-25 20-35 32a276 276 0 0 0-55 139c-1 24 0 47 8 70l7 15 12 1 1 3c-3 2-7 2-11 3-10 2-20 6-29 12-7 5-14 11-18 19-5 10-3 22-1 33 5 19 17 37 33 49 11 9 25 14 39 16 10 2 20 0 30-1 5 4 8 12 11 17l18 27a136 136 0 0 0 66 50c22 9 45 14 68 19l41 8 17 5v4h-12a535 535 0 0 1-67-8 255 255 0 0 1-84-33c-11-7-21-16-29-27a214 214 0 0 1-16 123c-15 27-40 48-70 57-3 1-7 2-10 1-2 0-2-1-2-3 1-3 4-5 6-6 12-8 26-14 38-23 13-11 24-23 31-38 6-15 10-32 12-49 2-13 3-26 2-40l-4-38-18-36-19 4a88 88 0 0 1-75-38 93 93 0 0 1-20-58c0-9 3-18 8-25s12-13 19-17c5-4 12-6 18-8l-9-24c-5-22-5-45-2-67a292 292 0 0 1 63-149c9-10 18-19 29-26 7-4 14-5 20-9 43-19 90-25 137-22Z" fill="#000"/><path d="M475 243a276 276 0 0 1 121 23c23 10 45 25 63 43 20 21 33 47 40 75l6 45c2 24 0 48-1 72-1 15-3 29-2 44 0 4 0 8 2 12l-1 20c-2 5-2 10-2 16-2 24-2 49-6 74-1 12-3 25-8 36-3 9-8 17-15 24-12 13-27 24-43 33-19 11-39 16-58 24-5 2-10 4-13 8 8 1 15 0 23-2-5 12-6 24-6 36 0 5-1 11 1 16 3 5 8 9 13 12l35 13c22 8 43 18 65 27 2 4 5 7 6 12 6 11 7 23 3 35-5 13-15 24-27 31-16 11-36 19-55 24a494 494 0 0 1-235-7c-20-7-40-14-58-24-14-8-29-18-40-31-6-8-11-19-12-29a122 122 0 0 0 86-107c4-24 4-49 0-73 8 11 18 20 29 27l27 14a331 331 0 0 0 124 27h12v-4l-17-5-41-8c-23-5-46-10-68-19-13-6-27-13-39-21-10-9-19-18-27-29l-18-27c-3-5-6-13-11-17-10 1-20 3-30 1-14-2-28-7-39-16a94 94 0 0 1-33-49c-2-11-4-23 1-33 4-8 11-14 18-19 9-6 19-10 29-12 4-1 8-1 11-3l-1-3-12-1-7-15c-8-23-9-46-7-70a276 276 0 0 1 54-139c10-12 22-23 35-32a277 277 0 0 1 128-30Z" fill="${escape_exports.xml(`${colors.skin}`)}"/><path d="M260 571c4 0 7 0 11 2 5 1 11 4 14 8 2 3 2 7 0 10-5 6-12 10-16 16 6 4 14 6 21 9 4 1 8 3 11 6l1 3-8-2-24-7c-4-1-8-3-9-7-1-3 1-7 3-10l15-13c-4-7-15-8-19-15ZM703 577l2 3 2 16a483 483 0 0 1-2 89c-2 11-5 23-10 33a198 198 0 0 1-106 71c-1 14-3 31-2 47l5 5c8 6 18 9 27 12a451 451 0 0 1 68 28c7 4 13 9 18 15-5 1-10-1-16-2-22-9-43-19-65-27l-35-13c-5-3-10-7-13-12-2-5-1-11-1-16 0-12 1-24 6-36-8 2-15 3-23 2 3-4 8-6 13-8 19-8 39-13 58-24 16-9 31-20 43-33 7-7 12-15 15-24 5-11 7-24 8-36 4-25 4-50 6-74 0-6 0-11 2-16Z" fill="#000"/>${(_b = (_a = components.eyes) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}${(_d = (_c = components.eyebrows) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}${(_f = (_e = components.earrings) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}${(_h = (_g = components.freckles) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}${(_k = (_j = components.nose) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}${(_m = (_l = components.beard) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}${(_p = (_o = components.mouth) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}${(_r = (_q = components.glasses) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}`;
  },
  variant02: (components, colors) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    return `<path d="M486 236c57-2 115 18 159 56a209 209 0 0 1 73 190c-1 4-1 8-4 12l-1-3v-33a215 215 0 0 0-172-206 235 235 0 0 0-270 153c-12 37-14 78-6 116 6-2 12-2 17-2 2 1 5 1 6 3s0 3-1 4l-12 4c-14 3-27 8-37 18a63 63 0 0 0-22 45c0 12 3 24 8 35 8 13 19 24 33 31 18 10 41 13 62 7 2-1 4-2 6-1s3 4 4 6l15 30a215 215 0 0 0 72 63c28 15 59 21 90 26 3 1 8 1 10 4 1 2 0 3-2 4l-11 1a231 231 0 0 1-147-62c5 18 8 36 8 54 0 12-2 23-6 34-5 10-11 18-19 26a196 196 0 0 1-60 43c-1-1 1-2 2-3l17-14c13-12 25-23 35-38a93 93 0 0 0 17-65l-4-39-2-10-12-17c-5-10-11-20-13-31a93 93 0 0 1-96-31 81 81 0 0 1-19-51c0-12 3-23 8-34 9-16 23-29 40-36-8-31-8-62-3-93 8-40 26-77 51-108 45-54 115-87 186-88Z" fill="#000"/><path d="M541 252a214 214 0 0 1 172 206v33c-1 5-2 10-1 15-2 2-3 3-3 5-3 18-1 37 1 55 4 29 6 59 2 88-3 28-13 56-30 79-16 21-38 34-62 43-15 6-30 9-45 13-11 2-22 4-32 8 1 2 4 1 6 2 12 1 24-1 36-2-5 8-8 17-9 26-2 10 2 19 9 26 6 7 15 11 24 14 5 2 11 3 17 3 7 9 13 18 14 30 2 12-1 24-8 34-9 14-22 23-37 30-18 9-38 15-57 18a352 352 0 0 1-192-23c-18-10-38-23-48-42-4-7-8-16-6-24 18-10 33-23 47-38 8-8 14-16 19-26 4-11 6-22 6-34 0-18-3-36-8-54a235 235 0 0 0 147 62l11-1c2-1 3-2 2-4-2-3-7-3-10-4-31-5-62-11-90-26-18-10-36-22-50-37-8-8-16-17-22-26l-15-30c-1-2-2-5-4-6s-4 0-6 1a82 82 0 0 1-95-38c-5-11-8-23-8-35 1-17 9-34 22-45 10-10 23-15 37-18l12-4c1-1 2-2 1-4s-4-2-6-3c-5 0-11 0-17 2-8-38-6-79 6-116a236 236 0 0 1 270-153Z" fill="${escape_exports.xml(`${colors.skin}`)}"/><path d="m712 506 3 3 1 13 3 45c3 20 5 40 5 60 0 16-1 32-5 47-6 28-20 56-40 76a174 174 0 0 1-88 46c-1 9-4 16-4 25-1 6 2 10 5 15 8 8 18 14 28 19l18 9c-3 3-8 1-12 2-6 0-12-1-17-3-9-3-18-7-24-14-7-7-11-16-9-26 1-9 4-18 9-26-12 1-24 3-36 2-2-1-5 0-6-2 10-4 21-6 32-8 15-4 30-7 45-13 24-9 46-22 62-43 17-23 27-51 30-79 4-29 2-59-2-88-2-18-4-37-1-55 0-2 1-3 3-5ZM262 566c6 0 12 1 15 6 2 3 2 7 1 10-3 8-9 14-11 22-1 4 0 7 3 9 7 5 16 7 24 10l-2 2h-11c-6-1-12-2-17-5-5-4-9-11-7-18 2-9 9-15 12-23-7-4-14-2-20-8 3-4 8-6 13-5Z" fill="#000"/>${(_b = (_a = components.eyes) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}${(_d = (_c = components.eyebrows) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}${(_f = (_e = components.earrings) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}${(_h = (_g = components.freckles) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}${(_k = (_j = components.nose) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}${(_m = (_l = components.beard) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}${(_p = (_o = components.mouth) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}${(_r = (_q = components.glasses) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}`;
  },
  variant01: (components, colors) => {
    var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
    return `<path d="M528 244c41 6 80 22 113 47 28 21 50 49 65 81 13 28 20 60 19 91-1 15-3 30-8 44h-2l1-21c1-30-2-59-13-87-10-30-28-57-50-79-42-40-98-62-156-63a243 243 0 0 0-196 94 207 207 0 0 0-40 139l2 25c8 0 19 0 25 7l-3 3-17 1c-12 1-24 5-33 13a64 64 0 0 0-17 39c-5 32 12 65 39 83 16 10 36 15 55 9 4-2 9-5 14-3 3 1 4 4 5 7a251 251 0 0 0 90 100c8 7 18 13 28 18 18 8 38 14 57 19l32 8c5 1 9 1 13 3l-4 1c-25 2-48-3-72-10-12-3-23-7-34-12a306 306 0 0 1-84-63l2 28c1 17 0 35-6 52-4 12-11 24-19 34-10 10-22 19-34 26-10 7-21 14-32 18l-16 5 9-9 31-20 22-17a95 95 0 0 0 32-56c2-14 2-28 2-43v-27c-10-14-22-29-27-46-17 8-38 7-55-1-17-7-32-19-43-33-12-17-19-36-21-56s2-40 15-56c9-10 22-18 35-21-4-14-6-29-6-44a234 234 0 0 1 83-173 249 249 0 0 1 199-55Z" fill="#000"/><path d="M653 320c22 22 40 49 50 79 11 28 14 57 13 87l-1 21-5 15-2 13 2 56c0 21 1 42-1 63l-3 47c-2 16-7 31-14 45-11 18-26 33-44 44-13 8-27 12-41 16l-38 11-17 3c0 1 1 2 3 2 8 5 17 5 26 4-3 7-4 14-2 22 3 7 11 11 17 14 12 6 24 7 36 9 7 6 14 14 16 24 2 8 2 16-2 23-5 10-14 18-24 23-13 8-27 14-42 18a468 468 0 0 1-222-1c-17-4-33-9-48-17-12-6-23-13-32-22-5-7-9-14-10-23 11-4 22-11 32-18 12-7 24-16 34-26 8-10 15-22 19-34 6-17 7-35 6-52l-2-28 22 23c19 15 40 30 62 40 11 5 22 9 34 12 24 7 47 12 72 10l4-1c-4-2-8-2-13-3l-32-8c-19-5-39-11-57-19l-29-17c-11-9-23-17-33-27a251 251 0 0 1-56-74c-1-3-2-6-5-7-5-2-10 1-14 3-19 6-39 1-55-9a88 88 0 0 1-39-83c1-14 7-28 17-39 9-8 21-12 33-13l17-1 3-3c-6-7-17-7-25-7l-2-25a207 207 0 0 1 40-139 243 243 0 0 1 196-94c58 1 114 23 156 63Z" fill="${escape_exports.xml(`${colors.skin}`)}"/><path d="M710 522c3 0 3 4 4 6 3 11 4 23 5 34l2 21c1 22 2 43 1 65-1 21-1 44-5 65a136 136 0 0 1-80 99c-15 7-31 11-48 13v15c1 3 3 4 5 6 12 6 23 8 36 11 12 3 24 5 36 11-3 3-7 4-11 4-7 1-15-1-23-1-12-2-24-3-36-9-6-3-14-7-17-14-2-8-1-15 2-22-9 1-18 1-26-4-2 0-3-1-3-2l17-3 38-11c14-4 28-8 41-16 18-11 33-26 44-44 7-14 12-29 14-45l3-47c2-21 1-42 1-63l-2-56 2-13ZM252 549c8 0 17 1 23 7 5 4 10 9 12 15 1 3 0 6-2 8l-13 8c-7 6-7 19 0 25 6 5 14 8 21 11 2 0 5 1 6 3-1 2-3 3-5 3-10 0-20-3-28-9-5-3-8-8-9-13-2-8-2-17 4-24 4-6 11-9 18-12-4-5-7-11-14-13-7-3-15-3-22-5l9-4Z" fill="#000"/>${(_b = (_a = components.eyes) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}${(_d = (_c = components.eyebrows) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}${(_f = (_e = components.earrings) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}${(_h = (_g = components.freckles) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}${(_k = (_j = components.nose) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}${(_m = (_l = components.beard) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}${(_p = (_o = components.mouth) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}${(_r = (_q = components.glasses) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}`;
  }
};

// node_modules/@dicebear/lorelei/lib/components/eyes.js
var eyes = {
  variant24: (components, colors) => `<path d="M679 466c8 3 13 11 15 19 1 5 2 11 1 17 0 3-1 7-4 9-4 2-8 1-10-3-3-4-2-10-3-15s-4-11-9-13c-8-2-13 1-19 5 4 8 4 16 3 24 0 8-1 15-4 23l-4 9c-1 4-4 7-8 8s-8-2-10-5c-3-4-5-9-5-14-2 4-3 9-6 12-3-2-3-7-4-10 0-13 6-27 13-38s17-22 29-27c8-4 17-5 25-1ZM482 474c18 8 33 24 39 44 2 6 4 13 2 19-1 2-2 3-4 2-3-3-5-8-7-12-8-14-18-28-33-36-10-6-22-8-34-5l5 10c3 6 3 12 3 18 0 8-1 15-3 23-2 6-6 12-10 17-3 3-6 5-10 5-5 0-9-2-12-6-5-8-6-18-6-27 0-7 2-14 4-21l-6 8c-3 4-10 4-13 0-3-3-3-8-1-12 8-12 19-22 32-28 17-7 37-7 54 1Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant23: (components, colors) => `<path d="M665 473c7-1 15-1 22 3 6 4 10 9 11 16l17 3c-4 4-11 6-17 6-5 0-11-1-15-4l-10-8c-6-3-11-2-17 0 3 3 6 6 7 10 4 12 3 25-2 36l10-5c1 6-1 10-5 13-8 9-21 10-33 10-4-1-10-3-12-7-3-4-1-8-3-12s-1-9 0-13a70 70 0 0 1 47-48ZM457 484c27 1 52 18 64 42 2 2 3 6 1 9-3 0-5-4-7-6-6-10-14-18-23-24-10-6-21-8-32-8 6 10 9 22 8 33-1 9-5 19-12 25l9 4c-6 3-12 3-18 2-11-3-21-8-30-15-9-6-16-15-19-25-14 0-29-2-43-8 3-2 5-2 8-2l28-4c4-1 8-1 11-4 15-13 35-20 55-19Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant22: (components, colors) => `<path d="M685 500c2 0 5 0 6 2s-1 4-3 5l-19 10 11-1c4-1 7 0 10 3s3 7 1 10c-1 3-4 5-8 5-16 0-32 3-47 7-4 2-7 2-11 0-4-3-5-9-2-13 3-3 7-3 11-6 12-7 25-11 37-17l14-5ZM428 501c20 1 38 8 57 14l30 11c6 1 11 1 15 6 3 5 0 11-5 12-8 2-18-1-27-2-27-2-53-9-79-13-8-1-16-1-23-5-1-1-4-2-3-4 2-4 6-7 10-9 7-2 15 0 22 1 12 1 23 4 34 6l-25-8-15-4v-4l9-1Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant21: (components, colors) => `<path d="M683 467c8 6 11 15 12 25 1 5 1 12-2 16-2 5-10 5-12 0-3-4-2-10-3-14-1-5-3-11-7-14-4-2-8-1-11 0 9 13 9 30 4 45-2 6-5 12-9 17-4 3-8 6-12 7-4 2-10 1-14-2-5-5-7-11-7-17-1 4-2 9-6 12-2-2-3-3-3-6-1-7 0-14 2-20 4-14 11-26 20-36 7-7 15-13 25-16 8-2 16-1 23 3ZM479 473c18 7 33 21 40 40 3 7 5 15 4 22 0 2-1 5-3 4-3-2-5-6-6-9-5-9-10-17-17-25-8-9-18-16-29-19 6 10 8 22 8 34-1 11-5 22-12 30-5 6-12 11-20 10-6 0-11-1-15-5-9-7-13-17-15-28-1-8 0-15 2-22l-7 8c-3 4-10 4-13 0s-2-9 1-12c9-15 24-27 41-31 13-3 28-2 41 3Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant20: (components, colors) => `<path d="M490 492c7 3 13 8 19 13 6 6 12 13 13 22 0 2 1 5-2 6l-4-8c2 9-3 20-12 24-6 3-13 4-19 3-9-1-17-6-23-13-4-6-6-14-4-21 1-8 5-15 11-19a90 90 0 0 0-55 14c-5 3-10 7-13 12-2 3-5 5-9 5-6 0-10-7-8-12l8-11c12-10 26-18 41-22 19-6 40-2 57 7ZM681 484c6 2 14 4 17 9 4 6 1 13-6 14 2 8 2 17-3 24-7 9-23 11-31 3-5-6-9-14-8-22 1-4 3-7 6-11-12 3-21 11-28 20-4 5-6 10-9 16l-5 1 1-6a90 90 0 0 1 39-43c8-5 17-7 27-5Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant19: (components, colors) => `<path d="M623 498c2-1 5 2 6 3 8 8 19 13 30 13 5 0 11-1 16-3 2-2 4-5 7-6s7 0 9 2c4 3 4 10 0 13-5 7-14 10-22 11-10 1-21-2-30-8-8-4-14-10-17-18-1-3-2-6 1-7ZM530 500l3-1c3 2 1 5 0 7a97 97 0 0 1-50 38c-24 8-52 4-72-12-2-3-4-6-3-10s4-7 8-7c3 0 6 2 8 4 8 5 16 9 25 10 12 2 23 0 34-3 13-4 25-12 36-20 4-2 7-5 11-6Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant18: (components, colors) => `<path d="M455 468c14 0 27 5 38 13 15 10 26 25 30 43v14c-1 1-2 2-4 1-3-3-5-8-7-12-8-14-18-28-32-36-10-6-22-8-33-6 7 12 11 26 11 40 0 9-4 16-8 24-2 2-5 1-7 1-7 0-13-2-20-4-3-2-8-4-10-8l-1-14 4-19-6 8c-3 4-10 4-13 0-3-3-3-8-1-12 6-8 13-16 22-22 11-8 24-11 37-11ZM684 488c2 1 3 3 0 4l-15 8c5 0 10-1 15 2 3 1 6 5 6 9-4 4-9 7-15 7-15 0-30 3-44 10-3 1-8 2-11-1-4-3-4-9-2-12 2-4 5-6 8-8l45-17c4-1 9-3 13-2Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant17: (components, colors) => `<path d="M668 488c8 0 16 4 22 10 2 3 5 8 4 12 0 3-4 5-4 8-2 8-9 14-16 18-4 2-11 2-14-2-3-3-3-8-4-12 0-8 3-17 6-24-4 0-8 2-11 5-11 6-19 17-24 28-2 3-3 8-6 10-1 1-3 1-4-1v-9c4-13 12-25 22-34 9-6 19-9 29-9ZM444 498c20-1 43 2 60 13 9 5 17 13 20 23 2 4 0 7-2 11-2 3-7 5-11 7-12 3-24 1-36-1-5-1-11-2-14-6-4-5-3-11-1-17 1-7 3-14 9-20h-23c-17 2-33 9-47 20-2 2-5 4-8 3-5 0-8-5-7-9s4-6 7-8c16-10 35-14 53-16Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant16: (components, colors) => `<path d="M473 484c4-2 10-1 13 3 5 4 8 11 8 17 2 10 0 21-4 30-3 6-6 12-13 14-6 2-14-1-17-7-5-6-6-15-6-22 1-8 2-16 6-24 3-5 7-9 13-11ZM643 491c4-2 9-2 13 2 5 4 7 12 7 18 1 9-1 18-5 25-2 5-6 8-11 10-5 1-11-1-14-5-3-3-5-7-6-12-1-9 1-18 4-26 3-5 6-10 12-12Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant15: (components, colors) => `<path d="M681 473c6 2 13 7 15 14 2 4 1 9-3 12-5 2-10 0-12-4-3-3-7-7-12-8-4-1-9 0-13 2l4 5c4 6 5 14 5 21s-2 14-4 20c3-1 6-4 10-4 0 4 0 7-2 10-5 6-13 10-21 11s-17 2-24-3c-5-3-5-8-5-13l-2-6c0-10 4-19 9-27 7-11 17-20 29-26 8-4 17-6 26-4ZM473 519c14 2 28 6 42 11 3 1 6 1 8 4 4 3 4 9 0 12-3 2-7 2-11 2h-45c-13 0-28 1-41-1l-7-3-14 2c-2 0-5 0-6-2-3-2-2-6 0-8s6-3 9-4c9-2 18-4 27-4l9-1-16-1c-6-1-13 0-19-2-2 0-3-1-3-3s2-2 3-3l15-2c16-1 33 0 49 3Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant14: (components, colors) => `<path d="M686 474c5 2 10 7 12 12 3 8 3 17 1 25-1 4-4 8-9 8s-9-5-8-10c0-8 3-15 1-23l-5-4c-6 0-12 3-17 5 2 3 4 5 4 8 2 7 1 14 0 21-1 8-4 14-9 20-3 2-7 6-11 7-5 1-10-1-12-5-4-5-4-11-3-16l-6 8c-1 2-2 3-4 3-1-2 0-6 1-8a95 95 0 0 1 44-49c6-3 14-4 21-2ZM470 481c18 6 35 17 46 33 3 4 6 9 7 14 1 3 1 5-1 6-3 1-6-3-8-5-3 6-2 13-6 18-3 4-7 8-11 10-6 3-13 3-19 1s-10-8-14-13c-5-10-5-20-4-30 1-8 4-15 9-21-14-5-29-8-42-2-10 4-16 11-19 21-1 5 0 11-3 15-3 3-9 3-12 0s-4-7-3-11c1-12 7-22 16-30 6-4 12-7 19-9 15-4 31-3 45 3Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant13: (components, colors) => `<path d="M642 509c6-1 10 2 13 7 3 7 3 17-1 24-3 5-10 8-16 5-5-3-6-8-7-13-1-4 0-10 2-14s5-8 9-9ZM494 514c6-3 11-1 15 3 5 6 6 15 2 22-2 5-8 11-14 11-5 0-9-4-12-8-3-7-2-14 1-21 2-3 5-6 8-7Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant12: (components, colors) => `<path d="M479 474c8 3 15 6 19 13h-5c-13-2-25-8-38-9-11-2-22-2-33 0 1-4 6-6 10-7 15-4 32-3 47 3ZM675 476l1 1-18 2c-9 1-17 5-26 8l-6 3c0-3 3-5 5-7l15-8c9-4 19-3 29 1ZM680 485c6 1 12 3 16 8 3 3 5 9 2 13s-8 5-12 2c-3-3-3-6-3-9-8-5-16-4-25-1 2 2 5 3 6 6 4 5 4 11 2 17-5 8-15 14-25 13-7-2-12-8-13-15l-8 10-4 5c-3-3-2-6-1-10 5-12 15-21 26-28 11-8 25-13 39-11ZM446 488c24 2 47 11 66 26 4 3 9 8 10 13 1 3-1 6-4 6l-6-5c-3-4-8-6-12-9 1 8 0 15-5 20-3 5-8 7-13 7-8 1-16-2-22-8-9-10-8-26 1-36-10-2-19-3-28-2-6 1-12 4-16 8-2 2-1 4-2 6-1 4-5 7-9 6-4 0-8-3-9-7-1-5 1-11 5-14 5-5 13-7 19-9 9-1 17-3 25-2Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant11: (components, colors) => `<path d="m661 483 13 7 10 10c5 3 11 2 17 2-3 6-10 6-16 6-11 1-20-4-30-4l6 5c4 4 5 11 5 16-1 4-2 8-5 11-6 9-21 10-27 1-5-6-5-13-1-20-6 6-11 11-15 18-2 1-5 5-7 2-2-4 0-9 2-14 3-7 7-15 13-21 7-7 14-13 24-15l-4-2c4-3 10-3 15-2ZM453 487l-6 5c-6 3-11 7-15 11 8-3 15-6 23-7 13-3 26-1 37 5 9 3 16 8 22 15 5 6 9 13 9 21 0 2-1 4-4 4l-7-7-9-6c0 5-2 11-5 15-4 8-13 12-22 10-9-1-16-9-17-18-2-8 1-16 6-22-13 0-22 5-32 11-10 5-20 5-31 4-5 0-9-1-13-3l-2-2c7-1 15-2 21-5l5-4c6-16 24-26 40-27Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant10: (components, colors) => `<path d="M681 473c6 2 12 7 15 13 2 3 2 6 0 9-2 4-8 6-12 3-4-2-6-6-9-9-7-3-13-2-19 0 3 3 6 6 7 10 4 12 3 25-2 36l10-5c0 4 0 7-2 11-5 6-13 10-20 11-9 1-17 2-25-2-4-3-5-7-5-11l-2-10c0-7 3-13 6-19 7-14 18-26 31-33 8-4 18-6 27-4ZM456 484c27 1 53 17 65 41 2 3 3 6 1 10-3-1-4-3-6-6-6-9-13-17-22-23-10-6-22-9-34-9 6 10 9 21 8 32-1 9-4 19-12 26 4 1 7 2 9 4-6 3-13 3-20 1-9-2-17-6-25-11-8-6-16-13-20-23l-4-8c-2-4-1-8 2-11l10-9c14-10 31-15 48-14Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant09: (components, colors) => `<path d="M670 463c7 1 14 4 18 10 6 7 7 15 8 24 0 4-1 9-3 12-3 4-9 4-12 0-2-3-2-8-3-12 0-7-3-15-10-18 10 15 11 33 7 50-2 9-6 16-13 22-4 4-11 6-17 4-6-1-10-6-13-11-4-8-6-16-6-25l-5 14c-1 3-2 6-5 9-3-3-3-6-4-10a83 83 0 0 1 34-61c7-5 15-8 24-8ZM455 468c14 0 29 5 40 14 14 10 24 25 28 42v14c-1 1-2 2-4 1a163 163 0 0 0-17-27c1 14-2 28-11 39-6 8-15 14-26 15-11 0-21-7-27-16-8-12-9-27-6-41 2-9 7-17 13-23l-13 5c-6 5-13 9-18 16l-5 6c-3 4-9 4-12 0-3-3-3-8-1-12 6-8 13-16 22-22 11-8 24-11 37-11Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/><path d="M659 498c1 7-1 13-3 20l-5 9c-1 2-4 2-5 1l-4-7c-3-6-5-13-4-19 0-3 2-4 5-4 3 1 4 3 5 5 1-2 2-6 4-7 2-2 6-1 7 2ZM475 500c4 0 6 3 7 6 1 8-2 14-4 22 0 4-2 8-6 11-2 1-4 0-5-2l-10-15-3-8c-1-4-1-8 2-12 2-2 5-2 8 0l5 6c1-4 2-7 6-8Z" fill="#fff"/>`,
  variant08: (components, colors) => `<path d="M683 485c4 0 8 0 10 3 4 3 4 10-1 13-3 2-6 2-10 2l-18 4c0 7-1 15-4 22-2 5-6 9-10 12-6 3-13 1-17-4l-3-8c-3 3-5 6-9 8-3 1-4 0-4-3 1-6 4-11 8-15a91 91 0 0 1 42-32l16-2ZM441 499c11 0 21 2 31 4 14 4 28 8 40 18 3 3 8 6 9 10 0 2 0 3-2 3l-11-5c-10-5-22-8-34-10-2 9-4 18-10 26-4 4-9 6-15 6-8-1-16-5-21-11-5-7-6-14-7-23l-14 4c-3 1-6 2-9 1-5-1-7-6-6-11 1-4 5-6 9-7 12-5 27-6 40-5Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant07: (components, colors) => `<g fill="${escape_exports.xml(`${colors.eyes}`)}"><path d="M446 479c15-2 30 2 43 10 14 7 23 20 29 34 1 4 3 9 0 13-5-4-8-9-11-14-6-8-14-17-23-22-11-7-25-11-38-9-14 1-27 9-38 18l-12 11c-4-4-2-10 1-14 11-17 30-26 49-27ZM676 480c6 2 10 6 13 11 3 8 2 17-1 25-1 3-4 6-8 5s-5-5-4-9c0-6 2-14-2-18-2-3-7-4-10-4-8-1-17 3-24 7-12 7-21 17-28 28-1 2-2 6-4 6-3-2-1-8 0-11 4-13 14-24 26-31 6-5 13-8 21-10 7-2 14-2 21 1Z"/><path d="M644 506c6 0 10 5 12 11 2 9 0 17-4 25l30-10c-5 9-16 14-24 17-10 4-21 8-32 8-5 0-10 0-13-4 3-5 7-4 12-6-3-6-3-12-2-19 0-6 2-12 7-16 4-4 8-7 14-6ZM484 515c4-1 8 1 11 4 4 4 6 8 7 13 3 7 1 15 1 22h13c2 0 3 2 2 4-1 3-4 4-6 5-11 3-23 3-34 3-17 0-34-3-49-10-5-2-10-4-14-8l11 3c12 3 25 4 37 5-2-9-3-20 2-28 3-7 11-12 19-13Z"/></g>`,
  variant06: (components, colors) => `<path d="M681 473c6 2 11 6 14 12 2 2 3 6 2 9-2 4-7 6-11 5-5-1-6-6-11-9-6-4-12-4-19-2 3 2 6 4 7 8 4 7 4 17 2 25-2 6-5 12-11 15-6 2-13 0-16-5-5-6-6-15-5-23l-11 20c-1 3-1 6-4 8-2-7 0-13 2-19 6-17 19-31 34-40 8-4 18-6 27-4ZM445 484c31-4 63 14 76 42 2 2 3 6 1 9-3-1-5-4-7-7-5-8-11-14-19-20 1 5 2 10 1 16-1 8-5 17-12 21-6 4-13 3-18 0-7-5-10-12-11-20-1-9 1-20 7-28-19 2-37 8-52 20l-7 4c-4 1-7-1-8-4-2-3-1-8 2-10 13-13 29-21 47-23Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant05: (components, colors) => `<path d="M684 485c6 2 11 7 13 13s1 13-2 18c-4 8-12 14-20 18-11 7-24 10-37 8-6 0-12-2-17-6-3-3-6-7-5-12v-3c-1-6 2-13 6-17 8-11 21-18 34-20 9-2 19-2 28 1ZM490 495c7 3 14 7 20 12l5 6c2 1 5 2 6 5 6 7 5 18-2 24-5 5-12 8-19 9-17 4-34 3-50 0-11-3-22-7-32-13-6-4-11-8-13-14-2-5-2-11 1-15 3-6 10-10 16-13 22-8 46-10 68-1Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/><path d="M669 490c5 0 11 1 15 4 3 2 5 5 6 9 0 6-4 11-8 15-7 8-18 12-29 15 3-8 3-17 0-25-2-5-4-9-9-12 8-4 16-6 25-6ZM459 499c13 0 27 4 39 9 6 3 11 6 15 11l-1 12c-1 5-6 7-10 8-18 6-36 4-54 0 3-5 5-10 6-16 0-8-3-17-10-22l15-2Z" fill="#fff"/>`,
  variant04: (components, colors) => `<path d="M669 473c8-1 16 1 22 6 3 3 6 7 6 11 1 5-4 10-9 10-4-1-6-3-8-6l-10-7c9 16 4 38-10 49-7 6-18 8-25 1-6-5-8-12-8-20-2 5-5 9-6 14-1 2-1 4-3 4-2-5-1-11 1-17 6-16 17-30 32-38 5-4 11-6 18-7ZM457 484c27 1 53 18 64 42 2 2 4 6 1 9-3 0-5-4-7-6-4-8-10-14-17-19 2 11 2 21-4 31-5 8-16 13-25 12-7-2-14-5-19-11-6-6-8-16-8-24 0-7 3-13 6-18-14 3-28 9-39 18-3 1-5 3-8 3-4-1-6-4-6-8 0-3 2-6 4-8 8-6 16-12 26-16s21-6 32-5Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`,
  variant03: (components, colors) => `<path d="M681 495c3 0 7 0 10 2 2 1 2 2 1 4l-9 3-24 5c-1 6-1 13-4 19-2 5-6 9-11 9s-9-3-11-7c-3-5-5-11-6-18-4 0-9 1-12-1-1-3 3-4 5-4 12-5 26-7 39-9 7-2 15-2 22-3ZM496 502c5 0 11 0 16 3l3 3c-7 2-13 4-20 4-2 9-4 17-9 25-2 3-5 6-9 5-5-1-10-4-13-9-4-5-8-11-8-18l-56 2c-2-1-6 0-6-3 3-3 8-3 12-4l33-4c19-2 38-4 57-4Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/><path d="m650 510-6 17c-4-4-6-10-9-15l15-2ZM484 513l-6 18-4-2c-5-4-8-10-12-15l18-1h4Z" fill="#fff"/>`,
  variant02: (components, colors) => `<g fill="${escape_exports.xml(`${colors.eyes}`)}"><path d="M669 473c8-1 16 1 22 6 3 3 6 7 6 12s-5 9-10 8c-6-1-7-6-11-9-3-2-6-3-10-3 7 10 7 23 3 34-2 9-8 16-16 19-7 3-14 0-18-5-5-5-7-13-7-20l-7 15c-1 2 0 4-3 5-2-6-1-11 1-17 6-16 17-30 32-38 5-4 11-6 18-7ZM457 484c26 1 51 17 63 40 2 2 4 6 3 9 0 2-1 2-3 1-3-2-4-5-6-8l-12-13c2 11 0 23-7 32-6 7-16 11-25 10-13-2-25-13-27-26-3-10 0-21 6-30-14 3-27 9-39 18-2 1-2 4-1 6l8 11c11 10 24 17 37 21l11 4c-5 3-12 3-18 2-13-3-25-10-34-19-6-5-11-12-14-19-1-4-4-6-4-10 0-5 5-9 9-12 15-12 34-18 53-17Z"/><path d="M670 530c2 4 0 9-2 12-5 5-12 9-19 10-8 1-17 2-25-2-1-1-4-3-2-5h7c11 1 22-3 31-8l10-7Z"/></g>`,
  variant01: (components, colors) => `<path d="m693 510-2 7c-3 5-6 9-11 12s-11 4-17 5l-18 2c-5 0-8 3-10 6l-7 7c-2 1-5-1-4-3 1-8 7-14 11-20 3-3 7-7 12-7l30-5c5-1 10-4 16-4ZM388 514c12-1 21 3 32 4 15 2 30 4 45 4l24 2c8 1 17 0 24 4s12 10 16 16c1 2 2 4 0 7-1 1-3 0-4-1-4-2-7-6-11-7l-12-1-28-1-22-1c-10-1-20-1-30-5-7-2-12-6-19-9l-12-9c-2-1-3-1-3-3Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/eyebrows.js
var eyebrows = {
  variant13: (components, colors) => `<path d="m688 421 1 2-13 14c-7 6-14 10-22 14l-26 19-13 6-9 1-10 20-1 1-1-1c-2-5 0-13 1-19 2-6 2-12 8-16 3-3 7-3 10-5l31-20c8-6 16-11 25-13l19-3ZM371 430c9 0 19 0 28 2 9 1 17 4 26 6 5 2 10 1 15 2 8 0 15-1 23 2 8 2 16 3 23 6 12 3 24 5 35 11 0-2 0-4 2-6 2-1 5 0 6 2 5 7 8 17 11 25 1 4-2 9-6 9-5 1-8-4-12-6-5-2-7-7-12-9l-30-9-19-5-15-3-15-4-24-9-30-9-6-5Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant12: (components, colors) => `<path d="M658 387c7 1 14 2 20 5l6 5c-8 5-18 8-28 8h-17l-16 2c-6 1-10 7-13 12-6 11-8 25-10 37-4-3-3-8-3-12 0-14 2-29 10-41 4-6 10-13 17-14 11-3 23-3 34-2ZM533 426c6-1 12 0 17 3 2 0 2 1 2 3l-8 8c-3 3-8 4-12 6l-18 3-47 3c-14 1-28 1-41 4-14 4-26 10-37 18l-9 8c-1-2-1-4 1-6 3-6 9-12 14-17 16-12 35-19 55-22l69-7c5 0 9-3 14-4Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant11: (components, colors) => `<path d="M496 375c10 1 20 4 27 11 3 3 5 7 6 11-11-5-22-6-33-6-6 1-12 4-17 7-23 12-43 29-66 41l-20 14-11 11c-1-5 1-10 2-14 4-10 11-17 19-24l24-17c13-9 27-19 41-26 9-4 18-8 28-8ZM701 411c-6 3-11 3-17 4-5 1-10 3-14 6-9 7-17 15-24 24-9 10-17 18-29 24l-7 2c-2 1-4 0-6 2-4 5-4 13-9 17-2 0-2-2-2-3v-13c1-5 3-12 7-16s9-4 13-8l15-10 23-18c6-5 13-10 20-13 10-3 21-3 30 2Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant10: (components, colors) => `<path d="M524 402c7 3 12 9 15 16 4 6 6 12 4 19-1 2-2 5-4 3-3-2-5-6-6-9l-14 2-26 3-39 4c-12 1-24 0-36-1-3 0-7-1-9-3-3-2-2-7 1-8 9-3 20-2 30-4 7-1 14-4 20-6 9-3 17-7 26-9l20-5c5-1 12-4 18-2ZM631 404c11 0 19 6 30 8 6 2 14 1 20 5 2 1 3 4 2 7-2 2-5 2-8 2l-14 1-25 6-23 2-5 18-3 3-2-5c-1-10 0-21 5-30 2-4 4-9 8-12 4-4 10-6 15-5Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant09: (components, colors) => `<path d="M503 394c7 0 14 2 19 6 4 2 7 4 8 8 1 2 0 5-2 6-5 1-10-2-14-3l-9-1c-13-1-26 1-39 4a169 169 0 0 0-60 31c-4 2-9 5-14 4-3 0-3-4-2-7 1-6 7-11 12-16 10-9 23-15 35-20 20-9 44-14 66-12ZM659 396c7-2 14-1 20 3 4 3 8 6 9 11 1 3 1 6-2 7s-7 1-10-1c-5-3-9-6-15-6-5 0-10 1-14 3-8 4-16 11-20 19l-6 9h-3v-6c2-8 7-16 13-22 7-8 17-15 28-17Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant08: (components, colors) => `<path d="M492 386c7 0 13 0 19 2 8 2 15 5 18 13 4 7 4 14 2 22-1 4-4 7-9 8-8 3-17 1-26-1-7-1-15-3-22-6-6-3-12-8-13-14-2-6 2-13 7-16 7-6 16-7 24-8ZM658 388c5 1 9 4 11 9 2 3 1 8 0 11-1 4-5 8-8 10-5 5-11 6-18 8-5 1-12 3-18 1-2-1-6-4-7-7-3-11 3-25 14-30 8-4 17-4 26-2Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant07: (components, colors) => `<path d="M479 386c16 1 33 7 46 17 3 3 7 5 8 9 1 2-1 5-3 4-8-1-15-5-23-7-7-3-15-5-23-5-7-1-15 0-22 1-15 2-30 9-43 16l-21 9-1-1c1-4 3-9 6-12 6-10 17-16 27-21 15-7 32-11 49-10ZM673 390c5 2 11 5 15 10 4 4 5 9 4 15l-23-7c-7-2-13-1-20-2-7 0-15 1-21 5l-13 8h-3c-1-3 0-6 2-8 5-9 13-15 22-18 12-4 24-6 37-3Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant06: (components, colors) => `<path d="M494 368c5 0 9 3 11 7 8 8 15 18 20 28 2 5 4 10 3 15-1 2-2 4-4 3l-5-6c-4-8-10-15-16-22 0 4 1 10-1 13-1 4-4 6-8 6-5 0-10-4-14-7l-13-5c-2 1-4 3-6 2l-11-2-20-2-18 2c3-4 8-6 13-8 10-5 21-5 32-4 3 1 6-2 10-1 10 0 17 4 25 10l-4-19c-1-4 1-9 6-10ZM637 383c3 1 5 2 5 5 0 4-3 8-5 13 4-2 7-5 11-5 3 1 4 3 6 6 5-2 12-4 18-2 3 1 4 3 5 5-3 3-6 5-10 6-5 2-11 4-16 4-3 0-5-2-7-3l-10 6c-3 0-6-1-7-4l-1-8-8 15-4 6c-2 0-3 0-4-2-2-3 1-8 2-11 3-8 8-16 14-23 3-3 6-7 11-8Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant05: (components, colors) => `<path d="M467 377c15 1 32 5 44 15 4 3 8 7 9 11 1 3 1 5-2 6-3 0-6-3-8-5-11-8-24-13-38-13-8 0-15 2-23 4-15 3-29 11-38 23-3 3-5 7-10 8s-10-3-10-8c-1-4 2-8 4-11 12-15 30-25 49-29 7-2 15-2 23-1ZM672 387c5 2 10 7 13 11 3 3 5 7 5 11 0 6-6 10-12 8-5-2-6-7-10-11-4-3-9-7-13-8-12-4-24 1-32 9l-9 9c0-7 4-13 9-17 12-13 32-18 49-12Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant04: (components, colors) => `<g fill="${escape_exports.xml(`${colors.eyebrows}`)}"><path d="M675 381c5 0 8 4 9 8-11 3-23 8-34 13l-16 8c-7 4-14 7-22 9-5 1-9 0-13 3l-7 8c-3 3-4 7-6 12-1-1-3-2-3-4-2-5 0-11 2-16 2-6 3-12 8-17 3-4 5-8 9-10 4-3 10-4 14 0l1 6 25-14c11-4 21-8 33-6ZM481 383c14 2 32 1 44 7 9 4 13 11 18 19l-1 4c-4 3-9 4-14 2-4-2-6-6-9-8-2-2-5-2-8-3l-25-2c-12-1-24-6-36-7l-27-5-5-2c9-3 19-4 29-5 11 0 23-2 34 0Z"/><path d="M540 387c6-2 12-2 16 2 6 3 9 9 11 15 0-4 2-9 5-12 6 3 11 9 13 15 1 5 2 10 0 15s-9 8-13 5c-4-4-4-12-5-18-1 4-2 8-5 10s-7 1-9-2l-5-12-7-15-1-3Z"/></g>`,
  variant03: (components, colors) => `<path d="M480 404c10 1 19 0 29 3 9 3 18 10 22 19 4 6 2 16-6 19-6 4-15 3-23 2-20-3-40-9-60-14l-20-4-10-2-4-4c2-4 6-6 10-7l20-7 18-3 24-2ZM656 410c8 1 15 4 22 7l9 4c2 2 3 6 1 8l-10 4c-17 4-33 11-51 12l-9 1c-3 0-6-2-8-4-3-2-4-5-4-9 0-7 2-15 8-20 4-3 11-4 16-5 8 0 17 0 26 2Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant02: (components, colors) => `<path d="M505 385c8 1 16 2 23 6 5 4 8 9 10 14l-2 2c-2 1-4-1-6-2-9-6-21-7-32-7-9 0-18 2-27 6-8 3-17 5-24 9l-19 7c-13 5-27 5-40 10-7 3-12 9-18 13l-9 9c1-8 5-16 10-22l13-13c7-6 17-9 26-11 10-2 19-6 29-9l19-5c8-2 15-5 23-6l24-1ZM671 399c7 1 14 4 22 4v3c-7 6-15 9-24 10-12 2-26-1-37 3l-5 3c-9 10-14 22-20 34-2-7 3-15 5-22s7-12 9-19c4-9 14-16 24-16h26Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`,
  variant01: (components, colors) => `<path d="M533 358c6 2 9 8 10 14 0 8-3 16-7 22-3 3-7 4-10 1-4-3-2-10-2-15l-13 10c-6 4-13 7-20 9-9 4-19 5-30 8l-25 8c-8 3-15 8-22 12l-25 17c-5 3-8 7-11 12-2-4-1-8 1-11a401 401 0 0 1 35-29c16-13 36-21 55-28l28-11c8-4 14-11 21-16 5-2 10-4 15-3ZM626 376l6 7c17 7 33 7 49 16 4 2 7 6 9 10s1 8-2 12l-16-6c-12-6-24-7-36-11-7-3-14-4-19-10-4 8-4 17-8 26-1 1-1 4-4 3l-1-8 2-11c1-8 4-16 7-23 2-6 8-8 13-5Z" fill="${escape_exports.xml(`${colors.eyebrows}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/earrings.js
var earrings = {
  variant01: (components, colors) => `<path d="M216 569c5 0 10-1 14 2 3 2 5 5 4 9-2 4-6 7-11 7h-16c-5-1-9-3-11-7-1-4 2-7 5-9 5-2 10-1 15-2ZM229 592c3 1 7 3 7 7 0 3-1 6-4 7-5 4-11 4-17 6-5 1-10 2-14-1s-3-9 0-12c4-4 8-4 13-5s10-3 15-2ZM301 644h8c3 1 6 4 6 8 0 5-4 9-9 10-5 2-9-2-11-6-1-5 1-11 6-12Z" fill="${escape_exports.xml(`${colors.earrings}`)}"/>`,
  variant02: (components, colors) => `<path d="M293 643c3-2 7-1 9 1 3 2 4 6 3 10-2 4-7 7-12 5-3-1-5-5-4-8 0-4 1-7 4-8Z" fill="${escape_exports.xml(`${colors.earrings}`)}"/>`,
  variant03: (components, colors) => `<path d="M296 658c3 2 5 6 5 9 2 8 1 17 0 25-2 6-3 14-9 17-6 2-11-1-13-6-3-8-1-18 0-26 1-5 2-12 5-16s8-5 12-3Z" fill="${escape_exports.xml(`${colors.earrings}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/freckles.js
var freckles = {
  variant01: (components, colors) => `<path d="M676 575c3-2 7 0 7 4 0 3-3 4-6 4-3-1-4-6-1-8ZM366 583c2-1 5 0 7 1 2 3 2 7 0 10-3 2-6 2-9 0-3-3-2-9 2-11ZM624 584c1-1 4-1 5 1 0 2 0 4-2 4-3 1-5-3-3-5ZM649 584c5-2 10 3 8 7s-7 6-10 3-2-8 2-10ZM475 586c2-1 6 1 5 3 1 2-1 4-4 4-3-1-3-5-1-7ZM691 587c3-2 7 0 7 3 1 3-3 5-6 4-2-1-2-5-1-7ZM412 587c5 0 8 6 6 10-1 2-4 3-6 4-2-1-5-2-6-4-2-4 2-10 6-10ZM339 595c4-1 7 1 7 5-1 4-5 5-8 3-2-2-2-6 1-8ZM670 600c4-2 8 1 8 5s-5 7-8 4c-3-2-3-7 0-9ZM450 604c3 0 3 2 5 4l-2 3c-3 3-7 1-8-2 0-3 2-6 5-5ZM384 617c4 0 7 2 8 6 0 4-3 8-7 8-3 0-6-2-7-5-1-4 2-9 6-9Z" fill="${escape_exports.xml(`${colors.freckles}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/nose.js
var nose = {
  variant01: (components, colors) => `<path d="M597 505h1l3 15 3 26 8 13 6 12c2 5 2 10 5 14 3 5 5 10 5 16 0 9-6 17-14 20l-19 8c-5 3-9 5-15 5-5 0-11 0-13-5-2-2 0-4 2-5l12-3 16-5 13-5c6-2 9-8 7-14l-5-8-7-17-7-19c-4-8-6-17-5-26 0-7 1-15 4-22Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`,
  variant02: (components, colors) => `<path d="M603 613v1c-4 8-11 15-20 18-3 1-7 1-9-1v-4c7-5 16-9 24-12l5-2Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`,
  variant03: (components, colors) => `<path d="M607 606c0 3-2 6-4 9-4 6-11 10-18 12-5 1-9-2-13 0-4 0-8 1-12-1-2-1-2-4 0-6 3-4 8-7 12-7 4-1 7-1 10 2l1 7c5-2 7-5 11-8l13-8Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`,
  variant04: (components, colors) => `<path d="M594 572a37 37 0 0 1 19 29c0 9-5 18-13 22l-17 7c-4 1-6 2-9 0-2-3-1-4 1-6 6-5 15-7 21-12 3-2 5-5 5-9 0-10-5-17-7-26v-5Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`,
  variant05: (components, colors) => `<path d="m591 528 2 2 7 22c4 8 10 15 15 23 4 6 6 13 5 20-1 6-4 12-9 16-7 7-16 12-25 16-5 3-11 4-17 2l5-4c11-9 25-14 36-24 2-2 4-6 4-9-1-7-5-11-8-16-5-9-10-16-13-25-2-7-4-16-2-23Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`,
  variant06: (components, colors) => `<path d="M609 602c1 9-4 16-9 23-4 3-9 6-15 6s-13-3-19-5c-4-2-8-3-11-6l5-4c9-1 17 3 25 4 4 0 7-3 9-6 5-5 9-10 15-12Z" fill="${escape_exports.xml(`${colors.nose}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/beard.js
var beard = {
  variant01: (components, colors) => `<path d="M719 585c9 0 17 4 22 11a29 29 0 0 1-6 41c8 2 16 7 22 13 9 11 16 26 15 41-1 8-4 15-8 21-8 13-21 22-35 28l8 9c3 7 4 14 4 22-1 12-6 24-15 33a62 62 0 0 1-38 17c-10 1-21 1-31-2-1 7-3 15-6 22a58 58 0 0 1-70 26c-12-5-22-14-28-24-15 9-31 12-48 12-14 1-31 0-43-7-8-3-13-9-18-15-3-3-5-6-6-11-11 9-26 11-39 9-10-3-19-8-24-17-5-6-6-15-6-23h-14c-8-1-16-5-23-10-11-10-20-23-26-37-2-6-4-12-4-19 0-11 4-22 11-31-3-7-4-14-2-21 3-12 12-22 22-28 9-6 20-8 31-7 2-6 5-10 10-14 11-10 25-16 40-16 10 0 19 1 27 5 4-6 9-9 15-11 11-5 23-4 34 1 19 7 34 18 52 25 5 4 12 3 19 4s14 0 21-1c3-1 7-1 9-3l19-10 20-15c8-5 18-10 28-9 4 1 7 3 9 6a92 92 0 0 1 52-15Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`,
  variant02: (components, colors) => `<path d="M714 580a143 143 0 0 1 12 75l15-2c4-1 7 1 7 5l-3 6-25 26 21 2c11-1 22-1 33 1 3 0 6 1 9 4 2 3 2 7-1 10-2 5-7 8-11 11-11 7-23 13-34 21 7 4 15 6 23 8 3 1 6 2 8 5 3 3 2 8 0 12l-14 10c-10 6-21 11-32 15-9 3-19 4-28 6 2 5 5 10 9 14l13 11c2 4 3 9 0 13-3 2-5 3-9 3a300 300 0 0 1-91-3l-22-4c-1 5 0 11-4 14-3 3-7 4-11 3-10 0-20-3-29-5l-50-12c-4-1-10-3-14-1s-5 8-5 12c-1 4-4 7-8 8s-9-1-13-3c-8-4-16-9-23-15l-23-21c-9-9-18-19-28-26l-4 6h-8l-8-9c-7-10-12-21-18-32-5-8-8-18-11-27l-4-7-10-1c-4-2-6-7-6-11 0-11 2-22 6-33-4-1-6-4-8-8-2-2-3-4-3-7-1-5 0-9 1-14l-3 2c-4-2-5-9-5-13 1-14 5-29 11-42 1-2 2-5 4-6 1-2 3-2 4 0 2 1 2 5 2 7l-4 21 9-15c2-1 5-3 7-1l-1 7-6 24c3-5 5-10 9-13 2-2 5-1 5 1 1 4 0 9-1 13l4-6c6-6 11-13 18-17l10-2c10 0 21 2 31 4 12 2 23 6 36 7l-10-6c-2-3-1-8 3-9 6-3 14-1 20 0l34 6 38 14c15 6 29 13 43 21 15-6 31-10 45-18l25-11c3-2 7-3 10 0 2 2 1 4 1 7l21-17 19-15c5-6 15-7 22-3Z" fill="${escape_exports.xml(`${colors.hair}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/mouth.js
var mouth = {
  happy01: (components, colors) => `<path d="m636 651-7 7c-7 8-14 16-23 23-8 7-17 13-27 16-11 4-23 4-35 3-16-2-31-5-45-12l-12-7c-1-2-1-4 1-5s6 0 8 1c12 4 24 8 37 9 17 2 34 2 50-3 8-2 15-6 21-10l24-17 8-5Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy02: (components, colors) => `<path d="M476 660c3 0 5 2 7 4l13 7c11 5 23 8 34 11 15 5 30 6 45 6 12 1 23 2 34 1l4 2c-18 9-41 11-61 10-23-1-46-8-66-18-6-4-13-8-14-16-1-3 1-7 4-7Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy03: (components, colors) => `<path d="m636 651-7 8-17 16c-9 10-19 18-32 22-18 6-38 4-57 0-10-3-21-7-31-13l-6-5c0-3 2-4 4-4l17 5 33-4c13-2 27-3 39 0l5-1 19-8c4-2 8-3 13-3 6-4 13-10 20-13Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy04: (components, colors) => `<path d="M632 656c-5 5-12 9-18 13-11 8-23 15-36 20-3 1-6 3-10 3l-17-2h-23l-23-2c-6 0-11-4-15-9l-13 1c-3-1-6-4-4-7s7-5 10-7c5-1 11-2 16 1 3 2 4 6 6 8l5 1c15 1 31 1 46 4 5 1 10 4 15 2 5-1 10-4 14-6 13-6 25-13 38-18 3-1 6-3 9-2Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy05: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M654 667c2-4 0-9-4-10-8-2-16-1-24-1l-57 6a445 445 0 0 1-56 5l-21 1a255 255 0 0 1-34-1c-4-1-8-1-12 1h1c0 2 1 3 3 3 8 3 16 4 25 5 1 4 3 7 7 9l11 7a503 503 0 0 1 5 3l23 10a175 175 0 0 0 31 8c7 2 14 3 22 2l21-5c6-2 12-5 17-9a129 129 0 0 0 26-23l8-8c3 0 6 0 8-3Zm-30 9 8-9a207 207 0 0 0-78 4l-4 1c-22 3-45 6-67 5l5 2 20 8c17 8 35 13 53 17 15 2 30-2 43-8 8-5 14-12 20-20Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy06: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="m634 683-9-3c-25-6-52-7-78-6l-13 1a774 774 0 0 1-85 0l-7-1c-2 2 1 4 2 5h1c2 2 4 3 7 3l4 2a147 147 0 0 0 69 28c15 2 31 3 47 2 7 0 15-1 22-4a68 68 0 0 0 24-19l3-3h3c4 0 8 1 12-1 0-2-1-2-2-3v-1Zm-31 3-14-2c-22-2-43 0-65 1h-4l-43 1 11 5 12 5c13 6 27 7 41 9h32c7 0 14-1 21-5l15-11 2-2-8-1Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy07: (components, colors) => `<path d="M516 651c18 5 31 16 48 21 7 3 14 4 21 2 11-2 21-8 32-10 8-1 17 1 22 7 5 5 7 12 7 19 0 8-4 16-9 23a84 84 0 0 1-53 26l-26-1c-14-2-27-6-40-13-6-4-13-9-17-15l13 7c16 8 33 14 51 15 8 0 17 0 25-2 10-2 19-6 27-12 6-4 11-8 15-14s6-15 3-22c-2-5-6-8-11-8-7-1-14 2-20 5l6 5c5 9 8 21 6 31-5-7-11-15-14-24-2-3-2-7-1-11-10 4-20 7-31 5l-1 11-5 25c-3-5-3-9-3-14 0-8 0-16 2-24-11-3-21-8-31-14-6 13-15 24-20 36-3-5-1-11 1-16 3-9 7-17 13-23-7-3-14-6-21-7s-14 2-18 7c-6 6-7 15-4 23 2 5 6 8 9 12-5 1-9-2-12-5-6-7-9-17-6-26 2-9 10-17 20-20 7-2 15-1 22 1Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy08: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M603 664c-2-2-4-1-6-1a400 400 0 0 0-58 26l-5 4-1 4 4 5 4 5c6 5 13 11 21 14 5 2 12 3 16-1 5-3 8-9 10-14a375 375 0 0 0 15-36v-6Zm-14 21 4-12-51 23 12 9 10 8c3 2 8 4 11 1l6-9 1-2 7-18Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy18: (components, colors) => `<path d="M608 667c2 0 4 0 5 2l-1 15c5-1 10-4 16-2 0 4-4 7-7 9l-35 12c-17 4-34 7-51 8-7 1-15-1-22-3-2-1-4-1-4-4 4-2 9 0 12-1 2-5 7-7 11-10l31-19c3-1 7-4 10-4 4-1 7 4 11 4 8-2 16-7 24-7ZM607 712c1 4 1 8-1 11-2 5-7 9-12 11-6 2-12 3-18 2-2 0-6-2-6-5 1-2 5-2 7-3 8-4 18-7 25-13 2-1 3-3 5-3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy09: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="m463 648-14-4h-1c-2-1-5-1-6 1-1 1 0 3 1 3l6 3 2 1a257 257 0 0 0 73 24c0 7 2 14 7 20 5 7 12 13 21 16 10 4 21 3 31-1s18-12 22-22c2-4 2-9 2-13l18-6v-1l2-2a1497 1497 0 0 0-29 0 324 324 0 0 1-86-4l-39-11-2-1-8-3Zm69 29c1 10 9 18 18 23 12 9 32 5 40-8 3-4 4-9 5-14v-1l-26 2 1 1c0 3 1 5-1 8s-6 3-7 0c-2-3-2-6-1-9a1036 1036 0 0 0-25-2h-4Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy10: (components, colors) => `<path d="M513 669c0 7-5 15-8 21 23-1 45 2 67-2 20-3 37-11 56-14 4 0 10-2 14 2-3 5-8 6-13 8-9 5-19 7-29 11-10 2-19 5-29 6-16 2-32 0-48-1l-21-4-10 23c-1 2-4 3-6 1v-8c3-12 10-24 16-35l7-11c3-1 5 0 4 3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy11: (components, colors) => `<path d="M497 679c8 3 15 5 22 9 4 1 7 3 11 3l13-2c5-1 10-1 14 3 7 5 8 17 2 23s-16 7-24 9c-6 1-13 1-19-2-4-1-6-3-8-6l5-4c6-2 13 1 19 0l15-3 5-4c0-2-1-5-4-5-7-1-13 4-20 3-9-1-16-7-25-10-4-2-9-5-14-5-4 0-6 3-7 6-2 4-3 9-1 13-2 3-5 1-7-1-4-8-1-19 6-25 5-3 12-3 17-2Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy12: (components, colors) => `<path d="M465 666c10-1 20 1 30 2 16 1 31 5 47 6h25l23-2c11-2 22-4 33-3 6 0 12 2 16 6 4 3 7 9 6 14-1 7-6 13-11 18l-24 13c-10 3-19 6-29 4-4-1-6-3-8-6 8-4 16-3 24-5 12-3 24-8 33-16 3-2 6-6 7-10s-2-6-5-8c-6-2-13-2-19-1-16 2-32 6-48 7l-28-1c-14-1-28-5-42-7l-27-2c-2 0-4-1-6 1-1 3 0 8 2 11 5 6 12 9 19 13l19 8c3 1 7 2 8 5 2 7 1 14 4 21 1 2 3 4 6 5 6-5 4-11 8-17 2-4 4-8 9-8 9-1 18 1 27 2 2 1 4 1 5 3 0 3-3 3-5 3-8 1-18-2-26-2-3-1-3 2-5 3-3 6-2 12-6 16-1 3-5 5-8 5-4-1-8-4-10-7-4-6-4-14-5-21-7-1-14-2-20-5l-17-8c-6-4-10-10-12-16v-14c2-4 6-6 10-7Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy13: (components, colors) => `<path d="M607 684c3 2 2 6 1 9-2 8-4 15-9 22-5 5-10 10-17 12-10 4-22 2-31-3-4-2-9-5-11-9-1-1-2-3-1-4 2-2 5-3 8-3 9 1 18 6 27 7 7 1 13-3 17-8 5-6 8-15 12-22 1-2 2-2 4-1Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy14: (components, colors) => `<path d="M478 678c3-1 5 0 5 2 0 3-3 6-6 7-3-3-2-7 1-9ZM503 690l36 7 30 2c7 1 13 0 19 2-1 2-3 3-6 4a158 158 0 0 1-74-6c-3-1-7-3-8-6-1-2 1-4 3-3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy17: (components, colors) => `<path d="M597 674h33c4 0 8-1 11 2s4 7 2 10c-3 7-10 12-13 18l1 5c1 4 1 9-2 12-4 5-11 7-18 8l12-11v-5c-2-3-5-4-6-8-1-7 3-12 7-17-7 0-13 0-19-2-3-2-8-4-10-7-1-2 0-4 2-5Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy15: (components, colors) => `<path d="M655 663c3 1 4 2 5 5 2 6 1 14-5 18-5 5-13 9-16 15-2 5-6 8-11 10-7 5-15 9-24 8-10-1-17-6-26-8l-33-4-9-1c-4 1-8 2-13 1-5 0-9-2-13-3-10-2-16 5-26 3-5-1-9-6-10-12 0-7 2-12 5-18-5 0-8 3-12 6-1-3 1-5 2-8 3-4 8-6 13-7h8c3 2 3 6 2 9-2 6-6 12-5 18 1 3 5 3 8 2 5-1 11-2 16-1l10 2c6 1 13-3 19-2l22 3 23 5c7 3 13 7 21 6 6-1 12-6 16-10 4-3 5-7 8-11l15-10 5-4 4-9 1-3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  happy16: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M438 634c-4 6-11 11-19 13 0-4 3-7 6-9 4-3 8-5 13-4Zm14 12 32 5 24 6c15 4 29 8 44 10 10 1 20 0 29-1 12-2 23-4 36-1 6 2 11 6 15 11 3 5 4 10 2 16s-7 13-13 17c-7 5-15 6-24 7l-30 3-29-2-21-5-10-3-12-3-14-4-23-8-17-10c-7-5-10-15-8-23 2-9 10-15 19-15Zm4 9-9 1c-4 1-7 4-8 8 0 3 2 6 3 8v1l8 8 4 2c0-9 0-19 4-27l-2-1Zm9 2a703 703 0 0 1 40 10c-2 11-5 22-4 33l-22-6-14-5-4-2 4-17v-13Zm87 20c-14-1-27-5-41-8a46 46 0 0 1-1 18c-1 5-2 10-5 14l9 2 13 4 17 3 5 1c-3-10 0-21 2-30l1-4Zm54-5c4 0 8 0 12 2 3 1 6 5 8 8 1 2 2 5 1 8-3 5-7 10-12 13s-10 4-16 5l-2 1 7-18 2-19Zm-13 25 5-25-15 3-23 2c0 10-2 19-5 29l-2 5a135 135 0 0 0 35-1l4-1 1-12Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad01: (components, colors) => `<path d="M599 665c5 0 10 3 13 7 3 6 4 13 5 20 1 11-1 23-6 33-5 9-13 13-22 15-11 3-23 3-34 3-4 0-9-1-13-3 7-3 13-3 20-4l21-3c6-1 14-4 18-9s6-12 7-19l-4 6c-4 3-9 3-14 4l-26 4c-7 1-15 3-23 0l-11 23c-3 1-3-2-3-4 0-7 3-14 6-20 7-17 21-32 36-42 9-6 19-11 30-11Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad02: (components, colors) => `<path d="M619 659c1 3-1 7-2 9-5 9-14 13-21 21 0 4-2 7-3 11-3 9-6 17-13 23-3 2-7 2-11 1-3 0-6-2-7-5-1-5 0-9 3-13 6-12 16-19 26-27 8-6 15-10 21-17 2-1 4-4 7-3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad03: (components, colors) => `<path d="M587 747c7-1 14 0 20 2-3 3-9 4-13 5l-43 11c-2 1-5 2-6 0-1-3 1-5 3-6 5-4 12-7 19-8l20-4Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad04: (components, colors) => `<path d="M621 668c2-1 4 1 5 3 2 5 1 11 1 16-1 4-2 8-5 11-1 2-3 2-5 3l-2-7 4-20-30 6c-4 0-9 2-13 4-11 6-20 16-29 23-2 2-5 5-9 6-3 0-5-2-4-5 0-4 4-8 6-11 9-9 20-19 32-23 10-3 18 1 27-2l22-4Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad05: (components, colors) => `<path d="M649 656c8 0 17 1 25 3 3 1 7 2 8 6 1 3-2 6-5 6-6 0-11-2-17-3-11-2-24 0-35 1l-45 4h-26c-19 1-38 2-56 7l-10 4c-4 4-8 8-14 11h-5c-2-1-3-4-2-6 2-6 6-11 11-15 5-3 10-4 16-5l25-2c14-1 27-3 41-3l34-3c19-2 36-5 55-5Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad06: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="m527 664 16 4 6 1a258 258 0 0 0 69 8c8 0 17 2 24 6 4 2 5 4 5 8l-6-2c-9-2-17-2-26-2h-8c1 6 0 11-2 16h3l12 1c2 0 4 1 5 3 0 3-2 3-4 4h-23a2932 2932 0 0 0-86-1l-2 1-1 1-3-2-27-2a3065 3065 0 0 0-8 0c-3-1-7-1-10-3l14-1h29c0-9-1-21 2-30-9 1-19 2-28 5-8 3-15 7-20 14l-4 4c-1 2-2 5-4 6l-2-1c0-4 0-10 2-14l11-11c10-7 24-10 36-12 10-1 20-2 30-1Zm-16 10a104 104 0 0 1 28 4l16 4v21l-18 1h-23v-3c1-9 2-19-3-27Zm89 13c-13 0-25-1-37-4 1 7 1 14-1 20h39c-2-5-2-11-1-16Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad07: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M661 646c3 3 6 8 7 12 3 5 4 11 3 17l-4-5-1-2-10-15-1-1v-1c-1-2-2-3-1-5 2-2 4-1 7 0Zm-30 25a40 40 0 0 1 29 13c3 4 7 7 8 10 2 4 2 8-2 10-5 4-13 5-20 5a5207 5207 0 0 1-42 1l-28 3-18 1-10 2-19 1c1-3 2-4 5-5l5-6 4-3c7-7 17-12 26-17l2-1c10-5 21-9 31-11 10-3 19-4 29-3Zm-6 29c-1-7 1-14 4-20-11-1-22 0-32 3l-1 11-1 7 30-1Zm11-19 1 1 4 1c6 2 11 7 15 12l3 3c-6 2-12 2-19 2h-10c4-6 6-12 6-19Zm-48 20c-1-5 0-10 1-15a254 254 0 0 0-43 21c10-3 21-4 31-5l11-1Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad08: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M622 659c1-4-5-4-7-4-15 0-30 3-45 7a441 441 0 0 0-84 36c-6 3-11 7-15 13l-2 4 5-1c5-5 12-8 18-12 0 7 0 14 4 20 3 6 9 10 15 11 9 1 19-3 26-9 11-8 18-20 24-32 3-6 3-11 3-17 16-6 33-9 49-12h1c3 0 6-1 8-4Zm-84 48c6-8 11-18 14-29l-27 10c0 7-4 14-7 21l-1-6v-1l2-12-23 10v1c2 6 4 14 9 18 4 5 10 5 16 3 7-3 13-9 17-15Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`,
  sad09: (components, colors) => `<path d="M667 657c2 0 4 0 5 2 2 2 1 5-1 6l-16 4c-21 3-42 7-64 9-6 0-12 2-17 0l15-5 62-13 16-3Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/components/glasses.js
var glasses = {
  variant01: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M482 429c13 2 26 7 37 15 3-2 7-2 10 0a94 94 0 0 1 39 90c9-6 20-8 30-5-1-34 16-68 44-87 11-7 25-12 39-12 9 0 19 2 27 7l4 1 5 1c10 7 18 16 23 26 8 16 10 33 8 51-3 29-20 57-45 72-14 8-31 13-47 11-13-2-25-8-35-17-9-8-15-19-19-31-1-4-6-7-9-9-9-3-18 0-26 5l-5 7c-7 19-21 36-39 47a99 99 0 0 1-57 14c-31-1-60-18-76-45a92 92 0 0 1 30-127c18-11 41-16 62-14Zm35 19 1 4c0 2 2 3 4 5 12 8 22 19 27 33a81 81 0 0 1-56 111c-26 6-55-1-75-19a82 82 0 0 1-23-90c9-25 32-45 59-51 21-5 43-2 63 6v1Zm190-1c-1-1-1-2-3-2-8-4-17-5-26-4-15 2-29 9-40 20a88 88 0 0 0-26 77c2 13 9 26 19 36 9 7 19 11 30 12 14 1 27-4 39-11 25-18 40-52 35-82a63 63 0 0 0-23-41l-4-3-1-2Z" fill="${escape_exports.xml(`${colors.glasses}`)}"/>`,
  variant02: (components, colors) => `<path d="M690 460h30c9 1 17 1 26 4 3 1 5 4 4 8-4 5-10 6-16 7v29c-2 14-3 29-8 43-4 11-15 19-25 23-8 3-17 5-25 6-11 1-22-1-33-2-6-1-12-1-17-4-6-4-12-10-15-17-2-6-5-12-6-19-1-10-2-21 0-31-12-2-24-4-36-1l-4 5-1 11c-1 12-2 25-6 36-3 9-9 16-16 22l-15 8c-24 7-48 12-73 11-16-1-33-4-47-12-13-7-25-18-32-31l-4-13-1-23v-21c-7-1-13 0-19-4-3-2-4-7-1-10 3-4 9-5 14-7 15-6 29-8 45-11l19-2c18-2 36-3 54-2 19 0 37 1 56 4 8 1 15 5 22 9l10 11 24 3 12 1 2-9 7-8c9-5 19-7 28-10l47-4Z" fill="${escape_exports.xml(`${colors.glasses}`)}"/><path d="M707 480c6 2 13 8 13 15 1 4-3 8-7 8-6-1-9-7-12-11-2-2-4-2-4-5 0-5 6-8 10-7ZM524 487c8 1 15 5 20 11 3 4 4 10 2 14s-7 6-12 4c-3-2-4-5-6-8-2-2-4-3-7-3l-12-5c-2-2-2-5 0-7 3-5 9-7 15-6Z" fill="#fff"/>`,
  variant03: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M485 464c18 2 36 4 53 10a1666 1666 0 0 0 38 10c5 1 10 2 15 1a176 176 0 0 1 15-1l8-4 3-2a163 163 0 0 1 85-11l15 2c5 0 9 2 13 3 4 2 7 3 11 3 3 1 6 2 7 4 2 3 0 6-3 7l-9 2h-3c2 18-3 38-11 55-6 11-14 21-25 27-9 6-22 9-33 10-11 0-24-2-34-7-9-4-17-13-21-22a63 63 0 0 1-6-36l3-21-7 1c-7 1-14 2-21 0l-9-1h-4v21c-4 18-13 35-25 49-6 6-13 12-21 16-12 6-25 11-39 14a94 94 0 0 1-75-16c-9-7-18-16-25-27s-10-24-11-37c0-7 1-15 3-22a123 123 0 0 0-11 5h-4c-1-2 0-4 2-5 5-6 13-9 20-12l4-1 28-10a278 278 0 0 1 74-5Zm-57 16h33a553 553 0 0 1 86 13c1 12 0 26-3 38-5 14-15 28-29 36l-22 11c-10 3-21 4-31 5-8 0-17-2-25-5l-22-10c-9-7-17-14-23-23-7-12-10-26-9-39l2-13v-6h1a129 129 0 0 1 36-7h6Zm269 4-21-3a157 157 0 0 0-56 12c-2 6-3 12-3 19-1 9-1 20 2 29 4 8 10 16 18 20 8 3 17 4 25 4 11 0 22-2 30-9 10-8 16-20 19-32 4-12 4-25 5-37l-19-3Z" fill="${escape_exports.xml(`${colors.glasses}`)}"/>`,
  variant04: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M720 460c9 0 17 1 26 4 3 1 5 4 4 8l-4 3-3 3-9 4v21l-2 19-1 6c-1 7-2 14-5 21-3 10-10 17-19 22-5 3-10 5-16 6l-4 1c-12 3-25 2-37 1l-15-2c-7-1-14-6-18-12-5-4-6-9-9-15v-1c-3-7-3-15-4-23v-4a74 74 0 0 1 1-16c-8-4-17-3-25-2h-3l-12 5a169 169 0 0 1-8 52c-3 6-7 11-12 16l-1 1c-6 7-15 11-23 14a256 256 0 0 1-89 9l-27-6a53 53 0 0 1-22-17 99 99 0 0 1-18-50c-1-11-2-21-1-32-6-1-11-2-15-6 0-3 2-5 3-7l11-4 2-2c14-5 28-7 42-10l21-2 10-1c16-1 31-2 47-1h10l24 2h3c10 1 20 2 28 6l10 6 6 5 4 5 12 2h5l7 1 12 1 1-5c1-3 2-6 5-9a57 57 0 0 1 26-11l21-4a302 302 0 0 0 18-1l38-2 5 1Zm-20 12h23c-2 9-3 18-3 28l-2 19c0 8-1 17-4 25-1 6-3 11-8 15-7 6-15 8-23 11-11 1-22 1-32-1l-4-1c-6-1-13-3-16-7-5-6-7-14-9-21v-2c-2-14 0-29 2-43l1-8 9-3 8-2c7-3 13-5 20-5 13-3 25-5 38-5Zm-148 18c-3-5-7-7-12-8a554 554 0 0 0-130-1l-27 4-1 10v14c0 12 1 24 4 36 2 6 5 12 9 17l1 3 9 12c5 4 12 7 18 9a153 153 0 0 0 62 0l26-7c7-2 15-5 20-11 5-5 9-13 11-20l3-21 2-13 1-6c1-6 1-12 4-18Z" fill="${escape_exports.xml(`${colors.glasses}`)}"/>`,
  variant05: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M686 525h37a1149 1149 0 0 0 13 1c7 0 13 1 17 6 3 3 3 7 0 9-4 4-10 4-16 3 2 11 1 21-5 31-4 6-10 9-17 12-14 7-30 11-45 12-9 1-17 0-24-2-7-1-15-3-21-7a35 35 0 0 1-14-24l-2-4-11-2h-1a81 81 0 0 0-23 1h-4l-15 2-2 3-2 4-1 4v3c-2 10-8 18-16 23-9 6-21 9-32 11a183 183 0 0 1-83-10c-6-4-12-8-15-15-4-8-4-17-2-25h-4l-9-1c-3-1-4-3-3-6 2-4 8-6 12-8 6-2 12-4 19-4l55-7c24-3 48-3 72 1l9 4 7 3h3l9 2 23-1 4-1c3 1 5-2 8-4l5-4c7-3 15-4 22-5l6-1 32-3 14-1Zm38 18v8c0 4 0 10-2 14-1 4-4 6-7 8-13 6-27 10-42 12-11 2-22 0-33-3-9-2-16-9-18-18-2-4-2-9-2-13v-3a1133 1133 0 0 0 37-2l17-2a258 258 0 0 1 40-1h10Zm-197 8h-10c-13-1-27 0-40 1l-19 2a1435 1435 0 0 1-41 5l1 8 1 11c1 6 6 8 10 11a86 86 0 0 0 29 8c21 3 41 4 61-3 8-3 15-7 19-14 4-9 4-20 3-29h-14Z" fill="${escape_exports.xml(`${colors.glasses}`)}"/>`
};

// node_modules/@dicebear/lorelei/lib/utils/pickComponent.js
function pickComponent({ prng, group, values = [] }) {
  const componentCollection = components_exports;
  const key = prng.pick(values);
  if (key && componentCollection[group][key]) {
    return {
      name: key,
      value: componentCollection[group][key]
    };
  } else {
    return void 0;
  }
}

// node_modules/@dicebear/lorelei/lib/utils/getComponents.js
function getComponents({ prng, options: options2 }) {
  const hairComponent = pickComponent({
    prng,
    group: "hair",
    values: options2.hair
  });
  const hairAccessoriesComponent = pickComponent({
    prng,
    group: "hairAccessories",
    values: options2.hairAccessories
  });
  const headComponent = pickComponent({
    prng,
    group: "head",
    values: options2.head
  });
  const eyesComponent = pickComponent({
    prng,
    group: "eyes",
    values: options2.eyes
  });
  const eyebrowsComponent = pickComponent({
    prng,
    group: "eyebrows",
    values: options2.eyebrows
  });
  const earringsComponent = pickComponent({
    prng,
    group: "earrings",
    values: options2.earrings
  });
  const frecklesComponent = pickComponent({
    prng,
    group: "freckles",
    values: options2.freckles
  });
  const noseComponent = pickComponent({
    prng,
    group: "nose",
    values: options2.nose
  });
  const beardComponent = pickComponent({
    prng,
    group: "beard",
    values: options2.beard
  });
  const mouthComponent = pickComponent({
    prng,
    group: "mouth",
    values: options2.mouth
  });
  const glassesComponent = pickComponent({
    prng,
    group: "glasses",
    values: options2.glasses
  });
  return {
    hair: hairComponent,
    hairAccessories: prng.bool(options2.hairAccessoriesProbability) ? hairAccessoriesComponent : void 0,
    head: headComponent,
    eyes: eyesComponent,
    eyebrows: eyebrowsComponent,
    earrings: prng.bool(options2.earringsProbability) ? earringsComponent : void 0,
    freckles: prng.bool(options2.frecklesProbability) ? frecklesComponent : void 0,
    nose: noseComponent,
    beard: prng.bool(options2.beardProbability) ? beardComponent : void 0,
    mouth: mouthComponent,
    glasses: prng.bool(options2.glassesProbability) ? glassesComponent : void 0
  };
}

// node_modules/@dicebear/lorelei/lib/utils/convertColor.js
function convertColor2(color) {
  return "transparent" === color ? color : `#${color}`;
}

// node_modules/@dicebear/lorelei/lib/utils/getColors.js
function getColors({ prng, options: options2 }) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
  return {
    hair: convertColor2(prng.pick((_a = options2.hairColor) !== null && _a !== void 0 ? _a : [], "transparent")),
    skin: convertColor2(prng.pick((_b = options2.skinColor) !== null && _b !== void 0 ? _b : [], "transparent")),
    earrings: convertColor2(prng.pick((_c = options2.earringsColor) !== null && _c !== void 0 ? _c : [], "transparent")),
    eyebrows: convertColor2(prng.pick((_d = options2.eyebrowsColor) !== null && _d !== void 0 ? _d : [], "transparent")),
    eyes: convertColor2(prng.pick((_e = options2.eyesColor) !== null && _e !== void 0 ? _e : [], "transparent")),
    freckles: convertColor2(prng.pick((_f = options2.frecklesColor) !== null && _f !== void 0 ? _f : [], "transparent")),
    glasses: convertColor2(prng.pick((_g = options2.glassesColor) !== null && _g !== void 0 ? _g : [], "transparent")),
    mouth: convertColor2(prng.pick((_h = options2.mouthColor) !== null && _h !== void 0 ? _h : [], "transparent")),
    nose: convertColor2(prng.pick((_j = options2.noseColor) !== null && _j !== void 0 ? _j : [], "transparent")),
    hairAccessories: convertColor2(prng.pick((_k = options2.hairAccessoriesColor) !== null && _k !== void 0 ? _k : [], "transparent"))
  };
}

// node_modules/@dicebear/lorelei/lib/hooks/onPostCreate.js
function onPostCreate({ prng, options: options2, components, colors }) {
  if (components.beard && colors.hair === colors.mouth) {
    colors.mouth = "#ffffff";
  }
}

// node_modules/@dicebear/lorelei/lib/schema.js
var schema2 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  properties: {
    beard: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant01", "variant02"]
      },
      default: ["variant01", "variant02"]
    },
    beardProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 5
    },
    earrings: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant01", "variant02", "variant03"]
      },
      default: ["variant01", "variant02", "variant03"]
    },
    earringsColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    earringsProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 10
    },
    eyebrows: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    eyebrowsColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    eyes: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant24",
          "variant23",
          "variant22",
          "variant21",
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant24",
        "variant23",
        "variant22",
        "variant21",
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    eyesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    freckles: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant01"]
      },
      default: ["variant01"]
    },
    frecklesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    frecklesProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 5
    },
    glasses: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant01", "variant02", "variant03", "variant04", "variant05"]
      },
      default: [
        "variant01",
        "variant02",
        "variant03",
        "variant04",
        "variant05"
      ]
    },
    glassesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    glassesProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 10
    },
    hair: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant48",
          "variant47",
          "variant46",
          "variant45",
          "variant44",
          "variant43",
          "variant42",
          "variant41",
          "variant40",
          "variant39",
          "variant38",
          "variant37",
          "variant36",
          "variant35",
          "variant34",
          "variant33",
          "variant32",
          "variant31",
          "variant30",
          "variant29",
          "variant28",
          "variant27",
          "variant26",
          "variant25",
          "variant24",
          "variant23",
          "variant22",
          "variant21",
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant48",
        "variant47",
        "variant46",
        "variant45",
        "variant44",
        "variant43",
        "variant42",
        "variant41",
        "variant40",
        "variant39",
        "variant38",
        "variant37",
        "variant36",
        "variant35",
        "variant34",
        "variant33",
        "variant32",
        "variant31",
        "variant30",
        "variant29",
        "variant28",
        "variant27",
        "variant26",
        "variant25",
        "variant24",
        "variant23",
        "variant22",
        "variant21",
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    hairAccessories: {
      type: "array",
      items: {
        type: "string",
        enum: ["flowers"]
      },
      default: ["flowers"]
    },
    hairAccessoriesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    hairAccessoriesProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 5
    },
    hairColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    head: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant04", "variant03", "variant02", "variant01"]
      },
      default: ["variant04", "variant03", "variant02", "variant01"]
    },
    mouth: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "happy01",
          "happy02",
          "happy03",
          "happy04",
          "happy05",
          "happy06",
          "happy07",
          "happy08",
          "happy18",
          "happy09",
          "happy10",
          "happy11",
          "happy12",
          "happy13",
          "happy14",
          "happy17",
          "happy15",
          "happy16",
          "sad01",
          "sad02",
          "sad03",
          "sad04",
          "sad05",
          "sad06",
          "sad07",
          "sad08",
          "sad09"
        ]
      },
      default: [
        "happy01",
        "happy02",
        "happy03",
        "happy04",
        "happy05",
        "happy06",
        "happy07",
        "happy08",
        "happy18",
        "happy09",
        "happy10",
        "happy11",
        "happy12",
        "happy13",
        "happy14",
        "happy17",
        "happy15",
        "happy16",
        "sad01",
        "sad02",
        "sad03",
        "sad04",
        "sad05",
        "sad06",
        "sad07",
        "sad08",
        "sad09"
      ]
    },
    mouthColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    nose: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant01",
          "variant02",
          "variant03",
          "variant04",
          "variant05",
          "variant06"
        ]
      },
      default: [
        "variant01",
        "variant02",
        "variant03",
        "variant04",
        "variant05",
        "variant06"
      ]
    },
    noseColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    skinColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["ffffff"]
    }
  }
};

// node_modules/@dicebear/lorelei/lib/index.js
var meta = {
  title: "Lorelei",
  creator: "Lisa Wischofsky",
  source: "https://www.figma.com/community/file/1198749693280469639",
  homepage: "https://www.instagram.com/lischi_art/",
  license: {
    name: "CC0 1.0",
    url: "https://creativecommons.org/publicdomain/zero/1.0/"
  }
};
var create2 = ({ prng, options: options2 }) => {
  var _a, _b, _c, _d;
  const components = getComponents({ prng, options: options2 });
  const colors = getColors({ prng, options: options2 });
  onPostCreate({ prng, options: options2, components, colors });
  return {
    attributes: {
      viewBox: "0 0 980 980",
      fill: "none",
      "shape-rendering": "auto"
    },
    body: `<g transform="translate(10 -60)">${(_b = (_a = components.hair) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g><g transform="translate(10 -60)">${(_d = (_c = components.hairAccessories) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}</g>`,
    extra: () => ({
      ...Object.entries(components).reduce((acc, [key, value]) => {
        acc[key] = value === null || value === void 0 ? void 0 : value.name;
        return acc;
      }, {}),
      ...Object.entries(colors).reduce((acc, [key, value]) => {
        acc[`${key}Color`] = value;
        return acc;
      }, {})
    })
  };
};

// node_modules/@dicebear/micah/lib/index.js
var lib_exports2 = {};
__export(lib_exports2, {
  create: () => create3,
  meta: () => meta2,
  schema: () => schema3
});

// node_modules/@dicebear/micah/lib/components/index.js
var components_exports2 = {};
__export(components_exports2, {
  base: () => base,
  earrings: () => earrings2,
  ears: () => ears,
  eyebrows: () => eyebrows2,
  eyes: () => eyes2,
  facialHair: () => facialHair,
  glasses: () => glasses2,
  hair: () => hair2,
  mouth: () => mouth2,
  nose: () => nose2,
  shirt: () => shirt
});

// node_modules/@dicebear/micah/lib/components/base.js
var base = {
  standard: (components, colors) => {
    var _a, _b;
    return `<path d="M154 319.5c-14.4-20-25.67-58.67-27-78L58.5 212 30 319.5h124Z" fill="${escape_exports.xml(`${colors.base}`)}" stroke="#000" stroke-width="4"/><path d="M130.37 263.69c-2.1.2-4.22.31-6.37.31-30.78 0-56.05-21.57-58.76-49.1L127 241.5c.38 5.48 1.55 13.32 3.37 22.19Z" fill="#000" style="mix-blend-mode:multiply"/><path d="M181.94 151.37v.01l.1.4.14.65A75.72 75.72 0 0 1 34.93 187.7l-.2-.74L18 117.13l-.06-.29A75.72 75.72 0 0 1 165.2 81.55l.05.21.02.08.05.2.05.2v.01l16.4 68.44.08.34.08.34Z" fill="${escape_exports.xml(`${colors.base}`)}" stroke="#000" stroke-width="4"/><g transform="translate(34 102.3)">${(_b = (_a = components.facialHair) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  }
};

// node_modules/@dicebear/micah/lib/components/mouth.js
var mouth2 = {
  surprised: (components, colors) => `<path d="M36.37 56.66c12.1-2.2 18.75-15.38 16.42-28.23C50.47 15.6 39.63 5.57 27.52 7.76 15.4 9.95 8.77 23.13 11.09 35.98c2.33 12.85 13.17 22.87 25.28 20.68Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/><path d="M17.14 42.66c2.78-5.21 8.14-9.25 14.8-10.45 6.66-1.2 13.1.7 17.53 4.6-1.09 8.3-6.37 15-13.74 16.33-7.37 1.33-14.67-3.1-18.6-10.47Z" fill="#FC909F"/>`,
  laughing: (components, colors) => `<path d="M64.73 25.7a36 36 0 0 0 1.18-12.54 4.98 4.98 0 0 0-6.8-4.2c-4.26 1.67-18.03 6.88-27.62 8.2-10.52 1.44-26.66-.32-31.44-.91a4.98 4.98 0 0 0-5.53 5.74 36 36 0 0 0 70.21 3.7Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/><path d="M51.83 39.55a32 32 0 0 1-37.2 4.62 21.5 21.5 0 0 1 37.2-4.62Z" fill="#FC909F"/>`,
  nervous: (components, colors) => `<path d="M68.42 31.57 67.4 17a8.06 8.06 0 0 0-9.74-7.3c-6.95 1.49-20.1 4.1-29.54 4.76-9.43.66-22.82-.1-29.9-.6a8.06 8.06 0 0 0-8.63 8.58L-9.4 37a8.06 8.06 0 0 0 9.73 7.3c6.95-1.48 20.1-4.1 29.54-4.76 9.44-.66 22.82.1 29.91.61a8.06 8.06 0 0 0 8.63-8.58Z" fill="${escape_exports.xml(`${colors.mouth}`)}"/><path d="m-.25 17.97 1.6 6.07a6 6 0 0 0 6.22 4.46 6 6 0 0 0-5.54 5.28l-.74 6.23c7.28-1.52 19.34-3.83 28.3-4.46 8.98-.63 21.24-.02 28.66.48l-1.6-6.07a6 6 0 0 0-6.21-4.46 6 6 0 0 0 5.54-5.28l.73-6.24c-7.27 1.53-19.33 3.84-28.3 4.47-8.97.62-21.23.01-28.65-.48Z" fill="#fff"/>`,
  smile: (components, colors) => `<path d="M-.5 17.5c2.5 17 31 25 57 5.5" stroke="${escape_exports.xml(`${colors.mouth}`)}" stroke-width="4"/>`,
  sad: (components, colors) => `<path d="M13 46c1.72-7.96 8.07-24.77 19.77-28.35 11.7-3.58 17.7 8.46 19.23 14.92" stroke="${escape_exports.xml(`${colors.mouth}`)}" stroke-width="4"/>`,
  pucker: (components, colors) => `<path d="M26 16.7c4.17-2.34 21-5.3 21 1.5 0 8.5-11.5 8-11.5 8s13.04-3.16 10.5 6c-2.5 9-9.5 5.5-11.5 4.5" stroke="${escape_exports.xml(`${colors.mouth}`)}" stroke-width="4"/>`,
  frown: (components, colors) => `<path d="M-5 41c3.21-7.96 15.1-24.77 37-28.35 21.9-3.58 33.13 8.46 36 14.92" stroke="${escape_exports.xml(`${colors.mouth}`)}" stroke-width="4"/>`,
  smirk: (components, colors) => `<path d="M10 24.16c4.94 6.45 12.43 13.6 23.98 11.96 11.55-1.62 16.68-9.6 15.17-16.04" stroke="${escape_exports.xml(`${colors.mouth}`)}" stroke-width="4"/>`
};

// node_modules/@dicebear/micah/lib/components/eyebrows.js
var eyebrows2 = {
  up: (components, colors) => `<path d="M99 10.21c5.67-2.66 19-5.1 27 6.5M23.58 35.52c2.07-5.9 9.68-17.12 23.56-14.7" stroke="${escape_exports.xml(`${colors.eyebrows}`)}" stroke-width="4" stroke-linecap="round"/>`,
  down: (components, colors) => `<path d="M27 26.5c6.17 2.5 21.1 3 31.5-15M94 4c5.17 5.33 18.1 12.8 28.5 0" stroke="${escape_exports.xml(`${colors.eyebrows}`)}" stroke-width="4" stroke-linecap="round"/>`,
  eyelashesUp: (components, colors) => `<path d="M99 10.21c5.67-2.66 19-5.1 27 6.5M23.58 35.52c2.07-5.9 9.68-17.12 23.56-14.7M26.07 29.46l-6.14-5.43M122.96 11.16l6.15-5.43M32.52 23.81l-4.04-7.13M115.51 7.51l4.05-7.13M40.6 20.2l-2.2-7.9M106.44 6.9l2.2-7.9" stroke="${escape_exports.xml(`${colors.eyebrows}`)}" stroke-width="4" stroke-linecap="round"/>`,
  eyelashesDown: (components, colors) => `<path d="M27 26.5c6.17 2.5 21.1 3 31.5-15M94 4c5.17 5.33 18.1 12.8 28.5 0M37.15 26.46 31 21.03M116.22 9.44l1.78-8M45.6 22.81l-4.05-7.13M108.14 9.02l.94-8.15M52.67 17.2l-2.2-7.9M100 8.03l-.78-8.16" stroke="${escape_exports.xml(`${colors.eyebrows}`)}" stroke-width="4" stroke-linecap="round"/>`
};

// node_modules/@dicebear/micah/lib/components/hair.js
var hair2 = {
  fonze: (components, colors) => `<path d="M210.18 49.4c-1.27 6.05-4.6 11.32-9.43 15.9 9.4 34.06 9.6 53.87 4.38 57.65l-14.8-49.99C158.4 91.7 98.65 94.9 83.69 94.9c-1.55.17-3.02.4-4.43.67-14.65 9-2.6 52.12 11.75 70.43l-11 2c-5.14-24.97-17.41-22.92-26.61-21.38l-.32.05c2.2 13.63 6.72 27.74 10.45 39.32.95 2.99 1.86 5.8 2.66 8.4-.79.1-1.48.3-2.12.47-5.5 1.53-7.41 2.06-33.38-61.97-6.47-15.95-6.03-30.16-.97-42.62-4.78-4.8-14.37-7.14-19.71-7.78 10.44-6.12 20.58-4.87 25.54-3.1.5-.75 1.02-1.49 1.56-2.22-.97-4.41-7.96-9.46-12.11-11.82 8.55-4.3 18.6-2.03 22.98-.2C67.63 47.13 97.03 35.05 122 29 170.81 17.17 189.5.5 189.5.5c20.68 8.5 25.62 25.22 20.68 48.9Z" fill="${escape_exports.xml(`${colors.hair}`)}" stroke="#000" stroke-width="4"/>`,
  mrT: (components, colors) => `<g fill="${escape_exports.xml(`${colors.hair}`)}"><path opacity=".1" d="M187.99 77.18c-8-6.4-21.84-7-27.5-6.5l-8-26.5c13.6 3.2 32 24 35.5 33Z"/><path d="M85.8 11.76S91.52 7.8 115.74 1.7c24.21-6.1 33.04-3.72 33.04-3.72l11.8 72.84s-8.05-.18-28.04 4.19c-20 4.38-29.56 9.67-29.56 9.67l-17.2-72.9Z"/><path d="M48.99 86.68c-6.8-41.6 23.33-68.17 37-75.5l16.98 73.5c-19.2-39.6-45.33-15.17-54 2Z"/><path opacity=".1" d="M67.49 130.68c-7.2-27.2 22-41.84 35.5-46-7-16.34-23-31-42.5-13-18 30.5-11 54-5.5 72l12.5-13Z"/></g>`,
  dougFunny: (components, colors) => `<path d="M140 56c14.67-.67 40.4-8.8 26-36M114 54c14.67-.67 40.4-8.8 26-36M78 65c14.67-.67 40.4-8.8 26-36" stroke="${escape_exports.xml(`${colors.hair}`)}" stroke-width="4"/>`,
  mrClean: (components, colors) => `<ellipse cx="147.85" cy="58.18" rx="6.86" ry="18.44" transform="rotate(117 147.85 58.18)" fill="#FCFDFF"/>`,
  dannyPhantom: (components, colors) => `<path d="M123.79 17.49H123.94a96.78 96.78 0 0 1 62.07 24.36c14.06 12.4 22.45 26.87 25.19 36.73-4.06 2.32-11.01 4.31-19.88 5.95-9.68 1.78-21.3 3.08-33.15 4.01-23.7 1.86-48.2 2.2-59.63 1.96l-6.07-.13 4.8 3.71c2.5 1.93 5.83 3.28 9.34 4.22 3.55.95 7.42 1.54 11.14 1.87 3.82.34 7.55.42 10.64.34-10.59 8.16-24.06 14.44-37.35 19.09a225.88 225.88 0 0 1-39.83 9.92l-2.15.32.5 2.11c3.34 14.43 9.5 39.65 13.62 56.57 1.83 7.5 3.26 13.38 3.87 15.94 1.09 4.56 4.5 11.05 8.4 17.03 3.6 5.52 7.78 10.89 11.32 14.2l-7.84 31.81H49.37c8.34-12.71 10.1-27.4 8.4-42.98-1.84-16.87-7.76-35-14-53.17l-1.85-5.36c-5.69-16.46-11.36-32.88-14.43-48.6-3.4-17.44-3.56-33.75 2.83-48.09 10.34-23.21 28.66-36.7 47-44.12 18.37-7.45 36.61-8.76 46.46-7.71Z" fill="${escape_exports.xml(`${colors.hair}`)}" stroke="#000" stroke-width="4"/>`,
  full: (components, colors) => `<path d="m-13.4 312.86-.62-1.64c-.56-1.55-1.35-3.84-2.23-6.74a163.21 163.21 0 0 1-5.28-23.98c-2.81-19.77-2.8-45.8 8.4-71.12 1.8-4.09 4.07-8.3 6.52-12.85 9.47-17.6 21.77-40.46 21.77-82.45 0-30.59 14.84-56.35 36.7-74.51 21.88-18.18 50.7-28.66 78.38-28.66 15.13 0 27.3 1.73 37.07 7.64 9.72 5.87 17.37 16.05 23.05 33.58a3.47 3.47 0 0 0 4.36 2.27c11.31-3.67 28.47.04 42.95 9.5 14.42 9.4 25.62 24.15 25.62 41.91 0 15.43-2.64 25.85-5.22 36-3.12 12.3-6.13 24.16-4 43.5.7 6.45 2.15 11.03 4.16 14.82 1.98 3.73 4.48 6.62 7.12 9.66l.05.07c6.28 7.25 9.13 13.22 10.06 18.47.92 5.23-.05 9.98-1.84 14.9-.9 2.48-2 4.97-3.15 7.59l-.1.22c-1.12 2.53-2.3 5.19-3.35 7.98-2.18 5.77-3.89 12.2-3.72 19.83.15 6.48 1.3 10.91 3.01 14.27 1.7 3.32 3.89 5.44 5.8 7.3l.05.05c1.74 1.68 3.2 3.1 4.27 5.1.96 1.78 1.67 4.13 1.79 7.66a172.14 172.14 0 0 1-87.4 23.9 110.86 110.86 0 0 1-7.28-.28c-6.15-9.4-11.75-24.88-16.1-40.8-4.21-15.46-7.18-31.08-8.3-41.4 37.08-10.72 60.32-48.98 54.73-88.46l-.01-.12a5.97 5.97 0 0 0-.08-.47 76.68 76.68 0 0 0-.43-2.25 486.97 486.97 0 0 0-6.53-28.2 276.64 276.64 0 0 0-7.45-24.2c-2.76-7.5-5.83-14.15-9.1-18.24l-.3-.37-.44-.2c-1.93-.83-3.94-1.77-6.03-2.74-9.93-4.62-21.84-10.17-37.26-10.78-18.78-.74-42.56 5.78-74.7 29.09l-2.02 1.46 1.95 1.57c15.92 12.83 19.37 29.86 18.63 44.3a89.2 89.2 0 0 1-5.24 25.1c-1.16-1.69-1.9-3.82-2.45-6.33a85.19 85.19 0 0 1-.96-5.45l-.05-.3c-.3-2-.63-4.08-1.1-6.09-.96-4.01-2.57-8.02-6.14-10.86-3.58-2.84-8.8-4.25-16.4-3.83l-2.22.13.46 2.18 11.36 53.31.02.08.03.09a79.8 79.8 0 0 0 19.91 32.81 65.49 65.49 0 0 1 1.54 2.68c1.01 1.82 2.37 4.38 3.76 7.33 2.82 5.94 5.66 13.24 6.2 19.2.57 6.05-.96 13.86-2.7 20.31a129.63 129.63 0 0 1-2.84 9.14c-5.03-2.4-9.53-2.23-13.38.01-4.16 2.43-7.21 7.06-9.48 12.22-4.15 9.42-6.14 21.64-7.06 29.22A601.65 601.65 0 0 1 6.2 320.1 353.85 353.85 0 0 1-9 314.64a190.8 190.8 0 0 1-4.4-1.77Z" fill="${escape_exports.xml(`${colors.hair}`)}" stroke="#000" stroke-width="3.82"/>`,
  turban: (components, colors) => `<g stroke="#000" stroke-width="4"><path d="M222.73 100.8c0-66.1-36.46-110.8-80.87-110.8C84.96-10 27 11.34 27 112.25c0 24.97 10.66 43.58 25.56 57.29a42.88 42.88 0 0 1-3.5-4.92c-2.88-26.98 29.17-47.7 60.54-67.96 16.65-10.75 33.11-21.39 44.05-32.76 9.6 5.43 37.79 28.2 43.16 37.42 2.88 4.94 7.51 21.87 10.67 41.63 10.34-12.42 15.25-24.84 15.25-42.16Z" fill="${escape_exports.xml(`${colors.hair}`)}"/><path d="M154.26 63.25c13.18-11.95 32.89-39.21 31.62-56.92"/></g>`,
  pixie: (components, colors) => `<g stroke="#000"><path d="m105.84 88.82 1.88.3v.08l-.04.16-.12.52c-.12.45-.3 1.09-.6 1.9a41.7 41.7 0 0 1-3.4 6.92c-3.17 5.32-8.7 12.66-18.31 21.6 29.97.74 55-8.92 72.82-19.04a156.35 156.35 0 0 0 21.71-14.87 118.43 118.43 0 0 0 7.5-6.7l.1-.1.01-.01 2.29-2.38.93 3.16-1.84.54 1.84-.54v.05l.05.13.15.52a817.06 817.06 0 0 1 2.69 9.28c1.75 6.14 4.14 14.58 6.66 23.77 5.03 18.35 10.6 39.81 12.7 51.97 3.49 20.32-1.91 35.74-5.1 44.87-.63 1.77-1.17 3.3-1.54 4.6.06.04.12.1.22.16.6.42 1.65.91 3.18 1.4 3.02.96 7.32 1.74 11.92 2.19 4.6.44 9.38.53 13.34.14 1.98-.2 3.7-.5 5.08-.92a6.85 6.85 0 0 0 2.58-1.27c.02-.08.03-.29-.02-.68-.1-.78-.4-1.87-.93-3.32-.8-2.15-1.97-4.8-3.35-7.88l-1.46-3.3c-3.93-8.94-8.65-20.56-9.68-32.4-1.15-13.16 1.45-24.42 3.79-34.54l.11-.48c2.39-10.34 4.38-19.32 2.34-28.42-3.1-13.8-7.32-25.3-13.8-33.57-6.42-8.17-15.13-13.27-27.5-14.21l-1.28-.1-.4-1.22c-5.7-17.57-13.38-29.05-23.18-36.17-9.8-7.12-21.96-10.05-36.94-10.05-27.7 0-57.5 10.52-79.88 28.72-22.35 18.18-37.14 43.9-35.2 74.33 2.13 33.6-.3 59.06-5.8 77.72-5 17-12.59 28.46-21.68 35.14 1.19.61 2.78 1.39 4.77 2.27 5.02 2.24 12.59 5.2 22.67 8.03 19.34 5.43 47.95 10.38 85.71 8.89-8.32-7.15-16.72-15.83-23.37-25-7.63-10.53-13.14-21.94-13.3-32.58-.19-12.62.67-45.67.93-52.5.62-15.9 10.82-28.15 20.54-36.3a96.6 96.6 0 0 1 18.96-12.34l.2-.1.13-.06.1-.05h.02v-.01l.8 1.74Zm0 0 1.88.3.56-3.5-3.23 1.46.79 1.74Zm100.23 126.57.03.04-.03-.04Z" fill="${escape_exports.xml(`${colors.hair}`)}" stroke-width="3.82"/><path d="M191 58c.5 4.5-.3 13.5-1.5 19.5" stroke-width="4"/></g>`
};

// node_modules/@dicebear/micah/lib/components/eyes.js
var eyes2 = {
  eyes: (components, colors) => {
    var _a, _b;
    return `<g fill="${escape_exports.xml(`${colors.eyes}`)}"><ellipse cx="16.53" cy="29.4" rx="9" ry="13.5" transform="rotate(-6.78 16.53 29.4)"/><ellipse cx="80.53" cy="19.4" rx="9" ry="13.5" transform="rotate(-6.28 80.53 19.4)"/></g><g transform="translate(-40 -8)">${(_b = (_a = components.glasses) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  round: (components, colors) => {
    var _a, _b;
    return `<g fill="${escape_exports.xml(`${colors.eyes}`)}"><ellipse cx="16.12" cy="28.93" rx="9" ry="10" transform="rotate(-6.78 16.12 28.93)"/><ellipse cx="80.15" cy="18.92" rx="9" ry="10" transform="rotate(-6.28 80.15 18.92)"/></g><g transform="translate(-40 -8)">${(_b = (_a = components.glasses) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  eyesShadow: (components, colors) => {
    var _a, _b;
    return `<circle cx="15.24" cy="20.24" r="12" transform="rotate(-6.28 15.24 20.24)" fill="${escape_exports.xml(`${colors.eyeShadow}`)}"/><ellipse cx="16.53" cy="29.4" rx="9" ry="13.5" transform="rotate(-6.78 16.53 29.4)" fill="${escape_exports.xml(`${colors.eyes}`)}"/><circle cx="79.02" cy="11.61" r="12" transform="rotate(-6.28 79.02 11.61)" fill="${escape_exports.xml(`${colors.eyeShadow}`)}"/><ellipse cx="80.53" cy="19.4" rx="9" ry="13.5" transform="rotate(-6.28 80.53 19.4)" fill="${escape_exports.xml(`${colors.eyes}`)}"/><g transform="translate(-40 -8)">${(_b = (_a = components.glasses) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  smiling: (components, colors) => {
    var _a, _b;
    return `<path d="M5.29 34.07c.11.82 1.14 1 1.72.41 2.46-2.52 6.25-4.36 10.65-4.89 2.6-.3 5.1-.12 7.32.48.75.2 1.5-.44 1.23-1.17A10.84 10.84 0 0 0 5.3 34.07ZM69.38 24.07c.12.82 1.15 1 1.73.41 2.44-2.48 6.19-4.3 10.54-4.83 2.56-.3 5.03-.12 7.23.47.75.2 1.5-.44 1.23-1.17a10.74 10.74 0 0 0-20.73 5.12Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/><g transform="translate(-40 -8)">${(_b = (_a = components.glasses) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  smilingShadow: (components, colors) => {
    var _a, _b;
    return `<path d="M26.47 24.36c1.86 6.36-5.04 1.48-11.4 3.33-6.36 1.86-9.78 9.76-11.64 3.4a12 12 0 0 1 23.04-6.73ZM90.26 15.17c1.64 6.42-4.7 1.52-11.11 3.15-6.43 1.64-10.51 9.19-12.15 2.77a12 12 0 1 1 23.26-5.92Z" fill="${escape_exports.xml(`${colors.eyeShadow}`)}"/><path d="M5.29 34.07c.11.82 1.14 1 1.72.41 2.46-2.52 6.25-4.36 10.65-4.89 2.6-.3 5.1-.12 7.32.48.75.2 1.5-.44 1.23-1.17A10.84 10.84 0 0 0 5.3 34.07ZM69.38 24.07c.12.82 1.15 1 1.73.41 2.44-2.48 6.19-4.3 10.54-4.83 2.56-.3 5.03-.12 7.23.47.75.2 1.5-.44 1.23-1.17a10.74 10.74 0 0 0-20.73 5.12Z" fill="${escape_exports.xml(`${colors.eyes}`)}"/><g transform="translate(-40 -8)">${(_b = (_a = components.glasses) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  }
};

// node_modules/@dicebear/micah/lib/components/nose.js
var nose2 = {
  curve: (components, colors) => `<path d="M16.5 7c-.33 3.83 0 12.2 4 15 5 3.5-.5 12-10.5 10" stroke="#000" stroke-width="4"/>`,
  pointed: (components, colors) => `<path d="M16.5 3c0 14 7 25 7 25S20 34 10 32" stroke="#000" stroke-width="4"/>`,
  tound: (components, colors) => `<path d="M12.3 12.34c5.45-1.24 14.38.62 12.42 10.54-1.74 8.82-11.1 9.3-13.72 6.82" stroke="#000" stroke-width="4"/>`
};

// node_modules/@dicebear/micah/lib/components/ears.js
var ears = {
  attached: (components, colors) => {
    var _a, _b;
    return `<path d="M30.5 6.18A23.78 23.78 0 0 0 23.08 5c-10.5 0-19 6.5-18 18.5 1.04 12.5 8.5 17 19 17A19.6 19.6 0 0 0 31 39.23" stroke="#000" stroke-width="8"/><path d="M31.5 39.04a19.38 19.38 0 0 1-7.42 1.46c-10.5 0-17.96-4.5-19-17-1-12 7.5-18.5 18-18.5 3.14 0 6.19.6 8.92 1.73l-.5 32.3Z" fill="${escape_exports.xml(`${colors.base}`)}"/><path d="M27.5 13.5c-4-1.83-12.8-2.8-16 8" stroke="#000" stroke-width="4"/><path d="M17 14c2.17 1.83 6.3 7.5 5.5 15.5" stroke="#000" stroke-width="4"/><g transform="translate(3 35)">${(_b = (_a = components.earrings) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  detached: (components, colors) => {
    var _a, _b;
    return `<path d="M37 8.25V7.13l-.95-.59A24.91 24.91 0 0 0 23.08 3C17.44 3 12.16 4.75 8.4 8.3c-3.8 3.58-5.86 8.83-5.31 15.37.52 6.37 2.66 11.06 6.2 14.17-.29 1-.37 2.08-.24 3.21a8.98 8.98 0 0 0 4.6 7.08C16.09 49.5 19.2 50 22.52 50c5.48 0 10.29-2.95 13.95-6.89l.53-.57V8.25Z" stroke="#000" stroke-width="4"/><path d="M42.97 23.98c.07-.65.1-1.3.1-1.98 0-10.22-9.5-17-20-17C12.6 5 4.09 11.5 5.09 23.5c.56 6.68 2.95 11.07 6.65 13.72a5.7 5.7 0 0 0-.68 3.6C11.68 46.1 16.19 48 22.52 48c11.1 0 19.9-14.05 20.45-24.02Z" fill="${escape_exports.xml(`${colors.base}`)}"/><path d="M27.5 13.5c-4-1.83-12.8-2.8-16 8" stroke="#000" stroke-width="4"/><path d="M17 14c2.17 1.83 6.3 7.5 5.5 15.5" stroke="#000" stroke-width="4"/><g transform="translate(3 42)">${(_b = (_a = components.earrings) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  }
};

// node_modules/@dicebear/micah/lib/components/shirt.js
var shirt = {
  open: (components, colors) => `<path d="M260.37 90.86H-12.54l.1-.2C-7.89 81.38.5 64.31 11.4 49.03c6.2-8.67 13.13-16.65 20.54-22.27 7.41-5.61 15.12-8.73 22.95-8.04 15.06 1.31 28.46 9.56 41.93 17.83l3.83 2.35c14.48 8.82 29.35 17.02 45.72 13.43 5.53-1.2 9.26-3.8 11.6-7.16 2.32-3.3 3.15-7.15 3.3-10.66.14-3.52-.4-6.85-.96-9.26a39.89 39.89 0 0 0-.75-2.78c3.63-3.64 7.47-5.77 11.43-6.73 4.3-1.03 8.89-.73 13.72.7 9.73 2.87 20.14 10.25 30.3 19.73 18.61 17.37 35.69 41.14 45.36 54.68Z" fill="${escape_exports.xml(`${colors.shirt}`)}" stroke="#000" stroke-width="4.27"/>`,
  crew: (components, colors) => `<g stroke="#000" stroke-width="4"><path d="M260.7 91H-12.64C3.67 61.66 26.86 42.98 64.44 34.4c16.02-3.65 34.67-5.47 56.56-5.47 9.46 0 16.81 1.44 23.8 3.35 2.58.7 5.18 1.5 7.84 2.3 4.4 1.34 8.97 2.72 13.91 3.86l.14.03.15.01c46.12 3.8 73.78 24.3 93.85 52.5Z" fill="${escape_exports.xml(`${colors.shirt}`)}"/><path d="m52.93 36.58 9.15-19.6a1 1 0 0 1 1.25-.51c37.93 13.42 72.43 12.48 104.4 3.57a1 1 0 0 1 1.09.38l13.93 19.05a.98.98 0 0 1-.42 1.5c-33.6 13.2-96.67 10.95-128.91-3.07a.98.98 0 0 1-.49-1.32Z" fill="${escape_exports.xml(`${colors.shirt}`)}"/><path opacity=".75" d="m52.93 36.58 9.15-19.6a1 1 0 0 1 1.25-.51c37.93 13.42 72.43 12.48 104.4 3.57a1 1 0 0 1 1.09.38l13.93 19.05a.98.98 0 0 1-.42 1.5c-33.6 13.2-96.67 10.95-128.91-3.07a.98.98 0 0 1-.49-1.32Z" fill="#fff"/></g>`,
  collared: (components, colors) => `<g stroke="#000" stroke-width="4"><path d="M126.77 67.58 128 66l-1.23 1.58 1.72 1.34 1.19-1.83v-.02l.05-.06.04-.05a28.57 28.57 0 0 1 .8-1.18 112.35 112.35 0 0 1 11.5-14.05c3.67-3.78 7.83-7.4 12.13-9.93 4.31-2.53 8.58-3.84 12.53-3.3C209.17 44.2 240.4 63 260.67 91h-273.3c16.3-29.34 39.49-48.02 77.07-56.59 1.6-.36 3.78-.25 6.5.38 2.7.63 5.77 1.73 9.09 3.19 6.62 2.9 14.02 7.16 20.97 11.56a355.78 355.78 0 0 1 25.24 17.63l.4.3.1.08.02.02h.01Z" fill="${escape_exports.xml(`${colors.shirt}`)}"/><path d="m52.61 37.08 5.17-19.23c.2-.78 1.22-1 1.76-.4C74.4 33.7 93.16 33.08 99.4 32.33c.84-.1 1.5.82 1.1 1.58L87.34 58.86c-.2.38-.62.6-1.04.5-3.95-.82-23.62-5.63-33.57-21.5a1 1 0 0 1-.12-.78ZM183.2 36.98 171.61 17.5c-.4-.66-1.37-.65-1.79 0-5.73 8.83-15.63 12.9-19.09 14.1-.62.22-.9.96-.57 1.53l13.5 22.81c.2.34.59.53.97.42 2.13-.61 9.46-3.67 18.54-18.34a1 1 0 0 0 .01-1.04Z" fill="${escape_exports.xml(`${colors.shirt}`)}"/><path d="m52.61 37.08 5.17-19.23c.2-.78 1.22-1 1.76-.4C74.4 33.7 93.16 33.08 99.4 32.33c.84-.1 1.5.82 1.1 1.58L87.34 58.86c-.2.38-.62.6-1.04.5-3.95-.82-23.62-5.63-33.57-21.5a1 1 0 0 1-.12-.78ZM183.2 36.98 171.61 17.5c-.4-.66-1.37-.65-1.79 0-5.73 8.83-15.63 12.9-19.09 14.1-.62.22-.9.96-.57 1.53l13.5 22.81c.2.34.59.53.97.42 2.13-.61 9.46-3.67 18.54-18.34a1 1 0 0 0 .01-1.04Z" fill="#fff" fill-opacity=".75"/><path d="m109.5 54.5-9-21.5-7 15 16 6.5ZM141 53.5l9-21.5 7 15-16 6.5ZM70.5 14l-12 3 10 6.5 2-9.5ZM160 14l11 3-7 6.5-4-9.5Z" fill="#000" stroke-linejoin="round"/></g>`
};

// node_modules/@dicebear/micah/lib/components/earrings.js
var earrings2 = {
  hoop: (components, colors) => `<path d="M24 0A24 24 0 1 1 0 24c0-6.4 3.5-11.5 6.57-16.5L7.5 6" stroke="${escape_exports.xml(`${colors.earring}`)}" stroke-width="4"/>`,
  stud: (components, colors) => `<circle cx="25" cy="2" r="4" fill="${escape_exports.xml(`${colors.earring}`)}"/><circle cx="26" cy="1" r="1" fill="#fff"/>`
};

// node_modules/@dicebear/micah/lib/components/glasses.js
var glasses2 = {
  round: (components, colors) => `<g stroke="${escape_exports.xml(`${colors.glasses}`)}" stroke-width="4"><circle cx="122.5" cy="28" r="26"/><circle cx="55.5" cy="37" r="26"/><path d="M97.5 35a8 8 0 0 0-16 0M30 39 0 44.5"/></g>`,
  square: (components, colors) => `<g stroke="${escape_exports.xml(`${colors.glasses}`)}" stroke-width="4"><path d="M34.5 42.5 0 49.12" stroke-linecap="round"/><path d="M35.47 18.53 74.2 13.1a6 6 0 0 1 6.77 5.1l5.57 39.62a6 6 0 0 1-5.1 6.78l-34.48 4.84a6 6 0 0 1-6.65-4.48l-9.81-39.01a6 6 0 0 1 4.98-7.4ZM145.92 3.22 107.2 8.66a6 6 0 0 0-5.1 6.78l5.56 39.6a6 6 0 0 0 6.78 5.11l34.47-4.84a6 6 0 0 0 5.16-6.14l-1.32-40.2a6 6 0 0 0-6.83-5.75ZM83.5 37.12l22-3.5"/></g>`
};

// node_modules/@dicebear/micah/lib/components/facialHair.js
var facialHair = {
  beard: (components, colors) => `<path d="M146.13 49.15A73.74 73.74 0 0 1 27.69 123.4C10.5 107.5 6.5 56 2.7 31.65c14 31.5 49.62 33.94 83.5 28 28.5-5 51.3-6 51.3-45 1.88 2.62 6.97 27.59 8.63 34.5Z" fill="${escape_exports.xml(`${colors.facialHair}`)}"/>`,
  scruff: (components, colors) => `<g fill="${escape_exports.xml(`${colors.facialHair}`)}"><path d="M31 109a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM83 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM79 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM99 121a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 111a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM120 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM130 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM21 88a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 104a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM51 124a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM69 128a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM103 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM117 106a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM109 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM123 92a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM30 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM58 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM85 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM96 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM113 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM113 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM133 89a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM33 81a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM43 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM39 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM79 103a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM91 105a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM77 135a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 84a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 66a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM124 81a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM131 71a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM42 90a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM42 101a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM63 86a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM63 68a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM75 82a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM87 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/><path d="M113 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM139 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM61 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM72 110a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM68 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM92 93a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM43 75a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM80 91a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM80 73a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM115 87a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM115 69a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM122 71a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM137 62a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z"/><path d="M31 109a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM83 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM79 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM99 121a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 111a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM120 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM130 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM21 88a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 104a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM51 124a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM69 128a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM103 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM117 106a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM109 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM123 92a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM30 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM54 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM58 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM85 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM96 130a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM113 94a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM113 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM133 89a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM33 81a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM43 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM39 123a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM79 103a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM91 105a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM77 135a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 84a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 66a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM124 81a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM131 71a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM42 90a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM42 101a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM63 86a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM63 68a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM75 82a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM87 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM100 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" stroke="#000"/><path d="M113 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM139 76a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM61 116a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM72 110a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM68 102a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM92 93a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM43 75a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM80 91a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM80 73a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM115 87a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM115 69a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM122 71a1 1 0 1 1-2 0 1 1 0 0 1 2 0ZM137 62a1 1 0 1 1-2 0 1 1 0 0 1 2 0Z" stroke="#000"/></g>`
};

// node_modules/@dicebear/micah/lib/utils/pickComponent.js
function pickComponent2({ prng, group, values = [] }) {
  const componentCollection = components_exports2;
  const key = prng.pick(values);
  if (key && componentCollection[group][key]) {
    return {
      name: key,
      value: componentCollection[group][key]
    };
  } else {
    return void 0;
  }
}

// node_modules/@dicebear/micah/lib/utils/getComponents.js
function getComponents2({ prng, options: options2 }) {
  const baseComponent = pickComponent2({
    prng,
    group: "base",
    values: options2.base
  });
  const mouthComponent = pickComponent2({
    prng,
    group: "mouth",
    values: options2.mouth
  });
  const eyebrowsComponent = pickComponent2({
    prng,
    group: "eyebrows",
    values: options2.eyebrows
  });
  const hairComponent = pickComponent2({
    prng,
    group: "hair",
    values: options2.hair
  });
  const eyesComponent = pickComponent2({
    prng,
    group: "eyes",
    values: options2.eyes
  });
  const noseComponent = pickComponent2({
    prng,
    group: "nose",
    values: options2.nose
  });
  const earsComponent = pickComponent2({
    prng,
    group: "ears",
    values: options2.ears
  });
  const shirtComponent = pickComponent2({
    prng,
    group: "shirt",
    values: options2.shirt
  });
  const earringsComponent = pickComponent2({
    prng,
    group: "earrings",
    values: options2.earrings
  });
  const glassesComponent = pickComponent2({
    prng,
    group: "glasses",
    values: options2.glasses
  });
  const facialHairComponent = pickComponent2({
    prng,
    group: "facialHair",
    values: options2.facialHair
  });
  return {
    base: baseComponent,
    mouth: mouthComponent,
    eyebrows: eyebrowsComponent,
    hair: prng.bool(options2.hairProbability) ? hairComponent : void 0,
    eyes: eyesComponent,
    nose: noseComponent,
    ears: earsComponent,
    shirt: shirtComponent,
    earrings: prng.bool(options2.earringsProbability) ? earringsComponent : void 0,
    glasses: prng.bool(options2.glassesProbability) ? glassesComponent : void 0,
    facialHair: prng.bool(options2.facialHairProbability) ? facialHairComponent : void 0
  };
}

// node_modules/@dicebear/micah/lib/utils/convertColor.js
function convertColor3(color) {
  return "transparent" === color ? color : `#${color}`;
}

// node_modules/@dicebear/micah/lib/utils/getColors.js
function getColors2({ prng, options: options2 }) {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k;
  return {
    base: convertColor3(prng.pick((_a = options2.baseColor) !== null && _a !== void 0 ? _a : [], "transparent")),
    earring: convertColor3(prng.pick((_b = options2.earringColor) !== null && _b !== void 0 ? _b : [], "transparent")),
    eyeShadow: convertColor3(prng.pick((_c = options2.eyeShadowColor) !== null && _c !== void 0 ? _c : [], "transparent")),
    eyebrows: convertColor3(prng.pick((_d = options2.eyebrowsColor) !== null && _d !== void 0 ? _d : [], "transparent")),
    facialHair: convertColor3(prng.pick((_e = options2.facialHairColor) !== null && _e !== void 0 ? _e : [], "transparent")),
    glasses: convertColor3(prng.pick((_f = options2.glassesColor) !== null && _f !== void 0 ? _f : [], "transparent")),
    hair: convertColor3(prng.pick((_g = options2.hairColor) !== null && _g !== void 0 ? _g : [], "transparent")),
    mouth: convertColor3(prng.pick((_h = options2.mouthColor) !== null && _h !== void 0 ? _h : [], "transparent")),
    shirt: convertColor3(prng.pick((_j = options2.shirtColor) !== null && _j !== void 0 ? _j : [], "transparent")),
    eyes: convertColor3(prng.pick((_k = options2.eyesColor) !== null && _k !== void 0 ? _k : [], "transparent"))
  };
}

// node_modules/@dicebear/micah/lib/hooks/onPreCreate.js
function onPreCreate({ prng, options: options2 }) {
  var _a;
  options2.baseColor = options2.baseColor && options2.baseColor.length > 0 ? [prng.pick(options2.baseColor, "transparent")] : [];
  for (const colorName of [
    "eyebrows",
    "hair",
    "eyes",
    "nose",
    "ears",
    "shirt",
    "earrings",
    "glasses",
    "facialHair"
  ]) {
    const colorOption = (_a = options2[`${colorName}Color`]) !== null && _a !== void 0 ? _a : [];
    const index = colorOption.indexOf(options2.baseColor[0]);
    if (colorOption.length > 1 && index > -1) {
      colorOption.splice(index, 1);
    }
  }
}

// node_modules/@dicebear/micah/lib/hooks/onPostCreate.js
function onPostCreate2({ prng, options: options2, components, colors }) {
  var _a;
  if (((_a = components.facialHair) === null || _a === void 0 ? void 0 : _a.name) === "beard" && colors.facialHair === colors.mouth) {
    colors.mouth = "#ffffff33";
  }
}

// node_modules/@dicebear/micah/lib/schema.js
var schema3 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  properties: {
    base: {
      type: "array",
      items: {
        type: "string",
        enum: ["standard"]
      },
      default: ["standard"]
    },
    baseColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["f9c9b6", "ac6651", "77311d"]
    },
    earringColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: [
        "f9c9b6",
        "d2eff3",
        "000000",
        "e0ddff",
        "f4d150",
        "ac6651",
        "9287ff",
        "ffeba4",
        "fc909f",
        "ffedef",
        "6bd9e9",
        "77311d",
        "ffffff"
      ]
    },
    earrings: {
      type: "array",
      items: {
        type: "string",
        enum: ["hoop", "stud"]
      },
      default: ["hoop", "stud"]
    },
    earringsProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 30
    },
    ears: {
      type: "array",
      items: {
        type: "string",
        enum: ["attached", "detached"]
      },
      default: ["attached", "detached"]
    },
    eyeShadowColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["d2eff3", "e0ddff", "ffeba4", "ffedef", "ffffff"]
    },
    eyebrows: {
      type: "array",
      items: {
        type: "string",
        enum: ["up", "down", "eyelashesUp", "eyelashesDown"]
      },
      default: ["up", "down", "eyelashesUp", "eyelashesDown"]
    },
    eyebrowsColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    eyes: {
      type: "array",
      items: {
        type: "string",
        enum: ["eyes", "round", "eyesShadow", "smiling", "smilingShadow"]
      },
      default: ["eyes", "round", "eyesShadow", "smiling", "smilingShadow"]
    },
    eyesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    facialHair: {
      type: "array",
      items: {
        type: "string",
        enum: ["beard", "scruff"]
      },
      default: ["beard", "scruff"]
    },
    facialHairColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    facialHairProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 10
    },
    glasses: {
      type: "array",
      items: {
        type: "string",
        enum: ["round", "square"]
      },
      default: ["round", "square"]
    },
    glassesColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: [
        "f9c9b6",
        "d2eff3",
        "000000",
        "e0ddff",
        "f4d150",
        "ac6651",
        "9287ff",
        "ffeba4",
        "fc909f",
        "ffedef",
        "6bd9e9",
        "77311d",
        "ffffff"
      ]
    },
    glassesProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 30
    },
    hair: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "fonze",
          "mrT",
          "dougFunny",
          "mrClean",
          "dannyPhantom",
          "full",
          "turban",
          "pixie"
        ]
      },
      default: [
        "fonze",
        "mrT",
        "dougFunny",
        "mrClean",
        "dannyPhantom",
        "full",
        "turban",
        "pixie"
      ]
    },
    hairColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: [
        "f9c9b6",
        "d2eff3",
        "000000",
        "e0ddff",
        "f4d150",
        "ac6651",
        "9287ff",
        "ffeba4",
        "fc909f",
        "ffedef",
        "6bd9e9",
        "77311d",
        "ffffff"
      ]
    },
    hairProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 100
    },
    mouth: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "surprised",
          "laughing",
          "nervous",
          "smile",
          "sad",
          "pucker",
          "frown",
          "smirk"
        ]
      },
      default: [
        "surprised",
        "laughing",
        "nervous",
        "smile",
        "sad",
        "pucker",
        "frown",
        "smirk"
      ]
    },
    mouthColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: ["000000"]
    },
    nose: {
      type: "array",
      items: {
        type: "string",
        enum: ["curve", "pointed", "tound"]
      },
      default: ["curve", "pointed", "tound"]
    },
    shirt: {
      type: "array",
      items: {
        type: "string",
        enum: ["open", "crew", "collared"]
      },
      default: ["open", "crew", "collared"]
    },
    shirtColor: {
      type: "array",
      items: {
        type: "string",
        pattern: "^(transparent|[a-fA-F0-9]{6})$"
      },
      default: [
        "f9c9b6",
        "d2eff3",
        "000000",
        "e0ddff",
        "f4d150",
        "ac6651",
        "9287ff",
        "ffeba4",
        "fc909f",
        "ffedef",
        "6bd9e9",
        "77311d",
        "ffffff"
      ]
    }
  }
};

// node_modules/@dicebear/micah/lib/index.js
var meta2 = {
  title: "Avatar Illustration System",
  creator: "Micah Lanier",
  source: "https://www.figma.com/community/file/829741575478342595",
  homepage: "https://dribbble.com/micahlanier",
  license: {
    name: "CC BY 4.0",
    url: "https://creativecommons.org/licenses/by/4.0/"
  }
};
var create3 = ({ prng, options: options2 }) => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r;
  onPreCreate({ prng, options: options2 });
  const components = getComponents2({ prng, options: options2 });
  const colors = getColors2({ prng, options: options2 });
  onPostCreate2({ prng, options: options2, components, colors });
  return {
    attributes: {
      viewBox: "0 0 360 360",
      fill: "none",
      "shape-rendering": "auto"
    },
    body: `<g transform="translate(80 23)">${(_b = (_a = components.base) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g><g transform="translate(170 183)">${(_d = (_c = components.mouth) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}</g><g transform="translate(110 102)">${(_f = (_e = components.eyebrows) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}</g><g transform="translate(49 11)">${(_h = (_g = components.hair) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}</g><g transform="translate(142 119)">${(_k = (_j = components.eyes) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}</g><g transform="rotate(-8 1149.44 -1186.92)">${(_m = (_l = components.nose) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}</g><g transform="translate(84 154)">${(_p = (_o = components.ears) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}</g><g transform="translate(53 272)">${(_r = (_q = components.shirt) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}</g>`,
    extra: () => ({
      ...Object.entries(components).reduce((acc, [key, value]) => {
        acc[key] = value === null || value === void 0 ? void 0 : value.name;
        return acc;
      }, {}),
      ...Object.entries(colors).reduce((acc, [key, value]) => {
        acc[`${key}Color`] = value;
        return acc;
      }, {})
    })
  };
};

// node_modules/@dicebear/notionists/lib/index.js
var lib_exports3 = {};
__export(lib_exports3, {
  create: () => create4,
  meta: () => meta3,
  schema: () => schema4
});

// node_modules/@dicebear/notionists/lib/components/index.js
var components_exports3 = {};
__export(components_exports3, {
  base: () => base2,
  beard: () => beard2,
  body: () => body,
  bodyIcon: () => bodyIcon,
  brows: () => brows,
  eyes: () => eyes3,
  gesture: () => gesture,
  glasses: () => glasses3,
  hair: () => hair3,
  lips: () => lips,
  nose: () => nose3
});

// node_modules/@dicebear/notionists/lib/components/base.js
var base2 = {
  variant01: (components, colors) => `<path d="M554 727.7c-99.2 297-363.8 388.6-503.7 19.8-19.3-50.7 31-69.5 66.2-91.9 24.1-15.3 36.8-28.5 35.3-42.2-7-64.4-36.9-243.8-36.9-243.8l-3-5.8s.7-1.6-2.2 1.2c-3 3-9.9 34.2-37 34.2-24.5 0-49.2-10.9-61-86.3C7.2 285.6 9.6 214 40 201c12.5-5.3 24-7.2 35.2-.8 11.3 6.4-13-22 112-126C268.4 6.4 396.7-3.5 448.5 8 500.3 19.5 552 44.8 574.9 98.5c27.8 65-25.9 114.3-14 262.5-2.2 53.6.8 171.2-146.6 210.6-28 7.5-19.3 48.4 22.7 58.4 67 21 117 72.3 117 97.9" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="m554 266.2.1-1.4c4.1-36.4 8.2-71.7 27.1-103.4 6.5 4.4 5.7 10 3.7 15.2-19.9 51.2-18 104.4-16.2 157.6l.4 14c2.1 66.4-14.5 126.8-58.7 177.5-15.4 17.6-35.8 29.8-56.5 40.3-21.4 11-25.9 20.1-19.2 43.6l.8 2.6c1.4 3.9 2.8 7.9-1 11.8-4.5 4.6-9.5 3.3-14.8 1.8l-.6-.1a406.4 406.4 0 0 1-137-68.3c-6-4.4-10.8-10.3-15.5-16.1l-.3-.4c-2.5-3-3-7.8.5-10.4 3.3-2.5 5.8-.5 8.7 1.8l1 .9a145.5 145.5 0 0 0 76.3 31.7c13.4 1.4 26.6.9 40 .4 7.4-.3 14.8-.6 22.3-.5 10.2 0 18.7-4.7 26.7-9.2l2.8-1.6c27.8-15.5 54.3-32.8 72.2-60.7 16.1-25 25.9-52.2 31.6-80.9 7.2-36.1 6.6-72.7 6-109.8-.3-12-.5-24.2-.5-36.4ZM50.6 190.8c21.9-1.7 34 11.2 44.3 26.3a140.4 140.4 0 0 1 22.4 61.5c.5 3.7 1 7.6-1.2 11.3-4.5.6-4.9-3-5-5.6-.5-20.7-9.7-38.7-18.9-56.1-6.6-12.5-16.2-24.6-31.4-27.6-17.2-3.5-33 12-40.8 32.2-14.5 37.6-12 74.6 1.4 111 5.8 15.9 13.1 32.1 27.8 43.2 14.8 11.3 32.7 9.3 43.6-5.7l2-2.5c2-2.6 4-5.1 5-8 2.1-5.8 5.4-11.2 11.3-10.4 6.8 1 8 8.3 8.7 14a3661 3661 0 0 0 22 156.7l5.9 38.8c2.6 17.1 5.6 41.7 3.6 52.1a28 28 0 0 0-.3 2.2c-.4 2.8-.6 5-4.2 5.5-4.9.8-7-2-7.7-6.4-2.3-17-3-23.6-4-49.6-.9-25.2-5.6-50-10.4-74.9l-5-27c-5.2-30.8-10.3-62-10.8-97l-2 3c-7.6 11.3-13.7 20.5-24.5 24a40.5 40.5 0 0 1-46.1-12.5 127.8 127.8 0 0 1-28.8-55.8c-8.4-34-9.9-67.1.9-100.6 5.2-16.1 23.7-44.7 42.2-42Zm34.6 127.5c4.4 3.2 8.4 6 12-5.4-1.1-42.2-14.7-69.2-35.8-70.3 11.2 14.6 22 28.8 23 48.5a32.3 32.3 0 0 1-10.7-8.8c-2-2.2-4-4.4-6.5-6l-3-2.4c-4.8-3.6-9.7-7.4-17.8-4.5 3.8 5.8 9 10 14.3 14 6 4.7 12 9.3 15.6 16.5-10.6 7.7-15.2 17.7-9.7 29.9 4.8 10.5 11.9 19.2 25.9 19.8-.6-6.3-4.7-10.9-8.8-15.4-5-5.4-9.7-10.6-7.5-18.6 3.2-1.5 6.2.7 9 2.7Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/body.js
var body = {
  variant25: (components, colors) => `<path d="M1313.4 698 9.7 694.5s46.7-304.1 171.4-445C237 186.4 283.5 124.1 408.4 79.3c21.4-7.7 53.1-88 70.1-96.4 16.1-8 5.5 52.2 20.4 64.4a871.6 871.6 0 0 0 96 69.6c58.9 37.2 86 114.9 86 114.9s26.4-74.9 48.4-111.7c15.5-26 67.3-102.4 67.3-102.4s94.7 29.6 129.8 55.7c21.3 15.8 8.8 12.3 105.4 67.5 83.9 47.9 166.2 179.1 210 288 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1307 698c-6.7-27-12.5-54-18.3-81.1-2.5-12-5-24-7.7-35.8-8.2-37-19-73-30.9-108.8a740 740 0 0 0-42-101.5 795.8 795.8 0 0 0-56-96.5c-30-43.3-62.6-84.5-105.8-115.4-31.4-22.4-66.2-39.2-100.9-55.9-12.3-6-24.9-3.2-37.2-.5l-4 1c-9.9 2-19.6 4.2-29.4 6.4a1956 1956 0 0 1-35.3 7.7c-5.1 1-7 4-8.5 8.2l-6 17.5c-4.1 12.2-8.3 24.4-12.1 36.7-2.6 8.2-7 11.8-15.7 11.6-7.4-.1-14.8 0-22.2.2-8 .1-15.9.3-23.8.1-14-.3-20.9 4.7-19.2 21.5 1.9 18 1.8 36.1 1.8 54.3 0 10.7 0 21.4.3 32.2 1 27.5 1 55.3.5 82.7-1 51.3-1 102.6-1 154 .1 53.2.2 106.5-1 160.2a22.3 22.3 0 0 1-11.8.2c-1.3-54.1-1.9-107.3-1.6-160.5.2-31.8 0-63.7-.1-95.6-.4-63.9-.7-127.8 1.8-191.7.2-3.5-1-6.7-4.9-6.8a645 645 0 0 1-6.9 7.6c-12.8 14-25.4 27.8-31.4 47.9-8.3-9.6-11.7-20.8-15.1-31.5-3.7-11.9-7.3-23.3-17-31.9-2 5.8-2 11.1-2 16.5v33l.2 69-.1 84.4c-.1 61-.2 121.9 0 182.8.1 7.4 0 14.8-.3 22.1-.4 18.6-.9 37.2 2 55.6h-14.2a960.2 960.2 0 0 1-1.9-62.5v-399c0-24-7.7-30.8-30.6-37-38-10-76.2-20.9-105.4-49.7-10.8-10.6-22.4-5.3-32-1l-1.2.6c-8.6 4-17.5 6.9-26.4 9.8-12 4-24 8-35.1 14.3-2.3 1.2-4.4 2.6-6.6 4a80 80 0 0 1-13.2 7.2l-2.2 1c-3 1.4-5.9 2.7-9.3-.5-3.8-3.4-3.7-7-2-11.5l5.7-17.1c5-15.2 10-30.3 16.6-45l1-2c1.4-2.3 2.7-4.6 1.4-7.7-4-2.7-7.7-.7-11 1.1l-1.8 1-2.2 1-2 1c-42.4 21.3-84.8 42.6-119.8 76a651 651 0 0 0-69 75.8 742.6 742.6 0 0 0-97.7 174.6c-23.6 58.8-44 119-54.3 182-2 11.6-3.8 23.2-5.7 34.9l-7.9 47.7c-5.5 1-10.8 1-17.1 1 4.6-33 9.9-66 16.2-98.9 2.3-11.9 5.3-23.6 8.4-35.3 1.8-7.2 3.7-14.3 5.3-21.5a708.6 708.6 0 0 1 20.3-66.6l1-2.7a831.7 831.7 0 0 1 84-179 584 584 0 0 1 57-76.2c38-43.3 80-82 132.7-106.3 28.6-13.2 55.2-29 81.6-45.8 7.5-4.8 11-11.7 14.6-18.6 1.4-2.5 2.7-5.1 4.3-7.6 14.7-23.5 30-46.4 53.1-62.8l1.6-1.2c2.9-2.3 5.7-4.4 9.7-2 3.6 2 3.4 5.1 3.3 8.4v2.8c.6 16.6 2 33.1 3.4 49.6.5 5.3 2.7 10 8 12.4 22.4 10.3 41.5 25.3 60.6 40.4 11.5 9 23 18 35.2 26a212.8 212.8 0 0 1 71 74.6c2 3.6 3.5 7.4 5.2 11.8l2.6 6.6c9.3-37.5 29.3-68.2 49.3-98.7l11.7-18c2-3.2 3.6-6.6 5.2-10 2.2-4.6 4.4-9.2 7.8-13.4a20 20 0 0 0 2.4-21.7c-2.2-4.7-3.4-9.6-1.5-14.7 8.5-2.6 13 2.3 17.8 7.4l1 1c9-5.8 8-13.3 3.3-21.3-1.6-2.8-3-5.5-.6-8.2 2.3-2.5 5.4-2.2 8.4-1.3 37.1 10.7 74 22 108.2 40.6 4.7 2.6 9.6 5 14.5 7.3 13.3 6.4 26.6 12.8 36.3 23.5 15.4 17 35.1 26.2 54.8 35.4 11.8 5.6 23.5 11 34.4 18.2a376 376 0 0 1 67.4 53.7c23 24.3 44.5 50 63.2 77.6 16.4 24 32 48.6 45.6 74.5a856.2 856.2 0 0 1 48 109.3c12.5 34.7 23.2 69.9 32.7 105.5 6.8 25.8 11.2 52 15.5 78.3 3.7 22 7.3 44 12.4 66-3.2 1-6.7 1-11.4 1ZM654.7 183.2a365 365 0 0 0-80.3-71.5 262.2 262.2 0 0 1-25.9-19.5c-12-9.8-24-19.7-38.2-26.2-16.8-7.6-25.8-18.4-26.4-36.5v-2.4c-.1-3.9-.2-7.8-.7-11.6-.8-7.6-9.7-11.6-14.4-5.9-1.6 2-3.5 3.6-5.3 5.3a37 37 0 0 0-6.9 7.5c-23 36.6-45.8 73.2-62.4 113.3-2.2 5.4-3.7 12.5.9 16.9 3.7 3.6 8.4 1.7 13-.2a82 82 0 0 1 2.4-1l19.5-7.4c13.1-5.2 26.3-10.3 39.8-14.4 14.3-4.3 25.2-1.8 35.3 9.5a106 106 0 0 0 38.3 26c15.9 7 32.2 12.3 48.5 17.7 14.2 4.7 28.4 9.4 42.3 15.1 17.1 7 33 16.1 32.8 38.5 0 3.5.8 7 6.6 6.5 2.9-8 2.9-16-1.1-24l-5.2-10.6c-4-8-8-16.2-12.6-25.1ZM836 38.3l9 3.2L889.5 62a25418.5 25418.5 0 0 1 24.2 11c3.2 1.5 6.7 3 6.7 7.1 0 4.4-3.5 5-6.7 5.6l-1.8.4a992 992 0 0 0-14.5 3.6c-12.4 3.1-24.8 6.2-37.5 8.1-26.6 4-41 14.7-48.3 40.3-.9 3.2-2 6.4-3.2 9.5-1.6 4.5-3.1 9-4 13.4-2.5 12-10.2 13.2-19.5 14l-17.7 2c-9.7 1-19.4 2.2-29.2 2.8-8 .5-12.6 4.6-15.6 11-2.3 4.8-4.9 9.4-7.4 14-4.8 8.7-9.7 17.4-12.6 27-1.4 4.4-3.4 11-11.7 10.8 2-24 8-47.3 17.5-69.3 6.5-15 15.6-28.3 24.7-41.5 7.6-11.2 15.2-22.4 21.3-34.4 11.2-22.5 27.6-40.4 44.2-58.3l5.2-5.7c3.5-3.9 5.9-5 10.6-3.2 7.3 3 14.6 5.6 22 8.2Z" fill="#000"/><path d="M219.1 698c1.6-9.2.2-18.7.6-28 1.2-39.1 5.8-77.8 12-116.5A905 905 0 0 1 246 480c6-24.5 11.8-49.4 23-72.5 6.8-13.6 10.2-28.8 21.5-40 2.4-2.4 4.4-5.9 8.3-4 4.3 2 4 6.1 2.4 10-3.3 8.3-5.8 17.1-10.5 24.6-14 22.5-18.9 48.2-25 73-7.6 31.6-11 64.3-16.3 96.5-7 42.5-8.6 85.4-10.7 129.3-6.3 1.1-12.4 1.1-19.6 1.1ZM1122.7 698c-6.5-30.5-11.3-61.1-17.6-91.4-4.1-20-11-39.2-15.4-59-6.8-30.3-19-58.7-30.2-87.4-6.7-17.1-15.2-33.5-22.8-50.3-6.3-13.8-12.6-27.7-18.7-41.5-1.3-3.1-2.7-6.5 1.5-9 4.3-2.6 7.6-.5 9.8 2.7 5 6.9 10 13.8 13.9 21.3 16 32.2 32.7 64.2 43.8 98.4 7.4 22.8 15.5 45.6 21 69.2 3.8 16 8 32 11.7 48 7.2 32.3 12 65 14.6 98-3.4 1-7 1-11.6 1Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M912 320.4c-5.8-35.4-5-69 11.3-103.1 29.1 32.8 28.4 71 27.8 108.3l-.2 15.7c5 1.9 7.7.1 10.1-1.5l2.4-1.4c12.5-5.5 16.3-3.2 18.4 10.7 3.8 25.2 4 50.7 4.2 76.1l.1 11c0 6.9-3.7 11.9-8.5 15.1a194 194 0 0 0-34.6 33c-6.6 7.3-13.2 14.7-20.4 21.4-9.9 9-26.7 12-37.6 3.7l-10.5-7.9C858.7 489.7 843 478 828 465.1a49 49 0 0 1-18.1-48.5c1.7-10.4 2.6-21 3.5-31.7.8-8.4 1.5-16.8 2.6-25.2 2.8-20.7 6.7-23.1 25.5-14.9 1.7.7 3.4 1.2 5.1 1.6 4.5 1.2 9.2 2.5 13.3 8l2-15c1.6-12 3.1-23.1 3-34.4v-.6c0-1.6 0-3.6-.8-4.2-18-12.2-14.7-28.2-6.7-43.7l1-2a91.9 91.9 0 0 0 11.9-31.7c0-1.2 1.1-2.3 2-3.4l1.2-1.4 1.5.3 1.5.4c1.5 10.4 7 18.7 12.4 27.1 4.6 7.1 9.2 14.2 11.5 22.5 2.6 9.9 1 18.2-6.1 24.5-7 6.3-8 13.6-7 22l.7 6c.6 4.7 1.2 9.5 1.4 14.3.9 17.7 3.6 19.9 22.9 16.4 1.9-10 1.3-20-.3-31.1Zm29.3 142c1-1 2.2-1.9 3.3-2.8a74 74 0 0 1 7.5-5.9c14-9 20.8-20.6 18.4-38.3-1.3-9.7-1-19.5-1-29.4.2-5.1.2-10.2.1-15.3v-2.4c0-4.6 0-9.3-4-13-4.6 1-8.9 3-13.1 5-6 2.7-12 5.4-18.5 5.4-7.4 0-14.8.2-22.2.5-23.6.8-47.2 1.7-69.9-7.8-7.8-3.3-10.9-.8-11.3 7.4-1 20-3.5 39.8-7.1 59.4l-.1.4c-1.2 6.3-2.5 13.7 3.6 18.8a7267 7267 0 0 0 65.2 52.8c7.8 6.4 15.8 5 21.1-2.6a148 148 0 0 1 13.9-16c4.7-5 9.6-10.2 14-16.2ZM921 274.7c1.2.6 2.5 1.3 3.8.8l12-1.5c-8 8.2-12.9 8.3-21.1.8 1.9-1.9 3.6-1 5.3-.1Z" fill="#000"/>`,
  variant24: (components, colors) => `<path d="M1313.4 698 9.7 694.7S43.1 485 106 365.7c17-32.3 81-128.7 141.8-189.6 40.8-41 87.7-56 89-62 2.2-9.7-11-41.4-8.8-48.5 8.1-25.5 9.5.8 42.1-31.8 18.3-18.2 1.4-29.6 21.6-43.2 29.8-20 60-8.7 87-7.6 18 .7 12.4 50.3 27.3 62.5 40.3 32.9 91.8 54 128 63.6 46.1 12 61.6-2.6 85.4-12.3 23.8-9.6 38.5 12.2 68.9-33.2 14.2-21.2-11-42.6 8.2-54C826.6-8.3 872.2-7.7 891.1 2c28.9 14.8 16.3 41.6 16.3 41.6s35.7 11.6 43 22c7.2 10 5 44 5 44s-2.8-13.7 63.4 23.5c84.2 47.4 179.2 187.2 223 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path d="M710.4 698a41.5 41.5 0 0 1-3.3-13.8c0-9.2-3.2-14.3-13.5-13.7-6.4.4-13-3.3-13-9.6-.2-8.2 7.8-6 12.7-5.7 9.3.7 12.2-4.1 12.4-12.1 0-4.6-.8-11 5.6-10.8 5.4 0 11.2 4 11.4 10 .4 9.8 4.5 14 14.1 13.6 8.7-.3 8.8 6 8.9 12.2-2.3 3.5-5.8 3.8-9.1 3.8-9 0-13.8 4-12.9 13 .7 6.6-3.7 9-8.5 12.5-1.6.5-3.2.7-4.8.6ZM472.4 698c-1.4-4.5-2-9.3-1.9-14 .8-10-3.1-14.5-13.3-13-4.7.7-8.2-1.6-11.2-4.9-1.8-1.9-3.6-3.8-2.6-6.7 1-2.7 3.5-3.8 6.2-3.5 13.3 1.7 21.4-1.9 19.7-17.4-.3-3.3 2-7 6.4-6 5.1 1 9.3 4.3 9 9.4-.6 11.3 4 15.2 15 14.2 9.7-.9 8.8 6.6 9.4 13.4-3 1-5.4 2.4-7.7 2.3-10.9-.6-16 3.7-14 15 .9 5.3-3.7 7.2-7.7 10.5-2.4.6-4.8.8-7.3.7ZM948.4 698c-1.8-3.2-3.7-6.5-3.7-9.7 0-11.6-1.8-20.2-17-17.6a9.5 9.5 0 0 1-10.6-9c0-6.9 6.4-5.8 10.8-5.6 10.1.6 15.3-3.2 14.6-14-.3-3.6 1.2-7.2 4-9.6 7.6 2 14.2 4.8 14.5 14.3.1 6.4 3.1 9.5 9.5 9.2 9-.6 12.4 3.8 11.4 12.3-2.5 3.2-6.2 2.5-9.5 2.9-7.3.8-12.3 3.5-11.1 12 1 6.4-2 10.4-8 14a11 11 0 0 1-4.9.8ZM236.9 698a27.7 27.7 0 0 1-3.3-11.2c-.2-11-3-17.7-16.3-16.2-5.2.6-11.6-3.5-11.3-9.8.3-6.5 7-4.6 11.3-4.8 12.7-.6 12.7-.5 16.3-21.8 7.7-2.3 12.6 1.2 13.1 8.7.7 10 5.4 13.7 14.7 13 6.7-.6 10.8 1.9 11 9 .2 8.2-6.5 7.3-11 6.7-10.5-1.5-12.5 3.9-11.8 12.5.4 4.9-.1 9.4-5.4 13.1-2.4.7-4.9 1-7.3.8ZM1186.3 698c-1.7-2.8-3.7-5.6-3.5-8.3.6-13-2.4-21.2-18-19.8-4.4.5-10.8-3.4-10.4-9.3.5-6.9 7.2-4.8 11.3-4.4 11 1.2 16-2.7 14.8-14a8.8 8.8 0 0 1 4.5-9.3c6 1.5 12 3.9 11.6 12-.3 8 3 11.8 11.2 11.3 4-.2 8 .4 8.1 5.8.2 5.7-2.7 8.9-8.5 8.6-8.5-.4-11.4 4.1-10.7 11.8.5 6.3-3.2 10.3-8 14.9-.5.7-1.8.7-2.4.7ZM611.4 540.8c3.4.4 6.7-.1 8.2 1.3 3.4 3.3 11.5 2.6 10.3 9.4-1 6.3-7.7 6.2-12.6 6-15-.5-14.2 11-15.4 21.5-8.3-.8-15.2-2-15.9-11.5-.6-7.4-5.5-9.2-11.4-9.2-7.5-.1-10.7-4-11-11-.2-7.6 5.5-7.7 10.5-7.9 7.8-.3 10.6-4.3 9.5-11.6-1.3-9.4 5-12.5 12-12.6 8-.1 6.6 7.2 7.2 12.4.6 5.5-1.7 12.7 8.6 13.2ZM821.6 521.5c3.9-4.9 9-5 13.3-6.4 1.2.9 2.3 1.2 2.5 1.9a55.4 55.4 0 0 0 22.3 26.3c3 1.9 7.4 2.7 8 7.8-2.7 7-9.3 6-15 6.3-7.5.4-12.3 2.3-10.8 11.4.7 4 .7 10-5 9.9-5.5 0-12.7-1.6-12.8-9.3-.2-9-4.2-11.7-12.6-11.6-10.7.2-9.9-8-10.7-16.4 11.6-1.5 24.7-1.8 20.8-19.9ZM1059.2 533c.1-3.5.3-6 .2-8.6-.5-7.4 5.7-8 10.2-8.9 6-1.1 6.5 4.2 6.7 8.5.5 10 1.3 18.6 15.6 17 5.2-.7 12.4 4 12.5 10 .1 6.1-7.1 6.1-12 6.3-8.6.2-13.8 3.2-13.7 12.7.1 4.2-.6 9.7-6.2 9.2-5.3-.5-11.9-2.6-12.2-9.2-.4-9.4-4.8-12-13.5-12.6-8.2-.5-8.2-8-9.1-13.4 5.8-8 18.8 2.9 21.5-11ZM1094 200.6c-2.4 2-4.8 1.9-7.2 1.6-6.6-.7-9.6 2-8.3 8.4 1 4.7-1 7.1-5.6 7.8-5.5 1-5.8-3.2-5.8-6.5.1-6.9-1.6-11-10-9.9-4 .6-8.4-1.9-9-5.6-.7-5 4.4-5.1 8.1-5.8 5-.8 9.2-2.1 9.4-8.2 0-2.8.9-6.5 4.8-6 3.6.6 7.9 1.9 7.7 6.8-.2 5.7 2.3 7.4 8 7.1 6.8-.4 8.2 4.4 8 10.3ZM953.5 221c-10.6 2.8-8.7-5.2-9.4-9.8-1.3-8.9-3.3-15.4-14.7-14.5-5.4.4-12-3-12.6-8.6-.7-7.7 7-7 12.2-7.7 7.6-1 12.8-4 13.4-12.5.2-4.2.8-10 6.4-9.1 5.1.7 12 2.5 12 9.5-.1 9 3.6 11.5 12.2 11.6 9.1.1 9.5 7.7 9.9 15.3-2.3.7-4.3 1.9-6.2 1.8-10.8-.7-17.6 2.2-15.5 14.9.8 5-1.7 8-7.7 9.1ZM1283.8 554.4c3.1 6.4-.4 9.7-4.9 9.6-15.5-.5-25.6 3.9-20.6 22.4-10.2.3-16-3.3-16.7-10.9-.8-8.3-4.9-11.3-12.1-11.5-10-.3-10.6-6.3-9.5-13.7 2.8-2.8 6.3-3 9.7-3.1 7.2-.2 10-4.2 9-10.8-1.5-10.4 6.1-13.2 13-13.1 7.8 0 6.1 8 6 13-.2 8.3 2 13.4 11.5 12.3 5.5-.6 9.8 2 14.6 5.8ZM381 540.8c2.9 1.3 5.7 3 8.3 4.8 6.4 5 4 8.5-2 11-2.5.8-5 1.2-7.6 1-11.6-1-16.8 3.7-14.6 15.6.3 1.5-.5 3.2-.8 5.4-8.7.3-14.3-2.7-15.4-11.5-.8-7-5-9.4-11.4-9-7.8.4-10.4-3.9-10.7-11-.4-8 5.3-7.7 10.3-7.7 8.5 0 11.6-4 10.5-12-1-8.3 3.8-12 11-12.4 8.2-.4 6.4 6.9 6 11.3-1.2 12.1 3.8 16.6 16.3 14.5ZM90.2 409.2c-2.4-13 7.3-11.7 12.9-14.1 3.4 1.2 4.1 3.3 4.3 5.4 1.2 12.4 3.2 23.4 20.3 21.2 3.5-.5 8.6 3 8.2 8.2-.5 5.3-5.3 6.7-9.5 6.6-11.3-.3-18.1 3.3-17 16 .3 3.2-1.4 6.3-5.1 6-5.6-.3-11-3.7-11.1-8.7-.5-11-6.8-13.5-15.7-14.3-5.6-.5-6.4-4.8-6.7-9.2-.5-5.4 3.5-6.2 7.4-6.7 6-.7 12.5-.4 12-10.4ZM550.4 294c-.5-10.2 7-11.6 13-11.5 7 0 6 7.2 5.9 12-.4 8.7 1.9 14.1 12 13.1 4-.4 7.2 2.2 10.6 3.9 2.8 1.3 5.4 3 5 6.6a6 6 0 0 1-6.4 5.3c-15.3-.7-25.5 3.8-20.8 22.2-9.4 0-15.4-2.7-16.5-9.7-1.4-8.6-5.7-12-13.6-12-6.8 0-9-4-9.2-9.7-.1-6.5 4.6-7.7 9.6-7.4 8.8.6 13.2-2.3 10.4-12.8ZM1045.4 303.2c9.9.8 15.2-2.3 14-12.1-1-7.6 3.7-11.6 10-12.1 8.4-.7 6.8 6.8 7 11.9.2 8.8 3.5 13.9 13 12.7 4.3-.5 7.2 1.7 10.2 4 2.4 1.9 5.5 3.2 4.8 6.9-.9 4-4.4 5.4-7.8 5.2-12-1-20 2-18.4 16.4.3 3-1.8 6.3-5.3 5.9-5.6-.7-11.9-3-12.3-9-.8-9.9-5.4-13.4-14.6-13.3-5.5.1-6.4-4.6-7.5-8.8-1.3-5.1 1.5-6.9 7-7.7ZM92 555.3c-5.2-10.6-1.7-15.5 8.7-15.5 9 0 12.1-3.5 9.6-12.7s5.7-10.7 11.5-11.7c6.7-1.2 7.2 5.2 7 9.6-.5 10.6 2 17.1 14.6 16.7 4.4-.2 10.6 3 10.7 9 .1 7.4-6.7 6.3-11.5 7-10.7 1.3-10.8 1.2-14.5 20.8-6.3 2.2-13.7-1.6-13.7-5.4-.2-15.7-11.9-14.7-22.3-17.8ZM872.2 273.3c3.8-4.7 8.5-5.1 14-6.2.7.9 1.3 1.8 1.8 2.9 6.2 16.7 6.3 16.5 21.2 24.5 3.4 1.8 9.2 3 8 8.5-1.1 6-6.7 5.7-11.4 5.6-8.2-.1-15.9-.2-14.6 11.7.4 4 1.3 9.8-4.6 10.2-5 .3-11.4-2.4-11.9-7.7-1-11.2-7.3-14-17-14.5-5.5-.2-6-5.3-6.5-9.6-.5-5 3-7.2 7.2-6.7 15.3 2 13.7-8.3 13.8-18.7ZM939 415.5c5.5-6.1.5-15.5 8.9-20.4 6.3 3 14 4.9 13.4 15-.4 7.2 4.9 8.3 10.4 8 7.1-.5 10.3 3.6 10.8 9.8.6 8-6 6.9-10.7 6.9-7.5 0-11.5 3.1-10.4 10.7 1.4 10.2-5.3 11.9-12.3 13.5a10.2 10.2 0 0 1-4.5-8c-1-10.5-3-19.1-17.3-17.6-4.3.4-10.4-3.8-10-9.6.3-6.2 6.4-5.2 11-5.8a64 64 0 0 0 10.6-2.5ZM415.2 216c-6.9-.7-12.4-3.8-12.3-9.7.1-7.3 7.5-6.7 12.7-7.5 6.8-1 12.5-2.6 12.3-11.4-.1-4 .2-9.4 6.1-9.2 5.2.2 10.6 2.3 10.2 9-.4 8.7 4.4 11.2 11.7 11 10.4 0 12.7 6.4 12.7 15-6.3 6.5-15.3-.2-21.6 4.5-2.6 4.3-.3 8.5 0 12.6.5 7-4.2 8.7-9.4 9.7-7 1.3-7.7-4.1-7.6-8.8.2-9.7-1.3-17.3-14.8-15.1ZM710.2 395.5c8.1 2.3 13.8 5.7 13.2 15-.4 7.3 5.4 7.8 10.8 7.5 7.4-.4 11.6 3.3 11.7 10.3.2 8-6.6 6.5-11.3 6.5-8 0-12.2 3-11.2 11.4 1.3 9.4-4.5 11.6-11.6 12.3a7 7 0 0 1-4-6.6c-.5-10.9-2.8-19.1-16.9-18.2-4.5.3-10.6-3.8-10.6-9.3 0-7.1 6.7-6.6 11.7-6.3 9.9.6 14.2-3.7 13.6-13.6-.3-3.4.2-6.9 4.6-9ZM491 435.8c-3.2 2-4.2 4.5-3.6 7 2.2 10.3-2.6 15-12.2 16.3-.8-.4-2-.6-2.2-1.2a66.4 66.4 0 0 0-22.9-25.6c-3-2-7.1-3.8-6.7-8.5a5.6 5.6 0 0 1 6.1-5.3c15 2 20.7-5.3 20.9-19.1 0-1 1.4-2 2.3-3.2 7.2.6 12.4 3.3 12.3 11.4-.1 7.2 4 10.2 10.3 10.1 8-.1 14.1 2.6 13.5 11.1-.7 9-9.1 4.9-14.3 6.2-.8.3-1.6.3-3.4.8ZM267.3 434.4c-11.7-.4-19.5 1.5-17.8 15.3 1.1 8.4-5.7 9-11.6 9.7-4.1-3.2-4.1-7.8-4.4-11.9-.6-9.2-4-14-14.3-13.4-6 .2-12.5-3.7-12.6-10.1 0-7 7.2-6 12-6 7.8 0 12-2.8 12.5-11 .2-4.4-.3-10.8 6.4-10.5 5.2.2 9.7 4 9.4 10.1-.5 10.3 5.4 12.1 13.9 11.5 4.4-.3 8.6.4 10.3 5.5 1.4 4.2 3 8.4-3.8 10.8ZM346.7 323.6c-3.7-3.5-7.7-3.6-11.5-3.6-7.1 0-8-5-8.3-10.4-.4-6.3 4.1-6.9 8.5-6.7 9 .5 13.8-2.6 12.3-12.5-1.2-8 4.8-11 10.6-11.5 8.2-1 6.6 6.5 6.3 11-.7 11 1.6 17.1 14.9 14.5 5.9-1.2 12.6 3.1 12.8 9.6.3 7.2-7 5.7-11.8 6-12.2.6-12.2.5-17.4 22-11.4-.3-14.3-8.4-16.4-18.4ZM1210.6 434.8c-8.9-.4-14.6 1.6-13.8 11.2.5 7.3-4.2 10.5-10.3 12.8-1-.7-2.8-1.4-2.8-2.2-1.1-13.5-4.2-24.6-21.6-24.2-3.2 0-9.5-3.8-7.9-9.8 1.4-5 6.7-4.9 10.8-4.5 9.8.7 15.8-1.9 14.7-13.2-.4-3.9.3-8.7 5.2-8.6 5.2 0 11.2 2.8 11.2 8.2.2 11 5.2 14.3 15 13.7 6.4-.4 7.6 4.4 8.4 9.2 1 6.2-3.5 6.8-9 7.4ZM270 185.2c3.7 8.8.7 12.5-7.4 11.9-9.8-.7-14.2 3.3-13 13.3 1.1 9.4-5.1 11.2-14 12-1.5-13.8-10.7-28.7 2.6-40 8.8-7.6 21.2-3.7 31.9 2.8ZM15.8 662.3c2.6-7.6 8.2-6.6 12.8-5.5 5.9 1.4 5.2 6.7 4.7 12-7 1.7-14.4 6-17.5-6.5ZM154.2 314c-3.2 8-8.5 5.7-13.5 5-2-5.7.4-8.8 4.7-10.2 3.8-1.3 7.4-.5 8.8 5.2Z" fill="#000"/><path d="M1307 698c-9.4-38.5-16.9-77.2-25.6-115.7-6.3-27.8-14-55-22.4-82.1-9.5-30.7-19.5-61.1-33-90.5-9.6-20.7-19.4-41.1-29.5-61.5a673 673 0 0 0-57.7-92.4 470.2 470.2 0 0 0-60.5-70 342.9 342.9 0 0 0-83-57.4c-3-1.5-6.6-2.3-9.2-4.3-17-12.7-33.7-6.3-44.8 12.9-30.8 53.2-78.6 77.6-137.2 85.4a19 19 0 0 1-6.4 0c-5.6-1.2-13.6-1.2-13-9.1.7-6.9 8-4.5 12.7-5.1 43.7-5.8 84-19.6 113.4-54.3 12.4-14.8 21.6-32.4 31.3-49.3 10.2-17.9 2.4-45-23.7-50.5-11.8-2.5-19.5-6.3-16.2-21.4 2-9.6-4.8-18.9-13.2-23-10.4-5-21.7-9.1-34.5-5.6-11.7 3.3-24.2 4.1-36.3 6-7.1 1-12.2 5.8-18 9.4-4.4 2.8-4.4 6.4-2.5 11 7 17.4 1 39.8-13.9 51-14.7 11.2-30.4 20.2-50 18.4-4.9-.5-8.9 1.2-12.8 4.4-14 11.8-30.4 14.5-48.7 14.3-38.8-.4-74.2-12.6-109.2-27.3-7.8-3.3-13.6-12.5-26.5-7.5 27 34.9 67 48.4 105.6 67.6a26 26 0 0 1-24.8 3c-51.4-17.5-91.9-47.6-117.2-97-8.4-16.5-14.9-33-18.1-51-2.3-12.6-5.7-13.8-17.6-8.4-13.2 6-24.9 14.3-35.7 23.6-12.5 10.8-20 24-18.1 41.5 1 8.4 0 17 .2 25.6a47.3 47.3 0 0 0 35.2 46 37 37 0 0 1 18.4 10.8c-14.6 6.6-40.5-1.2-53-15.9C377.8 90 391.1 21 437.3-3.2l5-2.8a39.9 39.9 0 0 0-54 19A80.5 80.5 0 0 1 349 56c-15.3 7.7-19.8 28.7-7.8 39.4 23.4 20.8 43 45.8 69.9 62.6 15.4 9.6 30.1 21 46.7 28 15.8 6.5 33.6 8.4 50.6 11.8 5 1 10.2.8 13.3 5.6.3 3.4-1.7 5.6-4.4 5.5-32.1-1.5-63.4-4.4-92-23a437.5 437.5 0 0 1-69-54.1c-11-11-23.1-6.1-34 0-39 22-72.5 50.9-102.9 83.7a615.2 615.2 0 0 0-87.4 123 870.6 870.6 0 0 0-50.5 108A1198.4 1198.4 0 0 0 47 548.6a558.2 558.2 0 0 0-20.6 102.1c-1.3 15.2-7.3 29.7-7.9 46.2-5.5 1-10.8 1-17.1 1 4.6-32.9 9.9-66 16.2-98.8 3.7-19.1 9.2-37.9 13.7-56.8 5.6-23.6 13.4-46.5 21.2-69.4a831.5 831.5 0 0 1 84-179c16.9-27 36-52.4 57-76 36.7-41.1 76.3-78 126-103 6.4-3.3 9.3-7 4.1-15.1C314.4 85 317.8 54 339 44.4c16.6-7.6 26.6-22 34.3-37.8a56.1 56.1 0 0 1 51.4-33.3c19.6-.5 39.2-.7 58.8-1 9 0 14.1 1.6 10.1 12.7C491.1-8 492-.5 499 4.5a8.7 8.7 0 0 1 4 6.1c4.4 31 27.1 45.6 52.1 57.7 19.8 9.6 39.6 20.3 60.5 26.3 21.8 6.3 44.5 12.1 67.7 10.5a46 46 0 0 0 26.9-10.8c6.3-5.4 14.2-4.9 21.6-6.4 17-3.4 32.5-9.8 45-22 11.2-11.2 12-22 3.3-35.3-7.8-12-3.3-34 8.5-40.9 3.5-2 8.7-2.8 9.8 1.6 3 11.4 9.8 6.6 15.9 4.8a159 159 0 0 1 55.3-8.2A58 58 0 0 1 906 3.5c7.8 6.9 9.7 15.6 9.8 25.3 0 7.6 2.4 11.9 11 13.9 24.7 5.7 33.8 17.7 34.2 43.1 0 5.3 1.4 8.3 6.3 11 34.6 18.7 70.4 35.4 101.6 60 29.3 23 53 51.1 75.5 80.4A719.4 719.4 0 0 1 1245 414c18.2 46.5 33.7 94 46.4 142.4 12 46 16 93.5 27.1 140.6-3.2.9-6.7.9-11.4.9Z" fill="#000"/><path d="M1122.7 698c-9.3-36.4-12.3-73.8-22.2-110-7.8-28.4-14-57.4-24.2-85-7.2-19.4-14-39-23.5-57.7-12.7-25-23.3-51.2-34.7-77-1.4-3-2.8-6.3 1.4-8.8 4.4-2.7 7.6-.6 9.9 2.7 5 7.3 10.2 14.6 14.2 22.5 16 31.2 32 62.7 43 96 7.5 22.8 15.6 45.5 21.2 69 3.9 16.5 8.2 33 12 49.4 7 32.2 11.9 65 14.5 97.9-3.4 1-7 1-11.6 1ZM219 698a451 451 0 0 1 4.4-86.5c3.7-29 4.4-58.3 11-87 3.9-17 9-33.6 13-50.4 7.4-32.1 18.1-63.5 34.6-92.4 2.4-4 4.8-8 7.4-12 2.3-3.3 4.1-8.7 9.5-6.2 5.7 2.8 3.2 8.2 1.8 12.5a320 320 0 0 1-10 26c-18 40-33 81.2-40.6 124-7.3 42-15.8 84.3-14 127.6.7 14-1.6 28-2.6 43.2-4.5 1.2-9 1.2-14.4 1.2ZM629.3 367.8c-1.5-9.8 2.8-16.7 6.6-23.8 11.4-21.4 8.4-30-11.6-42.7-17.7-11.3-35.3-23-44.2-44-5.8-14-4.4-28.3-6.2-42.4-1-7.2 2.4-16 12.3-16.7 9.4-.6 20.9-3.5 25.6 8.4 3.4 8.6 2.1 17-6.2 24-15 12.8-13.9 19.7 3.7 29.1 13.8 7.4 28.5 13.3 40.5 23.9 23.8 21 26 56 4.5 79.2-6.8 7.3-7.8 15.3-6 24.6.9 4.3 2.7 10.2-3.1 12.3-5.3 2-6.5-4-9.2-7-6.3-6.8-7.1-15-6.7-24.9ZM804.3 405.5c1.2 3.4 4.6 5.2 3 8.6-20.6.3-34.9-24.4-26-44 5-11.2 13.4-20.6 15.8-33.3 3-16.5 0-25.2-15-32.3-27-12.9-39.8-33-35.3-63.4 1.4-9.3 1.4-17.6-11.8-20.7-9-2.2-11.2-12.2-9.2-21 2-8.5 8.8-13.9 17-12.5 7.6 1.2 17.4 3.4 16.7 15.3-.2 3-.4 6.1 2 8.4 11 11 8.6 24.1 6 37.1-2.2 11.1 0 20.3 9.8 26.8 6.4 4.2 12.5 8.9 19.2 12.6a49 49 0 0 1 13 78.4c-14.3 16-15.7 25.7-5.2 40ZM851 92c16.8-7 17.8-16.8 17.5-33.6 0-5-2.4-10 .8-14.8 11.1 2.3 17.6 16.3 14 29.9a48 48 0 0 1-48.7 35.4 41.9 41.9 0 0 0-31.2 13c-7.7 7-16.5 10.5-27 4.4 18.8-9.4 31.1-30.8 55.7-28.2 6.8.7 12-3.5 18.8-6Z" fill="#000"/>`,
  variant23: (components, colors) => `<path d="M1313.4 698 9.7 694.7S43.1 485 106 365.7c17-32.4 81-128.7 141.8-189.6 40.8-41 87.7-56 89-62 2.2-9.7-11-41.4-8.8-48.5 8.1-25.5 9.5.8 42.1-31.8 18.3-18.2 1.4-29.6 21.6-43.2 29.8-20 60-8.7 87-7.6 18 .7 12.4 50.3 27.3 62.5 40.3 32.9 91.8 54 128 63.5 46.1 12.2 61.6-2.5 85.4-12.2 23.8-9.6 38.5 12.2 68.9-33.2 14.2-21.2-11-42.6 8.2-54C826.6-8.3 872.2-7.7 891.1 2c28.9 14.8 16.3 41.6 16.3 41.6s35.7 11.6 43 22c7.2 10 5 44 5 44s-2.8-13.7 63.4 23.5c84.2 47.4 179.2 187.2 223 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path d="M1307 698c-9.4-38.5-16.9-77.2-25.6-115.7-6.3-27.8-14-55-22.4-82.2-9.5-30.6-19.5-61-33-90.4-9.6-20.7-19.4-41.1-29.5-61.5a673 673 0 0 0-57.7-92.4 470.2 470.2 0 0 0-60.5-70 342.9 342.9 0 0 0-83-57.4c-3-1.5-6.6-2.3-9.2-4.3-17-12.7-33.7-6.3-44.8 12.9-30.8 53.2-78.6 77.6-137.2 85.4a19 19 0 0 1-6.4 0c-5.6-1.2-13.6-1.2-13-9.1.7-7 8-4.5 12.7-5.1 43.7-5.8 84-19.6 113.4-54.3 12.4-14.8 21.6-32.4 31.3-49.3 10.2-17.9 2.4-45-23.7-50.5-11.8-2.5-19.5-6.3-16.2-21.4 2-9.6-4.8-18.9-13.2-23-10.4-5-21.7-9.1-34.5-5.6-11.7 3.2-24.2 4.1-36.3 6-7.1 1-12.2 5.8-18 9.4-4.4 2.8-4.4 6.4-2.5 11 7 17.4 1 39.8-13.9 51-14.7 11.2-30.4 20.2-50 18.4-4.9-.5-8.9 1.2-12.8 4.4-14 11.8-30.4 14.5-48.7 14.3-38.8-.4-74.2-12.6-109.2-27.3-7.8-3.3-13.6-12.6-26.5-7.5 27 34.9 67 48.4 105.6 67.6a26 26 0 0 1-24.8 3c-51.4-17.5-91.9-47.6-117.2-97-8.4-16.5-14.9-33-18.1-51-2.3-12.6-5.7-13.8-17.6-8.4-13.2 6-24.9 14.3-35.7 23.6-12.5 10.8-20 24-18.1 41.5 1 8.4 0 17 .2 25.6a47.3 47.3 0 0 0 35.2 46 37 37 0 0 1 18.4 10.8c-14.6 6.6-40.5-1.2-53-15.9C377.8 89.8 391.1 21 437.3-3.2l5-2.8a39.9 39.9 0 0 0-54 19A80.5 80.5 0 0 1 349 56c-15.3 7.7-19.8 28.7-7.8 39.4 23.4 20.8 43 45.8 69.9 62.6 15.4 9.6 30.1 21 46.7 28 15.8 6.5 33.6 8.4 50.6 11.8 5 1 10.2.8 13.3 5.6.3 3.4-1.7 5.6-4.4 5.5-32.1-1.5-63.4-4.4-92-23a437.5 437.5 0 0 1-69-54.1c-11-11-23.1-6.1-34 0-39 22-72.5 50.9-102.9 83.7a615.2 615.2 0 0 0-87.4 123 870.6 870.6 0 0 0-50.5 108A1198.4 1198.4 0 0 0 47 548.6a558.2 558.2 0 0 0-20.6 102.1c-1.3 15.2-7.3 29.7-7.9 46.2-5.5 1-10.8 1-17.1 1 4.6-32.9 9.9-66 16.2-98.8 3.7-19.1 9.2-37.9 13.7-56.8 5.6-23.6 13.4-46.5 21.2-69.4a831.6 831.6 0 0 1 84-179c16.9-27 36-52.4 57-76 36.7-41.1 76.3-78 126-103 6.4-3.3 9.3-7 4.1-15.1C314.4 85 317.8 54 339 44.4c16.6-7.6 26.6-22 34.3-37.8a56.1 56.1 0 0 1 51.4-33.3c19.6-.5 39.2-.7 58.8-1 9 0 14.1 1.6 10.1 12.7C491.1-8 492-.5 499 4.5a8.7 8.7 0 0 1 4 6.1c4.4 31 27.1 45.6 52.1 57.7 19.8 9.6 39.6 20.3 60.5 26.3 21.8 6.3 44.5 12.1 67.7 10.5a46 46 0 0 0 26.9-10.8c6.3-5.4 14.2-4.9 21.6-6.4 17-3.4 32.5-9.8 45-22.1 11.2-11.2 12-22 3.3-35.3-7.8-11.9-3.3-33.8 8.5-40.8 3.5-2 8.7-2.8 9.8 1.6 3 11.4 9.8 6.6 15.9 4.8a159 159 0 0 1 55.3-8.2A58 58 0 0 1 906 3.5c7.8 6.9 9.7 15.6 9.8 25.3 0 7.6 2.4 11.9 11 13.9 24.7 5.6 33.8 17.7 34.2 43.1 0 5.3 1.4 8.3 6.3 11 34.6 18.7 70.4 35.4 101.6 60 29.3 23 53 51.1 75.5 80.4A719.4 719.4 0 0 1 1245 414c18.2 46.5 33.7 94 46.4 142.4 12 46 16 93.5 27.1 140.6-3.2.9-6.7.9-11.4.9Z" fill="#000"/><path d="M1122.7 698c-9.3-36.4-12.3-73.8-22.2-110-7.8-28.4-14-57.4-24.2-85-7.2-19.4-14-39-23.5-57.7-12.7-25-23.3-51.2-34.7-77-1.4-3-2.8-6.3 1.4-8.8 4.4-2.7 7.6-.6 9.9 2.7 5 7.3 10.2 14.6 14.2 22.5 16 31.2 32 62.7 43 96 7.5 22.8 15.6 45.5 21.2 69 3.9 16.5 8.2 33 12 49.4 7 32.2 11.9 65 14.5 97.9-3.4 1-7 1-11.6 1ZM219 698a451 451 0 0 1 4.4-86.5c3.7-29 4.4-58.3 11-87 3.9-17 9-33.6 13-50.4 7.4-32.1 18.1-63.5 34.6-92.4 2.4-4 4.8-8 7.4-12 2.3-3.3 4.1-8.7 9.5-6.2 5.7 2.8 3.2 8.2 1.8 12.4a320 320 0 0 1-10 26.1c-18 40-33 81.2-40.6 124-7.3 42-15.8 84.3-14 127.6.7 14-1.6 28-2.6 43.2-4.5 1.2-9 1.2-14.4 1.2ZM629.3 367.8c-1.5-9.8 2.8-16.7 6.6-23.9 11.4-21.3 8.4-29.9-11.6-42.6-17.7-11.3-35.3-23-44.2-44-5.8-14-4.4-28.3-6.2-42.4-1-7.2 2.4-16 12.3-16.7 9.4-.6 20.9-3.5 25.6 8.4 3.4 8.6 2.1 17-6.2 24-15 12.8-13.9 19.7 3.7 29.1 13.8 7.4 28.5 13.3 40.5 23.9 23.8 21 26 56 4.5 79.2-6.8 7.3-7.8 15.3-6 24.6.9 4.3 2.7 10.2-3.1 12.3-5.3 2-6.5-4-9.2-7-6.3-6.8-7.1-15-6.7-24.9ZM804.3 405.5c1.2 3.4 4.6 5.2 3 8.6-20.6.3-34.9-24.4-26-44 5-11.3 13.4-20.6 15.8-33.3 3-16.5 0-25.2-15-32.3-27-12.9-39.8-33-35.3-63.4 1.4-9.4 1.4-17.6-11.8-20.7-9-2.2-11.2-12.2-9.2-21 2-8.5 8.8-13.9 17-12.6 7.6 1.3 17.4 3.5 16.7 15.4-.2 3-.4 6.1 2 8.4 11 11 8.6 24.1 6 37.1-2.2 11.1 0 20.3 9.8 26.8 6.4 4.2 12.5 8.9 19.2 12.6a49 49 0 0 1 13 78.4c-14.3 16-15.7 25.7-5.2 40ZM851 92c16.8-7 17.8-16.8 17.5-33.6 0-5-2.4-10 .8-14.9 11.1 2.4 17.6 16.4 14 30a48 48 0 0 1-48.7 35.4 41.9 41.9 0 0 0-31.2 13c-7.7 7-16.5 10.5-27 4.4 18.8-9.4 31.1-30.8 55.7-28.2 6.8.7 12-3.5 18.8-6Z" fill="#000"/>`,
  variant22: (components, colors) => `<path d="M1308 692 16 688.7S53.7 481.5 111.3 360C237.7 93.7 491.2 44.3 513.3 56.7c32 18 62.4 40.7 152 40.7 91.4 0 149.3-39.5 149.3-39.5s135.8 32.3 201.4 69.5c83.4 47.4 177.7 187 221 295.9 46.2 115.6 71 268.7 71 268.7Z" fill="#fff"/><g fill="#000"><path d="M728.6 692c-4.3-25.7 12-38.5 31-49.3 10.9-6.2 27.6-3.2 39 6 7.7 6 8.4 15.2 11.3 23.4 1.7 4.7 2.4 9.8 3.6 14.7 6.4 3 13.7-.6 20.2 4.4a455 455 0 0 1-49.2-.2c-1.3-7.2-2.2-13.2-8.8-15.6-6.1-2.1-10.4 2.2-14.3 6-2.9 2.7-3.1 6.7-3.3 10.6-3.2 0-6.3-.3-9.4-1-2-12.7 5.2-19 14.4-23 18.2-8 26.4 4.7 33.5 21.6 2.8-18.8-2.6-35.2-11.6-36.7-12.8-2-25.8-3.2-36.6 8a54.2 54.2 0 0 0-13.1 31h-6.7ZM1182.7 692c4.9-29.4 27.1-45.5 56.5-41.7 14.7 2 26.7 19.7 26.5 40.6a25 25 0 0 1-11.8.3c-3.2-25.6-11.3-32.4-33.8-28.7-14 2.3-26.6 16.8-25.8 29.5h-11.6ZM477.6 692a53 53 0 0 1 24.2-34.7c27.4-16.8 50-8.6 59 22.3 1 3.6 2.5 7.1 4.1 11.6-5.2.8-10.6.8-15.9 0 .6-15.7-5.5-27.3-16.1-28.7-19.8-2.7-39.5 5.7-43.6 29.5h-11.7ZM107.4 692c-4.3-17.2-27.2-35.2-45.3-35-17.4.4-30.5 13-34.2 34-2.1 1-4 1-6.9 1 .4-23 9.3-37.2 25.2-41.8 24.3-7 46.6.9 62 22 5.5 7.3 8.1 17.8 20.4 19-6.3.8-13.2.8-21.2.8Z"/><path d="M498 692c12.7-17.4 23.2-21.3 35.8-15.2 6.1 3 7.4 8.8 11 14.3-15 .9-30.3.9-46.8.9ZM1203.1 692c15.3-23.6 31.4-24 46.6-.8-14.9.8-30.1.8-46.6.8ZM38.8 692c4.6-15.7 17.4-19.8 32-20.2 12.6-.2 21.4 5.9 25.4 19.2-2 1-3.9 1-7.3.3-17.6-15-32.3-14.6-41 .7h-9ZM671.6 478.7c35.7 22.3 35.5 53.2 33.8 86.4-.1 3.3-1.5 5.9-5 6.3-3.4.3-5.7-1.6-7.1-4.4-2-4-1.5-8.2-.7-12.5 3.5-17.5 0-33.8-8.5-49.2-7.2-12.6-32.2-22.1-50.7-19.2a55.6 55.6 0 0 0-47 52c-.2 3.5 1.3 8.9-4.4 8.8-5.3 0-4.6-5.1-4.8-8.8a62.8 62.8 0 0 1 56.2-64.3c12.7-1 25.3-.4 38.2 4.9ZM906.3 348.4c-14.8-23-35.3-30-60.6-26.3-20.7 3-37.3 24-38.9 50-.4 7.6.4 15.3 2.2 22.7 1.5 6.1-.6 12-6.9 13-6.8 1.2-7.9-5.4-8.4-10.3-2.6-26 2.6-50.8 19.2-70.7 14-16.8 35-18.9 55.8-16.3 31 3.7 52 26 54.5 59.7.3 4.6.8 9.5-5.8 11.7-7-9.8-1.8-23.7-11-33.5ZM365.6 380.4c-17.1 16-20 36.2-17.7 57.4-8.2.6-8.9-4.2-9.7-8.1a66 66 0 0 1 28.6-64.9c24.2-14.5 57.4-14 75.7 3.4a90.8 90.8 0 0 1 27.2 66.4c0 3.9-.2 8.2-5.5 8.2-5 0-7.7-3.5-8.4-8.1-1.2-8-2-16-3.1-24.1-6-46-57.7-54.8-87.1-30.2ZM1172.3 432.6c-.2 5.5-.2 10.3-6.5 9.5-6.5-.9-7.5-6.2-7.7-11.5-.4-15-2.8-29.4-10.3-42.7a37.5 37.5 0 0 0-25.5-19.2c-43.7-8.9-73 19.5-72.1 58.6 0 3.7 1.4 7.7-2.6 11.3-6.9-1.2-7.5-7.4-7.5-12.3-.6-48.8 35.7-77.3 80.7-70 25.6 4.2 37.8 22.6 45.5 44.3 3.4 9.6 7.7 20 6 32ZM561.1 270.8c20.9-18.4 42-14.7 62.6-2.3a49.1 49.1 0 0 1 26 47.5c-.3 5.4-.4 11.1-6 14.5-6.3-2.3-4.6-7-4-11.6 3.4-28.6-30.3-58.8-57.3-50-13.2 4.5-20.7 17-23.5 31-1.8 8.7-2.1 17.7-3.1 26.6-.5 4.1 0 9.9-5.8 9.6-6-.3-8-5.3-7.4-11.2 1.8-19.2 5.5-37.8 18.5-54.1ZM204.3 530c4.2 10 7 20.7 8 31.6.5 5 1 9.3-6 11.1-3.1-11-6-21.5-9.3-31.8-4.2-12.7-21.6-24.6-34.3-24-17.3.6-25.9 11.2-25.4 30.8.2 10.4 5.2 20.7.5 31.7-6 .4-11.2-1.4-11.8-7.1-1.2-11.8-4.3-23.4-1.6-35.4 7-30.7 36-41.9 64.9-21.8a49.7 49.7 0 0 1 15 15ZM895.9 217.6c-.6 5-1.3 9.4-6.7 8-4.4-1.2-3.2-5.2-3-8.6 2.7-32.5-18.2-46.6-41.8-53.4-12-3.5-26.1 5.2-32.6 18.6a58.9 58.9 0 0 0-7.4 31.7c.2 3 .1 6-.2 9-.3 4.7-.2 10.2-7 9.5-6-.6-7-5.6-6.6-10.5 1.7-17.2 3.7-33.8 13.6-49.4 13.8-21.8 46.8-20 63.5-10.5 20.9 12 32 29.4 28.2 55.6ZM396.8 148.8c3.2 10.2 6.5 19.4 8.8 28.9 1.7 6.8.2 12.7-9.2 14l-8.8-33.1a48 48 0 0 0-9.7-19.1c-14.3-16.8-27-19.2-45.2-7-18.4 12.5-30 28.7-23.8 52.8.7 2.6.9 5-3 8.7-8.4-7.6-10.4-17.3-8.8-27.6a57.4 57.4 0 0 1 50.4-47.9c21.4-3 38.3 6.8 49.3 30.3ZM876.6 519c-26.6-4.5-40.6 9.8-35.9 36 1 5.9 2.5 11.6 2.2 17.6-.2 3.6-.8 7.4-5.3 7.2a7 7 0 0 1-6.8-6.5c-1.8-15.6-4-31.2.4-46.8 3.4-12.1 24-24.8 37.8-21.5 21 5 45.3 18.8 44.6 47.5-.2 6.6 6.5 14-3 21-9.8-19.2-6.5-46.6-34-54.5ZM357 664.1c-4-30.4-35.2-50.7-61-40.6-14.4 5.7-22 23.3-18.4 43 .8 4.5 3.5 8.9-1.3 14.6-14.2-11.2-8.5-26.6-7.8-39.4.7-16.4 17-30 34.6-32.2 24-3 51.3 12.5 59.7 34.1 5.4 13.8 5 31-1 35.3-4.9-3.4-4.2-8.8-4.8-14.8ZM991.9 628.3c-12 12.8-16.2 26.5-9.1 42.5 1.4 3.2 3 6.9-1.4 8.6-4.5 1.7-5.5-2-7-5.3-8.6-20-2.2-47.4 13.5-57.8 19.6-12.8 48.6-7.2 67.3 10.9 13 12.6 11.8 29.2 15.8 44.4a6 6 0 0 1-5.3 7.4c-3.8.4-4.7-3.2-5.3-6-.8-3.7-.8-7.6-1.1-11.4a44.2 44.2 0 0 0-67.4-33.3Z"/><path d="M605.3 545.1c-1.4 3.2-1.9 6.2-5.2 6-3.6-.4-4.6-3.3-5-6.4a43.8 43.8 0 0 1 10.1-33.1C618.6 495.4 638 491 658 494c9 1.4 14.8 10.8 18 18.5a60 60 0 0 1 2 41.2c-.8 2.5-1.4 5-4.6 5.1-3.1.1-4-2.3-5.3-4.6-2.4-4.4-1.8-8.6-.7-13.4 2.5-10.9.8-21-7.9-29.1-8.5-8-17.6-5.3-27.2-2.5-17.5 5.2-24.3 18.1-27 35.8ZM368.6 412.8c-1.5 10 2.3 19.5-3 28.2-8.8-6.7-11.2-23.8-6-38.5 4.8-14.4 25.6-25 45.9-26.5 16.6-1.2 27.4 10.2 33.5 30 3.2 10.3 6.3 20.8-3 29.8-6.5-2.7-5.9-7.3-5.9-11.4 0-8-2.2-15.3-5.3-22.2-6-13.6-18.2-17.6-31.5-11-9.7 5-20 9.4-24.7 21.6ZM1114 388.4c-34 1-45.5 21.3-43.9 53.5a34.6 34.6 0 0 1-3.2-45.5c15.7-19.3 45.8-26.8 60.2-15 15.6 12.9 22 39.7 11.7 53.7-11.2-14.2-4-37.8-24.7-46.8ZM903.5 374.3c-.8 4.9 1.8 11.2-4.5 11.1-5.8 0-4.4-6.1-4.8-10.1-2-19.1-25.3-36.6-43.7-32.2-11.6 2.9-17.2 11.2-18 23-.7 9.6 1.9 19.4-2.2 28.7-9.3-3.6-13.2-21-9.3-39.1 3.6-16.7 21.4-28 42.4-25 19.3 2.8 41.6 16.6 40 43.6ZM129 380.3c.7 5.9-.2 10.3-3.6 14-11.7-8.4-12.4-34.2-1.4-50.3 12.3-18.2 36.5-19 61.9-2.2 12.4 8.3 18.3 31.3 10.7 43.8-6.7-2.7-6-9.4-7.4-14.7-4.5-17.4-24.7-31.2-42-28.2-13.6 2.2-21.5 18-18.2 37.6Z"/><path d="M216.1 352c-.2 6.2 2.4 10.8 3.9 15.6 1.6 5.6 1.2 10.6-6.3 15-7-46.8-32-68.7-79-59.4-.6-9.3 4.3-12.2 9.6-12.7 31.1-3.1 56.2 5.3 71.8 41.4ZM884 536c13.3 15.8 14.8 21.7 9 33.5-7.2-5.3-7.9-14.7-13.6-20.9-4.8-5.3-9.6-8.3-16.4-5.9-6.4 2.4-4.8 8.2-4.4 13.2l1.2 13.9c.4 3.7 2 8.3-3.3 9.4-4.7 1-7.8-2.3-9.5-6.6-3.6-8.5-.3-31 5.8-36.2 9.7-8.2 20.2-6.2 31.3-.3ZM296.5 666.4c-2.4 2.1-3 6.3-7.1 6.6-6.8-10.9-5.3-23.4 3.6-31.6a34.9 34.9 0 0 1 43.1-2.6c7.4 5.4 12.4 27 8.3 35-1.3 2.2-2.5 4.6-5.7 3.9-2.8-.6-4.2-2.7-4.5-5.5-.2-3.3-.2-6.8-.3-10.2-.7-12.7-9.1-20.7-21-20-12.6.6-18.1 8-16.7 23.6l.3.8ZM629.5 318.8c-5.2 5.3-7.8 3.2-9-2.3-.7-3.3-.2-7-1.7-9.9a23.8 23.8 0 0 0-20.2-13c-9.3-.6-11.3 6.8-15 13-3.8 6.6-1 15.4-7.8 21.4-12.6-4.2-7.2-14-5.2-20.8 5.6-19.2 16.8-25.6 36.2-22.6 13 2.1 23.5 17.4 22.7 34.2ZM166.6 530.8c20 5.6 31.2 24.2 22.7 39.2-3.3-9-9-15.4-13.7-22.4-4.4-6.4-10.6-7.3-16.8-4.7-6 2.4-6.3 8.5-5.4 14.2.7 4.2 1.9 8.3 2.7 12.4.8 3.7 2.6 8.5-2.8 9.4-4.7.9-8.8-1.3-11-6.5a30.3 30.3 0 0 1 24.3-41.6ZM316.5 174.9c2.7-16.6 9.6-27.5 27-30 18.4-2.6 36.2 12.9 35 31.7-.3 4-.4 8.3-5.5 8.6-5 .3-6-3.6-6.4-7.8-.3-2.9-.4-6.1-1.8-8.6-4-7.7-6.8-17.5-17.7-17.7-8-.2-19.9 13-21.6 22.5-.7 3.5 1 7.7-2.6 10.7-5-.6-5.2-4.9-6.4-9.4ZM1029.6 645.7c-26.6-11.3-31.4 7.2-35.7 26.8-5.2-11.7-4.7-22 2-30.7 6.2-8.2 26.4-11.7 36.6-7.5 10.5 4.3 16 12.4 15.4 23.8-.4 6.6 4.2 18.4-3.8 18.8-9.8.6-4.1-11.1-5.2-17.3-1-6-3.8-10.2-9.3-14ZM857.7 183.2c16.8 6.2 21.5 17.5 15.7 36-6.4-1-4.3-6.5-4.9-10-1.7-9.3-7-14.9-15.2-18.6-9.7-4.3-16.5-1-20.4 8.3-2.3 5.4-3.9 11.1-4.8 17-.6 4.6-1.8 7.6-6.8 6.5-4.4-1-5.3-4.4-4.8-8.9 2.6-25.7 13.5-34 41.2-30.3ZM1016.5 152.4c-7.8 13.1-1.4 27.4-5.4 40.4-11.3-5-14.5-25-7.1-38.7 11.7-21.4 15.7-24.4 25.4-18l-13 16.3ZM643.4 546.3c-.2-7 0-14.6-6.7-16.1-9.7-2.1-10.5 9-15.4 14-6-6.4-4.7-16.4 2.4-22 8.3-6.7 19.7-6.3 24.5 2 3.4 5.7 4.7 12.6 6.3 19.1.7 2.8.4 6.3-3 7.7-3.7 1.5-6.5.4-8-4.7ZM877.8 379.4a82.1 82.1 0 0 1-4.6-8.3c-2-3.6-4.7-6.3-9-5.2-3.6.8-5.6 3.6-6.1 7.3-.4 3.3-.4 6.7-1 10a4.8 4.8 0 0 1-4.2 4c-3 .5-4.6-1.6-5.6-4-3.3-7.8 3.9-24.5 12-27.9 9-3.8 20 2 23.8 12.8 1.6 4.8 3.4 10.3-5.3 11.3ZM393.4 402c14.4 1.7 20.7 8.7 21.7 22.5.3 3.1.7 6.2-3.2 7-4 1-6.5-.7-7-5-.3-2.5-.2-5.3-1.2-7.5-1.8-4-5.8-6.6-10.1-6.5-4.2 0-4.9 4-6.3 7.1-1.7 3.6.1 8.9-5 10.9-10.6-10.3-6.4-22.3 11-28.4ZM1248.8 517.4c-4.6 12.5-1.5 25.9-8.8 37.7-10-29.2.2-61 25.8-61.8-2.5 10.2-13.8 13.7-17 24ZM1112.4 408.9c3.6 4.9 6 9.3 7.2 14.3 1 3.6 1.3 7-3.1 8.2-4 1-6.4-1.1-7.4-5-1.7-6.2-3.4-13.7-10.9-13.8-9.3 0-7.3 10.8-12.1 16.8-7.5-8.1-5.3-17 .2-22.6 7.7-7.6 17.5-7.2 26.1 2ZM166.8 366.2c-10.8-2-13.7 3.8-14 12.6-.3 4 .2 9.8-6.2 8.4-5-1-5.2-5.7-4.5-10.3 2.7-19.5 17.1-28.5 30.1-18.7 7.4 5.5 7 12.5 5 20.8-7.7-1.2-4.6-10-10.4-12.8ZM1045.8 147c.8.9 1.2 1.5 1 1.6-11 9.6-19.4 20.6-18 38.1-11-5.9-8.4-13.9-7.1-20 2.5-12.2 10-20 24-19.7ZM1261.2 544.3c-.8 3-1 5.2-3.8 5.4-5.5-11.7-1.3-29.4 8.5-35.8 2.7-1.8 5.5-2 7.8.9 2.2 2.7 2 5.6-.5 7.9-6.5 5.4-8.4 13.4-12 21.6Z"/><path d="M869.2 571c-10.7 0-8.3-7-7-12.4 1.4-5.2 5.2-9.7 11.1-8 8.4 2.2 10.5 8.7 9.1 16.5-3.5 4.7-9.6-2-13.2 4ZM296.4 666.5c10.5-13.2 19.8-14.2 26.5-2.5 2.4 4.3 4.2 9.6-.7 12.5-5.8 3.6-8-1.4-9.5-6.3-.4-1-1.5-2-2.1-2.8-4.5-2.3-8.6 5.4-13.5-.4-.6-.6-.6-.5-.7-.5ZM160 555c4.5-5.8 9.5-5.7 13.9-2.5 5 3.6 5 9.2 3.4 14.8-19.4 3.2-19.4 3.2-17.2-12.2ZM1005.4 659.5c7.2-4.8 13.6-5.7 18.3 1.7 3.1 5 7.6 10.9.2 16-6.2-1-5.4-7.9-10.6-10.4l-9.5 2.6c-4-4-1.2-6.6 1.6-9.9ZM335.8 170.2c5-4.8 10-4.4 14.7-2.5 5 2 7.7 6.4 8.4 11.7.3 2.2-.9 4.4-3 5.2-6.5 2.6-6.4-5.2-10.3-7-4.6-1.4-5.4 5.1-9.9 4.5-4.2-3.4-2-7.3.1-12ZM850.1 214.5c-4 2.7-6 10.5-11.2 5.2-4.3-4.5-1.3-11 2.9-14.5 4.7-4 11-5 15.6.5 2 2.7 4.2 6.4 3 10.8-4.3 3.7-5.9-4.2-10.3-2ZM590.7 322.8c-1.8-10.3 3-17 11.9-17.3 8-.3 12 6 10.6 14.4-5.3 3-6.5-3.6-10.3-3.5-3.7 2.7-4.6 10-12.2 6.4ZM1045.4 166.8c6-.1 11.2-.7 13.6 5.7 1.2 3.4 5 6.8 1.3 10.3-4 3.8-7 0-9-3.1-4.3-6.7-7.9 2.4-12.5.2-.5-5.3-2-10.8 6.6-13ZM1082.8 176c0 5.2-1.6 9-6 9.2-4.9.1-5.8-4.4-6.4-8.2-.6-4-3.4-7.8-1.9-13.2 6.8 1.5 11.1 5.4 14.3 12.2ZM95.9 393.3c1.8-3.3 2.6-6.4 6.9-7 2.3 6.2 6.7 12.2.5 18.8-2 2.1-4.8 4.1-7.6 1.8-4.7-4-1-8.4.2-13.6ZM1269 537.6c9.3-7.8 10.2-7.2 14 9.3-4.6-1.5-8.7-.3-12.2 1.2-4-3-3-6.4-1.8-10.5Z"/></g><path fill-rule="evenodd" clip-rule="evenodd" d="M1301.7 692c-6.3-26-11.8-51.9-17.4-77.9l-8.4-39c-8-36.6-18.6-72.3-30.1-107.6a677 677 0 0 0-42.2-102.8l-7.1-13.7a804.1 804.1 0 0 0-27.6-50.7c-27.6-45.3-58.4-88.3-97.4-124a336.4 336.4 0 0 0-102.8-65c-7-2.8-13.9-6-20.8-9.1-8-3.7-15.9-7.3-24.1-10.5-10.6-4-14.4-.7-18.9 7.3-8 14.7-18 28-33 36-40.4 21.6-82.6 33.2-127 13.6-18.3-8.1-35.3-20-48.8-35.4-6-7-12.2-8.3-20.5-9.5-22-3.3-36.8 4.7-49.3 23.1C610 151 584 160 556.6 162.6c-39.9 3.8-76-6.6-108.4-31.8a203.6 203.6 0 0 1-44.8-44.3l-9.7 4.5c-7 3.1-13.7 6.2-20 10-9.6 6-19.7 11-29.8 16-11.6 6-23.2 11.7-34.1 18.9-32 20.8-60 45.8-85.8 73.7a604 604 0 0 0-86.7 122.8 867.4 867.4 0 0 0-50 108.1 1213.2 1213.2 0 0 0-34.2 102 560 560 0 0 0-20.3 102.2c-.6 6.8-2.1 13.6-3.7 20.4-1.9 8.3-3.8 16.8-4.1 25.8-5.5 1-10.7 1-17 1 4.6-32.9 9.8-66 16-98.8 2.4-12 5.4-23.7 8.4-35.4l5.3-21.5c5.2-22.6 12.7-44.6 20-66.6l.1-.1.9-2.6a835.3 835.3 0 0 1 83.3-179c17-27.2 36.2-53 57.3-77 37.5-43 79.4-80.3 130.6-105.9l10.8-5.4c36.1-18.2 72.3-36.4 112.5-44.2 11-2.1 22.2-4.6 33-7.6 12.8-3.5 15.2-9.1 10.4-21.1l-1-2.2c-.7-1.6-1.5-3.3-1.7-5v-.4c-.6-3.6-1.3-7.8 3.8-8.9 4.3-1 5.5 1.6 7 5l.6 1.1c1.6 3.2 3 6.5 4.5 9.7 4.8 10.8 9.6 21.7 18.7 30.6 17 16.6 38 24.2 59.9 27.2l5.3.7c25 3.3 50 6.7 75.4 5.4 35.4-1.8 70.4-5.5 104.3-16.5 5.2-1.7 9.8-4.8 14.1-8.3 7-5.8 6.5-10.6.5-16.8-9-9.2-11-20.6-10.4-32.6 4-1.5 7.1-.5 7.7 1.8 7 30.4 29.7 36 56 39 34 3.8 66.4 14.3 98.9 25a399.8 399.8 0 0 1 71.4 34.6l18.7 10.5a271.8 271.8 0 0 1 67.1 53.2c22.8 24.3 44.1 50 62.7 77.6a762 762 0 0 1 45.1 74.5 1005 1005 0 0 1 86.8 242c5.7 25.4 10 51.3 14.3 77.5 2.2 13.2 4.3 26.4 6.7 39.7-3.2.9-6.7.9-11.3.9ZM575.3 143a84 84 0 0 0 49.9-37.7c-2.9-2.4-6-3-9.2-3.5l-3-.5c-6.5-1.5-13.2-2.7-19.9-3.9-27-4.8-54.1-9.7-74.2-32.8-1.4-1.5-4.7-1.7-7.1-1.8-27.6-.5-53.6 6.9-79.6 14.3l-11.3 3.2c.8 5.6 2.6 9 5.8 12.2 12 12.3 25.3 23.2 39.7 32.5 33 21 68.2 30.7 108.9 18Zm224.8.3c-31.6 4.3-57.3-9-81.2-27.6-1.6-1.7-3.3-3-5-4.2-3-2.4-5.7-4.5-6.9-8.4 10.1-3.8 20.7-5.8 31.2-7.9a178 178 0 0 0 33.2-8.6l5.3-1.8c4.4-1.4 8.8-2.8 11.9-5.8 16.8-16.2 36.3-15.6 56.5-10.6 13 3.3 26 7 39.6 11l19 5.6-5.6 6.5c-14.2 16.6-26.7 31.3-47 38.5-16.8 6-33.4 11-51 13.3Z" fill="#000"/><path d="M1119.6 692c-9.1-36.9-12.1-74.7-22-111.2-7.7-28.1-13.9-56.8-23.8-84-7-19.4-13.7-39-23-57.8-12.7-25-23.1-51.2-34.4-77-1.3-3-2.9-6.3 1.3-8.8 4.3-2.6 7.4-.5 9.8 2.6 3.8 5 7.8 10.2 10.6 15.9 10 20.4 19.4 41.1 29.1 61.6A612.7 612.7 0 0 1 1101 529c9 31.6 17.5 63.6 21.5 96.6 2.6 21.4 7 42.7 8.6 65.4-3.3 1-6.8 1-11.4 1ZM221.2 692c-.6-3 .4-5.8.4-8.7 0-49.6 9.7-98 16.8-146.7 5.1-35 13.4-69 22.8-102.9 6.8-24.4 18-47.5 32-69 2.3-3.6 4-10 10-6.9 6.3 3.2 3.3 9 1.4 13.6-7.2 17.6-16 34.7-22 52.7a740.8 740.8 0 0 0-31.3 138.7c-1 8.5-2.8 16.8-5 25-7.5 28.5-3.8 58.4-11 87-1.2 4.7.2 10.1.2 16.2-4.5 1-8.9 1-14.3 1Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M648.9 165.5c-9 6.6-10.5 15.7-3.6 28.3l4 2.7c2.3 1.5 4.3 3 6.5 3.6 9.5 3 17-2 21.6-9.1 4.7-7 5.5-16.9-1.9-22-7.3-5.1-16.6-10.9-26.6-3.5Zm5.4 17.4Zm0 0c3.8 2.8 7.6 3.4 10.9-.5a3.4 3.4 0 0 0-1.2-5.3c-4.4-1.6-9.2-2.6-9.7 5.8Z" fill="#000"/>`,
  variant21: (components, colors) => `<path d="M1303 692 16 688.7S53.5 481.5 111 360C236.9 93.7 489.4 44.3 511.3 56.7c32 18 62.3 40.7 151.4 40.7 91.1 0 148.8-39.5 148.8-39.5s135.3 32.3 200.6 69.5c83.1 47.4 177 187 220.2 295.9 46 115.6 70.7 268.7 70.7 268.7Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1296.8 692c-6.3-26-11.8-51.9-17.3-77.9l-8.4-39c-8-36.6-18.6-72.3-30-107.6a678.2 678.2 0 0 0-42.1-102.8l-7-13.7a802.4 802.4 0 0 0-27.6-50.7c-27.4-45.3-58.1-88.3-97-124a334.8 334.8 0 0 0-102.4-65c-7-2.8-13.8-6-20.7-9.1-7.9-3.7-15.8-7.3-24-10.5-10.6-4-14.4-.7-18.8 7.3-8 14.7-18 28-32.9 36-40.3 21.6-82.3 33.2-126.5 13.6a138 138 0 0 1-48.6-35.4c-6-7-12.2-8.3-20.5-9.5-22-3.3-36.7 4.7-49 23.1-16.3 24.2-42.3 33.2-69.5 35.8a146.6 146.6 0 0 1-108-31.8A203.2 203.2 0 0 1 402 86.5l-9.7 4.5c-6.9 3.1-13.6 6.2-19.8 10-9.6 6-19.7 11-29.8 16a347.3 347.3 0 0 0-34 18.9 454.4 454.4 0 0 0-85.4 73.7 604 604 0 0 0-86.3 122.8 869 869 0 0 0-50 108.1 1216.5 1216.5 0 0 0-34 102 562 562 0 0 0-20.2 102.2c-.6 6.8-2.1 13.6-3.7 20.4-1.9 8.3-3.8 16.8-4.1 25.8-5.5 1-10.6 1-16.9 1 4.5-32.9 9.7-66 16-98.8 2.3-12 5.3-23.7 8.3-35.4l5.3-21.5c5.2-22.6 12.6-44.6 20-66.6l.9-2.7a836.3 836.3 0 0 1 83-179c17-27.2 36-53 57.1-77 37.3-43 79.1-80.3 130-105.9l10.8-5.4c36-18.2 72-36.4 112-44.2 11.1-2.1 22.2-4.6 33-7.6 12.7-3.5 15.2-9.1 10.3-21.1l-1-2.2c-.7-1.6-1.4-3.3-1.7-5v-.4c-.6-3.6-1.2-7.8 3.8-8.9 4.3-1 5.5 1.6 7 5l.6 1.1c1.6 3.2 3 6.5 4.5 9.7 4.8 10.8 9.6 21.7 18.6 30.6a101 101 0 0 0 59.7 27.2l5.3.7c24.8 3.3 49.7 6.7 75 5.4 35.3-1.8 70.2-5.5 104-16.5 5.2-1.7 9.7-4.8 14-8.3 7-5.8 6.5-10.6.5-16.8-8.9-9.2-11-20.6-10.3-32.6 4-1.5 7-.5 7.6 1.8 7 30.4 29.6 36 55.8 39 33.8 3.8 66.1 14.3 98.5 25 25.4 8.5 48.3 21.6 71.2 34.6l18.6 10.5c25 13.8 47.2 32.1 66.9 53.2 22.7 24.3 43.9 50 62.4 77.6 16.1 24 31.5 48.6 45 74.5a1007.4 1007.4 0 0 1 86.5 242c5.6 25.4 9.8 51.3 14.1 77.5 2.2 13.2 4.3 26.4 6.7 39.7-3.2.9-6.7.9-11.2.9ZM573 143a83.8 83.8 0 0 0 49.7-37.7 17 17 0 0 0-9.2-3.5l-2.8-.5a470 470 0 0 0-19.9-3.9c-27-4.8-54-9.7-74-32.8-1.3-1.5-4.6-1.7-7-1.8-27.5-.5-53.4 6.9-79.4 14.3l-11.2 3.2c.8 5.6 2.6 9 5.8 12.2a224 224 0 0 0 39.6 32.5c32.9 21 67.9 30.7 108.4 18Zm224 .3c-31.6 4.3-57.1-9-81-27.6-1.6-1.7-3.3-3-4.9-4.2-3-2.4-5.7-4.5-6.9-8.4 10.1-3.8 20.6-5.8 31.1-7.9 11.2-2.1 22.4-4.3 33-8.6l5.4-1.8c4.3-1.4 8.7-2.8 11.8-5.8 16.7-16.2 36.2-15.6 56.2-10.6 13 3.3 26 7 39.5 11l19 5.6-5.6 6.5c-14.1 16.6-26.6 31.3-46.9 38.5-16.7 6-33.2 11-50.7 13.3Z" fill="#000"/><path d="M1115.6 692c-9.1-36.9-12.1-74.7-22-111.2-7.7-28.1-13.9-56.8-23.8-84-7-19.4-13.7-39-23-57.8-12.7-25-23.1-51.2-34.4-77-1.3-3-2.9-6.3 1.3-8.8 4.3-2.6 7.4-.5 9.8 2.6 3.8 5 7.8 10.2 10.6 15.9 10 20.4 19.4 41.1 29.1 61.6A612.7 612.7 0 0 1 1097 529c9 31.6 17.5 63.6 21.5 96.6 2.6 21.4 7 42.7 8.6 65.4-3.3 1-6.8 1-11.4 1ZM221.2 692c-.6-3 .4-5.8.4-8.7 0-49.6 9.6-98 16.6-146.7 5-35 13.3-69 22.5-102.9a253.5 253.5 0 0 1 31.6-69c2.3-3.6 4-10 10-6.9 6.1 3.2 3.2 9 1.4 13.6-7.2 17.6-15.9 34.7-21.8 52.7a748.3 748.3 0 0 0-31 138.7c-1 8.5-2.7 16.8-4.9 25-7.4 28.5-3.8 58.4-10.9 87-1.1 4.7.3 10.1.3 16.2-4.5 1-8.9 1-14.2 1Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M645.9 165.5c-9 6.6-10.5 15.7-3.6 28.3l4 2.7c2.3 1.5 4.3 3 6.5 3.6 9.5 3 17-2 21.6-9.1 4.7-7 5.5-16.9-1.9-22-7.3-5.1-16.6-10.9-26.6-3.5Zm5.4 17.4Zm0 0c3.8 2.8 7.6 3.4 10.9-.5a3.4 3.4 0 0 0-1.2-5.3c-4.4-1.6-9.2-2.6-9.7 5.8Z" fill="#000"/>`,
  variant20: (components, colors) => `<path d="M1304.4 692.5.7 689.2S34 479.5 96.9 360.3c73-138.7 173.6-266 400-320.3 9-2.1 96.1 44.3 128.4 60.3 15 7.4 77.1 2.9 77.1 2.9l110.8-54.9s130.4 42 196.6 79.3c84.2 47.3 179.2 187 223 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path d="M631.4 692.5s-1.8-127.4-.4-169.8c2-64.6 19.5-284 19.5-284s16.8 4.6 25.5 2.7a404 404 0 0 0 30.5-11.7s44.4 106.5 53.6 143.7c15.6 62.8 33.3 256.5 33.3 256.5l2.8 62.6H631.4Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1280.6 615c5.5 25.8 11 51.7 17.5 77.5 4.6 0 8.1 0 11.3-.9a485 485 0 0 1-11.7-60.7c-2-13.1-4-26.2-6.6-39-6.2-30.4-13.2-60.5-22-90-10-33.6-21.4-67-35.3-99.3a734.6 734.6 0 0 0-48.2-97.8 834.7 834.7 0 0 0-89.3-119.8c-37.6-41.9-85.4-68.5-134.7-91.4a816 816 0 0 0-105.3-42.7c-25.6-7.8-52-12.4-79-12.2-6 0-9.3 3.6-5.5 7.6 8.2 8.6 2.4 11.8-3.3 14.9a101.8 101.8 0 0 0-8.9 5A203 203 0 0 1 731 81.2c-4.7 1.8-9.2 4.2-13.7 6.7-8.6 4.8-17.3 9.6-27.3 9.4-7-.1-13.9 0-20.8.3l-14.7.3c-7.2 0-14.3-1.2-21-3.8a247.8 247.8 0 0 1-37.6-18.9c-8.8-5-17.6-10.1-26.8-14.4l-11.6-5.3A298 298 0 0 1 503 26.1c-5.2-3.8-10.2-1.8-14.4.8-14.5 9-30.4 14.6-46.3 20.2-14 5-28 9.9-41 17-27.3 15-55.6 28.4-83.8 41.8-52.5 24.7-94.7 63.1-132.8 106.4-21 23.8-40 49.3-57 76.2a832.4 832.4 0 0 0-84 179l-1.2 3.5a703.8 703.8 0 0 0-20 65.8c-1.6 7.2-3.5 14.3-5.3 21.4-3 11.8-6 23.5-8.4 35.4-6.3 32.9-11.6 66-16.2 99 6.3 0 11.6 0 17.1-1.1 1.3-8.4 2.4-16.6 3.5-24.7 2.2-15.9 4.3-31.5 7.6-46.8l2.6-12.6c6.4-30.6 12.7-61.2 22.6-91 1-2.6 1.8-5.3 2.7-8 9.5-28.6 19-57.3 30.6-85.1a922.1 922.1 0 0 1 39.1-81.4 647.7 647.7 0 0 1 107-147.5c31.5-32.4 67.5-59 108.2-78.5 2.3-1 4.7-2.4 7-3.7 9.2-5.1 19-10.6 30-6.3 22.5 8.6 45 17.8 66.3 29 28.8 15 57.1 30.9 85.5 46.8 8.8 5 17.6 10 26.4 14.8l.5.3c19.8 11 19.8 11 32.4-7.6l.8-.3.5-.2c9.4 4 17.8 10 26.2 15.8 4.8 3.3 9.5 6.6 14.5 9.6 20.4 12.5 22.3 17.5 14.6 38.6-4.5 12.3-8.8 24.7-13.2 37-5.8 16.4-11.6 32.8-17.6 49a1075.7 1075.7 0 0 0-40 129.7c-5.2 22.2-.8 30.2 19.7 41 4.8 2.6 9.7 5 14.6 7.5l15.8 8.2c5.3 2.8 8.3 7 7.7 13.5-3.7 39.4-5 79-5.2 118.6 0 6.2-.7 12.4-1.4 18.6-.7 5.6-1.3 11.2-1.5 16.7h14.3c5.8-54.6 7.6-109.3 9.4-164.2.9-27.5 3-55 5-82.5 1.3-15.7 2.4-31.5 3.4-47.2.8-12 1-24.1 1.1-36.2.3-18.2.6-36.3 2.7-54.4 1.8-14.3 3.1-28.7 4.5-43.5l2-20.5c17 7 30.4.3 43.4-8 7.2 6 10.2 14 13 21.8l2.5 6.3c13.6 32.2 22.5 66 31 99.9 4.6 18 9 36 12.2 54.4l1.3 7.8v.4c6 34.9 12 69.8 16.2 105 3.7 32 5.8 64.3 8 96.5l2.3 35.5c.3 3.4.3 6.8.4 10.3.1 5.6.3 11.4 1.1 17.5 4.9 1.1 8.4 1.1 12.3 0 2.8-65.7-5-129.4-13.2-193.1l-1.7-12.6c-1-7.2-2-14.3-2.8-21.5a563 563 0 0 0-9.8-59c-2-8.8-4.5-17.6-7.1-26.4-3-9.9-5.8-19.8-7.9-30-3.7-18.8-10-36.7-16.3-54.6a322.5 322.5 0 0 0-28.3-62.2c-1.8-3-3.6-7.1.4-9 9.3-4 16.6-10.8 24-17.6 6.8-6.2 13.6-12.5 22-16.9l1.8 4.5c1.3 3 2.5 6 4 8.6 8.6 15.1 13 16 26.6 5.3 8.2-6.3 16.8-12 25.4-17.7 9.5-6.2 19-12.4 27.8-19.5 12-9.7 25.1-17.9 38.3-26a337 337 0 0 0 42.4-29.3c24-20.5 62 6.4 107.8 38.7l.6.5c43.4 30.6 76 72 106 115.2a791.5 791.5 0 0 1 55.8 96.5c16.7 33.2 31 67.5 42.6 102.7a1128.7 1128.7 0 0 1 39 147Zm-714-437c-2.2 3.9-4.2 6.2-8.8 4.3-22.7-10.9-44.4-23-66-35.2-34.7-19.6-69-38.9-106.3-51.6 0-5 2.4-6.2 4.5-7.2l.4-.1c13.1-6 25.8-12.9 38.1-20.5a42.4 42.4 0 0 1 22.9-6.9c20 0 40-.3 58-11 4.8-2.7 9.6-1.3 14.5 1.5l15.8 9.2c22 13 44.2 25.8 67.5 36.4 4.5 2 9 4.6 11.6 9.5a348.2 348.2 0 0 0-52.2 71.5Zm255.7-7.6c16-13.8 34-25 51.8-36.2 16-10 32-20 46.4-31.8-1.4-4.2-3.8-6-6.2-7.6a51 51 0 0 1-1.3-1C896.3 81 877 74 857.5 67c-6.5-2.4-13-4.7-19.4-7.3-9.2-3.7-20.4-7.7-31.9-1.3l-13.9 7.8a409 409 0 0 1-61.7 30.6c-6.6 2.4-7.4 5.6-3.2 11.4 4 5.5 7.7 11.1 11.4 16.8 4.5 6.6 8.9 13.2 13.6 19.6 8.2 11 16.7 22 25.2 32.7l10.8 13.8c11.5-6.8 22-13.1 33.9-20.6Zm-181.9-51.9c5.5-4.2 11.5-7.3 18.8-6.3 24.4-3.4 44 2 61.5 16.1 12 9.7 12.7 16.6 3.4 29-2.2 3-4 6.2-5.8 9.4-3 5.6-6 11-11.2 15-17.7-9.6-35.3-12-53.3-1.5-5.4 3.2-9.4 1.5-13.5-2.7a902 902 0 0 0-16.6-16.4l-7.8-7.6c-5.9-5.7-7.7-10.5 1-16 5.3-3.5 10-7.6 15-11.8 2.7-2.4 5.6-4.9 8.5-7.2Zm-24.3 389.3c3 1.7 6.3 3.4 11.2 3.4l2.3-57.7c2-50.4 4-100.7 7.8-151-4.7 10.1-8.4 20.5-12 30.8l-5.4 14.8c-16.1 42.3-28.5 85.8-39 129.7-1.6 6.5-1.4 12 5 15.3 7.9 4 15.8 8 25.5 12.6 1.6.5 3 1.3 4.6 2.1Zm58.5-321.3a27 27 0 0 1 16.3 1.6c13 12.7 14.7 22.7 6.6 32-11.1 13-28.1 16.9-39.4 9-8.6-6.1-10-15.4-7.3-24 3.4-11 13-16.5 23.8-18.6ZM633.1 204c10.3-1.3 5.3-8.7 2.8-11.1-9-8.8-18.3-17.1-28.4-26l-11.6-10.3c-.6 4.8-2.9 8-5 11.2a37.2 37.2 0 0 0-3.7 6l.2.2c15 10 29.7 19.6 45.7 30Zm94.5-25 4-4.8 2.7-4.6c2.6-4.5 4.8-8.3 8.4-11 12.5 12.3 12.5 16.8.5 26.2-1.2 1-2.4 1.8-3.7 2.7-2.8 2.1-5.7 4.2-8.1 6.8-3.6 3.7-7.1 7.2-12.7 9.2-5.3-4.4-4.7-8.8-.3-13.7 3.2-3.5 6.2-7.1 9.2-10.8Z" fill="#000"/><path d="M1113.7 692.5c-9.3-36.8-12.3-74.6-22.4-111-7.7-28-14-56.7-24-84-7.1-19.3-14-39-23.4-57.6-12.7-25-23.3-51.2-34.6-77-1.3-2.9-3-6.3 1.2-8.9 4.5-2.6 7.6-.4 10 2.8 4 5.4 8.5 10.8 11.3 16.8 9.4 20.3 19.2 40.5 28.9 60.6a612.4 612.4 0 0 1 34 95.6 617.4 617.4 0 0 1 21.8 96.4c2.7 21.4 7.2 42.7 8.8 65.3-3.4 1-7 1-11.6 1ZM210 692.5c1.5-7.9.6-16 .7-24a883 883 0 0 1 12.2-121.6c5.8-37.7 14-75 24.6-111.6A264 264 0 0 1 282 362c2-3 4.3-5.8 8.2-3.7 3.5 2 3.6 5.5 2.3 9-3.2 8-5.8 16-9.6 23.7-18.5 36.7-26.2 76.5-35 116.2-4.5 19.7-10.2 39.2-13.9 59.2a265.4 265.4 0 0 0-5.9 53c.5 24-5 47.4-3.7 72.2-4.5 1-8.8 1-14.3 1Z" fill="#000"/>`,
  variant19: (components, colors) => `<path d="M1304.4 692.5.7 689.2S34 479.5 96.9 360.3c73-138.7 173.6-266 400-320.3 9-2.1 96.1 44.3 128.4 60.3 15 7.4 77.1 2.9 77.1 2.9l110.8-54.9s130.4 42 196.6 79.3c84.2 47.3 179.2 187 223 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1280.6 615c5.5 25.8 11 51.7 17.5 77.5 4.6 0 8.1 0 11.3-.9a485 485 0 0 1-11.7-60.7c-2-13.1-4-26.2-6.6-39-6.2-30.4-13.2-60.5-22-90-10-33.6-21.4-67-35.3-99.3a734.6 734.6 0 0 0-48.2-97.8 834.7 834.7 0 0 0-89.3-119.8c-37.6-41.9-85.4-68.5-134.7-91.4a816 816 0 0 0-105.3-42.7c-25.6-7.8-52-12.4-79-12.2-6 0-9.3 3.6-5.5 7.6 8.2 8.6 2.4 11.8-3.3 14.9a101.8 101.8 0 0 0-8.9 5A203 203 0 0 1 731 81.2c-4.7 1.8-9.2 4.2-13.7 6.7-8.6 4.8-17.3 9.6-27.3 9.4-7-.1-13.9 0-20.8.3l-14.7.3c-7.2 0-14.3-1.2-21-3.8a247.8 247.8 0 0 1-37.6-18.9c-8.8-5-17.6-10.1-26.8-14.4l-11.6-5.3A298 298 0 0 1 503 26.1c-5.2-3.8-10.2-1.8-14.4.8-14.5 9-30.4 14.6-46.3 20.2-14 5-28 9.9-41 17-27.3 15-55.6 28.4-83.8 41.8-52.5 24.7-94.7 63.1-132.8 106.4-21 23.8-40 49.3-57 76.2a832.4 832.4 0 0 0-84 179l-1.2 3.5a703.8 703.8 0 0 0-20 65.8c-1.6 7.2-3.5 14.3-5.3 21.4-3 11.8-6 23.5-8.4 35.4-6.3 32.9-11.6 66-16.2 99 6.3 0 11.6 0 17.1-1.1 1.3-8.4 2.4-16.6 3.5-24.7 2.2-15.9 4.3-31.5 7.6-46.8l2.6-12.6c6.4-30.6 12.7-61.2 22.6-91 1-2.6 1.8-5.3 2.7-8 9.5-28.6 19-57.3 30.6-85.1a922.1 922.1 0 0 1 39.1-81.4 647.7 647.7 0 0 1 107-147.5c31.5-32.4 67.5-59 108.2-78.5 2.3-1 4.7-2.4 7-3.7 9.2-5.1 19-10.6 30-6.3 22.5 8.6 45 17.8 66.3 29 28.8 15 57.1 30.9 85.5 46.8 8.8 5 17.6 10 26.4 14.8l.5.3c19.8 11 19.8 11 32.4-7.6l.8-.3.5-.2c9.4 4 17.8 10 26.2 15.8 4.8 3.3 9.5 6.6 14.5 9.6 20.4 12.5 22.3 17.5 14.6 38.6-4.5 12.3-8.8 24.7-13.2 37-5.8 16.4-11.6 32.8-17.6 49a1075.7 1075.7 0 0 0-40 129.7c-5.2 22.2-.8 30.2 19.7 41 4.8 2.6 9.7 5 14.6 7.5l15.8 8.2c5.3 2.8 8.3 7 7.7 13.5-3.7 39.4-5 79-5.2 118.6 0 6.2-.7 12.4-1.4 18.6-.7 5.6-1.3 11.2-1.5 16.7h14.3c5.8-54.6 7.6-109.3 9.4-164.2.9-27.5 3-55 5-82.5 1.3-15.7 2.4-31.5 3.4-47.2.8-12 1-24.1 1.1-36.2.3-18.2.6-36.3 2.7-54.4 1.8-14.3 3.1-28.7 4.5-43.5l2-20.5c17 7 30.4.3 43.4-8 7.2 6 10.2 14 13 21.8l2.5 6.3c13.6 32.2 22.5 66 31 99.9 4.6 18 9 36 12.2 54.4l1.3 7.8v.4c6 34.9 12 69.8 16.2 105 3.7 32 5.8 64.3 8 96.5l2.3 35.5c.3 3.4.3 6.8.4 10.3.1 5.6.3 11.4 1.1 17.5 4.9 1.1 8.4 1.1 12.3 0 2.8-65.7-5-129.4-13.2-193.1l-1.7-12.6c-1-7.2-2-14.3-2.8-21.5a563 563 0 0 0-9.8-59c-2-8.8-4.5-17.6-7.1-26.4-3-9.9-5.8-19.8-7.9-30-3.7-18.8-10-36.7-16.3-54.6a322.5 322.5 0 0 0-28.3-62.2c-1.8-3-3.6-7.1.4-9 9.3-4 16.6-10.8 24-17.6 6.8-6.2 13.6-12.5 22-16.9l1.8 4.5c1.3 3 2.5 6 4 8.6 8.6 15.1 13 16 26.6 5.3 8.2-6.3 16.8-12 25.4-17.7 9.5-6.2 19-12.4 27.8-19.5 12-9.7 25.1-17.9 38.3-26a337 337 0 0 0 42.4-29.3c24-20.5 62 6.4 107.8 38.7l.6.5c43.4 30.6 76 72 106 115.2a791.5 791.5 0 0 1 55.8 96.5c16.7 33.2 31 67.5 42.6 102.7a1128.7 1128.7 0 0 1 39 147Zm-714-437c-2.2 3.9-4.2 6.2-8.8 4.3-22.7-10.9-44.4-23-66-35.2-34.7-19.6-69-38.9-106.3-51.6 0-5 2.4-6.2 4.5-7.2l.4-.1c13.1-6 25.8-12.9 38.1-20.5a42.4 42.4 0 0 1 22.9-6.9c20 0 40-.3 58-11 4.8-2.7 9.6-1.3 14.5 1.5l15.8 9.2c22 13 44.2 25.8 67.5 36.4 4.5 2 9 4.6 11.6 9.5a348.2 348.2 0 0 0-52.2 71.5Zm255.7-7.6c16-13.8 34-25 51.8-36.2 16-10 32-20 46.4-31.8-1.4-4.2-3.8-6-6.2-7.6a51 51 0 0 1-1.3-1C896.3 81 877 74 857.5 67c-6.5-2.4-13-4.7-19.4-7.3-9.2-3.7-20.4-7.7-31.9-1.3l-13.9 7.8a409 409 0 0 1-61.7 30.6c-6.6 2.4-7.4 5.6-3.2 11.4 4 5.5 7.7 11.1 11.4 16.8 4.5 6.6 8.9 13.2 13.6 19.6 8.2 11 16.7 22 25.2 32.7l10.8 13.8c11.5-6.8 22-13.1 33.9-20.6Zm-181.9-51.9c5.5-4.2 11.5-7.3 18.8-6.3 24.4-3.4 44 2 61.5 16.1 12 9.7 12.7 16.6 3.4 29-2.2 3-4 6.2-5.8 9.4-3 5.6-6 11-11.2 15-17.7-9.6-35.3-12-53.3-1.5-5.4 3.2-9.4 1.5-13.5-2.7a902 902 0 0 0-16.6-16.4l-7.8-7.6c-5.9-5.7-7.7-10.5 1-16 5.3-3.5 10-7.6 15-11.8 2.7-2.4 5.6-4.9 8.5-7.2Zm-24.3 389.3c3 1.7 6.3 3.4 11.2 3.4l2.3-57.7c2-50.4 4-100.7 7.8-151-4.7 10.1-8.4 20.5-12 30.8l-5.4 14.8c-16.1 42.3-28.5 85.8-39 129.7-1.6 6.5-1.4 12 5 15.3 7.9 4 15.8 8 25.5 12.6 1.6.5 3 1.3 4.6 2.1Zm58.5-321.3a27 27 0 0 1 16.3 1.6c13 12.7 14.7 22.7 6.6 32-11.1 13-28.1 16.9-39.4 9-8.6-6.1-10-15.4-7.3-24 3.4-11 13-16.5 23.8-18.6ZM633.1 204c10.3-1.3 5.3-8.7 2.8-11.1-9-8.8-18.3-17.1-28.4-26l-11.6-10.3c-.6 4.8-2.9 8-5 11.2a37.2 37.2 0 0 0-3.7 6l.2.2c15 10 29.7 19.6 45.7 30Zm94.5-25 4-4.8 2.7-4.6c2.6-4.5 4.8-8.3 8.4-11 12.5 12.3 12.5 16.8.5 26.2-1.2 1-2.4 1.8-3.7 2.7-2.8 2.1-5.7 4.2-8.1 6.8-3.6 3.7-7.1 7.2-12.7 9.2-5.3-4.4-4.7-8.8-.3-13.7 3.2-3.5 6.2-7.1 9.2-10.8Z" fill="#000"/><path d="M1113.7 692.5c-9.3-36.8-12.3-74.6-22.4-111-7.7-28-14-56.7-24-84-7.1-19.3-14-39-23.4-57.6-12.7-25-23.3-51.2-34.6-77-1.3-2.9-3-6.3 1.2-8.9 4.5-2.6 7.6-.4 10 2.8 4 5.4 8.5 10.8 11.3 16.8 9.4 20.3 19.2 40.5 28.9 60.6a612.4 612.4 0 0 1 34 95.6 617.4 617.4 0 0 1 21.8 96.4c2.7 21.4 7.2 42.7 8.8 65.3-3.4 1-7 1-11.6 1ZM210 692.5c1.5-7.9.6-16 .7-24a883 883 0 0 1 12.2-121.6c5.8-37.7 14-75 24.6-111.6A264 264 0 0 1 282 362c2-3 4.3-5.8 8.2-3.7 3.5 2 3.6 5.5 2.3 9-3.2 8-5.8 16-9.6 23.7-18.5 36.7-26.2 76.5-35 116.2-4.5 19.7-10.2 39.2-13.9 59.2a265.4 265.4 0 0 0-5.9 53c.5 24-5 47.4-3.7 72.2-4.5 1-8.8 1-14.3 1Z" fill="#000"/>`,
  variant18: (components, colors) => `<path d="m1351 688-1370-3.3s11.4-97 44.4-189.1c41.2-115.2 107.2-232 125-246.1 20.9-16.8-11.6-18.2 3.5-41.2 33.5-51.1 147-97.5 179.9-114.1 58.7-29.8 164.9-47.8 164.9-47.8l27.2 53.5s63.6 21.9 138.7 24.4C705 125.6 799 94.8 799 94.8L787.9 37s169.6 34.8 253.5 85.6c48.3 29.3 108.6 75 110 101.2 2.2 39.8 1.8 36.7 24.1 51.9 53.5 36.2 98.8 122 121.3 191.2C1314.4 521.1 1351 688 1351 688Z" fill="#fff"/><path d="m842 687-269 1s19-182.5-1.4-325c-6.2-44.2-32.6-224.4-32.6-224.4s73.7 24.7 131.4 24.7C733 163.3 798 131 798 131s24.3 69 29 182.4l15 373.6Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M301.5 563.4c20.5 40.6 41 81.3 56 124.6 6.6 0 12 0 17.7-1l-4.3-11a672.5 672.5 0 0 0-19.6-47.8 5876 5876 0 0 0-34.2-70.7c-9.4-19.2-18.8-38.3-28-57.5-3.8-8-6-16.9-1.3-25.8 6.7-12.8 12.6-26 18.4-39.2l5.2-11.8c11-24.4 24.5-47.6 38-70.9 10.6-18.1 21.2-36.3 30.6-55 8-16.3 5.6-24.5-12-30a48.4 48.4 0 0 0-10.5-2.3c-8.6-.7-17.2-1.2-25.9-1.7-26.4-1.5-52.9-3-78.6-10.8-8-2.4-16.3-3.7-24.6-5-8-1.3-16-2.6-23.8-4.9l-4.6-1.3c-14.8-4.2-30-8.6-41.4-20.3l1.7-2.4c1-1.3 1.8-2.5 2.8-3.5 25.5-28.7 59-47 92.3-65.1l20-11a963.1 963.1 0 0 1 62.6-31.4c7.9-3.7 15.8-7.4 23.7-11.3A394 394 0 0 1 423 71.5c10.6-3.1 21.4-5.6 32.2-8 7.8-1.9 15.6-3.7 23.3-5.7 20.1-5.3 23.8-4 29 15.7l9.1 34.2a2051 2051 0 0 1 26.8 106.6c8.7 40.7 14.4 82 17.2 123.5a1480 1480 0 0 0 6.8 70.7c3.7 32.2 7.3 64.3 8 96.7.5 20.8-.1 41.6-.8 62.4l-.8 29c-.3 13.5-1.8 26.9-3.3 40.2-2 17-4 34-3.3 51.2 6.7 0 12.2 0 17.8-1.2l.6-16.2c.2-10.2.5-20 1.6-29.6 5.7-51 4.8-102 3.7-153-.7-33.6-3.6-67-8.4-100.2a605.8 605.8 0 0 1-4.6-52.8c-1.3-23-2.6-46.1-7.3-69a1627 1627 0 0 1-6.7-34.2 906 906 0 0 0-13-61.8c-.2-1-.6-2-1-3-1.2-3-2.5-6 .6-8.9 4-3.8 9.1-2.7 14-1.4A373 373 0 0 0 690 167.3c31.6-2.4 62.8-5.8 91.8-19.5 8.7-4 15.5-1.5 17.4 9 1 5.6 1.7 11.2 2.4 16.9 1 7.9 2.1 15.8 3.8 23.4 7.8 34.8 10 70 12 105.2 1 16.1 2 32.2 3.5 48.3 1.1 12 2 24.2 2.8 36.3 1 14.6 2 29.1 3.6 43.7 6.3 60.7 4.7 121.5 2.7 182.3l-.7 20c-.7 18.4-1.4 36.7-1.4 55 5.8 0 10.4 0 15.4-1l.8-5.3c1-6.5 2-12.5 2-18.4l.3-44.7c.1-28 .3-56.2 1.6-84.2 1.7-37 .6-74-3.2-111-2.7-26.2-4.5-52.4-6.3-78.7-1.7-24.1-3.4-48.3-5.7-72.4-4.5-46-10.5-92-20.5-137.3a2499.2 2499.2 0 0 1-13.8-68.7c-.5-2.4-.4-5-.4-7.4v-4c-.3-6.4 2.7-8.5 9.1-7.2a642.2 642.2 0 0 1 79.2 18.8c21 6.9 41.7 15 62.3 23 7.3 3 14.7 5.8 22 8.6a446.7 446.7 0 0 1 141 84.8c13 11.7 24.1 25.1 31.8 40.6 4.5 9.3-.3 19.2-9.6 21l-9.2 1.9c-22.7 4.4-45.4 9-67.6 15.7a251.6 251.6 0 0 0-92.9 50.8c-7.6 6.6-8.7 14.7-4.5 23.2 4 8 8.4 16 13.2 23.6 5.8 9.2 11.7 18.4 17.7 27.5a705.7 705.7 0 0 1 42 70c3.2 6.5 4 13-.3 18-9.4 10.8-16.8 22.9-24.3 35a360.3 360.3 0 0 1-16.9 25.7 486 486 0 0 0-53.6 90.3c-3.6 7.9-6.6 16-9.7 24.2-4.8 13-9.7 25.8-16.5 37.7 7.5 0 14 0 20.6-1 10.7-33 23.5-64.2 41.5-93 23-37.1 47.5-73.3 72.3-109.3 6.3-9 9.7-18.8 3.8-31a589 589 0 0 0-27-48.5l-.4-.7c-13.9-23-28.7-45.6-43.7-68-4.7-7.2-2.2-12 3-16.8a158.1 158.1 0 0 1 41.7-26.7 355.4 355.4 0 0 1 102.9-29.7c12.8-1.7 22.3.7 32 7.6 34.6 24.3 64.6 51 82.6 90.3l8.7 18.7c12.8 27.6 25.6 55.2 35.5 84a1107 1107 0 0 1 41 147.4c5.8 25.6 11.6 51.2 18.2 76.7 4.9 0 8.6 0 12-1-5.3-21.6-9-43.3-12.8-65-4.7-27-9.4-54-17-80.4l-1.4-5.3c-6.6-23.2-13.2-46.4-21.1-69a882 882 0 0 0-52-121.3c-18.2-34.7-45.8-61.4-77.7-84.9-1.4-1-3.2-1.9-5-2.8-6-3.1-12.7-6.5-9.7-16.8 5.2-17.6 1.8-33.7-13.7-46.3a86.8 86.8 0 0 1-9.6-9.7l-3-3.3c-41.4-45.3-95.8-72.5-151.8-97-36.4-15.9-74.5-28.1-112.6-40-23.7-7.3-48-13.2-73-15-12.7-1-18 4.8-16.5 16.8.4 3 .8 6 1 9 .8 6.7 1.5 13.5 3.1 20 2.8 11.2-3.2 17.2-12 21.2-22 9.8-45.4 17.3-69.4 18.8-52.8 3.3-105.4.7-156-16.9-8.5-3-13.3-7.4-16.9-14.7-2.5-5-4.7-10.2-6.8-15.3a224 224 0 0 0-11-23c-5.4-9.6-11.8-11.8-21.6-8.6-6.4 2-12.8 3.7-19.3 5C434.6 50.4 399.3 59 366.5 75c-46 22.4-91.7 45.1-136 70.3-30.3 17.2-60 34.8-82.7 61.3-6.2 7.3-7.5 14.5-2.5 22.2 4.2 6.5 3.9 11.5-2 17a139.2 139.2 0 0 0-22.8 30c-1.8 2.8-3.5 5.7-5.4 8.5-21 32-39.7 65.2-56 99.5A873.4 873.4 0 0 0 26.7 463l-1 2.8c-7.9 22-15.7 43.9-21.3 66.5a925 925 0 0 1-5.6 21.5 563.4 563.4 0 0 0-8.8 35.3c-6.6 32.9-12.2 66-17 98.9 6.7 0 12.1 0 18-1l8-46c2-12.3 4-24.5 6.2-36.6 11-63 32.6-123 57-182a838.3 838.3 0 0 1 91-160.9c4-5.6 9-7.2 15.7-7.8 16.4-1.5 31.6 2.9 46.8 7.2 7.8 2.3 15.6 4.5 23.5 6l15.7 2.8c27 5 54 10 81.8 11.4 2.9.2 5.8.2 8.7.2 8.1 0 16.5 0 25.3 3l-8.4 13.6-23.8 38.6a729.7 729.7 0 0 0-50 95.6 948.5 948.5 0 0 1-18.2 39.1c-3.8 7.6-4.9 14.6-1.7 22l1.3 3c6 14 11.9 27.8 18.6 41.4l13 25.8Zm476.8-452c4.8-2.6 10.3-5.4 11.2 3.7 1.8 10.6-5.4 14.2-11.5 17.3l-1.8 1c-17.5 9.2-37 14-56.8 16.2a437 437 0 0 1-145.1-5.8c-9.6-2.2-18.8-5.6-27.4-10-5.6-2.7-8.1-6.8-6.8-12.5 1.5-6 5.5-5 9.5-4l2.4.6 19.4 3.8c16.5 3.3 33.1 6.6 49.9 9a293 293 0 0 0 103.8-2.9l1-.1c18-3.8 35.8-7.5 52.2-16.2Z" fill="#000"/><path d="M199 688c3-35 7-69.8 11.4-104.7 3.6-29.7 4-60 17.4-88 1-2.4 2.3-4.6 3.8-6.7 2.3-3.1 5-6.8 9.7-5.2 5.3 1.7 3.6 6.4 2.7 9.9-8 32.1-13.3 64.8-17.7 97.5-4.1 31.5-6.2 63.3-9.4 96-5.8 1.2-11.2 1.2-18 1.2ZM1149.9 688c-9.8-36.3-12.8-73.7-23.3-109.7-6.2-21-9.8-42.8-17.9-63.4-1.6-4.2-.5-9 4-11.2 4.4-2.3 7.4 1.3 9.9 4.3a55.4 55.4 0 0 1 9.9 22.1c11.5 43.4 20.8 87.4 27.6 131.7 1.2 8 1.2 16 1.9 25.2-3.5 1-7.3 1-12.1 1Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M797.4 536.7c2.5 2.7 5 5.4 6.9 8.6 2 4 2.8 10-1 13.3-2.5 1-5 0-7.2-1l-.7-.3a96 96 0 0 1-12.4-7 586 586 0 0 1-52.4-40.1 1501.4 1501.4 0 0 1-53-46.5c-10.3-9.3-20.6-18.7-30.8-28.2a281.8 281.8 0 0 1-14.7-15 30.6 30.6 0 0 1-6-8.4c-6.4-17.8 7.6-21.9 22.8-24.4 10.9-1.8 22-3 33-4.2h.8a57.7 57.7 0 0 0 13.7-2.8c1-.4 1-.5 1.3-1v-.3a68.3 68.3 0 0 0-9.4-18 610 610 0 0 0-44.6-55.6 7452 7452 0 0 0-19.3-22l-2-2.3c-4.7-5.2-9.4-10.4-6.5-17.8 1.4-4.6 5.8-2.4 8.7-.6a163 163 0 0 1 11.2 7.2h.1a971.7 971.7 0 0 1 37.6 27.2 589.2 589.2 0 0 1 74.4 64 592.2 592.2 0 0 1 24.6 21.4c2.9 2.7 5.7 5.3 7.7 8.6 3.5 5.7 2 13-4 16.5a71.5 71.5 0 0 1-24.3 6.5c-8.8 1.2-17.8 2-26.7 2.7l-8.5.7c-8.3.7-16.9 1.5-22.6 3.5-.8.3-1.6.7-2.3 1.2 1.4 2.6 2.1 3.6 3.4 5.3l2.5 3.4c11 14.4 23.7 27.5 36.3 40.6A7081.6 7081.6 0 0 1 751 489c10.9 11 21.8 22 32.6 33.2l1.5 1.6 11 11.4 1.4 1.4Zm-116.6-85.3 8 7.2c15.7 14.2 31.7 28.2 48 41.8a575.5 575.5 0 0 0 44.2 34.1l-24-24.3c-14.5-14.7-29-29.4-43.3-44.5-6.8-7.3-13.3-15-19.4-22.9-.6-1-1.3-1.8-2-2.7-2.2-3.2-4.6-6.5-6-10.1-2.8-6.7-2.8-17.4 5.7-20.2a64.4 64.4 0 0 1 16.8-2.6l15.8-1.3 14-1.1 2-.2c11-1 27-2.6 34.1-7.2-5-5.7-14-13.4-22.3-20.6l-10.6-9.3a3562 3562 0 0 1-27.4-24.7c-8.3-5.8-16.5-11.8-24.6-18a1554.7 1554.7 0 0 0-44-32.8c9.5 10.9 19 21.9 28.1 33.2l3.9 5c11 14 26.3 33.5 27.3 49.1.2 5.8-1.4 12.3-7.3 15.1-4.8 1.9-10 2.4-15 2.9l-5.3.6a488 488 0 0 0-32.7 4.5c-4 .7-7.2 1.4-11.2 3.7 7 8.7 30.7 30.3 47.2 45.3Z" fill="#fff"/>`,
  variant17: (components, colors) => `<path d="m1351 688-1369-3.3s11.4-97 44.3-189.1c41.2-115.2 107.2-232 125-246.1 20.8-16.8-11.6-18.2 3.4-41.2 33.5-51.1 147-97.5 179.8-114.1 58.7-29.8 164.8-47.8 164.8-47.8l27.2 53.5s63.5 21.9 138.6 24.4c40.5 1.3 134.4-29.5 134.4-29.5L788.3 37s169.5 34.8 253.3 85.6c48.3 29.3 108.5 75 110 101.2 2.2 39.8 1.7 36.7 24 51.9 53.5 36.2 98.8 122 121.2 191.2C1314.4 521.1 1351 688 1351 688Z" fill="#fff"/><path d="m924.7 688-94.5-.3L843 482.6l-43.4-379.4s-110.1 29-147 27c-31.4-1.5-123.7-22-123.7-22s51 280 55.9 374.4C587.3 533.9 576 688 576 688l-209.4-1.2L276 489s51-133.4 101.5-206.7c9-13.1-22.8-16-64.1-14-42.2 2-164.2-13.8-162.4-44.5 3-51.3 150.5-113 183.4-129.6C393 64.4 499.2 46.4 499.2 46.4l27.3 53.5S590 121.8 665 124.3c40.5 1.3 134.4-29.5 134.4-29.5L788.3 37s169.6 34.8 253.4 85.6c48.3 29.3 122 66.1 111.2 120.3-2.3 12-207 47-187.2 89.8 24.6 53 88.8 118.6 79 135-16 27-40.8 67.7-69.5 103.3-20.2 25-50.5 117-50.5 117Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M301.5 563.4c20.5 40.6 41 81.3 56 124.6 6.6 0 12 0 17.7-1l-4.3-11a672.5 672.5 0 0 0-19.6-47.8 5876 5876 0 0 0-34.2-70.7c-9.4-19.2-18.8-38.3-28-57.5-3.8-8-6-16.9-1.3-25.8 6.7-12.8 12.6-26 18.4-39.2l5.2-11.8c11-24.4 24.5-47.6 38-70.9 10.6-18.1 21.2-36.3 30.6-55 8-16.3 5.6-24.5-12-30a48.4 48.4 0 0 0-10.5-2.3c-8.6-.7-17.2-1.2-25.9-1.7-26.4-1.5-52.9-3-78.6-10.8-8-2.4-16.3-3.7-24.6-5-8-1.3-16-2.6-23.8-4.9l-4.6-1.3c-14.8-4.2-30-8.6-41.4-20.3l1.7-2.4c1-1.3 1.8-2.5 2.8-3.5 25.5-28.7 59-47 92.3-65.1l20-11a963.1 963.1 0 0 1 62.6-31.4c7.9-3.7 15.8-7.4 23.7-11.3A394 394 0 0 1 423 71.5c10.6-3.1 21.4-5.6 32.2-8 7.8-1.9 15.6-3.7 23.3-5.7 20.1-5.3 23.8-4 29 15.7l9.1 34.2a2051 2051 0 0 1 26.8 106.6c8.7 40.7 14.4 82 17.2 123.5a1480 1480 0 0 0 6.8 70.7c3.7 32.2 7.3 64.3 8 96.7.5 20.8-.1 41.6-.8 62.4l-.8 29c-.3 13.5-1.8 26.9-3.3 40.2-2 17-4 34-3.3 51.2 6.7 0 12.2 0 17.8-1.2l.6-16.2c.2-10.2.5-20 1.6-29.6 5.7-51 4.8-102 3.7-153-.7-33.6-3.6-67-8.4-100.2a605.8 605.8 0 0 1-4.6-52.8c-1.3-23-2.6-46.1-7.3-69a1627 1627 0 0 1-6.7-34.2 906 906 0 0 0-13-61.8c-.2-1-.6-2-1-3-1.2-3-2.5-6 .6-8.9 4-3.8 9.1-2.7 14-1.4A373 373 0 0 0 690 167.3c31.6-2.4 62.8-5.8 91.8-19.5 8.7-4 15.5-1.5 17.4 9 1 5.6 1.7 11.2 2.4 16.9 1 7.9 2.1 15.8 3.8 23.4 7.8 34.8 10 70 12 105.2 1 16.1 2 32.2 3.5 48.3 1.1 12 2 24.2 2.8 36.3 1 14.6 2 29.1 3.6 43.7 6.3 60.7 4.7 121.5 2.7 182.3l-.7 20c-.7 18.4-1.4 36.7-1.4 55 5.8 0 10.4 0 15.4-1l.8-5.3c1-6.5 2-12.5 2-18.4l.3-44.7c.1-28 .3-56.2 1.6-84.2 1.7-37 .6-74-3.2-111-2.7-26.2-4.5-52.4-6.3-78.7-1.7-24.1-3.4-48.3-5.7-72.4-4.5-46-10.5-92-20.5-137.3a2499.2 2499.2 0 0 1-13.8-68.7c-.5-2.4-.4-5-.4-7.4v-4c-.3-6.4 2.7-8.5 9.1-7.2a642.2 642.2 0 0 1 79.2 18.8c21 6.9 41.7 15 62.3 23 7.3 3 14.7 5.8 22 8.6a446.7 446.7 0 0 1 141 84.8c13 11.7 24.1 25.1 31.8 40.6 4.5 9.3-.3 19.2-9.6 21l-9.2 1.9c-22.7 4.4-45.4 9-67.6 15.7a251.6 251.6 0 0 0-92.9 50.8c-7.6 6.6-8.7 14.7-4.5 23.2 4 8 8.4 16 13.2 23.6 5.8 9.2 11.7 18.4 17.7 27.5a705.7 705.7 0 0 1 42 70c3.2 6.5 4 13-.3 18-9.4 10.8-16.8 22.9-24.3 35a360.3 360.3 0 0 1-16.9 25.7 486 486 0 0 0-53.6 90.3c-3.6 7.9-6.6 16-9.7 24.2-4.8 13-9.7 25.8-16.5 37.7 7.5 0 14 0 20.6-1 10.7-33 23.5-64.2 41.5-93 23-37.1 47.5-73.3 72.3-109.3 6.3-9 9.7-18.8 3.8-31a589 589 0 0 0-27-48.5l-.4-.7c-13.9-23-28.7-45.6-43.7-68-4.7-7.2-2.2-12 3-16.8a158.1 158.1 0 0 1 41.7-26.7 355.4 355.4 0 0 1 102.9-29.7c12.8-1.7 22.3.7 32 7.6 34.6 24.3 64.6 51 82.6 90.3l8.7 18.7c12.8 27.6 25.6 55.2 35.5 84a1107 1107 0 0 1 41 147.4c5.8 25.6 11.6 51.2 18.2 76.7 4.9 0 8.6 0 12-1-5.3-21.6-9-43.3-12.8-65-4.7-27-9.4-54-17-80.4l-1.4-5.3c-6.6-23.2-13.2-46.4-21.1-69a882 882 0 0 0-52-121.3c-18.2-34.7-45.8-61.4-77.7-84.9-1.4-1-3.2-1.9-5-2.8-6-3.1-12.7-6.5-9.7-16.8 5.2-17.6 1.8-33.7-13.7-46.3a86.8 86.8 0 0 1-9.6-9.7l-3-3.3c-41.4-45.3-95.8-72.5-151.8-97-36.4-15.9-74.5-28.1-112.6-40-23.7-7.3-48-13.2-73-15-12.7-1-18 4.8-16.5 16.8.4 3 .8 6 1 9 .8 6.7 1.5 13.5 3.1 20 2.8 11.2-3.2 17.2-12 21.2-22 9.8-45.4 17.3-69.4 18.8-52.8 3.3-105.4.7-156-16.9-8.5-3-13.3-7.4-16.9-14.7-2.5-5-4.7-10.2-6.8-15.3a224 224 0 0 0-11-23c-5.4-9.6-11.8-11.8-21.6-8.6-6.4 2-12.8 3.7-19.3 5C434.6 50.4 399.3 59 366.5 75c-46 22.4-91.7 45.1-136 70.3-30.3 17.2-60 34.8-82.7 61.3-6.2 7.3-7.5 14.5-2.5 22.2 4.2 6.5 3.9 11.5-2 17a139.2 139.2 0 0 0-22.8 30c-1.8 2.8-3.5 5.7-5.4 8.5-21 32-39.7 65.2-56 99.5A873.4 873.4 0 0 0 26.7 463l-1 2.8c-7.9 22-15.7 43.9-21.3 66.5a925 925 0 0 1-5.6 21.5 563.4 563.4 0 0 0-8.8 35.3c-6.6 32.9-12.2 66-17 98.9 6.7 0 12.1 0 18-1l8-46c2-12.3 4-24.5 6.2-36.6 11-63 32.6-123 57-182a838.3 838.3 0 0 1 91-160.9c4-5.6 9-7.2 15.7-7.8 16.4-1.5 31.6 2.9 46.8 7.2 7.8 2.3 15.6 4.5 23.5 6l15.7 2.8c27 5 54 10 81.8 11.4 2.9.2 5.8.2 8.7.2 8.1 0 16.5 0 25.3 3l-8.4 13.6-23.8 38.6a729.7 729.7 0 0 0-50 95.6 948.5 948.5 0 0 1-18.2 39.1c-3.8 7.6-4.9 14.6-1.7 22l1.3 3c6 14 11.9 27.8 18.6 41.4l13 25.8Zm476.8-452c4.8-2.6 10.3-5.4 11.2 3.7 1.8 10.6-5.4 14.2-11.5 17.3l-1.8 1c-17.5 9.2-37 14-56.8 16.2a437 437 0 0 1-145.1-5.8c-9.6-2.2-18.8-5.6-27.4-10-5.6-2.7-8.1-6.8-6.8-12.5 1.5-6 5.5-5 9.5-4l2.4.6 19.4 3.8c16.5 3.3 33.1 6.6 49.9 9a293 293 0 0 0 103.8-2.9l1-.1c18-3.8 35.8-7.5 52.2-16.2Z" fill="#000"/><path d="M200 688c3-35 7-69.8 11.4-104.7 3.6-29.7 4-60 17.4-88 1-2.4 2.3-4.6 3.8-6.7 2.3-3.1 5-6.8 9.7-5.2 5.3 1.7 3.6 6.4 2.7 9.9-8 32.1-13.3 64.8-17.7 97.5-4.1 31.5-6.2 63.3-9.4 96-5.8 1.2-11.2 1.2-18 1.2ZM1150.9 688c-9.8-36.3-12.8-73.7-23.3-109.7-6.2-21-9.8-42.8-17.9-63.4-1.6-4.2-.5-9 4-11.2 4.4-2.3 7.4 1.3 9.9 4.3a55.4 55.4 0 0 1 9.9 22.1c11.5 43.4 20.8 87.4 27.6 131.7 1.2 8 1.2 16 1.9 25.2-3.5 1-7.3 1-12.1 1Z" fill="#000"/>`,
  variant16: (components, colors) => `<path d="m1346 688-1365-3.3s11.3-97 44.2-189.1c41-115.2 106.9-232 124.6-246.1 20.8-16.8-11.6-18.2 3.4-41.2 33.4-51.1 146.5-97.5 179.3-114.1C391 64.4 496.8 46.4 496.8 46.4L524 100s63.4 21.9 138.2 24.4c40.4 1.3 134-29.5 134-29.5L784.9 37s169 34.8 252.6 85.6c48.2 29.3 108.2 75 109.7 101.2 2.1 39.8 1.7 36.7 24 51.9 53.3 36.2 98.4 122 120.8 191.2 17.5 54.2 54 221.1 54 221.1Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M300.3 563.4C320.7 604 341 644.7 356 688c6.6 0 12 0 17.6-1l-4.2-11c-6.2-16.4-12.3-32.3-19.5-47.8a5867.5 5867.5 0 0 0-34.2-70.7c-9.3-19.2-18.7-38.3-27.8-57.5-3.9-8-6-16.9-1.3-25.8 6.7-12.8 12.5-26 18.3-39.2l5.2-11.8c11-24.4 24.4-47.6 37.9-70.9a972.6 972.6 0 0 0 30.5-55c8-16.3 5.5-24.5-12.1-30A48 48 0 0 0 356 265c-8.6-.7-17.2-1.2-25.8-1.7-26.3-1.5-52.7-3-78.4-10.8-7.9-2.4-16.1-3.7-24.4-5-8-1.3-16-2.6-23.7-4.9l-4.6-1.3c-14.7-4.2-29.9-8.6-41.3-20.3l1.8-2.4c1-1.3 1.8-2.5 2.7-3.5 25.4-28.7 58.7-47 92-65.1l20-11c20.1-11.5 41.2-21.4 62.2-31.4 8-3.7 15.9-7.4 23.7-11.3a391.7 391.7 0 0 1 61-24.8c10.6-3.1 21.3-5.6 32-8 7.8-1.9 15.6-3.7 23.3-5.7 20-5.3 23.7-4 28.9 15.7l9 34.2c9.6 35.4 19.1 70.8 26.7 106.6 8.7 40.7 14.4 82 17.2 123.5 1.5 23.6 4.1 47.2 6.8 70.7 3.6 32.2 7.2 64.3 8 96.7.5 20.8-.2 41.6-.9 62.4l-.8 29a434 434 0 0 1-3.3 40.2c-2 17-3.9 34-3.2 51.2 6.6 0 12.1 0 17.7-1.2l.6-16.2c.2-10.2.5-20 1.6-29.6 5.6-51 4.8-102 3.7-153-.8-33.6-3.6-67-8.4-100.2-2.5-17.6-3.5-35.2-4.5-52.8-1.3-23-2.6-46.1-7.4-69a1633 1633 0 0 1-6.6-34.2c-3.8-20.7-7.7-41.4-13-61.8-.2-1-.6-2-1-3-1.2-3-2.4-6 .6-8.9 4-3.8 9.1-2.7 14-1.4 41 11 82.7 13.9 125.1 10.6 31.5-2.4 62.6-5.8 91.5-19.5 8.6-4 15.4-1.5 17.3 9 1 5.6 1.7 11.2 2.4 16.9 1 7.9 2.1 15.8 3.8 23.4 7.8 34.8 9.9 70 12 105.2 1 16.1 2 32.2 3.4 48.3 1.2 12 2 24.2 2.8 36.3 1 14.6 2 29.1 3.6 43.7 6.3 60.7 4.7 121.5 2.7 182.3l-.7 20c-.7 18.4-1.4 36.7-1.4 55 5.7 0 10.3 0 15.3-1l.9-5.3c1-6.5 1.9-12.5 2-18.4l.3-44.7c0-28 .2-56.2 1.5-84.2 1.7-37 .7-74-3.1-111-2.7-26.2-4.5-52.4-6.3-78.7-1.7-24.1-3.4-48.3-5.7-72.4-4.5-46-10.5-92-20.4-137.3a2508 2508 0 0 1-13.8-68.7c-.5-2.4-.4-5-.4-7.4v-4c-.2-6.4 2.7-8.5 9.1-7.2a637.9 637.9 0 0 1 78.9 18.8c21 6.9 41.5 15 62 23l22 8.6a444.7 444.7 0 0 1 140.6 84.8 136 136 0 0 1 31.5 40.6c4.6 9.3-.3 19.2-9.5 21l-9.2 1.9c-22.6 4.4-45.2 9-67.3 15.7a250.5 250.5 0 0 0-92.5 50.8c-7.6 6.6-8.8 14.7-4.6 23.2 4 8 8.4 16 13.2 23.6a1769 1769 0 0 0 17.6 27.5c14.9 22.8 29.7 45.6 41.8 70 3.3 6.5 4 13-.2 18-9.4 10.8-16.8 22.9-24.2 35a360.5 360.5 0 0 1-16.9 25.7c-21 28.2-39 58.5-53.4 90.3-3.5 7.9-6.6 16-9.6 24.2-4.8 13-9.7 25.8-16.5 37.7 7.5 0 13.9 0 20.5-1a423 423 0 0 1 41.4-93c23-37.1 47.3-73.3 72-109.3 6.3-9 9.7-18.8 3.9-31-8-16.8-17.5-32.7-27-48.5l-.4-.7c-13.8-23-28.6-45.6-43.5-68-4.7-7.2-2.2-12 3-16.8a157.4 157.4 0 0 1 41.6-26.7 353.1 353.1 0 0 1 102.4-29.7c12.8-1.7 22.2.7 32 7.6 34.4 24.3 64.3 51 82.2 90.3l8.6 18.7a885 885 0 0 1 35.5 84c12.1 35.3 23.2 70.9 31.8 107.4 3.1 13.3 6 26.7 9 40 5.8 25.6 11.6 51.2 18.2 76.7 4.8 0 8.5 0 11.9-1a992 992 0 0 1-12.8-65c-4.6-27-9.3-54-16.8-80.4l-1.5-5.3c-6.6-23.2-13.2-46.4-21-69A883.4 883.4 0 0 0 1247 346c-18.1-34.7-45.6-61.4-77.4-84.9-1.5-1-3.2-1.9-5-2.8-6-3.1-12.7-6.5-9.7-16.8 5.2-17.6 1.8-33.7-13.6-46.3-3.5-3-6.5-6.3-9.6-9.7l-2.9-3.3c-41.3-45.3-95.5-72.5-151.3-97-36.3-15.9-74.3-28.1-112.2-40a328.3 328.3 0 0 0-72.7-15c-12.8-1-18 4.8-16.5 16.8.4 3 .8 6 1 9 .8 6.7 1.5 13.5 3.1 20 2.7 11.2-3.2 17.2-12 21.2a200.4 200.4 0 0 1-69.1 18.8c-52.7 3.3-105 .7-155.5-16.9-8.4-3-13.2-7.4-16.8-14.7-2.4-5-4.6-10.2-6.8-15.3-3.3-7.8-6.7-15.6-11-23-5.3-9.6-11.7-11.8-21.5-8.6-6.3 2-12.7 3.7-19.2 5C432.9 50.4 397.8 59 365 75a2335 2335 0 0 0-135.6 70.3c-30 17.2-59.8 34.8-82.3 61.3-6.2 7.3-7.5 14.5-2.6 22.2 4.3 6.5 4 11.5-2 17a139.2 139.2 0 0 0-22.6 30c-1.8 2.8-3.5 5.7-5.4 8.5-20.9 32-39.5 65.2-55.8 99.5A875.2 875.2 0 0 0 26.5 463l-1 2.8c-7.8 22-15.6 43.9-21.2 66.5-1.7 7.2-3.7 14.4-5.6 21.5a565 565 0 0 0-8.7 35.3c-6.7 32.9-12.2 66-17 98.9 6.6 0 12.1 0 18-1l7.8-46 6.3-36.6c11-63 32.5-123 56.8-182a839.1 839.1 0 0 1 90.7-160.9c4-5.6 8.9-7.2 15.6-7.8 16.3-1.5 31.5 2.9 46.6 7.2a241 241 0 0 0 23.5 6l15.6 2.8c27 5 53.8 10 81.5 11.4 2.8.2 5.7.2 8.7.2 8 0 16.4 0 25.1 3L361 298l-23.7 38.6a730.6 730.6 0 0 0-49.8 95.6c-5.9 13.2-11.7 26.3-18.1 39.1-3.8 7.6-5 14.6-1.8 22l1.3 3c6 14 11.9 27.8 18.6 41.4l12.9 25.8Zm475-452c5-2.6 10.4-5.4 11.2 3.7 1.8 10.6-5.3 14.2-11.4 17.3l-1.8 1c-17.5 9.2-36.8 14-56.6 16.2a434 434 0 0 1-144.6-5.8c-9.5-2.2-18.7-5.6-27.3-10-5.6-2.7-8-6.8-6.7-12.5 1.4-6 5.4-5 9.5-4 .7.3 1.5.5 2.3.6l19.3 3.8c16.5 3.3 33 6.6 49.7 9a291 291 0 0 0 103.5-2.9l.9-.1c18-3.8 35.8-7.5 52-16.2Z" fill="#000"/><path d="M199 688c3-35 7-69.8 11.1-104.7 3.6-29.7 4-60 17-88a38 38 0 0 1 3.8-6.7c2.3-3.1 5-6.8 9.5-5.2 5.2 1.7 3.5 6.4 2.7 9.9-7.8 32.1-13.1 64.8-17.4 97.5-4 31.5-6 63.3-9.2 96-5.6 1.2-11 1.2-17.5 1.2ZM1145.9 688c-9.8-36.3-12.8-73.7-23.3-109.7-6.2-21-9.8-42.8-17.9-63.4-1.6-4.2-.5-9 4-11.2 4.4-2.3 7.4 1.3 9.9 4.3a55.2 55.2 0 0 1 9.9 22.1c11.5 43.4 20.8 87.4 27.6 131.7 1.2 8 1.2 16 1.9 25.2-3.5 1-7.3 1-12.1 1Z" fill="#000"/>`,
  variant15: (components, colors) => `<path d="M1314.4 694.4 10.7 691.1S44 481.4 106.9 362.2c73-138.7 176.8-250.5 390.4-316.9C516 39.5 669.8 114 669.8 114l108.7-70s175 48.2 241.2 85.5c84.2 47.3 179.3 187 223.1 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path d="M898.5 694.4c-13-1.7-13.5-12.7-17-20.7-4.4-10.4-9.8-13.3-18.7-5-6.5 5.9-10.2 4.1-14.6-3.3-5.3-9-14-16.3-3.7-27.8 3.9-4.2 0-9-5.4-10.3-5.5-1.4-7.4-5.4-8.1-10.1-1-6 4.6-6 8-8.2 9-6.1 16.2-13.9 18.6-25 .8-3.6 1.8-7.7 5.6-7.2 13.2 1.8 21.6-7.9 32.4-12.3 5 1.7 6.3 6.4 8 10.6 2.6 6.2 5.3 12 13.9 9.6a5.7 5.7 0 0 1 7.1 4c1.8 5.6 4 10 10.7 11 2.7.5 4.1 3.4 3.3 6-1.7 5.8.9 8.8 5.7 11a4.4 4.4 0 0 1 2 6.5c-8.5 12-5.3 24 .3 37.5-16.8 4.4-28.3 13.8-29 32.9-5.8.8-11.9.8-19 .8ZM578 685.5c-10.9 6-17.8-4-27-5.2-10.4-1.4-13 1.5-13.3 10.5-.2 5 .6 11-6.6 11.8-13.3 1.6-27.4-3.7-27.9-11-.6-9.7-3.7-12.8-12.6-7.6a12 12 0 0 1-14.3-1.2c-4.3-3.6-.2-7.8.8-11.7 2.5-11-.1-21.4-5.5-31-1.8-3-4.8-6.8-1.6-8.6 11.5-6.5 8-17.2 8.6-26.7.6-9.2 5.8-7.7 11.5-5.8 7.6 2.5 13.6 5 21.5-2.8 5.6-5.5 18-4.6 26.2-1.8 6 2.2 11 5 17.8 1.5 4.4 14.2 11 24 26 25.9 6 .7 5.5 6 2.6 9.8-8 10-1.5 21-2.4 31.4-.4 4.4 5.7 4 9.8 5.8a185 185 0 0 1-13.5 16.7ZM137.7 703c-11.8-5-8.6-17.9-15.8-25.6-5.7-6.1-8.7-6.8-14.2-2.6-8.5 6.5-14.6 8.6-20.2-4.2-4-9-13.3-15.4-3.5-26.4 2.8-3.2-2-6.6-5.6-8.4-5.3-2.7-8.8-6.6-8.1-15 15 2.4 17-13.7 27.3-19.3 3-1.6 2.6-5 2.5-8-.2-5 3.6-8.3 7-6.6 11.1 5.3 15.8-3.1 22-8.8 9.6-9 12.2-8.3 15 4.5 1.5 6.8 3.1 12.6 12.1 11 1.9-.4 4.8.1 5.9 1.4 8.4 10.3 18.9 18.8 25.4 30.6 1.2 2 2 4.5.5 6-12 12-8 24 1 37-17.5 5.1-34.5 10-32.3 33.5-5.8.8-11.8.8-19 .8ZM1249.2 694.4c-15.3-1.7-12.1-16.3-17.8-24.2-6.8-9.4-11-8.8-17.9-3-7.2 6.2-12.8 9.5-15.4-3.7-.6-3-3.8-5.6-6-8.3-3.7-4.9-5.1-9.1.6-14.3 6.7-6 4.8-11.5-3.7-14-6-1.7-10.2-5.2-10-11.4.1-6 6-4.6 9.8-5.4 3.7-.7 6.8-3 7.2-6.4 1-7.2 6-9.7 12.5-11.2-2.1-11-.4-17.6 12.8-13.2 8.5 2.9 10.8-6.7 16-10.2 10.1-6.6 13.3-6.6 16.2 5.3 1.9 7.8 4.1 12.8 13.5 10.7 4.4-1 5.5 3 6.5 6.3 1 3.4 2.2 6.8 6.3 7.2 13 1 9.3 7.4 4.5 13.7 2.7 5.5 9.2 2.9 12.7 7.8-10.6 12.2-10.1 25.5-1 38-1.5 5.2-5.3 5.6-8.5 5.4-15-.6-14.8 16.2-24.7 21.6-2 1 1.3 5.3 2.9 8.6-5.5.6-11 .9-16.5.7ZM929.3 143.3c-8.8-6-16.5-11.5-17.4-22.6-.5-5.6-4.3-9.8-10.4-11.6 8.4-10.4 9-33.3 9-33.3s-3 8.6 73.4 31.2c-8.3 20.7.6 30.5-19 44.3-9.2-9.3-23-3.5-35.6-8ZM906.1 343.5c-18.4 3.2-22-11.2-26.2-21.9-4.1-10.4-8.5-7.9-15.2-4.3-4.3 2.2-7.4 10.2-13.9 3.9-8.1-8-12.6-23.7-7.6-29.2 6-6.6 4.3-10.5-2.9-13.5-5.5-2.4-9.6-6-9.6-12.2-.1-7.4 7-5.9 11-8.3 7.6-4.6 9.6-13.5 14.6-20.1.5-.6.3-1.7.7-2.5 1.8-4.3 38.3-22.4 40-19.5a63.6 63.6 0 0 0 26.8 24.7c4.2 2.1 8.7 9.5 14.7 11.3 2.8 5.8-3.5 8.2-3.2 12 3 4 8.8 2.3 11.4 7.5-7.2 10-6 21-1.4 32 2.4 5.4 1.5 9.2-4.2 11a36.9 36.9 0 0 0-25.8 25.7c-1.3 4.1-4.6 4.5-9.2 3.4ZM586.7 251.6c2.3 7.1.4 15.3 10.8 18-8.2 11.5-7.7 22.6-1.7 33.9 2.7 5.2 1.3 8.8-4.9 10.4-14.4 3.6-26 9.8-27.4 27.1-.3 4.3-4.8 4.1-7.7.8-1.8-2.1-.8-6-4.6-7.6-2 3.6-1.2 10-7.9 9.2-6-.7-5.1-5.3-6-9.6-1.4-8-9-13-10.1-21.1-7.6-.7-11 5.2-16 8-5.4 3.2-9.1 3.6-11.8-3.3-3.9-9.7-16-17.8-4-30.2 3.7-3.8-2.2-7.3-6-9.1-5.4-2.7-9.3-6.7-9.3-12.7 0-6.6 8-4.4 10.2-7.3 6.3-8 18-10.9 19.8-23.7 1.6-11 10.2-1.7 16-2.7 2.5-3.3 4.7-7.5 8-10.4 10.4-9.1 14.6-8 20.2 4.6.8 2 1.8 5.4 2.8 5.5 13.9.5 18.2 14.8 29.6 20.2ZM143.3 295.1c2.7-5.3 5.8-9.6 7-14.4 4.4-20 13-37.3 32.2-46.3 8.7-4 6.9-15.5 15.2-18.7 5.5 2.4 4.5 7.4 6 11.1 1 2.8 1.6 7.9 4 7.3 14.6-3.4 16.6 12.7 26.6 16.7 8 3.3 5.4 15.7 15 19.8-13.8 12.6-10.7 25.3-.6 39.4-17.8 5.8-34.9 12-36.2 33.5-6.3-.4-5.8-7-13.5-9-2-.6-2 7.2-8 6.8-3.6-9.9-8.3-19.3-14-28-9.4-.4-14.8 8.3-24 9.7-4-8.7-12-16-9.7-27.9ZM1062.8 243.9c-1.2-6.5-6.1-7.5-10.4-9.3-4.6-2-5.8-6-6-10.3-.3-4.5 3.7-5.2 7-6 11-3.1 14-14.2 19.2-22 6.5-9.8 23.7-15.8 31.1-6.7 20.1 24.6 41 48.7 57.5 76 .4.7.2 1.7.5 4.3-19 1.9-28.3 15.2-33.6 34-6.5-7.7-12.5-11.2-21-4.7-1.4-10.1-9.3-15-12.1-22.9-2.7-7.5-7.2-5.7-12-3-15.8 9-16 9-24.4-7.7-1.7-3.4-3.2-6.8-4.5-9.7 1.4-5.6 8.5-5.5 8.7-12ZM357.9 422.2c2.8-.5 5.2-.6 6.6-1.9 11.6-9.9 22.7-6.4 26.4 8.8 1 4.2 2.8 6 6.8 6s7.6 1 9.9 6.1c-9 8.1-2 20.3-6.2 29.8-4.1 9.3-11 17.4-17.7 27.5-8.6-10.8-20.9-6.7-31.5-9.2-12-2.8-19.3-8.3-22.6-19.8-.4-1.2-.4-2.8-1.2-3.6-12.1-10.7-6-22.3-2.5-34.2 5-17 12.5-20.4 27.5-11.1 1.4.7 3 1.2 4.5 1.6ZM1101.3 466.4c-.9 13.8-15.8 18.3-16 34.4-10.6-11.1-21.4-10.2-31.7-10.8-12.8-.7-20.4-7.2-22.8-19.3-1.5-7.5-6.2-11.7-12.8-15.4 3.8-9.5 6.4-19.4 7.7-29.5.9-6.5 17.8-13.4 22.3-8.6 10.3 11.2 17 8.4 22.5-5 8.8 4.9 18.7 6 21.6 18 1.6 6.4 13.8 1.8 15.8 11.7-12.6 4.7-4.5 15.4-6.6 24.5ZM699.8 420.5c11.8 9.1 16-2.6 23-7.7 7 5.8 18.6 5.2 20 18.5.8 6.3 13.1.6 15.2 10.3-6.6 4.4-7.8 10.6-6 19.5 3.1 15.9-13.4 23-17.4 38.2-12.8-13-28.5-5.7-41.7-12.2-14.2-7-9.6-27-26.3-31.3 6.6-10.4 9-20.7 10.2-31.6 1-8 14.5-10.1 23-3.7ZM394.5 130.3c-4.2 5.8-5.3 12.5-11.3 17.8-8.8-11.7-22.3-5-33.5-8.8-5.9-1.9-10.9-5-15.6-8.1-6.8-4.5-5.9-18.2 1.3-23 14.3-9.5 27-21.4 45.4-23.8 10.8-1.4 18.8 4 31.5 4.1-9 9.7-8.5 18.3-9 26.5-.4 6.4-2.4 11.5-8.8 15.3Z" fill="#000"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1290.7 617.2a2582 2582 0 0 0 17.3 77.2c4.7 0 8.2 0 11.4-.9a482.5 482.5 0 0 1-11.7-60.7c-2-13-4-26.1-6.6-39-6.2-30.4-13.2-60.5-22-90-10-33.6-21.5-66.9-35.3-99.3a743.8 743.8 0 0 0-48.2-97.7 685.2 685.2 0 0 0-64.4-91.1v-.2c-20.5-23.6-40.8-47-66.5-65.8-12.5-9.1-25.9-16.7-39.2-24.2-9-5.1-18.1-10.2-26.9-15.8-27.4-17.6-57.8-27-88.2-36.2-14.4-4.4-28.8-8.9-43-14.2a192.7 192.7 0 0 0-31.6-8c-18.4-3.5-37-7-53.2-19.4-2 8.4-7.7 9.7-13.5 11-3.1.7-6.2 1.4-8.8 3.2a1810.6 1810.6 0 0 1-54.4 36 3387.4 3387.4 0 0 0-30.4 20c-2.2 1.4-4.1 2.8-6.7 1.3-10.3-6-21.5-10.1-32.7-14.2-5.9-2.1-11.7-4.2-17.5-6.7l-17-6.9c-13.5-5.4-27.1-11-40-17.5-7-3.5-14.2-6-21.5-8.3-12.4-4-24.8-8.1-34.9-17.5-3.5-3.4-9.7-3.3-13.5 2-5.7 8.3-14.6 11.2-23.6 14.2l-15.8 5A426.6 426.6 0 0 0 410.4 68a1350.1 1350.1 0 0 0-82.1 39 403.3 403.3 0 0 0-88.4 61 601.8 601.8 0 0 0-102.2 122.5A768.3 768.3 0 0 0 84.5 390a897.7 897.7 0 0 0-32 82.8 714 714 0 0 0-20 65.8C30.7 545.8 29 553 27 560c-3 11.9-6 23.7-8.4 35.6-6.3 32.9-11.6 66-16.2 99 6.3 0 11.6 0 17.1-1.1 1-18.1 4.4-35.3 7.7-52.2l2.5-13a785.6 785.6 0 0 1 25.4-106.1l4-12C71.9 472 84.5 434 101.5 397.4c22.8-49.3 49-96.5 81.7-140.2a540.3 540.3 0 0 1 79.7-86.4c27.7-23.9 59-41.7 91.8-58.2 11.5-5.8 23.3-11 35-16.3A604.5 604.5 0 0 0 435 74.7c9.6-5.3 15.4-5 19.7 7.3a218.6 218.6 0 0 0 40.4 68.5 249 249 0 0 0 140.7 85.6c56 12 105.3-.3 146-40.4 22.1-21.6 43.2-44.9 54.9-74.4 4.5-11.5 8.6-23.3 12.7-35.3l6-17 34 10.8c10.7 3.5 21.5 7 32.4 10.3 45.7 14 86.6 38.4 125.6 65.4 43.3 30 75.4 71.4 105.2 114.2a769.7 769.7 0 0 1 56.5 97.6 766.7 766.7 0 0 1 42.5 102.7c11.7 35.3 22.3 71 30.5 107.6l8.6 39.6ZM615 98.2c8.3 3.9 16.7 7.8 26 9l4.5 2.2a52 52 0 0 0 17 6.2c-3 4.3-6 8.3-9 12.2-6.4 8.1-12.4 16-16 25.4l-2.3 5.9c-2.2 5.5-4.4 11-5.2 17-1.1 9.1-5.9 11.4-15.2 9.6a127 127 0 0 1-42.5-19.3c-10.1-6.3-20-12.9-30-19.4-13.3-8.8-26.7-17.6-40.5-25.8-17.4-10.5-25.2-27.1-32.4-44.3-3.1-7.6 3.4-12.6 9-16.4 10-7 21.4-7.2 32.9-4.2 19.4 5 37.5 13.2 55.7 21.4 11.6 5.2 23.1 10.4 35 14.8 4.4 1.6 8.7 3.6 13 5.6Zm130.6 92.4c-3.2 5-6.6 10-13.7 8-5.9-1.4-7.3-6.5-8.7-11.5l-.7-2.4a130 130 0 0 0-43.4-64c-22.6 17.1-30.8 41.4-37 66.8 0 .7-.3 1.4-.4 2.1-1.4 6.4-2.8 12.7-12 12-22.1-2-43.4-6.8-62-20.6-13.8-10.3-27.9-20.2-42-30a4158 4158 0 0 1-18.5-13c2 8 6.4 15.1 12.5 20.7a281.2 281.2 0 0 0 73.4 49.3 180 180 0 0 0 110.5 13.2c37.7-6.6 67.1-28.5 90.5-58.3l3.8-4.7c6.6-7.9 13.5-16.2 15-29.5-4.2 4.2-8.1 8.5-12 12.7-10.2 11.2-19.6 21.5-32.3 28.2a60.7 60.7 0 0 0-22 19.5l-1 1.5Zm83.8-93.5a18 18 0 0 1-7.1 8.8c-27 25.5-56 49-86.5 70.3a145.5 145.5 0 0 0-46.4-65L711 97c21.5-14 42.7-27.8 63.7-41.8 4-2.7 6.2-1 8.8.9l1.1.8a45 45 0 0 0 27.3 9.3c20.8-1 26.7 10.8 17.4 31Z" fill="#000"/><path d="M217.5 694.4c1.2-22.7 3.4-45.5 5.8-68.3 2.7-26.1 5.4-52.2 9.6-78.3 4-24.3 8.7-48.4 14.2-72.3 9-39.3 22.1-77.4 44.7-111.5 3-4.6 6-9 12-4.9 5.3 3.6 2.4 7.4.6 12.1-9.5 24-18.4 48-27.3 72.2A637.5 637.5 0 0 0 249.8 553c-5.9 33.8-8.2 68.2-12 102.3-1.3 12.3-2 24.6-3.2 38-5.5 1.1-10.7 1.1-17 1.1ZM1123.7 694.4c-9.2-36.8-12.3-74.6-22.4-111-7.7-28.1-14-56.8-24-84-7.1-19.3-14-39-23.4-57.6-12.7-25-23.3-51.2-34.6-77-1.3-2.9-3-6.3 1.2-8.9 4.5-2.6 7.5-.4 10 2.7 3.8 5 7.8 10.2 10.6 15.9 10 20.4 19.6 41 29.5 61.6a603.2 603.2 0 0 1 34.2 95.5 618.8 618.8 0 0 1 21.7 96.5c2.7 21.4 7.2 42.7 8.8 65.3-3.4 1-7 1-11.6 1ZM612.5 167c-8.2 2-11.1-2.7-12.5-8.4-1.5-6.2.8-11.7 6-15.5 3.3-2.4 7-2.4 10.9-.6 4.8 2.3 4.6 6.6 4.7 10.8.3 6.3-3.1 10.3-9 13.7ZM758.4 135.5c1.7 5.9 3 11.4-1.7 14.9-4.2 3-9.7 6.7-14.8 2-5.5-4.8-3.8-11.3-.2-16 4.2-5.4 10-8 16.7-1Z" fill="#000"/>`,
  variant14: (components, colors) => `<path d="M1314.4 694.4 10.7 691.1S44 481.4 106.9 362.2c73-138.7 176.8-250.5 390.4-316.9C516 39.5 669.8 114 669.8 114l108.7-70s175 48.2 241.2 85.5c84.2 47.3 179.3 187 223.1 296 46.6 115.8 71.6 269 71.6 269Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1290.7 617.2a2582 2582 0 0 0 17.3 77.2c4.7 0 8.2 0 11.4-.9a482.5 482.5 0 0 1-11.7-60.7c-2-13-4-26.1-6.6-39-6.2-30.4-13.2-60.5-22-90-10-33.6-21.5-66.9-35.3-99.3a743.8 743.8 0 0 0-48.2-97.7 685.2 685.2 0 0 0-64.4-91.1v-.2c-20.5-23.6-40.8-47-66.5-65.8-12.5-9.1-25.9-16.7-39.2-24.2-9-5.1-18.1-10.2-26.9-15.8-27.4-17.6-57.8-27-88.2-36.2-14.4-4.4-28.8-8.9-43-14.2a192.7 192.7 0 0 0-31.6-8c-18.4-3.5-37-7-53.2-19.4-2 8.4-7.7 9.7-13.5 11-3.1.7-6.2 1.4-8.8 3.2a1810.6 1810.6 0 0 1-54.4 36 3387.4 3387.4 0 0 0-30.4 20c-2.2 1.4-4.1 2.8-6.7 1.3-10.3-6-21.5-10.1-32.7-14.2-5.9-2.1-11.7-4.2-17.5-6.7l-17-6.9c-13.5-5.4-27.1-11-40-17.5-7-3.5-14.2-6-21.5-8.3-12.4-4-24.8-8.1-34.9-17.5-3.5-3.4-9.7-3.3-13.5 2-5.7 8.3-14.6 11.2-23.6 14.2l-15.8 5A426.6 426.6 0 0 0 410.4 68a1350.1 1350.1 0 0 0-82.1 39 403.3 403.3 0 0 0-88.4 61 601.8 601.8 0 0 0-102.2 122.5A768.3 768.3 0 0 0 84.5 390a897.7 897.7 0 0 0-32 82.8 714 714 0 0 0-20 65.8C30.7 545.8 29 553 27 560c-3 11.9-6 23.7-8.4 35.6-6.3 32.9-11.6 66-16.2 99 6.3 0 11.6 0 17.1-1.1 1-18.1 4.4-35.3 7.7-52.2l2.5-13a785.6 785.6 0 0 1 25.4-106.1l4-12C71.9 472 84.5 434 101.5 397.4c22.8-49.3 49-96.5 81.7-140.2a540.3 540.3 0 0 1 79.7-86.4c27.7-23.9 59-41.7 91.8-58.2 11.5-5.8 23.3-11 35-16.3A604.5 604.5 0 0 0 435 74.7c9.6-5.3 15.4-5 19.7 7.3a218.6 218.6 0 0 0 40.4 68.5 249 249 0 0 0 140.7 85.6c56 12 105.3-.3 146-40.4 22.1-21.6 43.2-44.9 54.9-74.4 4.5-11.5 8.6-23.3 12.7-35.3l6-17 34 10.8c10.7 3.5 21.5 7 32.4 10.3 45.7 14 86.6 38.4 125.6 65.4 43.3 30 75.4 71.4 105.2 114.2a769.7 769.7 0 0 1 56.5 97.6 766.7 766.7 0 0 1 42.5 102.7c11.7 35.3 22.3 71 30.5 107.6l8.6 39.6ZM615 98.2c8.3 3.9 16.7 7.8 26 9l4.5 2.2a52 52 0 0 0 17 6.2c-3 4.3-6 8.3-9 12.2-6.4 8.1-12.4 16-16 25.4l-2.3 5.9c-2.2 5.5-4.4 11-5.2 17-1.1 9.1-5.9 11.4-15.2 9.6a127 127 0 0 1-42.5-19.3c-10.1-6.3-20-12.9-30-19.4-13.3-8.8-26.7-17.6-40.5-25.8-17.4-10.5-25.2-27.1-32.4-44.3-3.1-7.6 3.4-12.6 9-16.4 10-7 21.4-7.2 32.9-4.2 19.4 5 37.5 13.2 55.7 21.4 11.6 5.2 23.1 10.4 35 14.8 4.4 1.6 8.7 3.6 13 5.6Zm130.6 92.4c-3.2 5-6.6 10-13.7 8-5.9-1.4-7.3-6.5-8.7-11.5l-.7-2.4a130 130 0 0 0-43.4-64c-22.6 17.1-30.8 41.4-37 66.8 0 .7-.3 1.4-.4 2.1-1.4 6.4-2.8 12.7-12 12-22.1-2-43.4-6.8-62-20.6-13.8-10.3-27.9-20.2-42-30a4158 4158 0 0 1-18.5-13c2 8 6.4 15.1 12.5 20.7a281.2 281.2 0 0 0 73.4 49.3 180 180 0 0 0 110.5 13.2c37.7-6.6 67.1-28.5 90.5-58.3l3.8-4.7c6.6-7.9 13.5-16.2 15-29.5-4.2 4.2-8.1 8.5-12 12.7-10.2 11.2-19.6 21.5-32.3 28.2a60.7 60.7 0 0 0-22 19.5l-1 1.5Zm83.8-93.5a18 18 0 0 1-7.1 8.8c-27 25.5-56 49-86.5 70.3a145.5 145.5 0 0 0-46.4-65L711 97c21.5-14 42.7-27.8 63.7-41.8 4-2.7 6.2-1 8.8.9l1.1.8a45 45 0 0 0 27.3 9.3c20.8-1 26.7 10.8 17.4 31Z" fill="#000"/><path d="M217.5 694.4c1.2-22.7 3.4-45.5 5.8-68.3 2.7-26.1 5.4-52.2 9.6-78.3 4-24.3 8.7-48.4 14.2-72.3 9-39.3 22.1-77.4 44.7-111.5 3-4.6 6-9 12-4.9 5.3 3.6 2.4 7.4.6 12.1-9.5 24-18.4 48-27.3 72.2A637.5 637.5 0 0 0 249.8 553c-5.9 33.8-8.2 68.2-12 102.3-1.3 12.3-2 24.6-3.2 38-5.5 1.1-10.7 1.1-17 1.1ZM1123.7 694.4c-9.2-36.8-12.3-74.6-22.4-111-7.7-28.1-14-56.8-24-84-7.1-19.3-14-39-23.4-57.6-12.7-25-23.3-51.2-34.6-77-1.3-2.9-3-6.3 1.2-8.9 4.5-2.6 7.5-.4 10 2.7 3.8 5 7.8 10.2 10.6 15.9 10 20.4 19.6 41 29.5 61.6a603.2 603.2 0 0 1 34.2 95.5 618.8 618.8 0 0 1 21.7 96.5c2.7 21.4 7.2 42.7 8.8 65.3-3.4 1-7 1-11.6 1ZM612.5 167c-8.2 2-11.1-2.7-12.5-8.4-1.5-6.2.8-11.7 6-15.5 3.3-2.4 7-2.4 10.9-.6 4.8 2.3 4.6 6.6 4.7 10.8.3 6.3-3.1 10.3-9 13.7ZM758.4 135.5c1.7 5.9 3 11.4-1.7 14.9-4.2 3-9.7 6.7-14.8 2-5.5-4.8-3.8-11.3-.2-16 4.2-5.4 10-8 16.7-1Z" fill="#000"/>`,
  variant13: (components, colors) => `<path d="M1291.6 689H83.2l8.6-63.3S14.2 599.3 6.5 584c-7.8-15.3 84.1-214.2 96.7-245.6 12.7-31.5 77-142.8 115.1-164C260.7 150.6 400 87.5 408 81.1c26.1-21 82.7-42.8 82.7-42.8V69l171.4 281 10.3 37.8S776 107 785.7 50C793.9 2 905.5 60.2 905.5 60.2s114.1 70.6 143 93.3c58.4 46.2 140 138.6 180.7 239.2 23.2 57 72.5 168.2 80.6 181.3 8.1 13-27 36-27 36l8.8 79.1Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1044.5 160c-24.1-19.9-48.3-39.8-75-55.2-4-2.2-7.8-4.6-11.7-7-13.2-7.8-26.4-15.8-41.4-20.6-1.8 10.2-1.4 20-.5 29.6A699 699 0 0 1 916 248c-1.4 11.5-1.1 23.3-.8 35l.2 12.3c0 6.8-1 13.6-2.7 20-2.4 9.2-6.7 13.3-16 14-8.3.6-16.6 1.9-24.8 3.2a187.8 187.8 0 0 1-40.3 3.4c-2.8-.2-5.6-.1-7.3 0H823l3.5 4.4c3.2 4 7 8.7 10.4 13.6 5.5 7.7 6.7 14.4 1.5 24.9-26 52.4-61 97.3-98.6 138.3-12 13.1-23.4 27.2-34.7 41.2-18.7 23.3-37.4 46.6-59.8 65.8-11.3 9.7-21.5 20.8-31.8 32a403.9 403.9 0 0 1-31.7 32.1c-13.3.7-26.2.7-40.2.7 6.4-12.8 11.6-26.5 16.8-40.2a497 497 0 0 1 15-36.4 858.8 858.8 0 0 0 26.7-64.4c6-16 6.3-32.2-4.2-46.8l-11.4-16c-20.4-28.5-40.9-57-64.2-82.7-10.6-11.6-13-30-6.3-47 1.7-4.2 3.2-8.5 4.8-12.9l2.1-5.8c-14-6-28-6.3-42.1-6.7-6.7 0-13.3-.2-19.8-1l-1.4-.2c-21.6-2.4-22-2.5-29.6-26.2a699.8 699.8 0 0 1-31.6-157 134.6 134.6 0 0 0-9.9-43.4c-22.8 9.3-44.6 19.8-66.3 30.3l-1 .4c-24.7 12-49.2 24.9-73.5 38.1-36 19.8-64.1 49.8-87 86.6l-.5.8c-16.7 26.8-33.3 53.6-46.4 83L88 394.4l-13.3 29.3-10.5 23.1c-9.2 20.2-18.4 40.3-27 60.7a795.9 795.9 0 0 0-20.4 52.4c-4 11.7-.1 17 8.3 20l15 6a206 206 0 0 0 43.3 13.8c20 3.2 38 11.5 56 19.8l1.3.6 1.4.6c30.3 14 60 29.3 89.8 44.7a360.8 360.8 0 0 1 36.6 22.7c-9.6.8-19.2 1-28.8.3a620 620 0 0 0-80.9-37.3c-19.4-7.8-38.8-15.6-58-25a565 565 0 0 1-4.6 21.6C93 662 90 675.2 89.6 689H77c-2.2-7.2-.6-14 .9-20.8l1.2-5.5c2-11.3 1.2-19.7-11.4-22.1-18.5-3.7-34-14.8-49.6-25.9a1279 1279 0 0 0-5-3.5c-12-8.5-15.8-26.2-11.2-47 5.2-23.5 14.4-45 23.7-66.5l1.3-3c16.3-38 33.2-75.5 50.2-113l13.4-29.8c25.7-57.1 55.5-112 97.5-156.4 21-22.2 45-38.9 71.7-51.8 7.8-3.7 15.6-7.6 23.4-11.5 20-10 40-20 60.5-28.2 19.3-7.6 28-17 36.4-26.3 9-9.7 17.8-19.3 38.6-26.2l13.9-4.8c16.8-6 33.6-11.8 51.4-13.5h1c1.3-.1 2.6-.2 3.4-1l.3-.3c4-4 8.3-8 13-1.6a17.5 17.5 0 0 1 1 19.2c-7 10.8-3.2 21 .3 30.4l.3.9c8.4 22 60.2 109.5 78.7 134.6l6 7.9c21 28 72.4 96.4 87.9 143.7 6.2-12.1 10.6-25 14.9-37.7l5.2-15a2199 2199 0 0 0 29.2-86.7c3.7-11.5 7-23 10.2-34.7 2.7-9.4 5.3-18.8 8.2-28 4.3-14.2 8.8-28.2 13.3-42.2l9-28.2 5.9-19.2 6.5-21.5c8.3-25.8 10.4-30.5 34-29.7 29.2 1 63.6 11.3 83.6 19.7 96 40.4 248.5 140.6 319.7 290.2a2276 2276 0 0 1 59.5 140.3c17.5 44 31.2 78.6 42.6 95 9.6 14 8.5 22-4 32.1a92.1 92.1 0 0 0-4.7 4.1c-4 3.7-8 7.4-13.2 9-5.6 1.7-7.3 6.5-6.5 13a2842 2842 0 0 1 6.5 60.4c-4.1 1-8 1-13.3.1-4-9.2-3.8-18-3.6-26.5v-1c.5-15.5-3.5-29.7-7.7-44.6l-3-10.9c-3.3 1.4-6.6 2.7-10 3.9-7 2.6-13.7 5.1-20 8.8a252.2 252.2 0 0 1-76 30.5c-20.9 4.4-30.5 17.1-27.6 40.8-5 .1-10.1-.3-15.1-1.2-2-41.7 23.2-51.6 55.8-64.4l11.7-4.7c47.4-19.5 108-47.2 108-47.2s-61.1-143.9-82.6-198.2c-42-106.6-147.6-196.7-151.1-199.5l-16.7-13.7ZM729.3 261.3a2651.4 2651.4 0 0 1-51.6 140.5c-14 35.6-29.2 70.6-44.4 105.5l-1.5 3.6c-5.5 12.4-10.6 25-15.7 37.5-7.5 18.2-15 36.5-23.2 54.3-6.7 14.4-12.5 29.3-18.3 44.3l-8 20.4-.5 1.2c-1.2 2.7-2.4 5.4.4 8 2.1 2 4.4.5 6.2-1 2.4-2 4.8-4.1 7-6.4l13-13.5 18.4-19 19.5-19.6c10.6-10.6 21.2-21.1 31.6-32 7.5-7.8 14-16.7 20.5-25.6 7-9.5 14-19 22-27a560 560 0 0 0 58.8-68c6.2-8.5 12.7-16.8 19.2-25.1 14.3-18.5 28.6-37 40.1-58.1 5.2-9.5 6.4-16.1-2.4-23.8-6.7-6-12.3-13.6-17.8-21l-.7-1-.4-.5c-3-4.2-6.6-9-3.2-15.7 7.4-1 14.9-1.3 22.4-1.2 21 0 42-.8 63-1.6l3.7-.1c7.2-.3 11.9-4.4 12.2-13.4a1433.4 1433.4 0 0 1 1.8-34.5l1.5-25c1.8-28.5 3.6-57 2.5-85.5-1-24.3-1.4-48.7-.1-73 .7-12-3.3-17.6-11.7-22.9-23.6-14.8-49.5-18.3-75.4-21.9l-11.6-1.6c-6.6-1-8.8 3.4-10.5 8.8-1.6 5.2-3.5 10.4-5.3 15.6-2.8 7.7-5.6 15.5-7.6 23.6-3.3 13.4-8 26.2-12.7 39-2.8 7.6-5.6 15.3-8.1 23-4.6 14.4-8.7 29-12.8 43.8-5.9 21-11.8 42.5-19.6 63.9a28 28 0 0 1-.7 5Zm-240.7-172 .5 1.2C505.6 127.3 585.3 247.1 617 291l4.5 6.2c16.5 22.3 46.3 62.7 38 95.6a486 486 0 0 1-34 96c-.9 1.9-1.5 4-2.2 6.1a23.7 23.7 0 0 1-6.3 11.8c-13-22-28.3-42-43.6-61.9-6.9-9-13.8-18-20.5-27.2-4.8-6.6-10.2-12.6-15.5-18.7-4.5-5-9-10-13.1-15.4-5.1-6.6-4.6-10.9-1.4-16.3 3.5-5.9 5.7-12.4 8-18.9l1.8-5.4c4.7-13 1.5-19.8-10.8-23.7-8.5-2.6-17.2-2.7-25.9-2.7-5.6 0-11.2 0-16.7-.8-.6 0-1.3 0-2 .2l-1.4.2c-27.8.5-30.2-2-39.1-30.8A625.2 625.2 0 0 1 412 162.6c-1-8.8-2.6-17.4-4.2-26-1.5-7.6-3-15.1-3.9-22.8-2-15.8.5-21.5 13.3-27 14.6-6.3 19.1-12.7 23.2-18.5 4.6-6.5 8.7-12.3 25.8-16.6h.2c13.3-3.4 14.2-3.7 14.8 12.4.3 9.3 4 17.5 7.4 25.1Z" fill="#000"/>`,
  variant12: (components, colors) => `<path d="M1294.6 717H83.4l8.6-63.2S14.3 627.3 6.5 612c-7.8-15.3 84.3-214 97-245.4 12.6-31.5 76.6-148 135.7-174 39.7-17.3 137.8-75.2 175-91.5C419 99 431 81 438.6 68c7.6-13.2 15.7 13.4 42-28.5 6.7-10.6 34.7 7 50.7 17.3 13.6 9 36.7 44.5 142.6 37.8C817.5 85.7 837 19.3 853.6 29c24 14 53.8 56.5 53.8 56.5s109.8 69 138.7 91.6c59.5 46.4 123.1 81.9 180.6 251.6 19.9 58.6 78 160.2 86 173.2 8.2 13.1-27 36-27 36l8.9 79.1Z" fill="#fff"/><path d="M1063.5 198.7c-30.2-25.3-60-47-93.8-66.2-2.3-1.3-4.7-3.4-7.4-1.2-3.7 3.2-2.5 7.6-1.5 11.7 6.1 24.7.6 46.4-15.4 63.8a85.1 85.1 0 0 1-36 22.7c-9.3 3-12.6 8-9.8 19.7 5.4 21.8 11.7 43.1 11.2 66.9-.7 29-12.8 49.6-29.5 68.8-23 26.6-53.7 35.9-83.7 46.8a383.3 383.3 0 0 0-90.2 45.3c-15.2 10.7-23 30-30.6 48a292.5 292.5 0 0 0-18.6 77.1c-2.5 18.7 6 34.8 9.7 52 5 23.3 14.4 44.4 30.3 62-3.9.9-7.7.9-12.6.9a182.8 182.8 0 0 1-36-137.3c5.3-39.8 18.7-76.8 45.6-105.2 16-17 36.4-26.8 56.3-37 28.7-14.6 60-22.2 88.5-37 29-15.2 51.2-39.3 55.6-79a164 164 0 0 0-6.6-61c-5-19-.5-31.3 16.5-42 9.4-6 19.7-9.4 28.3-18a53 53 0 0 0 17.3-32.9c2.8-27.8-2-51.7-22.2-66.3-11.7-8.4-16-8-25.6 3.3-3.8 4.4-7.2 9-13.4 5.7-1.7-2.1-.3-4 .5-5.8 2.8-5.6 10.7-8.8 8.2-17-3.2-10.7-6.4-22-15.4-28.9-6.4-4.8-13-6.4-20-1.7-3.3 2.2-6.5 4.5-10 6-1.4.6-3 .6-4.5 0-1.4-.7-2.5-2-3.1-3.6-1.6-3.6.6-5.3 2.8-7.2 3.6-3 7-6.2 11-10-6.4-8-12.1-5.6-18-.9-10.3 8.4-20 18.1-31 24.8a211.2 211.2 0 0 1-100 31.7c-33.9 1.4-67.8 3.2-101.6.8C587 96.9 567.2 87 547.3 78c-16.4-7.4-31-18.4-46.8-27.1-13.5-7.4-20.5-4.6-28 10-9.5 18.5-7 33.2 8.6 49.4 3.6 3.8 11.3 7.6 7.2 13.5-5 7-10.2-1.5-14.1-4.9-10.8-9.4-20-20.4-21.1-37-.3-4-.5-8-5.2-8.5-3.6-.4-6 .9-8.5 4.5-8.2 12.4-8 18.6 3 36.7 2.5 4.3 5.8 8 2.2 14.2-11-4.8-14.8-17.1-20.7-27.2-6.6 5.5-4.4 11-2.9 16a147.9 147.9 0 0 0 62.4 81.8c13.7 9 27.5 18 42.7 22.9 36.4 11.6 72.3 26.3 111.4 23.3 25.9-2 52.2 3 77.7-6.3 6.7-2.4 9.2 2.5 8.5 9.1-2.5 26.3-7.4 51.7-21.2 74-22.7 36.6-55.2 59.4-88.8 80.6-25.8 16.3-54.8 25.3-79 45.5a190.8 190.8 0 0 0-46.5 54.3C465.5 544 462 588.6 471.9 635c5.2 24.8 19.8 43.2 34.4 61.4 5.3 6.6 11.2 12.7 17 19.8-3.8.9-7.7.9-12.5.9-24.9-24.6-46.3-51-53.4-88.3a217 217 0 0 1 .3-77.2c7.8-46 30.5-81.7 62.1-110.1 14.8-13.2 31-24 48.4-32.2 43.2-20.5 83.2-46.6 115.5-85.8a105 105 0 0 0 23.8-63.6H632c-27.8 0-54.3-7-80.8-15.8a296 296 0 0 1-70.4-33 163 163 0 0 1-66.8-82.4c-3.2-9-6.4-10.2-13.3-5.7-27.6 17.7-57.8 28.4-86.6 42.9-49.3 24.8-101.5 44.3-137.1 94.5a789 789 0 0 0-45.2 71.5C103.4 382.6 82.1 437.6 58 491c-13 28.6-26.3 57-37.6 86.5-9 23.4-7.5 27.2 14.7 34 13.4 4 26.3 11.1 40 13.5 36.2 6.4 68.5 24.7 101.7 40.3a530 530 0 0 1 77.1 41.6c4.9 3.4 11.4 2.2 15 9.2-9.6.8-19.2 1-28.8.3-45.3-26-93-39.7-138.8-62-5 23-10.7 42.1-11.6 62.6H77.1c-2.8-9.2.5-17.6 2.1-26.3 2.1-11.3 1.2-19.6-11.4-22-20.5-4-37.4-17.3-54.6-29.4-12.1-8.4-16-26.2-11.3-47 5.5-25 15.6-47.6 25.5-70.5 20.5-47.5 42-94.5 63.2-141.6 25.8-57 55.5-112 97.7-156.2 21-22 45.2-38.4 71.6-51.9 22.8-11.7 45.6-23.8 69-33.8 20-8.7 39-19.6 58.7-29 14.6-6.9 28.3-14.7 36-32.2 6.1-13.8 15.5-24.6 31.5-20.1 4.2 1.2 6-1.6 8.1-5 16-24.3 28-26.8 51.8-11.2 6.6 4.3 42.5 24.2 53 29.5 23.8 12 49.6 18 75.7 17.8 26.4-.2 52.8-2.6 79.1-4.5C753.8 81.4 782 68 809 52c9.8-5.8 18.4-14.6 27.8-21.6 11.3-8.4 23.5-6.9 33.5 3.9 4 4 8.3 7.3 13.2 9.7 13.1 7 17.5 24.3 27.8 32 10.4 7.7 25.2 7.9 34.6 20.6 6.3 8.6 16.4 11.6 25 17 248.7 157.4 198.5 193.2 296.6 375.9 17.1 31.9 29.5 66.4 46.1 98.5.2.3.3.7.6 1 16.3 27 13.1 39.2-14 52.2-7.1 3.4-10.8 6.6-9 16.9 3.3 18.7 4.7 37.8 6.7 57.8-4 1-8 1-13.1 0-4.2-10.9-3.7-21.1-3.7-31.3-.2-17.7-5.8-33.8-10.4-51.4-10.2 4-20 6.2-28.4 11.1-27 15.8-55 27.2-85 33-15.1 3-21.7 13.5-21.7 30.9.2 3 .5 5.9 1 8.8-5.1.1-10.2-.3-15.2-1.2-2.6-76 172-113.3 172-113.3s-32.1-68.2-55.2-126.2c-26.7-67.2-42.4-95.4-57.5-133.3-23.2-58.5-113.7-141.4-117.1-144.3Z" fill="#000"/><path d="M523.3 613.7c-10.3-30-7.6-58 5.5-85.1l5.3-11.2c2-4.7 5.2-8 9.8-5.6 4.4 2.2 3 6.6 1.7 11-3.4 12-9.4 22.8-12.7 35-7.8 29.1.5 53 16 75 6.4 9 14.9 16.3 16.1 29.2a88.3 88.3 0 0 1-41.7-48.3ZM829.8 163c16.4-22.2 34-33.7 45.2-29a35 35 0 0 1-11.2 12 133.7 133.7 0 0 0-38 39.3c-15.3 22.7-15.8 46.3-2.4 70.6a97.5 97.5 0 0 1 11.5 40.8c1.2 16.6-5.4 28.5-19.8 35.3-.5-.7-1.3-1.7-1.2-2 15.4-21.9 9-44.4 1.6-67-11.5-35.8-8.3-69.3 14.3-100Z" fill="#000"/>`,
  variant11: (components, colors) => `<path d="M1292.6 693H83.3l8.6-63.3S14.2 603.3 6.5 588c-7.8-15.3 84.2-214.1 96.8-245.6C116 310.8 200.1 188 239 168.3a3409.1 3409.1 0 0 1 147-69.7c4.8-2.1 7.2-3 14.8-16.1 7.7-13 33.6-18.8 43-26.5 4.3-3.5 14.6-31.5 35.3-28a32.4 32.4 0 0 1 26.2 19.6s11.8 99.2 188.1 84.7c52.6-4.2 156-39 160.7-77.4 2.2-18.4-11.5-32-11.5-32s53-8.9 77.1 5c24.1 14 14.8 52 14.8 52s83.3 47 110.1 72.8C1090 196.4 1184 303.9 1225 404.5c23.1 57 77.8 160.3 85.9 173.4 8.1 13-27 36-27 36l8.8 79Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M952.9 98.7a688.9 688.9 0 0 1 108.5 79.4c1.2 1 58 53.1 111.2 143.2C1226.1 412 1276 540.7 1276 540.7c10.1 26.7-34.4 57-63 73.5-50.6 29.1-78.5 51.8-75.3 51.1 30-5.9 75.6-29.2 102.5-45a98 98 0 0 1 18.8-7.7c3.2-1 6.4-2.1 9.7-3.4l2.5 9.4c4 14 7.6 27.5 7.8 42v3.7c0 9 0 18 3.7 27.7 5.2 1 9 1 13.1 0l-.2-2c-2-20.2-4-39.4-6.8-58.5-.9-6.2 0-10.3 5.2-12 5.7-2 10.1-6 14.5-10 2.3-2.2 4.5-4.3 7-6 9.8-7.2 10.9-16.9 4.5-26.1-8-11.8-13.7-24.9-19.5-38-2.1-5-4.3-10-6.7-15l-8.8-18.9c-23.3-50-50-107-69.5-140.9-28.7-49.7-87.5-149.1-151.5-203.5l-1.8-1.5c-29.2-24.9-76.7-65.3-121.5-85.2l-.2-8.4c-.1-6.1-.3-12 .3-17.7a26 26 0 0 0-10.4-24 53.8 53.8 0 0 0-31.2-13.2c-14.7-.6-33.4.5-52.4 1.5-24 1.4-48.5 2.8-67 1-11.3-1.1-12.8 2.2-9.6 15-10.5 8.5-10.3 12.7 1 19 3 1.6 6.3 2.7 9.6 3.2 10 1.5 35.5.7 49 .3l4.8-.2h1.7c3.8-.3 7.9-.6 10.4 4.8A93.8 93.8 0 0 1 829 76.8c-36.1 29.9-77.7 41.6-121.2 47.2-31.6 4-63 3.8-94.6-2-32.7-6-62.2-18.1-87.7-42.4-1.3-1.2-4.2-3.3-7.6-5.8-9.1-6.6-22.5-16.3-24-22.9 26.7-24.2-23.2-43.7-42.2-16.8-7.6 10.8-16.3 21.4-30 25.5-10.8 3.2-22 8.7-27.3 22.3-.8 2-3.4 3.3-5.4 4.2-6.5 3-13 6.2-19.4 9.3-17.3 8.3-34.6 16.6-52.2 24a751.6 751.6 0 0 0-65.3 32.3l-2.5 1.4a256.6 256.6 0 0 0-85.2 75.6C130 275.3 103.4 327 80 381.3c-13 30-26.5 60-40 89.8l-2 4.2c-2.3 5.3-4.7 10.4-7.2 15.6-11.7 25.3-23.5 50.6-28.7 78.8-3.8 20.3-4.5 34.6 16.3 48.9 16.6 11.3 32.8 22.5 52 26.7 8.8 2 10.9 8 9.5 16.6l-1.6 9.2c-1.3 7.3-2.6 14.6-3.3 21.9H90c.6-15.6 4.1-30.6 8-47l3.6-15.7c19 9.4 38.5 17.3 57.9 25 27 11 54.2 22 80.5 37.2 9.7.6 19.3.5 29-.4l-.4-.7c-.7-1.5-1.2-2.7-2-3-13.5-6.1-26.5-13.5-39.4-21a460.4 460.4 0 0 0-39-20.6c-9.8-4.4-19.4-9.1-29-13.8a555 555 0 0 0-50.1-22.6c-9-3.4-18.2-5.7-27.5-8a350.4 350.4 0 0 1-57-18.7c-8-3.3-11.1-8.7-7.4-19.6 6-17.8 13-35.2 20.3-52.4 8.7-20.3 17.9-40.4 27-60.5L75 428l12.9-28.4c8.1-17.9 16.3-35.7 24.3-53.7 12.7-28.7 29-54.9 45.2-81l1.7-2.8c26.7-43 60.8-75.8 104.3-95.7 13.3-6 26.4-12.6 39.6-19a2169.7 2169.7 0 0 1 37.7-18.5c13.2-6.6 26.4-13.3 40.8-14.9 22.7-2.4 47.6.5 57 32.2a19 19 0 0 0 2.9 5l1.5 2.4c12.6 21.4 31.1 33.6 51 44.6 34.8 19 70.6 28.1 109 20 10.5-2.3 14 .8 14.3 12.7l-.1 6.3c-.2 5.1-.5 10.2 1.4 15.1 8.8 23.2 10.8 45.9-2.7 68-1 1.5-1.6 3.3-2.2 5.2l-1 2.9-.4 1c-1.3 3.2-2.7 6.7.4 9.4 3.7 3.3 7 1 10-2.1 13.8-14 21.4-52.8 13.8-72A63 63 0 0 1 632 244c-.3-7.8.6-12.3 9-13.9a26.5 26.5 0 0 0 22.2-24c1.2-15.9 8-15.5 18.2-13 2.3 14.7 5.4 30.8 20.2 33.3 11.5 2 18.1 9.3 25.3 17l1.5 1.8c2.1 2.3 4.6 4.2 7.4 5.4 12.7 5 19.3 14 17.4 29.8-.3 2.3-.2 4.7-.1 7 0 2.4.2 4.8-.1 7-2.9 22.6 8.8 34.7 21 47.2 3.1 3.3 6.3 6.6 9.3 10.2 5.7-10.4.9-16.7-4-21.4-12.3-12-16-26.1-13.7-44.3 2.3-18-.8-35-17-44.8-2-1.2-3.9-2.4-5.7-3.7a107.8 107.8 0 0 0-9.2-5.5c-3.6-2-7.5-4-6.2-9 1.4-5.8 5.7-7 11.7-6.3a130 130 0 0 0 57-5 257.2 257.2 0 0 0 52.2-23.2c23.2-14.6 44.6-30.3 61-54.5l5.5-8.8c5.5-8.8 11-17.8 19.2-23.9 6-4.4 11.3-6.9 18.7-2.6ZM425.9 78l2-.5c11-1.6 15-7.8 19.4-15.1 1.7-2.8 3.6-5.8 6-8.7 1.4-2 3-4.4 4.5-7 3.8-6.5 8.2-13.8 15-16 13-4.5 19.2 9.1 14 12.6-14 9.3 25.4 55.2 54.3 69.7 59.4 30 111.8 32 169.7 26.8 43.6-3.9 85.6-18.3 122-46.8 15-11.7 30.4-25.8 26.7-51.5-1.1-8 4.6-10 9.7-6.8 11.3 7.5 21.2 7.6 32.4-1 7-5.5 11.8-.5 16.6 4.4 1.9 2 3.7 4 5.7 5.2 6 3.8 4.6 11 3.3 17.4l-.3 1.2c-11.9 59.2-48.6 94.9-94 119.9-23 12.7-49 18-74.9 21.6-11.5 1.6-17.4-2.7-15.2-17.5 7-5.2 15.2-7.3 23.5-9.5 5.5-1.4 11-2.9 16.3-5.3 13.8-6.2 26-15.2 38.3-24.1 4.4-3.2 8.7-6.4 13.2-9.4a214 214 0 0 1 9.7-6.3c7.2-4.4 14.5-8.9 20.6-15.2l3-3a53 53 0 0 0 4.6-4.6c2.9-3.5 5.8-7.9 2.4-12.4-3.2-4.3-5.7-2-8.1.4l-2.2 2c-5.7 4-11.3 8.1-17 12.3a543.8 543.8 0 0 1-66 43.6c-25.7 13.5-54 18.6-82.2 20.3-27 1.6-53.9.3-81-6-18.1-4.4-36.7-8.5-55.1-12.4-14.9-3-27-13.7-38.8-24a633 633 0 0 0-8.3-7.5c-4-3.8-8.2-8-12.4-2.2-4.5 6-.2 10.3 4 14.3l2.8 3c23.6 27.3 54.5 33.5 85.3 39.8l10.4 2 3 .8 1.3.4c-4.6 19.3-5.2 19.3-21.1 20.4h-.7C558 205.7 529 200.6 502 185c-21.2-12.2-41.5-26.2-48.7-54.7-5.2-20.7-19.3-30-35.8-36.7l-1.4-.4c-1.7-.5-3.4-1-4.6-3.8 2.1-8 8.3-9.6 14.5-11.2Z" fill="#000"/>`,
  variant10: (components, colors) => {
    var _a, _b;
    return `<path d="M1301.3 694.3H182L6 692s25.8-236.8 36.7-268.4C69 348 95.3 256.1 163.2 211.3c29.6-19.6 53.3-37 55.2-47.6 1-5.3 97.8-99.7 115.3-109.2C417.2 8.9 498.5 36 498.5 36l.9 18.8s1.9 22.7 6.9 29.4c22.7 31 101.3 50.4 154.1 54.7 66.3 5.3 138.5-24.7 140.7-46.7 1.7-17.3-21.4-48.5 11.8-61.6C838.5 20.6 914.5 27 941 37.3c34.1 13.2 99 53.5 130.3 93.4 12.2 15.6 14.7 59.5 56.3 72.4 62 19.1 109.6 108.7 135.3 220.5 13.1 57.2 38.4 270.7 38.4 270.7Z" fill="#fff"/><path d="M961 694H845.9l4.8-188.7s2.5-265.3-4.8-355.8c-2.4-29-20.3-69.5-32-57.8-68.3 68.3-163.6 53.8-172.2 54.6-23.3 2.2-61.7-7.6-106-28-12.3-5.8-40.7-39.9-40.7-39.9s-41.7 60.7-44.3 122c-4.2 100.4 4.9 268.3 8 338a7165 7165 0 0 1 4.5 155.6h-115s18.4-319.6 0-499.6c-8-76.7-122.7-9.1-118.9-35.4 7-48.6 106.4-118.4 157.5-132.2 20.1-5.4 109.7 5.9 109.7 5.9s5.2 51.2 28.4 70.8c10 8.4 57.2 30.6 105 35.9 55.3 6.1 113.4-6.2 146.7-22.8 44.3-22-17.2-48 22.6-75.2 39.6-27 62-16.7 92.8-15.7 95.4 3 209.3 131.5 191.9 137.3-25.2 8.6-120.3-32.8-130.5 39.5C939 305.2 961 694 961 694Z" fill="#000"/><path d="m843.7 694.3-377.5-.3s-13.5-434.3-13.5-523.6c0-74 36.6-154.8 52-130.7 28.5 44.5 76.5 55 149 58.3 115 5.1 121.6-38 137.3-46.8 31.4-17.9 52.7 56.4 52.7 133v510.1Z" fill="#fff"/><mask id="bodyVariant10-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="453" y="259" width="392" height="433"><path d="m467 692-14-432.5h392V692H467Z" fill="#fff"/></mask><g mask="url(#bodyVariant10-a)"><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path d="M1295 694c-6.2-21.3-11.5-73.3-14.9-102-2.4-20.7-19.6-166.5-38.5-217.4-11.6-31.1-22.4-63-39.5-92.1-11.7-20-29.3-34.3-46-48.9a513 513 0 0 0-67-48.2c-30.9-19.2-63.4-23-97.6-11.7a32 32 0 0 0-21.9 24.3c-13.4 53.3-9.1 107.6-9.8 161.6-.8 69.8 3.1 139.5 5.2 209.2 1.8 57.2 0 66.7-.6 125.2h-14.5c-.9-32.2-.4-15.3-.6-47.5-.2-47.6-.8-95.1-1.6-142.7-.6-37.8-.3-75.7-2.8-113.5-2.6-39.6-2.7-79.1.7-118.6 2.5-28.2.1-57 11.3-84.3 9.4-23 28.3-31.8 49.9-33.5 22.4-1.7 45.7-4.8 69.8 9.3-4.8-16.6-15-24.7-22.6-34-28-34.2-65.5-55.5-103.6-76.8-39.3-22-80.7-19-122.6-17.4-6.5.3-12 3.8-17.8 6.7-7.5 4-15.3 7.3-26.6 4.8 9.5-13 22.1-17.3 35.1-21.1 37.1-10.8 73-5.2 95.7-1.8C943 28 1042.7 76 1089.7 151.5c22.3 35.9 85.8 36.4 143.6 157.6a528 528 0 0 1 34.7 100.7c10.9 44 39.5 252.6 39.5 284.2H1295ZM15.3 694c2-6.9 2.7-9.9 3.6-15.7 4.6-28.4 5.5-57.6 8.9-86.3 2.4-20.6 3.3-41.4 6-62 7.2-52.7 15.6-105 32.5-155.4 10.7-31.7 22.4-63 39.5-92.1 11.7-20 29.3-34.3 46-48.9 20.7-18 43.5-33.7 67-48.2 30.9-19.2 63.4-23 97.6-11.7a32 32 0 0 1 21.9 24.3c13.4 53.3 9.1 107.6 9.8 161.6.8 69.8-3.1 139.5-5.2 209.2-1.8 57.2.5 125 .5 125l14.6.2c.9-32.2.4-15.3.6-47.5.2-47.6.8-95.1 1.6-142.7.6-37.8.3-75.7 2.8-113.5 2.6-39.6 2.7-79.1-.7-118.6-2.5-28.2-.1-57-11.3-84.3-9.4-23-28.3-31.8-50-33.5-22.3-1.7-45.6-4.8-69.7 9.3 4.8-16.6 15-24.7 22.6-34 28-34.2 65.5-55.5 103.5-76.8 39.4-22 80.8-19 122.7-17.4 6.5.3 12 3.8 17.8 6.7 7.5 4 2.3 11.5 6.4.7 5.8-15-2-13.2-15-17-37-10.8-74-4-111 .5-7.4 1-14.8 4.4-21.5 8-51.4 27.8-116 77.2-138.6 117.6-12 21.6-30.7 32.8-47.5 47.7C111 252.3 95.3 263.8 74.6 309a573.6 573.6 0 0 0-34.7 100.7c-11 44-19.1 88.6-22.8 134.2-2.7 32.4-7.4 64.8-10.3 97.4-2 22.8-3.5 39.7-3.5 52.6h12Z" fill="#000"/><path d="M1131.8 694c2-23.7-8-84.7-12.5-115.7-3.3-22.6-3-46-11.4-67.7-2.1-5.4-1.5-12.4 5.3-13.5 6.4-1 9.2 3.5 10.7 10.8 7.8 38.3 11.3 77.2 16 116 3.5 30 7.8 60 8.5 70l-16.6.1ZM193.3 694c1.4-23.6 8-84.7 12.6-115.7 3.3-22.6 3-46 11.4-67.7 2.1-5.4 1.5-12.4-5.3-13.5-6.4-1-9.3 3.5-10.7 10.8-7.8 38.3-11.3 77.2-16 116-3.6 30-5.7 70.1-5.7 70.1h13.7Z" fill="#000"/><path d="M467.4 694.3S452.7 266.8 452.7 179c0-72.8 36.6-163 52-139.2 28.5 43.8 77.2 58.4 149.7 61.5 115 5 120.9-41.3 136.6-50 31.4-17.6 52.7 66 52.7 141.4V694" stroke="#000" stroke-width="15"/>`;
  },
  variant09: (components, colors) => {
    var _a, _b;
    return `<path d="M1301.3 694.3H182L6 692s25.8-236.8 36.7-268.4C69 348 95.3 256.1 163.2 211.3c29.6-19.6 53.3-37 55.2-47.6 1-5.3 97.8-99.7 115.3-109.2C417.2 8.9 498.5 36 498.5 36l.9 18.8s1.9 22.7 6.9 29.4c22.7 31 101.3 50.4 154.1 54.7 66.3 5.3 138.5-24.7 140.7-46.7 1.7-17.3-21.4-48.5 11.8-61.6C838.5 20.6 914.5 27 941 37.3c34.1 13.2 99 53.5 130.3 93.4 12.2 15.6 14.7 59.5 56.3 72.4 62 19.1 109.6 108.7 135.3 220.5 13.1 57.2 38.4 270.7 38.4 270.7Z" fill="#fff"/><path d="m843.7 694.3-377.5-.3s-13.5-434.3-13.5-523.6c0-74 36.6-154.8 52-130.7 28.5 44.5 76.5 55 149 58.3 115 5.1 121.6-38 137.3-46.8 31.4-17.9 52.7 56.4 52.7 133v510.1Z" fill="#000"/><mask id="bodyVariant09-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="453" y="259" width="392" height="433"><path d="m467 692-14-432.5h392V692H467Z" fill="#fff"/></mask><g mask="url(#bodyVariant09-a)"><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path d="M1295 694c-6.2-21.3-11.5-73.3-14.9-102-2.4-20.7-19.6-166.5-38.5-217.4-11.6-31.1-22.4-63-39.5-92.1-11.7-20-29.3-34.3-46-48.9a513 513 0 0 0-67-48.2c-30.9-19.2-63.4-23-97.6-11.7a32 32 0 0 0-21.9 24.3c-13.4 53.3-9.1 107.6-9.8 161.6-.8 69.8 3.1 139.5 5.2 209.2 1.8 57.2 0 66.7-.6 125.2h-14.5c-.9-32.2-.4-15.3-.6-47.5-.2-47.6-.8-95.1-1.6-142.7-.6-37.8-.3-75.7-2.8-113.5-2.6-39.6-2.7-79.1.7-118.6 2.5-28.2.1-57 11.3-84.3 9.4-23 28.3-31.8 49.9-33.5 22.4-1.7 45.7-4.8 69.8 9.3-4.8-16.6-15-24.7-22.6-34-28-34.2-65.5-55.5-103.6-76.8-39.3-22-80.7-19-122.6-17.4-6.5.3-12 3.8-17.8 6.7-7.5 4-15.3 7.3-26.6 4.8 9.5-13 22.1-17.3 35.1-21.1 37.1-10.8 73-5.2 95.7-1.8C943 28 1042.7 76 1089.7 151.5c22.3 35.9 85.8 36.4 143.6 157.6a528 528 0 0 1 34.7 100.7c10.9 44 39.5 252.6 39.5 284.2H1295ZM15.3 694c2-6.9 2.7-9.9 3.6-15.7 4.6-28.4 5.5-57.6 8.9-86.3 2.4-20.6 3.3-41.4 6-62 7.2-52.7 15.6-105 32.5-155.4 10.7-31.7 22.4-63 39.5-92.1 11.7-20 29.3-34.3 46-48.9 20.7-18 43.5-33.7 67-48.2 30.9-19.2 63.4-23 97.6-11.7a32 32 0 0 1 21.9 24.3c13.4 53.3 9.1 107.6 9.8 161.6.8 69.8-3.1 139.5-5.2 209.2-1.8 57.2.5 125 .5 125l14.6.2c.9-32.2.4-15.3.6-47.5.2-47.6.8-95.1 1.6-142.7.6-37.8.3-75.7 2.8-113.5 2.6-39.6 2.7-79.1-.7-118.6-2.5-28.2-.1-57-11.3-84.3-9.4-23-28.3-31.8-50-33.5-22.3-1.7-45.6-4.8-69.7 9.3 4.8-16.6 15-24.7 22.6-34 28-34.2 65.5-55.5 103.5-76.8 39.4-22 80.8-19 122.7-17.4 6.5.3 12 3.8 17.8 6.7 7.5 4 2.3 11.5 6.4.7 5.8-15-2-13.2-15-17-37-10.8-74-4-111 .5-7.4 1-14.8 4.4-21.5 8-51.4 27.8-116 77.2-138.6 117.6-12 21.6-30.7 32.8-47.5 47.7C111 252.3 95.3 263.8 74.6 309a573.6 573.6 0 0 0-34.7 100.7c-11 44-19.1 88.6-22.8 134.2-2.7 32.4-7.4 64.8-10.3 97.4-2 22.8-3.5 39.7-3.5 52.6h12Z" fill="#000"/><path d="M1131.8 694c2-23.7-8-84.7-12.5-115.7-3.3-22.6-3-46-11.4-67.7-2.1-5.4-1.5-12.4 5.3-13.5 6.4-1 9.2 3.5 10.7 10.8 7.8 38.3 11.3 77.2 16 116 3.5 30 7.8 60 8.5 70l-16.6.1ZM193.3 694c1.4-23.6 8-84.7 12.6-115.7 3.3-22.6 3-46 11.4-67.7 2.1-5.4 1.5-12.4-5.3-13.5-6.4-1-9.3 3.5-10.7 10.8-7.8 38.3-11.3 77.2-16 116-3.6 30-5.7 70.1-5.7 70.1h13.7Z" fill="#000"/><path d="M467.4 694.3S452.7 266.8 452.7 179c0-72.8 36.6-163 52-139.2 28.5 43.8 77.2 58.4 149.7 61.5 115 5 120.9-41.3 136.6-50 31.4-17.6 52.7 66 52.7 141.4V694" stroke="#000" stroke-width="15"/>`;
  },
  variant08: (components, colors) => {
    var _a, _b;
    return `<path d="M1301.3 694.3S1276 480.8 1263 423.6c-25.7-111.8-73.3-201.4-135.3-220.5-29.6-9.2-39.4-34-47-53.2-3-7.8-5.8-14.7-9.3-19.2C1040 90.7 975 50.5 941 37.3 914.5 27 838.5 20.6 813 30.7c-11.5 4.5-16.2 11-17.6 18.5-1.5.5-3 1.1-4.4 2-3.3 1.8-6 5-9.5 9C768 75.7 745 102.1 653.7 98c-72.5-3.2-120.5-13.8-149-58.3-2.3-3.6-5-4.8-8-4.2a223.7 223.7 0 0 0-163 19C316.2 64 219.4 158.4 218.4 163.7c-2 10.6-25.6 28-55.2 47.6C100.9 252.4 73.6 333 49.3 404.4l-6.6 19.2C31.8 455.2 6.1 692 6.1 692l176 2.3h1119.2Z" fill="#000"/><mask id="bodyVariant08-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="453" y="259" width="392" height="433"><path d="m467 692-14-432.5h392V692H467Z" fill="#fff"/></mask><g mask="url(#bodyVariant08-a)"><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path d="M1295 694c-6.2-21.3-11.5-73.3-14.9-102-2.4-20.7-19.6-166.5-38.5-217.4-11.6-31.1-22.4-63-39.5-92.1-11.7-20-29.3-34.3-46-48.9a513 513 0 0 0-67-48.2c-30.9-19.2-63.4-23-97.6-11.7a32 32 0 0 0-21.9 24.3c-13.4 53.3-9.1 107.6-9.8 161.6-.8 69.8 3.1 139.5 5.2 209.2 1.8 57.2 0 66.7-.6 125.2h-14.5c-.9-32.2-.4-15.3-.6-47.5-.2-47.6-.8-95.1-1.6-142.7-.6-37.8-.3-75.7-2.8-113.5-2.6-39.6-2.7-79.1.7-118.6 2.5-28.2.1-57 11.3-84.3 9.4-23 28.3-31.8 49.9-33.5 22.4-1.7 45.7-4.8 69.8 9.3-4.8-16.6-15-24.7-22.6-34-28-34.2-65.5-55.5-103.6-76.8-39.3-22-80.7-19-122.6-17.4-6.5.3-12 3.8-17.8 6.7-7.5 4-15.3 7.3-26.6 4.8 9.5-13 22.1-17.3 35.1-21.1 37.1-10.8 73-5.2 95.7-1.8C943 28 1042.7 76 1089.7 151.5c22.3 35.9 85.8 36.4 143.6 157.6a528 528 0 0 1 34.7 100.7c10.9 44 39.5 252.6 39.5 284.2H1295ZM15.3 694c2-6.9 2.7-9.9 3.6-15.7 4.6-28.4 5.5-57.6 8.9-86.3 2.4-20.7 3.3-41.4 6-62 7.2-52.7 15.6-105 32.5-155.4 10.7-31.7 22.4-63 39.5-92.1 11.7-20 29.3-34.3 46-48.9 20.7-18 43.5-33.7 67-48.2 30.9-19.2 63.4-23 97.6-11.7a32 32 0 0 1 21.9 24.3c13.4 53.3 9.1 107.6 9.8 161.6.8 69.8-3.1 139.5-5.2 209.2-1.8 57.2.5 125 .5 125l14.6.2c.9-32.2.4-15.3.6-47.5.2-47.6.8-95.1 1.6-142.7.6-37.8.3-75.7 2.8-113.5 2.6-39.6 2.7-79.1-.7-118.6-2.5-28.2-.1-57-11.3-84.3-9.4-23-28.3-31.8-50-33.5-22.3-1.7-45.6-4.8-69.7 9.3 4.8-16.6 15-24.7 22.6-34 28-34.2 65.5-55.5 103.5-76.8 39.4-22 80.8-19 122.7-17.4 6.5.3 12 3.8 17.8 6.7 7.5 4 2.3 11.5 6.4.7 5.8-15-2-13.2-15-17-37-10.8-74-4-111 .5-7.4 1-14.8 4.4-21.5 8-51.4 27.8-116 77.2-138.6 117.6-12 21.6-30.7 32.8-47.5 47.7C111 252.3 95.3 263.8 74.6 309a573.6 573.6 0 0 0-34.7 100.7c-11 44-19.1 88.6-22.8 134.2-2.7 32.4-7.4 64.8-10.3 97.4-2 22.8-3.5 39.7-3.5 52.6h12Z" fill="#fff"/><path d="M1131.8 694c2-23.7-8-84.7-12.5-115.7-3.3-22.6-3-46-11.4-67.7-2.1-5.4-1.5-12.4 5.3-13.5 6.4-1 9.2 3.5 10.7 10.8 7.8 38.3 11.3 77.2 16 116 3.5 30 7.8 60 8.5 70l-16.6.1ZM193.3 694c1.4-23.6 8-84.7 12.6-115.7 3.3-22.6 3-46 11.4-67.7 2.1-5.4 1.5-12.4-5.3-13.5-6.4-1-9.3 3.5-10.7 10.8-7.8 38.3-11.3 77.2-16 116-3.6 30-5.7 70.1-5.7 70.1h13.7Z" fill="#fff"/><path d="M467.4 694.3S452.7 266.8 452.7 179c0-72.8 36.6-163 52-139.2 28.5 43.8 77.2 58.4 149.7 61.5 115 5 120.9-41.3 136.6-50 31.4-17.6 52.7 66 52.7 141.4V694" stroke="#fff" stroke-width="15"/>`;
  },
  variant07: (components, colors) => {
    var _a, _b;
    return `<path d="M1301.3 694.3S1276 480.8 1263 423.6c-25.7-111.8-73.3-201.4-135.3-220.5-29.6-9.2-39.4-34-47-53.2-3-7.8-5.8-14.7-9.3-19.2C1040 90.7 975 50.5 941 37.3 914.5 27 838.5 20.6 813 30.7c-11.5 4.5-16.2 11-17.6 18.5-1.5.5-3 1.1-4.4 2-3.3 1.8-6 5-9.5 9C768 75.7 745 102.1 653.7 98c-72.5-3.2-120.5-13.8-149-58.3-2.3-3.6-5-4.8-8-4.2a223.7 223.7 0 0 0-163 19C316.2 64 219.4 158.4 218.4 163.7c-2 10.6-25.6 28-55.2 47.6C100.9 252.4 73.6 333 49.3 404.4l-6.6 19.2C31.8 455.2 6.1 692 6.1 692l176 2.3h1119.2Z" fill="#fff"/><mask id="bodyVariant07-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="453" y="259" width="392" height="433"><path d="m467 692-14-432.5h392V692H467Z" fill="#fff"/></mask><g mask="url(#bodyVariant07-a)"><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path d="M467.4 694.3S452.7 266.8 452.7 179c0-72.8 36.6-163 52-139.2 28.5 43.8 77.2 58.4 149.7 61.5 115 5 120.9-41.3 136.6-50 31.4-17.6 52.7 66 52.7 141.4V694" stroke="#000" stroke-width="15"/><path d="M1295 694c-6.2-21.3-11.5-73.3-14.9-102-2.4-20.7-19.6-166.5-38.5-217.4-11.6-31.1-22.4-63-39.5-92.1-11.7-20-29.3-34.3-46-48.9a513 513 0 0 0-67-48.2c-30.9-19.2-63.4-23-97.6-11.7a32 32 0 0 0-21.9 24.3c-13.4 53.3-9.1 107.6-9.8 161.6-.8 69.8 3.1 139.5 5.2 209.2 1.8 57.2 0 66.7-.6 125.2h-14.5c-.9-32.2-.4-15.3-.6-47.5-.2-47.6-.8-95.1-1.6-142.7-.6-37.8-.3-75.7-2.8-113.5-2.6-39.6-2.7-79.1.7-118.6 2.5-28.2.1-57 11.3-84.3 9.4-23 28.3-31.8 49.9-33.5 22.4-1.7 45.7-4.8 69.8 9.3-4.8-16.6-15-24.7-22.6-34-28-34.2-65.5-55.5-103.6-76.8-39.3-22-80.7-19-122.6-17.4-6.5.3-12 3.8-17.8 6.7-7.5 4-15.3 7.3-26.6 4.8 9.5-13 22.1-17.3 35.1-21.1 37.1-10.8 73-5.2 95.7-1.8C943 28 1042.7 76 1089.7 151.5c22.3 35.9 85.8 36.4 143.6 157.6a528 528 0 0 1 34.7 100.7c10.9 44 39.5 252.6 39.5 284.2H1295ZM15.3 694c2-6.9 2.7-9.9 3.6-15.7 4.6-28.4 5.5-57.6 8.9-86.3 2.4-20.7 3.3-41.4 6-62 7.2-52.7 15.6-105 32.5-155.4 10.7-31.7 22.4-63 39.5-92.1 11.7-20 29.3-34.3 46-48.9 20.7-18 43.5-33.7 67-48.2 30.9-19.2 63.4-23 97.6-11.7a32 32 0 0 1 21.9 24.3c13.4 53.3 9.1 107.6 9.8 161.6.8 69.8-3.1 139.5-5.2 209.2-1.8 57.2.5 125 .5 125l14.6.2c.9-32.2.4-15.3.6-47.5.2-47.6.8-95.1 1.6-142.7.6-37.8.3-75.7 2.8-113.5 2.6-39.6 2.7-79.1-.7-118.6-2.5-28.2-.1-57-11.3-84.3-9.4-23-28.3-31.8-50-33.5-22.3-1.7-45.6-4.8-69.7 9.3 4.8-16.6 15-24.7 22.6-34 28-34.2 65.5-55.5 103.5-76.8 39.4-22 80.8-19 122.7-17.4 6.5.3 12 3.8 17.8 6.7 7.5 4 2.3 11.5 6.4.7 5.8-15-2-13.2-15-17-37-10.8-74-4-111 .5-7.4 1-14.8 4.4-21.5 8-51.4 27.8-116 77.2-138.6 117.6-12 21.6-30.7 32.8-47.5 47.7C111 252.3 95.3 263.8 74.6 309a573.6 573.6 0 0 0-34.7 100.7c-11 44-19.1 88.6-22.8 134.2-2.7 32.4-7.4 64.8-10.3 97.4-2 22.8-3.5 39.7-3.5 52.6h12Z" fill="#000"/><path d="M1131.8 694c2-23.7-8-84.7-12.5-115.7-3.3-22.6-3-46-11.4-67.7-2.1-5.4-1.5-12.4 5.3-13.5 6.4-1 9.2 3.5 10.7 10.8 7.8 38.3 11.3 77.2 16 116 3.5 30 7.8 60 8.5 70l-16.6.1ZM193.3 694c1.4-23.6 8-84.7 12.6-115.7 3.3-22.6 3-46 11.4-67.7 2.1-5.4 1.5-12.4-5.3-13.5-6.4-1-9.3 3.5-10.7 10.8-7.8 38.3-11.3 77.2-16 116-3.6 30-5.7 70.1-5.7 70.1h13.7Z" fill="#000"/>`;
  },
  variant06: (components, colors) => {
    var _a, _b;
    return `<path d="M1312 691.3 3 694s25.8-189 56.2-235.7c16.3-25-10.6-45-16.4-70.3-5.8-25.2-11.8-57.9-10.5-67.4 1.2-9.5-1.4-29.3-4.3-43.3-3-14-.2-28.3-7-40.5-7-12.1-8-25 0-30.7 8-5.8 341.2-123.5 341.2-123.5L372.5 61s47-34.8 72.2-40.7c25.2-5.9 47.1-9.7 47.1-9.7s-5.2 24.3-1.4 36.6c4 12.4 93 68.9 154.7 63.8 72-6 139.4-45.2 144.8-60.7 5.4-15.6-3.3-19-6.6-31.8C779.9 5.7 788 1 802.6 9c14.5 8 211.3 110.9 254 130.4 42.6 19.6 202.6 69.4 202.6 69.4s30.2 8.8 26.7 17.2c-7.6 17.9-24.1 1-24.1 49.6 0 30-25.3 125.6-25.3 125.6s39.6 123.7 46.2 148.2c6.7 24.5 29.3 142 29.3 142Z" fill="#000"/><mask id="bodyVariant06-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="516" y="231" width="267" height="460"><path d="m528 691-12-460h266.5L773 691H528Z" fill="#fff"/></mask><g mask="url(#bodyVariant06-a)"><g transform="translate(396 278)">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path fill-rule="evenodd" clip-rule="evenodd" d="M409.2 694c-2.6-57.2-5-114.3-4.4-171.6.8-67.8.7-135.8-.7-203.6-.2-8.6 0-17.2.1-25.7.3-16.5.5-33-1.4-49.5-.2-1.4-.2-2.8-.2-4.3 0-3.7 0-7.6-2.7-11.7l-6.3 3c-8 4-16 8.1-25.8 6.6-11.6-1.9-17.4-6.4-16.6-18.3a489 489 0 0 1 4.5-39.6c2-12.6 2.6-25.3 3.2-38.2.8-15.2 1.6-30.7 4.5-46.4-18.3 5-35.6 10-52 17.8-22.4 10.7-46.6 16.2-70.6 21.7l-5.4 1.2c-25 5.6-49.5 13-73.4 22.2-8.8 3.4-17.8 6.4-26.8 9.4a376.2 376.2 0 0 0-41.7 15.7 993.2 993.2 0 0 0-61.3 32c-7.5 4.2-8.7 11.1-2 18a21.7 21.7 0 0 1 5 23.8A23.5 23.5 0 0 0 37 275a61.3 61.3 0 0 1 4.3 28c0 4.3 0 8.6.3 12.7a281 281 0 0 0 34.8 109.3 467.7 467.7 0 0 1 20 44.4c5 11.8 9.8 23.6 15.4 35 2 4 12.6 30 24.9 61.9 1 2.8-.4 7.2-1.9 11.7-1.5 4.6-3 9.3-1.9 12.2 1.2 3 4.6 4.3 8.2 5.7 3.2 1 6.4 2.3 8.6 4.7 12.2 13.8 15.7 24 20.3 37.7l.2.4c7.5 22.1 8.5 47 8.6 54a32.6 32.6 0 0 1-14.3.2c2-14.3-1-27.3-4.1-40.3-1-4.6-2.2-9.2-3-13.9-2.8-15.3-9.5-26.4-24.5-31.7-10.5-3.6-13.8-10.2-12.7-21.8l1-7.5c1.4-9.9 3-20.1-3-29-15.5-23-26.6-48.3-37.9-74l-6.8-15.4-1.4 2.2a42.5 42.5 0 0 0-6 11.5l-8.4 29C46.2 542.2 34.6 582.3 26 623.2c-5 23.5-7.9 47-9.8 70.8H1.7c-3.5-11.5-1-22.5 1.5-33.5a185 185 0 0 0 2.3-11.1C12 609 22.4 569.7 32.8 530.3l.5-2.1c7.7-29.1 18.3-56.8 29.5-84.5 2.3-5.6 1.2-9.2-2.8-13.7-15.2-17.5-20.3-39.6-23.8-61.6l-1.8-10.8c-4-23.5-7.9-47-6-71-6.7-7.8-7.3-17.4-7.8-27-.6-10-1.2-20-8.7-28.3-6.4-7 2.5-25.2 15-32.2 33.2-18.5 66.8-36 103.5-46.8A517 517 0 0 0 181 134c16.9-7 34.5-10.8 52.1-14.8 11.2-2.5 22.3-5 33.2-8.2 13.6-4 26.7-9 40-14a420.5 420.5 0 0 1 51-17.2c7-1.7 11.3-6.1 11.4-13.6.1-7.7 4.2-12.3 10.1-16.7 22.5-16.9 48.7-25 74.8-33.2l3.4-1c4.2-1.4 8.1-3.2 12-5a65 65 0 0 1 20.5-7c3.3-.6 6.5-1.2 10.2 0 2 6.6-2 9.9-6.8 11.9l-15.4 6.3A806.2 806.2 0 0 1 425.2 42c-7.8 2.7-14.7 7-21.6 11.1-5.8 3.6-11.6 7.1-18 9.7-2.3 1-4.2 5.6-4.6 8.7-3.3 29.3-6.3 58.6-9.3 88l-1.4 13.2-1.4 14.1c-.8 8.6-1.7 17-2.7 25.6 0 .8-.2 1.5-.4 2.3-.5 3-1 6.1 1.8 8.5 3 2.4 5.7 1 8.4-.5l2.2-1c28.3-12.3 48.4-34.2 68.5-56 4.5-5 9-10 13.6-14.7 14.7-15.4 26.9-18.9 45.7-9.7 5.7 2.7 10.9 4.6 17.7 2.1-3.6-7.4-7.5-14.6-11.4-21.8-8.4-15.4-16.6-30.6-22.2-47.1-5-14.6-3.5-29.6-2.1-44.4l.3-3c.5-5.6 4.3-10.2 11.4-10.7 5.9 5.8 6 15.3 6 21-.2 25 18.1 33.3 34.7 40.8l.5.3c50.3 22.9 103.7 25 157.4 16.8a149.8 149.8 0 0 0 80.3-37.2c11.4-10.4 10-22.9 4.5-34.3-4.5-9-1.5-14.8 3.7-20.6 4.7-5.2 10.3-3 15.5-1l2.3 1c30.8 11 59 27.2 87.4 43.4l5 3a493 493 0 0 0 41.3 20.2c12.8 5.8 25.6 11.7 38 18.5 34.6 19 70.1 36.4 105.7 53.6 18.5 9 38.1 15.7 57.7 22.5l16.3 5.8c13.9 5 27.9 9.6 41.8 14.3 12 4 24 8 35.8 12.2 5.4 2 11 2.2 16.6 2.5 5.9.3 11.8.6 17.5 2.8l4.5 1.7c7 2.5 13.8 5 18.8 11.2 7.6 9.5 7.3 17.4-3 23.7-12.2 7.3-18.8 15.5-13.4 30.2 1.6 4.4-.3 9-2 13.3l-.5 1.2-.2.5c-10 25-16.8 79.6-18.6 93.4l-.3 2.8c-3.8 27 2.8 46 10.2 67.7a558 558 0 0 1 5.4 16.4c11.8 38.4 23.2 77 33.6 115.8a1073 1073 0 0 1 21.4 99c.6 3.4.4 7 .2 11v3a25.1 25.1 0 0 1-12.3.2c-9.4-69.9-29.7-136.2-50-202.4A3709 3709 0 0 1 1242 425a158 158 0 0 0-15 32.1 238.2 238.2 0 0 1-50.9 90l-1.2 1.3c-4 4.4-8.8 9.5-8 13.1 2.7 13-3.9 20.6-10.8 28.6l-3.2 3.8a41.5 41.5 0 0 0-8.6 20c-1.3 8.2-2.8 16.4-4.3 24.6a383.2 383.2 0 0 0-7.3 55.5h-14.3c2-6.1 2.4-13.2 3-22.2a250.7 250.7 0 0 1 11.8-67c.7-4 1.7-9.9 11-19.5 8.5-8.6 8.4-18.8 8.3-25.2 0-2.4 0-4.2.4-5.2 5.6-14.2 25.4-39.5 35.1-52 3-3.7 5-6.3 5.4-7.1 23.1-38 39.4-79.9 48-123.6 2.8-13.7 5-27.6 7.3-41.6a1160 1160 0 0 1 7.2-41.8c2.5-13.3 5-26.5 5.6-40.2.3-7.4 6.6-11 12.5-14.5l1.3-.8.5-.2.4-.3c3.2-2 6.7-4 6.2-8.3-.5-4-3.9-5-7.3-6l-1.3-.4c-10.2-3-20.7-5.2-31.1-7.4a299.7 299.7 0 0 1-39.6-10.2l-20.3-7c-13.9-4.9-27.7-9.6-41.3-15a1511.4 1511.4 0 0 1-77.9-32.1 1475.9 1475.9 0 0 1-87-43.7 346 346 0 0 0-58-26c19.6 34.7 23.1 72.8 26.7 110.8.9 9.7 1.8 19.3 3 28.8 1.5 12.7-3 23.5-13.6 30-12.3 7.4-25.3 6.2-37.6-1.4l-3-2.2c-2.2-2-4.6-4-8.3-3.8-.4 49.6 0 99.2.2 148.8.6 101.4 1.2 203-3.3 305a41.8 41.8 0 0 1-16.6.3c.5-20.4 1.5-40.6 2.4-60.7 1-23.4 2.1-46.7 2.7-70 .8-39.9.6-79.7.4-119.6l-.2-22.4c-.2-53-.8-106.1-1.3-159.2l-.2-19.9c0-2 .1-4 .4-5.9.5-5.5 1.1-11-3.3-16.2-6.8-8-13.3-16.1-19.8-24.3L834 178.6a96 96 0 0 0-27-21.6c-10.4-6-14.9-3-17.3 8.3-1.5 6.7-.8 13.2 0 19.7.4 3.7.8 7.4.8 11 .4 80.8-1.6 161.5-4.3 242.2-1.5 45-2.4 90.3-3.1 135.4-.4 23.7-1.5 47.4-2.5 71-.8 16.5-1.5 33-2 49.6-4 0-9.9-.5-13.8-1.3.8-23.1 2-48.1 3-70.2a1987 1987 0 0 0 2.5-58.5c.1-34.5 1.5-99.8 2.8-162.4 1.1-52.7 2.2-103.4 2.5-132.4a6422.8 6422.8 0 0 0 0-105.7c-11.4-1.8-21 3.7-29.6 11.7a60 60 0 0 1-28.4 14.2c-40.4 9-81.3 11.7-122.4 5-21.3-3.4-41.6-9.6-57.9-25-3-3-6.5-5.6-10.6-8.6a374 374 0 0 1-6.7-5.1c0 4.7 1 20.7 2.4 40.7 2.2 33.3 5.2 77.9 5.3 100.7 0 18.2.9 36.4 1.7 54.6l.9 19c0 2.4 5 251 5 305.2v3.5c-.1 4.8-.3 9.7 1.7 14.4-5.6.1-11-.2-16.6-1 1.8-17.9-.6-131.4-2.4-212.6-.8-37.8-1.4-68.6-1.4-79.5 0-41-2.2-82.1-4.4-123.1-1.8-35.9-3.7-71.7-4.2-107.6-.1-10.7-2.9-16.2-13.3-19.5-10.6-3.5-17.7.8-23.5 8-9.7 12-20.3 23-31.9 33.2a61.8 61.8 0 0 0-23.4 49.5c-1 54.5 1 108.8 2.9 163.2 1.9 53.2 3.7 106.4 2.9 159.6-.5 29.7.2 59.5 1 89.2l.8 40.6h-14.3Zm513-569.4c-4.1-23.4-13.4-45-31.4-60.1-23.8-20-52.1-32.5-80.7-45l-14.8-6.6a44.6 44.6 0 0 1 6.6 40.4 133 133 0 0 1-18.5 36.5c-12.7 16.8-19.9 35.7-14.7 58.5 14.7-8.2 28.4-13 44.9-4.6a123.6 123.6 0 0 1 43.1 39c13.6 18.2 27.3 36 46.2 49.1 7.6 5.3 15.7 5 23.3 2 7.7-3.1 7.6-10.8 6.8-17.9-1-9-1.5-18.1-2-27.3-1.4-21-2.7-42.2-8.8-64Zm-397.8-8c-2.6-4.6-5.1-9.3-7.5-14.2a24155 24155 0 0 0-12.2-27.3c84 49.3 169.7 54.2 259.7 13.3l-3.2 7.4c-3.6 8.2-7 16-8.7 24.6l-.6 3c-.9 4-1.7 8-1.4 12.2 1.2 20-4.4 27.7-23.4 34.7-31.6 11.6-64.2 13-97.3 11a243 243 0 0 0-24.4-.4c-19.7.7-35.9-8.2-52-17.2l-6.5-3.5a17.8 17.8 0 0 1-7.6-10c-3.3-12-9.1-22.8-15-33.5Z" fill="#fff"/>`;
  },
  variant05: (components, colors) => {
    var _a, _b;
    return `<path d="M1312 691.3 3 694s25.8-189 56.2-235.7c16.3-25-10.6-45-16.4-70.3-5.8-25.2-11.8-57.9-10.5-67.4 1.2-9.5-1.4-29.3-4.3-43.3-3-14-.2-28.3-7-40.5-7-12.1-8-25 0-30.7 8-5.8 341.2-123.5 341.2-123.5L372.5 61s47-34.8 72.2-40.7c25.2-5.9 47.1-9.7 47.1-9.7s-5.2 24.3-1.4 36.6c4 12.4 81.6 64 143.2 59 84.4 0 150.9-40.4 156.3-56 5.4-15.5-3.3-18.8-6.6-31.7C779.9 5.7 788 1 802.6 9c14.5 8 211.3 110.9 254 130.4 42.6 19.6 202.6 69.4 202.6 69.4s30.2 8.8 26.7 17.2c-7.6 17.9-24.1 1-24.1 49.6 0 30-25.3 125.6-25.3 125.6s39.6 123.7 46.2 148.2c6.7 24.5 29.3 142 29.3 142Z" fill="#fff"/><mask id="bodyVariant05-a" style="mask-type:luminance" maskUnits="userSpaceOnUse" x="516" y="231" width="267" height="460"><path d="m528 691-12-460h266.5L773 691H528Z" fill="#fff"/></mask><g mask="url(#bodyVariant05-a)"><g transform="translate(396 278)">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g></g><path fill-rule="evenodd" clip-rule="evenodd" d="M409.2 694c-2.6-57.2-5-114.3-4.4-171.6.8-67.8.7-135.8-.7-203.6-.2-8.6 0-17.2.1-25.7.3-16.5.5-33-1.4-49.5-.2-1.4-.2-2.8-.2-4.3 0-3.7 0-7.6-2.7-11.7l-6.3 3c-8 4-16 8.1-25.8 6.6-11.6-1.9-17.4-6.4-16.6-18.3a489 489 0 0 1 4.5-39.6c2-12.6 2.6-25.3 3.2-38.2.8-15.2 1.6-30.7 4.5-46.4-18.3 5-35.6 10-52 17.8-22.4 10.7-46.6 16.2-70.6 21.7l-5.4 1.2c-25 5.6-49.5 13-73.4 22.2-8.8 3.4-17.8 6.4-26.8 9.4a376.2 376.2 0 0 0-41.7 15.7 993.2 993.2 0 0 0-61.3 32c-7.5 4.2-8.7 11.1-2 18a21.7 21.7 0 0 1 5 23.8A23.5 23.5 0 0 0 37 275a61.3 61.3 0 0 1 4.3 28c0 4.3 0 8.6.3 12.7a281 281 0 0 0 34.8 109.3 467.7 467.7 0 0 1 20 44.4c5 11.8 9.8 23.6 15.4 35 2 4 12.6 30 24.9 61.9 1 2.8-.4 7.2-1.9 11.7-1.5 4.6-3 9.3-1.9 12.2 1.2 3 4.6 4.3 8.2 5.7 3.2 1 6.4 2.3 8.6 4.7 12.2 13.8 15.7 24 20.3 37.7l.2.4c7.5 22.1 8.5 47 8.6 54a32.6 32.6 0 0 1-14.3.2c2-14.3-1-27.3-4.1-40.3-1-4.6-2.2-9.2-3-13.9-2.8-15.3-9.5-26.4-24.5-31.7-10.5-3.6-13.8-10.2-12.7-21.8l1-7.5c1.4-9.9 3-20.1-3-29-15.5-23-26.6-48.3-37.9-74l-6.8-15.4-1.4 2.2a42.5 42.5 0 0 0-6 11.5l-8.4 29C46.2 542.2 34.6 582.3 26 623.2c-5 23.5-7.9 47-9.8 70.8H1.7c-3.5-11.5-1-22.5 1.5-33.5a185 185 0 0 0 2.3-11.1C12 609 22.4 569.7 32.8 530.3l.5-2.1c7.7-29.1 18.3-56.8 29.5-84.5 2.3-5.6 1.2-9.2-2.8-13.7-15.2-17.5-20.3-39.6-23.8-61.6l-1.8-10.8c-4-23.5-7.9-47-6-71-6.7-7.8-7.3-17.4-7.8-27-.6-10-1.2-20-8.7-28.3-6.4-7 2.5-25.2 15-32.2 33.2-18.5 66.8-36 103.5-46.8A517 517 0 0 0 181 134c16.9-7 34.5-10.8 52.1-14.8 11.2-2.5 22.3-5 33.2-8.2 13.6-4 26.7-9 40-14a420.5 420.5 0 0 1 51-17.2c7-1.7 11.3-6.1 11.4-13.6.1-7.7 4.2-12.3 10.1-16.7 22.5-16.9 48.7-25 74.8-33.2l3.4-1c4.2-1.4 8.1-3.2 12-5a65 65 0 0 1 20.5-7c3.3-.6 6.5-1.2 10.2 0 2 6.6-2 9.9-6.8 11.9l-15.4 6.3A806.2 806.2 0 0 1 425.2 42c-7.8 2.7-14.7 7-21.6 11.1-5.8 3.6-11.6 7.1-18 9.7-2.3 1-4.2 5.6-4.6 8.7-3.3 29.3-6.3 58.6-9.3 88l-1.4 13.2-1.4 14.1c-.8 8.6-1.7 17-2.7 25.6 0 .8-.2 1.5-.4 2.3-.5 3-1 6.1 1.8 8.5 3 2.4 5.7 1 8.4-.5l2.2-1c28.3-12.3 48.4-34.2 68.5-56 4.5-5 9-10 13.6-14.7 14.7-15.4 26.9-18.9 45.7-9.7 5.7 2.7 10.9 4.6 17.7 2.1-3.6-7.4-7.5-14.6-11.4-21.8-8.4-15.4-16.6-30.6-22.2-47.1-5-14.6-3.5-29.6-2.1-44.4l.3-3c.5-5.6 4.3-10.2 11.4-10.7 5.9 5.8 6 15.3 6 21-.2 25 18.1 33.3 34.7 40.8l.5.3c50.3 22.9 103.7 25 157.4 16.8a149.8 149.8 0 0 0 80.3-37.2c11.4-10.4 10-22.9 4.5-34.3-4.5-9-1.5-14.8 3.7-20.6 4.7-5.2 10.3-3 15.5-1l2.3 1c30.8 11 59 27.2 87.4 43.4l5 3a493 493 0 0 0 41.3 20.2c12.8 5.8 25.6 11.7 38 18.5 34.6 19 70.1 36.4 105.7 53.6 18.5 9 38.1 15.7 57.7 22.5l16.3 5.8c13.9 5 27.9 9.6 41.8 14.3 12 4 24 8 35.8 12.2 5.4 2 11 2.2 16.6 2.5 5.9.3 11.8.6 17.5 2.8l4.5 1.7c7 2.5 13.8 5 18.8 11.2 7.6 9.5 7.3 17.4-3 23.7-12.2 7.3-18.8 15.5-13.4 30.2 1.6 4.4-.3 9-2 13.3l-.5 1.2-.2.5c-10 25-16.8 79.6-18.6 93.4l-.3 2.8c-3.8 27 2.8 46 10.2 67.7a558 558 0 0 1 5.4 16.4c11.8 38.4 23.2 77 33.6 115.8a1073 1073 0 0 1 21.4 99c.6 3.4.4 7 .2 11v3a25.1 25.1 0 0 1-12.3.2c-9.4-69.9-29.7-136.2-50-202.4A3709 3709 0 0 1 1242 425a158 158 0 0 0-15 32.1 238.2 238.2 0 0 1-50.9 90l-1.2 1.3c-4 4.4-8.8 9.5-8 13.1 2.7 13-3.9 20.6-10.8 28.6l-3.2 3.8a41.5 41.5 0 0 0-8.6 20c-1.3 8.2-2.8 16.4-4.3 24.6a383.2 383.2 0 0 0-7.3 55.5h-14.3c2-6.1 2.4-13.2 3-22.2a250.7 250.7 0 0 1 11.8-67c.7-4 1.7-9.9 11-19.5 8.5-8.6 8.4-18.8 8.3-25.2 0-2.4 0-4.2.4-5.2 5.6-14.2 25.4-39.5 35.1-52 3-3.7 5-6.3 5.4-7.1 23.1-38 39.4-79.9 48-123.6 2.8-13.7 5-27.6 7.3-41.6a1160 1160 0 0 1 7.2-41.8c2.5-13.3 5-26.5 5.6-40.2.3-7.4 6.6-11 12.5-14.5l1.3-.8.5-.2.4-.3c3.2-2 6.7-4 6.2-8.3-.5-4-3.9-5-7.3-6l-1.3-.4c-10.2-3-20.7-5.2-31.1-7.4a299.7 299.7 0 0 1-39.6-10.2l-20.3-7c-13.9-4.9-27.7-9.6-41.3-15a1511.4 1511.4 0 0 1-77.9-32.1 1475.9 1475.9 0 0 1-87-43.7 346 346 0 0 0-58-26c19.6 34.7 23.1 72.8 26.7 110.8.9 9.7 1.8 19.3 3 28.8 1.5 12.7-3 23.5-13.6 30-12.3 7.4-25.3 6.2-37.6-1.4l-3-2.2c-2.2-2-4.6-4-8.3-3.8-.4 49.6 0 99.2.2 148.8.6 101.4 1.2 203-3.3 305a41.8 41.8 0 0 1-16.6.3c.5-20.4 1.5-40.6 2.4-60.7 1-23.4 2.1-46.7 2.7-70 .8-39.9.6-79.7.4-119.6l-.2-22.4c-.2-53-.8-106.1-1.3-159.2l-.2-19.9c0-2 .1-4 .4-5.9.5-5.5 1.1-11-3.3-16.2-6.8-8-13.3-16.1-19.8-24.3L834 178.6a96 96 0 0 0-27-21.6c-10.4-6-14.9-3-17.3 8.3-1.5 6.7-.8 13.2 0 19.7.4 3.7.8 7.4.8 11 .4 80.8-1.6 161.5-4.3 242.2-1.5 45-2.4 90.3-3.1 135.4-.4 23.7-1.5 47.4-2.5 71-.8 16.5-1.5 33-2 49.6-4 0-9.9-.5-13.8-1.3.8-23.1 2-48.1 3-70.2a1987 1987 0 0 0 2.5-58.5c.1-34.5 1.5-99.8 2.8-162.4 1.1-52.7 2.2-103.4 2.5-132.4a6422.8 6422.8 0 0 0 0-105.7c-11.4-1.8-21 3.7-29.6 11.7a60 60 0 0 1-28.4 14.2c-40.4 9-81.3 11.7-122.4 5-21.3-3.4-41.6-9.6-57.9-25-3-3-6.5-5.6-10.6-8.6a374 374 0 0 1-6.7-5.1c0 4.7 1 20.7 2.4 40.7 2.2 33.3 5.2 77.9 5.3 100.7 0 18.2.9 36.4 1.7 54.6l.9 19c0 2.4 5 251 5 305.2v3.5c-.1 4.8-.3 9.7 1.7 14.4-5.6.1-11-.2-16.6-1 1.8-17.9-.6-131.4-2.4-212.6-.8-37.8-1.4-68.6-1.4-79.5 0-41-2.2-82.1-4.4-123.1-1.8-35.9-3.7-71.7-4.2-107.6-.1-10.7-2.9-16.2-13.3-19.5-10.6-3.5-17.7.8-23.5 8-9.7 12-20.3 23-31.9 33.2a61.8 61.8 0 0 0-23.4 49.5c-1 54.5 1 108.8 2.9 163.2 1.9 53.2 3.7 106.4 2.9 159.6-.5 29.7.2 59.5 1 89.2l.8 40.6h-14.3Zm513-569.4c-4.1-23.4-13.4-45-31.4-60.1-23.8-20-52.1-32.5-80.7-45l-14.8-6.6a44.6 44.6 0 0 1 6.6 40.4 133 133 0 0 1-18.5 36.5c-12.7 16.8-19.9 35.7-14.7 58.5 14.7-8.2 28.4-13 44.9-4.6a123.6 123.6 0 0 1 43.1 39c13.6 18.2 27.3 36 46.2 49.1 7.6 5.3 15.7 5 23.3 2 7.7-3.1 7.6-10.8 6.8-17.9-1-9-1.5-18.1-2-27.3-1.4-21-2.7-42.2-8.8-64Zm-397.8-8c-2.6-4.6-5.1-9.3-7.5-14.2a24155 24155 0 0 0-12.2-27.3c84 49.3 169.7 54.2 259.7 13.3l-3.2 7.4c-3.6 8.2-7 16-8.7 24.6l-.6 3c-.9 4-1.7 8-1.4 12.2 1.2 20-4.4 27.7-23.4 34.7-31.6 11.6-64.2 13-97.3 11a243 243 0 0 0-24.4-.4c-19.7.7-35.9-8.2-52-17.2l-6.5-3.5a17.8 17.8 0 0 1-7.6-10c-3.3-12-9.1-22.8-15-33.5Z" fill="#000"/>`;
  },
  variant04: (components, colors) => {
    var _a, _b;
    return `<path d="M1315.7 690.1 7 691s73-276.9 92.4-308.7c19.4-31.7 97.5-138.7 96.7-156.9-1-18.1 1.4-82.7 14.6-108.2C224 91.6 266 56.6 282.4 54c16.4-2.6 71.6-5.1 106.2-13.7C423 32 455 21.4 490 21.4c5.7 0 .2 12.3.2 12.3S492 154.6 655 162.2C776.6 167.8 816.8 46 816.8 46s-26.7-23.5-18.6-24.2c95.6-8 145.8 13 174.8 18.6 26.7 5.1 49.2 5.1 76 23.9 30.6 21.5 46.5 70.2 80.8 144.8 39.4 85.5 194.2 345 185.9 481.6" fill="#000"/><g fill-rule="evenodd" clip-rule="evenodd" fill="#fff"><path d="M1003.7 694c-.7-16.8-1-33.6-1.5-50.4-.8-36.8-1.6-73.5-6.4-110.3a2971 2971 0 0 0-15-100.8c-9-55-21.3-109.5-33.6-164A302 302 0 0 0 928 214c-5.7-13-10.4-26.2-15.2-39.4-5.5-15.1-11-30.3-17.8-45-1.2-2.5-2.7-4.9-4.2-7.3-3-4.5-6-9.2-7.5-16.2-47.5 92.4-120.5 140.3-223.3 140.7-101.2.5-176-45.6-230.6-128.8a57.7 57.7 0 0 0-16 25.7l-1.4 3.3c-18.6 45.4-36 91-41.5 140.6-3.1 28.6-7.6 57.3-12 85.9l-1.8 11.3c-7 44.7-13 89.6-16.3 134.8A27816 27816 0 0 1 327 693c-4.7 1-9 1-14.5 1 3.5-24.4 4.4-49.3 5.2-74 1.6-49.1 7.3-97.8 13-146.5a6382 6382 0 0 0 4.6-40.2c3-27.7 7-55.3 11-83 4-27.1 8-54.3 11-81.7 5-43.5 22-84.2 40-124.2l.8-1.9c10.5-23.2 20.9-46.2 37.6-65.8C448.5 61.5 463 48 480.4 38c14-8 18.5-6.4 23.1 8.9 9.6 31 26.3 57.8 53.3 76 42.8 28.8 89.1 41.8 141.4 26.6 36.4-10.5 66.6-28.8 88.3-59.5 8.4-12 16-24.7 18.5-39.6l-5.6-2.1c-4.3-1.6-8.5-3.1-12.6-5-3-1.2-6.7-2.9-5.2-7.3 1.3-3.3 4.2-5.8 8-5.3 33 4.5 64.4 11.7 86.3 40.7a341.9 341.9 0 0 1 47.4 88.3l7.5 20A1090 1090 0 0 1 965.2 281c3.6 13.6 6.4 27.4 9.1 41.3l3.6 17.6 5.2 23.5c4 18 8 36 10.9 54 2 12.5 4 25 6.2 37.5 6.1 35.4 12.2 70.9 13.8 107 .8 17.8 2.1 35.5 3.4 53.3 1.1 15 2.2 30 3 44.9.5 8.1-.4 16.3-1.2 24.8l-.8 8.4c-4.9.7-9.8 1-14.7.8ZM818.6 60.5c-8 18.2-15.8 36.5-29.3 51.7-34.3 38.7-78.8 56.4-129.4 57.9-34.1 1-67.6-6-97-24.7-28.6-18.2-53-40.3-65-73.3l-1.3-3.6c-2-5.8-4-11.8-8.6-15.8-13.2 3-16.7 11.1-14.6 22.7.4 1.8.6 3.8.9 5.7.5 4 1 7.9 2.4 11.5 12.5 35 37 60.8 68.3 79.6a204.4 204.4 0 0 0 80.8 28.2c60.4 7.4 116.6-.5 166.4-37.4 30.3-22.4 48.9-52 53.4-89.5 1.7-14.8-7.2-21.7-24.7-18.4l-2.3 5.4ZM457.3 76c20 81 77 120 153.7 137 39 9.8 76 8.1 113.2-1.4 41.3-10.6 77.6-29 104.8-62.4 16.6-20.5 28.9-43.2 29.3-70.8 15 7.8 16.5 13 6.5 31.6a227.7 227.7 0 0 1-96.7 96.8c-46.4 23.8-96.3 30-148.6 22.3-54.1-8-98.7-33.3-137.7-69.6-14-13-24.7-29-35.2-44.9l-6.8-10.1c-2.7-4-1-7.2 1.7-10.3L452.2 82l5-5.8Z"/><path d="M215.1 694c4.5-15.3 6.2-31 8-46.9.8-7.9 1.6-15.8 2.8-23.7l2.7-17.9a976 976 0 0 1 12.5-71.5l4.8-20.4c3.2-13.1 6.4-26.3 8.8-39.7 4-22.8 10.7-45 20.3-66a246 246 0 0 0 22.3-101c.3-17.5 2.5-34.7 4.7-52 1.6-12.8 3.3-25.6 4.1-38.5 1.6-24.4.4-48.5-1-74.8-3.9 3-7.5 6-11 8.9-7.6 6-14.8 11.9-22.1 17.4-42.9 32-76.3 72.4-105 116.8a604.3 604.3 0 0 0-29.8 54c-3.7 7.5-7.5 14.9-11.4 22.2a819.1 819.1 0 0 0-40.2 93.2l-6.5 17c-17.8 46.4-35.8 93.2-42.8 142.8-2 14.2-6 27.9-9.9 41.7-3.5 12.2-7 24.5-9.3 37.4-5.5 1-10.8 1-17.1 1l2.8-9.7c8.4-29.2 17-58.5 21.3-89 2.2-15.4 6.7-30.6 11.1-45.6l3.1-10.4a539.5 539.5 0 0 1 16-45c5-13 10-25.9 14-39.1 5-15.7 11.6-30.9 18.2-46l7.2-16.8a996.4 996.4 0 0 1 59-115l.4-.6c7.4-12.7 15-25.8 26-36.3 8.7-8.2 9.2-18.8 9.7-29.3a102.8 102.8 0 0 1 2.3-20c5-31.3 10.2-62.8 26.3-90.7 16.7-29.1 44.5-45.3 77-53C318 41.7 342 38 366.3 36.6c10-.7 19.7-3.8 29.6-7 5.2-1.6 10.5-3.3 15.8-4.6 5-1.2 10-2.6 15-4 19.2-5 38.3-10.1 58.5-9.2h1c4.1.1 8.3.3 9 5.4.6 5-3 5.7-6.6 6.4l-2 .4-42 9.8c-26.4 6.2-52.8 12.5-79.4 18.2-11.5 2.4-23.5 3.2-35.4 4-3 .2-6 .3-8.9.6a49 49 0 0 0-23.7 6.2c25.8 16 41 37.4 40.5 68-.2 18 .5 36.2 1.3 54.3 1 23.8 2 47.6.6 71.5-1.7 31-5.3 62-9.9 92.8-2.7 17.9-4.8 36-6.8 54-2 17-4 34-6.4 50.9-2.5 16.8-4.2 33.8-5.8 50.7-1.6 15.6-3 31.3-5.3 46.9-2.5 18.3-4.4 36.6-6.2 55-1.6 16-3.2 31.8-5.3 47.6-.5 4-.8 8.1-1 12.2-.5 8.6-1 17.3-4.1 26.2-5.6 1-11.3 1-17 .1 8.7-33.2 12.7-66.8 16.7-100l.5-3.8c2-16.3 3.4-32.6 4.8-49 2.4-26.7 4.7-53.4 9.4-79.9 1.8-10.6 2.7-21.4 3.5-32.2 1-14 2.2-27.9 5.5-41.6 8.3-34.4 11-69.8 13-104.9 2.8-51.6 3.5-103.6.3-155.3-1-16.4-4.6-33-19.5-46.4 1.5 4.9 3.3 9.6 5 14.1 3.7 9.7 7.2 18.8 8 28.2 2.5 27.1 2.7 54.5 2.2 81.8-.5 31.9-4 63.5-7.6 95.1l-3.5 32.9c-3.6 35.8-8.8 71.4-13.9 107-2.3 15.9-4.6 31.8-6.7 47.6-2 14.4-3.5 28.8-5 43.2-1.8 17.3-3.6 34.7-6.2 51.9-1.6 11-2.6 21.9-3.6 32.9-1.6 18.3-3.3 36.6-7.9 54.5l-1 3.7c-1.9 6.7-4 13.9-.5 21-5.6.2-11.2-.1-16.7-1 .7-7.7 2-15 3.1-22.4 1.1-6.5 2.2-13 2.9-19.4 1.4-13.5 3-27 4.5-40.4l5-44.7c3-28.7 6.8-57.2 10.7-85.8l4.9-36.5c-1.9 8-4.3 15.9-6.7 23.8a249 249 0 0 0-8.8 34.2c-2.7 16.5-6.1 33-9.6 49.3-4.5 21.3-9 42.7-11.7 64.4-.9 7.5-2 15-3 22.4-2.8 18.6-5.6 37.2-5.4 56.2h-19.3Zm60.3-548.3a93.6 93.6 0 0 1 20.5-16.8c6.7-3.8 8.5-9.9 6.1-16.2-1-3-1.6-6.4-2-9.7-1.1-7.8-2.3-15.6-11.6-19.6-5-2-9.9-.2-13.3 2.3a70.5 70.5 0 0 0-17.5 16.4c-17.2 25.7-26.6 54.6-35.6 87.3 11-10.8 22.1-19.3 33.3-27.8 6.7-5.2 13.4-10.3 20-15.9Zm-37.6-39.6c-9.9 23.3-19.7 46.6-22 72.1-.3 13-5.7 22.1-11.5 31l3.8-17.8c6.8-33 13.6-66.1 33.8-95l-4.1 9.7ZM1277.2 550.3c15.7 46.5 24 95 31.4 143.7 5.4 0 9.8 0 14.4-1.1a868.9 868.9 0 0 0-21.2-112.8l-.1-.5c-4.1-17.4-9.8-34.3-15.5-51.3l-5-14.8a1478.4 1478.4 0 0 0-43.2-119.3c-8.7-20.5-19.4-39.9-30.2-59.3-4.6-8.4-8.8-17-13.1-25.4-9.3-18.6-18.7-37.2-31.5-54l-4-5.1c-5.8-7.3-11.7-14.7-14.5-23a2217 2217 0 0 0-36.7-101.6 153.9 153.9 0 0 0-32.5-53.3c-20.2-20.8-47.4-28.3-74.3-34.7-22.7-5.3-45.6-9.9-68.6-14.4l-39.9-8c-33.8-7-68.5-9-102.9-6-5.4.5-9.8 1.7-11.8 10.5 14.4 1.6 28.8 2 43.2 2.4 24 .6 48 1.3 71.6 7.7 25 6.8 50.5 12.2 76.7 17.7l37.5 8c-9 9.7-9.3 19.2-9.6 28.7l-.2 4.5c-.7 13.9 1.4 27.4 3.5 41 1.5 9.2 3 18.5 3.5 27.9a1224.2 1224.2 0 0 0 18 139.8c3.4 21 5.9 42.2 8.4 63.4 2.2 18.8 4.4 37.6 7.3 56.3a954 954 0 0 1 8 92.7c1.2 21 2.4 42.1 4.5 63.1 2 20.8 3.6 41.7 5 62.7 1.5 19.4 2.9 38.8 4.7 58.2h11.7c-.6-48.6-4.2-97-7.8-145.5-1.9-24.9-3.7-49.7-5.2-74.6a756.8 756.8 0 0 0-7-61.9c-1.5-10.6-3-21.2-4.2-31.8-3.8-31.4-8.7-62.6-13.6-93.7-4.3-26.9-8.5-53.7-12-80.7-1.7-13-3.8-26-6-38.9a539 539 0 0 1-9.1-81 31.2 31.2 0 0 1 12.4-26.7c-14.5 29.7-8.2 58.4-1.9 87 1.7 7.6 3.3 15 4.6 22.5 1.1 6.6 2.5 13.2 3.9 19.8 2.7 13.2 5.5 26.4 6.2 39.8.6 11 2.7 21.7 4.8 32.3 1.5 7.4 3 14.9 3.9 22.4 2.4 19.6 5.6 39 8.7 58.4 5 30.3 10 60.6 12 91.3 2 26.2 7 52.3 12 78.2l.7 3.9c2.4 12.6 3 25.5 3.4 38v2a951 951 0 0 0 4.2 54.7c2.2 23.7 4.5 47.4 4.4 71.2l-.2 4.4c-.2 2.4-.3 5-.2 7.9 3.8.8 7.5 1 11.3 1 2.7-44.8-.4-89.4-4.4-136.4 14 39.4 20.8 78.4 27.8 118l3 17.3c5.4 1 10.9 1 16.3.2a76.5 76.5 0 0 1-5.2-26.4c-.4-5.6-.8-11-2-16.4l-3.2-14.4c-7.8-34.7-15.6-69.4-29.8-102.4l-3-6.8a73 73 0 0 1-8.3-25c-1-14.8-4-29.3-7-43.7l-2.4-12.2c-3.5-18.3-5.6-36.8-7.7-55.3-2.2-19-4.3-38-8-56.7-3.7-18.6-6.9-37.3-10-56-5-29.2-10-58.4-16.8-87.3l-2-8.3a201.9 201.9 0 0 1-6.7-36.5l4.4 1.5c2.4.8 4.2 1.4 5.6 2.5l1 .8c31 23.8 62 47.7 86.3 78.6a483 483 0 0 1 55.3 86.3c5.9 12 12 23.7 18 35.5a943 943 0 0 1 36.7 77c11.6 28.7 21.1 58 30.6 87.2l11.6 35.2ZM1036.1 132c-6.1-3.4-10.3-8.1-11.4-15.2a64.1 64.1 0 0 1-2.8-33c2.2-15.1 12.6-19.4 26.2-13 19.7 9.3 28.4 27.3 36.8 44.8l2.6 5.5c8.2 16.6 14.9 34 22 52.6l10 25.7-11.4-10.7a448.2 448.2 0 0 0-54.8-46.2c-5.6-3.7-11.4-7.1-17.2-10.5Z"/></g><path d="M428.7 11.3c45.2-21.2 59.5-10 59.5-10s-1.3 12.1 7.9 43c19.2 65 123.7 66 159 61.8 37.1-4.5 125.8-30.2 131-51.7 10-42-16.9-45.2-.8-46.5 16.1-1.4 85.1-.8 133 74.3 2.4 3.8 49.2 152.1-2.5 152.1-27.2 0-68.7-80-96.5-54.7a306 306 0 0 1-191 79.8c-52.3 2.6-140.8-43.6-140.8-43.6l-50-30.2s-55.5 41.3-74.7 30.9c-25.2-13.7 2-164 2-164s24.6-22.7 63.9-41.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M362.5 41.8S422.6 1.9 459-5.3c19.5-4 28.3-5.3 38.6 8.6a28.5 28.5 0 0 1 4.8 15.6l.2 2.2a78 78 0 0 0 35.2 58.7 87 87 0 0 0 39.5 13C626.6 98 676 98.7 723.7 83A142 142 0 0 0 777 54.3c9.4-8.6 9.5-14.9 0-23.1-3.7-3.3-2.6-6-1.3-9.1.4-1 .8-2 1-3.1C781 1.4 782-.2 801.1 2c29 3.5 58.4 10 80.4 29.2 59.6 52.1 59.8 81 60.1 154 0 10.5.1 22 .4 34.7.2 12-6.8 17.9-18.6 19.6-23.3 3.5-39-5.8-50.4-25.4-4.6-8-10-15.6-17.7-21.4-16-11.7-21.7-12.4-36.7 0a328 328 0 0 1-123.4 62.5 259.6 259.6 0 0 1-184-16 156 156 0 0 1-49.8-33.7c-4.6-5.1-10.7-8-17.1-6.5l-4.8 1.1c-14.9 3.4-29.8 6.9-42.7 15.8a39.9 39.9 0 0 1-39.6 4.8c-12.1-5.4-11.8-18.7-10.7-30.2 1.4-13 2.3-26 3.2-39 2-29.6 4.1-59.4 11.3-89-11.7 1.3 1.5-20.7 1.5-20.7ZM494 155.6c41.2 27.3 86.7 37 136 37.2 49.4 0 95.2-8.8 139-34.4-30.9-17.7-26.5-42.3-16.5-69.3L742 91.8c-6.7 1.6-12.7 3.1-18.4 5.2-23.7 8.7-48.8 11.7-73.3 14.6-32.9 3.7-66-2-98.1-9.9a78.7 78.7 0 0 1-43.7-24.5c-2.5-3-4.3-6.3-6-9.7-2.6-4.7-5-9.5-9.5-13.1a11.5 11.5 0 0 0-.2 12.3c2.5 4.1 4.8 8.3 7.2 12.5 7 12.3 14.1 24.7 22.7 35.8 6.4 8.3 7.5 15.8 7.2 26.7-15-3.4-29.3-6.5-42.3 2.5-.1 4 2 6.4 4.8 9.5l1.6 1.9Zm274-58.8 2-3.2c3-5.6 7-10 11-14.4 5.7-6.2 11.2-12.2 13.2-21 3.4-15 6.5-29.1-.5-42.2 2-3.7 4.3-4.5 6.3-4l7.6 2c31 8.2 62 16.2 82.8 44.4a169.2 169.2 0 0 1 34.4 85.3c2 20.9 4 41.8 5.2 62.7 0 1.3.2 2.6.4 4 .8 6.4 1.7 13.3-7.5 16.4-11.2 3.8-25.7-.7-31.7-10-1.7-2.7-3.1-5.5-4.6-8.3-1-2-2.1-4.1-3.3-6.1-18.8-32.3-49.1-50.1-83-62.4-8.7-3-19.3-1.8-29-.7h-1l-.4.2c-9.8 1-11.3-3.6-12.4-11.3-1.9-12.6 4.2-22 10.4-31.4ZM362.7 196c.9 14 4 17.4 13 12.3l7.4-4.3c16.4-9.3 32.7-18.4 43.8-35.7a89.3 89.3 0 0 1 52.5-39.6c6.1-1.6 12.3-1.6 18.4-1.6 4.7 0 9.4 0 14.1-.6-.8-4.7-3.2-7.6-5.5-10.5l-1.8-2.2C484 86.3 467.9 57.1 472 21.1c.8-6.9-3.5-8.5-8.1-8.3-9.3.4-18.3 1.5-27.3 4.8A230.1 230.1 0 0 0 406.1 32c-6 3.2-12 6.4-18.2 9.3-6.8 3.2-14 8.1-14 16.8.1 9.6-1.9 18.8-3.8 28-1 4.4-2 8.7-2.6 13a501.2 501.2 0 0 0-4.6 80.2l-.1 16.6ZM599 206.6c34 5 67 .2 100.2-5a258.2 258.2 0 0 0 75.9-30c8.9-5.3 19.2-4.5 30.3-3.5 4.5.3 9.1.7 13.9.7-15.4 16.7-32.6 27.4-49.6 38l-4.1 2.6a229 229 0 0 1-83.5 32.9c-30.3 5.1-60.6 8.7-92.2 4.2a230.6 230.6 0 0 1-94.4-33.9c-17.9-11.5-35.3-24.3-47.7-42.4 18.7-12.3 26.9-11.6 44 .2 32 22.3 69 30.7 107.2 36.2Z" fill="#000"/><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  variant03: (components, colors) => {
    var _a, _b;
    return `<path d="M1315.7 690.1 7 691s73-276.9 92.4-308.7c19.4-31.7 97.5-138.7 96.7-156.9-1-18.1 1.4-82.7 14.6-108.2C224 91.6 266 56.6 282.4 54c16.4-2.6 71.6-5.1 106.2-13.7C423 32 455 21.4 490 21.4c5.7 0 .2 12.3.2 12.3S492 154.6 655 162.2C776.6 167.8 816.8 46 816.8 46s-26.7-23.5-18.6-24.2c95.6-8 145.8 13 174.8 18.6 26.7 5.1 49.2 5.1 76 23.9 30.6 21.5 46.5 70.2 80.8 144.8 39.4 85.5 194.2 345 185.9 481.6" fill="#fff"/><g fill-rule="evenodd" clip-rule="evenodd" fill="#000"><path d="M1005.7 694c-.7-16.8-1-33.6-1.5-50.4-.8-36.8-1.6-73.5-6.4-110.3-4.4-33.7-9.4-67.3-15-100.8-9-55-21.3-109.5-33.6-164A302 302 0 0 0 930 214c-5.7-13-10.4-26.2-15.2-39.4-5.5-15.1-11-30.3-17.8-45-1.2-2.5-2.7-4.9-4.2-7.3-3-4.5-6-9.2-7.5-16.2-47.5 92.4-120.5 140.3-223.3 140.7-101.2.5-176-45.6-230.6-128.8a57.7 57.7 0 0 0-16 25.7l-1.4 3.3c-18.6 45.4-36 91-41.5 140.6-3.1 28.6-7.6 57.3-12 85.9l-1.8 11.3c-7 44.7-13 89.6-16.3 134.8A27816 27816 0 0 1 329 693c-4.7 1-9 1-14.5 1 3.5-24.4 4.4-49.3 5.2-74 1.6-49.1 7.3-97.8 13-146.5a6382 6382 0 0 0 4.6-40.2c3-27.7 7-55.3 11-83 4-27.1 8-54.3 11-81.7 5-43.5 22-84.2 40-124.2l.8-1.9c10.5-23.2 20.9-46.2 37.6-65.8C450.5 61.5 465 48 482.4 38c14-8 18.5-6.4 23.1 8.9 9.6 31 26.3 57.8 53.3 76 42.8 28.8 89.1 41.8 141.4 26.6 36.4-10.5 66.6-28.8 88.3-59.5 8.4-12 16-24.7 18.5-39.6l-5.6-2.1c-4.3-1.6-8.5-3.1-12.6-5-3-1.2-6.7-2.9-5.2-7.3 1.3-3.3 4.2-5.8 8-5.3 33 4.5 64.4 11.7 86.3 40.7a341.9 341.9 0 0 1 47.4 88.3l7.5 20c12.6 33.4 25.1 66.8 34.4 101.2a645 645 0 0 1 9.1 41.3 1517 1517 0 0 0 3.6 17.6l5.2 23.5c4 18 8 36 10.9 54 2 12.5 4 25 6.2 37.5 6.1 35.4 12.2 70.9 13.8 107 .8 17.8 2.1 35.5 3.4 53.3 1.1 15 2.2 30 3 44.9.5 8.1-.4 16.3-1.2 24.8l-.8 8.4c-4.9.7-9.8 1-14.7.8ZM820.6 60.5c-8 18.2-15.8 36.5-29.3 51.7-34.3 38.7-78.8 56.4-129.4 57.9-34.1 1-67.6-6-97-24.7-28.6-18.2-53-40.3-65-73.3l-1.3-3.6c-2-5.8-4-11.8-8.6-15.8-13.2 3-16.7 11.1-14.6 22.7.4 1.8.6 3.8.9 5.7.5 4 1 7.9 2.4 11.5 12.5 35 37 60.8 68.3 79.6a204.4 204.4 0 0 0 80.8 28.2c60.4 7.4 116.6-.5 166.4-37.4 30.3-22.4 48.9-52 53.4-89.5 1.7-14.8-7.2-21.7-24.7-18.4l-2.3 5.4ZM459.3 76c20 81 77 120 153.7 137 39 9.8 76 8.1 113.2-1.4 41.3-10.6 77.6-29 104.8-62.4 16.6-20.5 28.9-43.2 29.3-70.8 15 7.8 16.5 13 6.5 31.6a227.7 227.7 0 0 1-96.7 96.8c-46.4 23.8-96.3 30-148.6 22.3-54.1-8-98.7-33.3-137.7-69.6-14-13-24.7-29-35.2-44.9l-6.8-10.1c-2.7-4-1-7.2 1.7-10.3L454.2 82l5-5.8Z"/><path d="M215.1 694c4.5-15.3 6.2-31 8-46.9.8-7.9 1.6-15.8 2.8-23.7l2.7-17.9c3.6-23.9 7.1-47.8 12.5-71.5l4.8-20.4c3.2-13.1 6.4-26.3 8.8-39.7 4-22.8 10.7-45 20.3-66a246 246 0 0 0 22.3-101c.3-17.5 2.5-34.7 4.7-52 1.6-12.8 3.3-25.6 4.1-38.5 1.6-24.4.4-48.5-1-74.8-3.9 3-7.5 6-11 8.9-7.6 6-14.8 11.9-22.1 17.4-42.9 32-76.3 72.4-105 116.8-11 17.3-20.4 35.7-29.8 54-3.7 7.5-7.5 14.9-11.4 22.2a819.3 819.3 0 0 0-40.2 93.2l-6.5 17c-17.8 46.4-35.8 93.2-42.8 142.8-2 14.2-6 27.9-9.9 41.7-3.5 12.2-7 24.5-9.3 37.4-5.5 1-10.8 1-17.1 1l2.8-9.7c8.4-29.2 17-58.5 21.3-89 2.2-15.4 6.7-30.6 11.1-45.6l3.1-10.4a539.5 539.5 0 0 1 16-45c5-13 10-25.9 14-39.1 5-15.7 11.6-30.9 18.2-46l7.2-16.8a996.4 996.4 0 0 1 59-115l.4-.6c7.4-12.7 15-25.8 26-36.3 8.7-8.2 9.2-18.8 9.7-29.3.2-4 .3-8 1-11.8l1.3-8.1c5-31.4 10.2-63 26.3-90.8 16.7-29.1 44.5-45.3 77-53C318 41.7 342 38 366.3 36.6c10-.7 19.7-3.8 29.6-7 5.2-1.6 10.5-3.3 15.8-4.6 5-1.2 10-2.6 15-4 19.2-5 38.3-10.1 58.5-9.2h1c4.1.1 8.3.3 9 5.4.6 5-3 5.7-6.6 6.4l-2 .4-42 9.8c-26.4 6.2-52.8 12.5-79.4 18.2a243.5 243.5 0 0 1-35.4 4c-3 .2-6 .3-8.9.6a49 49 0 0 0-23.7 6.2c25.8 16 41 37.4 40.5 68-.2 18 .5 36.2 1.3 54.3 1 23.8 2 47.6.6 71.5-1.7 31-5.3 62-9.9 92.8-2.7 17.9-4.8 36-6.8 54-2 17-4 34-6.4 50.9-2.5 16.8-4.2 33.8-5.8 50.7-1.6 15.6-3 31.3-5.3 46.9-2.5 18.3-4.4 36.6-6.2 55-1.6 16-3.2 31.8-5.3 47.6-.5 4-.8 8.1-1 12.2-.5 8.6-1 17.3-4.1 26.2-5.6 1-11.3 1-17 .1a754 754 0 0 0 16.7-100l.5-3.8c2-16.3 3.4-32.6 4.8-49 2.4-26.7 4.7-53.4 9.4-79.9 1.8-10.6 2.7-21.4 3.5-32.2 1-14 2.2-27.9 5.5-41.6 8.3-34.4 11-69.8 13-104.9 2.8-51.6 3.5-103.6.3-155.3-1-16.4-4.6-33-19.5-46.4 1.5 4.9 3.3 9.6 5 14.1 3.7 9.7 7.2 18.8 8 28.2 2.5 27.1 2.7 54.5 2.2 81.8-.5 31.9-4 63.5-7.6 95.1l-3.5 32.9c-3.6 35.8-8.8 71.4-13.9 107-2.3 15.9-4.6 31.8-6.7 47.6-2 14.4-3.5 28.8-5 43.2-1.8 17.3-3.6 34.7-6.2 51.9-1.6 11-2.6 21.9-3.6 32.9-1.6 18.3-3.3 36.6-7.9 54.5l-1 3.7c-1.9 6.7-4 13.9-.5 21-5.6.2-11.2-.1-16.7-1 .7-7.7 2-15 3.1-22.4 1.1-6.5 2.2-13 2.9-19.4 1.4-13.5 3-27 4.5-40.4l5-44.7c3-28.7 6.8-57.2 10.7-85.8l4.9-36.5c-1.9 8-4.3 15.9-6.7 23.8a249 249 0 0 0-8.8 34.2c-2.7 16.5-6.1 33-9.6 49.3-4.5 21.3-9 42.7-11.7 64.4-.9 7.5-2 15-3 22.4-2.8 18.6-5.6 37.2-5.4 56.2h-19.3Zm60.3-548.3a93.6 93.6 0 0 1 20.5-16.8c6.7-3.8 8.5-9.9 6.1-16.2-1-3-1.6-6.4-2-9.7-1.1-7.8-2.3-15.6-11.6-19.6-5-2-9.9-.2-13.3 2.3a70.5 70.5 0 0 0-17.5 16.4c-17.2 25.7-26.6 54.6-35.6 87.3 11-10.8 22.1-19.3 33.3-27.8 6.7-5.2 13.4-10.3 20-15.9Zm-37.6-39.6c-9.9 23.3-19.7 46.6-22 72.1-.3 13-5.7 22.1-11.5 31l3.8-17.8c6.8-33 13.6-66.1 33.8-95l-4.1 9.7ZM1280.7 550.3c15.9 46.5 24.2 95 31.7 143.7 5.5 0 10 0 14.6-1.1-4-38.9-12.7-75.9-21.4-112.8l-.2-.5c-4-17.4-9.8-34.3-15.6-51.3l-5-14.8c-13.3-40.2-27-80.3-43.7-119.3-8.8-20.5-19.6-39.9-30.4-59.3-4.7-8.4-9-17-13.3-25.4-9.4-18.6-18.9-37.2-31.8-54l-4.1-5.1c-5.8-7.3-11.8-14.7-14.6-23-11.3-34.3-24.2-68-37.1-101.6a153.5 153.5 0 0 0-32.8-53.3c-20.4-20.8-47.9-28.3-75-34.7-23-5.3-46.2-9.9-69.3-14.4l-40.4-8a358 358 0 0 0-104-6c-5.4.5-9.9 1.7-11.8 10.5 14.5 1.6 29 2 43.6 2.4 24.2.6 48.4 1.3 72.4 7.7 25.2 6.8 51 12.2 77.4 17.7l37.9 8c-9.1 9.7-9.4 19.2-9.7 28.7l-.2 4.5c-.8 13.9 1.4 27.4 3.5 41 1.5 9.2 3 18.5 3.5 27.9 2.4 44.3 9.6 87.9 16.8 131.5l1.4 8.3c3.4 21 6 42.2 8.5 63.4a1599 1599 0 0 0 7.4 56.3c4.7 30.7 6.5 61.7 8.2 92.7 1.1 21 2.3 42.1 4.4 63.1 2.1 20.8 3.7 41.7 5.2 62.7 1.4 19.4 2.8 38.8 4.7 58.2h11.7c-.5-48.6-4.2-97-7.8-145.5a4327 4327 0 0 1-5.2-74.6 752.8 752.8 0 0 0-7.1-61.9c-1.5-10.6-3-21.2-4.3-31.8-3.8-31.4-8.8-62.5-13.8-93.7-4.2-26.9-8.5-53.7-12-80.7-1.8-13-4-26-6-38.9-4.5-26.8-9-53.7-9.4-81a31 31 0 0 1 12.6-26.7c-14.6 29.7-8.2 58.4-1.9 87 1.7 7.6 3.4 15 4.7 22.5 1 6.6 2.5 13.2 3.9 19.8 2.7 13.2 5.5 26.4 6.3 39.8.6 11 2.7 21.7 4.8 32.3 1.5 7.4 3 14.9 3.9 22.4 2.4 19.6 5.6 39 8.8 58.4 5 30.3 10 60.6 12.2 91.3a655.6 655.6 0 0 0 12.8 82c2.4 12.7 3 25.6 3.4 38.1v2c.8 18.4 2.5 36.5 4.2 54.7 2.3 23.7 4.6 47.4 4.5 71.2l-.2 4.4c-.2 2.4-.4 5-.2 7.9 3.8.8 7.6 1 11.4 1 2.8-44.8-.4-89.4-4.4-136.4 14 39.4 21 78.4 28 118l3 17.3c5.5 1 11 1 16.5.2-3.9-8.7-4.6-17.7-5.2-26.4-.4-5.6-.8-11-2-16.4l-3.3-14.4c-7.8-34.7-15.7-69.4-30-102.4-1-2.2-2-4.5-3.2-6.8-3.7-8-7.6-16.1-8.3-25-1-14.8-4-29.3-7-43.7l-2.5-12.2c-3.6-18.3-5.7-36.8-7.8-55.3-2.1-19-4.3-38-8-56.7-3.8-18.6-7-37.3-10.2-56-5-29.2-10-58.4-17-87.3l-2-8.3c-2.9-11.5-5.9-23.5-6.7-36.5l4.4 1.5c2.4.8 4.2 1.4 5.7 2.5l1 .8c31.3 23.8 62.6 47.7 87.2 78.6 21.4 27 40.5 55.2 55.9 86.3 5.9 12 12 23.7 18.1 35.5a939.8 939.8 0 0 1 37.1 77c11.7 28.7 21.3 58 31 87.2l11.6 35.2ZM1037.2 132c-6.2-3.4-10.4-8.1-11.5-15.2a63.7 63.7 0 0 1-2.9-33c2.2-15.1 12.8-19.4 26.5-13 20 9.3 28.7 27.3 37.2 44.8l2.6 5.5c8.3 16.6 15 34 22.2 52.6l10.1 25.7-11.5-10.7a451.6 451.6 0 0 0-55.4-46.2 269 269 0 0 0-17.3-10.5Z"/></g><path d="M428.7 11.3c45.2-21.2 59.5-10 59.5-10s-1.3 12.1 7.9 43c19.2 65 123.7 66 159 61.8 37.1-4.5 125.8-30.2 131-51.7 10-42-16.9-45.2-.8-46.5 16.1-1.4 85.1-.8 133 74.3 2.4 3.8 49.2 152.1-2.5 152.1-27.2 0-68.7-80-96.5-54.7a306 306 0 0 1-191 79.8c-52.3 2.6-140.8-43.6-140.8-43.6l-50-30.2s-55.5 41.3-74.7 30.9c-25.2-13.7 2-164 2-164s24.6-22.7 63.9-41.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M362.5 41.8S422.6 1.9 459-5.3c19.5-4 28.3-5.3 38.6 8.6a28.5 28.5 0 0 1 4.8 15.6l.2 2.2a78 78 0 0 0 35.2 58.7 87 87 0 0 0 39.5 13C626.6 98 676 98.7 723.7 83A142 142 0 0 0 777 54.3c9.4-8.6 9.5-14.9 0-23.1-3.7-3.3-2.6-6-1.3-9.1.4-1 .8-2 1-3.1C781 1.4 782-.2 801.1 2c29 3.5 58.4 10 80.4 29.2 59.6 52.1 59.8 81 60.1 154 0 10.5.1 22 .4 34.7.2 12-6.8 17.9-18.6 19.6-23.3 3.5-39-5.8-50.4-25.4-4.6-8-10-15.6-17.7-21.4-16-11.7-25.6-12.4-40.5 0a312.3 312.3 0 0 1-119.6 62.5 259.6 259.6 0 0 1-184-16 156 156 0 0 1-49.8-33.7c-4.6-5.1-10.7-8-17.1-6.5l-4.8 1.1c-14.9 3.4-29.8 6.9-42.7 15.8a39.9 39.9 0 0 1-39.6 4.8c-12.1-5.4-11.8-18.7-10.7-30.2 1.4-13 2.3-26 3.2-39 2-29.6 4.1-59.4 11.3-89-11.7 1.3 1.5-20.7 1.5-20.7ZM494 155.6c41.2 27.3 86.7 37 136 37.2 49.4 0 95.2-8.8 139-34.4-30.9-17.7-26.5-42.3-16.5-69.3L742 91.8c-6.7 1.6-12.7 3.1-18.4 5.2-23.7 8.7-48.8 11.7-73.3 14.6-32.9 3.7-66-2-98.1-9.9a78.7 78.7 0 0 1-43.7-24.5c-2.5-3-4.3-6.3-6-9.7-2.6-4.7-5-9.5-9.5-13.1a11.5 11.5 0 0 0-.2 12.3c2.5 4.1 4.8 8.3 7.2 12.5 7 12.3 14.1 24.7 22.7 35.8 6.4 8.3 7.5 15.8 7.2 26.7-15-3.4-29.3-6.5-42.3 2.5-.1 4 2 6.4 4.8 9.5l1.6 1.9Zm274-58.8 2-3.2c3-5.6 7-10 11-14.4 5.7-6.2 11.2-12.2 13.2-21 3.4-15 6.5-29.1-.5-42.2 2-3.7 4.3-4.5 6.3-4l7.6 2c31 8.2 62 16.2 82.8 44.4a169.2 169.2 0 0 1 34.4 85.3c2 20.9 4 41.8 5.2 62.7 0 1.3.2 2.6.4 4 .8 6.4 1.7 13.3-7.5 16.4-11.2 3.8-25.7-.7-31.7-10-1.7-2.7-3.1-5.5-4.6-8.3-1-2-2.1-4.1-3.3-6.1-18.8-32.3-49.1-50.1-83-62.4-8.7-3-19.3-1.8-29-.7h-1l-.4.2c-9.8 1-11.3-3.6-12.4-11.3-1.9-12.6 4.2-22 10.4-31.4ZM362.7 196c.9 14 4 17.4 13 12.3l7.4-4.3c16.4-9.3 32.7-18.4 43.8-35.7a89.3 89.3 0 0 1 52.5-39.6c6.1-1.6 12.3-1.6 18.4-1.6 4.7 0 9.4 0 14.1-.6-.8-4.7-3.2-7.6-5.5-10.5l-1.8-2.2C484 86.3 467.9 57.1 472 21.1c.8-6.9-3.5-8.5-8.1-8.3-9.3.4-18.3 1.5-27.3 4.8A230.1 230.1 0 0 0 406.1 32c-6 3.2-12 6.4-18.2 9.3-6.8 3.2-14 8.1-14 16.8.1 9.6-1.9 18.8-3.8 28-1 4.4-2 8.7-2.6 13a501.2 501.2 0 0 0-4.6 80.2l-.1 16.6ZM599 206.6c34 5 67 .2 100.2-5a258.2 258.2 0 0 0 75.9-30c8.9-5.3 19.2-4.5 30.3-3.5 4.5.3 9.1.7 13.9.7-15.4 16.7-32.6 27.4-49.6 38l-4.1 2.6a229 229 0 0 1-83.5 32.9c-30.3 5.1-60.6 8.7-92.2 4.2a230.6 230.6 0 0 1-94.4-33.9c-17.9-11.5-35.3-24.3-47.7-42.4 18.7-12.3 26.9-11.6 44 .2 32 22.3 69 30.7 107.2 36.2Z" fill="#000"/><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  variant02: (components, colors) => {
    var _a, _b;
    return `<path d="m1315.2 701.4-1308.5.9S79.6 422 99 389.8c19.5-32.1 97.6-140.4 96.7-158.8-.9-18.4 1.5-83.8 14.7-109.6 13.2-26 55.2-61.3 71.6-64 16.4-2.5 71.7-5 106.2-13.7 34.5-8.6 66.4-19.3 101.5-19.3 5.7 0 .2 12.5.2 12.5s1.8 122.3 164.8 130c121.5 5.7 161.7-117.6 161.7-117.6s-26.7-23.8-18.6-24.4c95.6-8.2 145.7 13.2 174.7 18.8 26.8 5.2 49.2 5.2 76 24.2 30.7 21.7 46.5 71 80.9 146.5 39.3 86.6 194.1 349.3 185.8 487.6" fill="#000"/><g fill-rule="evenodd" clip-rule="evenodd" fill="#fff"><path d="M1003.5 704.5c-.8-17-1.1-34-1.5-50.9-.8-37.1-1.6-74.3-6.4-111.5-4.4-34-9.5-68-15-101.9A2951.8 2951.8 0 0 0 947 274.4c-4.2-18.9-11.5-37.4-19.3-55.3-5.7-13-10.4-26.4-15.2-39.8-5.5-15.3-11-30.6-17.8-45.4-1.2-2.6-2.7-5-4.2-7.4-3-4.5-6-9.3-7.5-16.4-47.5 93.4-120.4 141.8-223.2 142.3-101.2.4-176-46.2-230.6-130.3-8.6 7-12.5 17-16 26l-1.4 3.3c-18.6 45.9-36 92-41.5 142.2-3.1 29-7.6 58-12 86.8l-1.8 11.4c-6.9 45.2-13 90.7-16.2 136.4-4.3 58-8.8 116-13.4 175.2-4.7 1.1-9.1 1.1-14.6 1.1a688 688 0 0 0 5.2-74.8c1.6-49.7 7.3-99 13-148.2L335 441c3-28 7-56 11.1-83.8 4-27.5 8-55 11-82.7 4.9-44 21.9-85.2 40-125.6l.8-2c10.4-23.3 20.8-46.7 37.5-66.5 12.9-15.3 27.5-28.9 44.8-39 13.9-8.1 18.4-6.4 23.1 9 9.6 31.5 26.3 58.5 53.3 76.9 42.8 29 89 42.2 141.3 26.9 36.5-10.7 66.6-29.1 88.3-60.2 8.4-12 16-25 18.5-40a205.3 205.3 0 0 1-18.2-7v-.1c-3-1.4-6.7-3-5.1-7.5 1.2-3.4 4-5.9 7.8-5.3 33.1 4.5 64.5 11.7 86.4 41.1a347 347 0 0 1 47.4 89.2l7.5 20.4c12.6 33.7 25.1 67.4 34.4 102.2 3.6 13.8 6.4 27.7 9.1 41.7l3.6 17.9 5.2 23.7c4 18.2 8 36.3 10.9 54.7 2 12.6 4 25.2 6.2 37.8 6 35.9 12.2 71.7 13.8 108.2.8 18 2 36 3.4 54 1.1 15 2.2 30.1 3 45.3.4 8.2-.4 16.5-1.3 25l-.8 8.6c-4.8.6-9.7.9-14.6.7ZM818.4 64c-8 18.5-15.8 37-29.3 52.4-34.3 39.1-78.7 57-129.4 58.5-34 1-67.5-6-97-25-28.5-18.4-53-40.7-65-74l-1.2-3.8c-2-5.8-4-11.8-8.6-16-13.2 3-16.7 11.3-14.6 23l.9 5.8c.5 4 1 8 2.4 11.7 12.5 35.4 37 61.4 68.3 80.4 24.6 15 51.4 24.8 80.8 28.5C686 213 742.2 205 792 167.7a128.3 128.3 0 0 0 53.4-90.4c1.7-15-7.2-22-24.7-18.7l-2.3 5.4ZM457.2 79.8c20 82 77 121.4 153.7 138.6 39 9.8 76 8.2 113.1-1.5 41.3-10.7 77.6-29.3 104.8-63 16.6-20.8 28.9-43.7 29.3-71.6 15 7.8 16.5 13.2 6.5 32A229 229 0 0 1 768 212c-46.4 24-96.4 30.4-148.6 22.5-54.2-8.1-98.7-33.7-137.7-70.4a245.5 245.5 0 0 1-35.2-45.3l-6.8-10.3c-2.7-4-1-7.2 1.7-10.3a4082.7 4082.7 0 0 1 15.8-18.5Z"/><path d="M215 704.5c4.6-15.4 6.3-31.3 8-47.3.8-8 1.7-16 2.9-24l2.7-18c3.5-24.2 7-48.4 12.4-72.4l4.9-20.6c3.1-13.3 6.3-26.6 8.7-40.1 4-23 10.8-45.5 20.4-66.9a251 251 0 0 0 22.2-102 470 470 0 0 1 4.7-52.5c1.7-13 3.3-26 4.1-39 1.6-24.7.4-49-1-75.6-3.8 3-7.5 6-11 9a714 714 0 0 1-22 17.6c-43 32.4-76.4 73.2-105 118a613.1 613.1 0 0 0-29.8 54.7c-3.8 7.5-7.5 15-11.4 22.4A833.1 833.1 0 0 0 85.5 462c-2 5.8-4.3 11.5-6.4 17.2-17.9 47-35.8 94.2-42.8 144.4-2 14.4-6 28.2-9.9 42.1-3.5 12.4-7 24.8-9.3 37.9-5.5 1-10.8 1-17.1 1l2.8-9.8c8.4-29.5 17-59.1 21.3-90 2.1-15.6 6.6-31 11.1-46.2l3-10.5c4.5-15.5 10.3-30.5 16-45.5 5-13 10-26 14.2-39.5 4.9-15.8 11.5-31.2 18-46.5 2.5-5.7 5-11.3 7.3-17 16.6-40.3 37.4-78.6 59-116.3l.3-.5c7.4-12.9 15-26.1 26-36.7 8.7-8.3 9.2-19 9.7-29.7a105 105 0 0 1 2.4-20.1c5-31.7 10.1-63.6 26.2-91.8 16.8-29.4 44.6-45.7 77-53.6 23.6-5.8 47.6-9.4 71.8-11 10-.5 19.8-3.7 29.6-6.9 5.2-1.7 10.5-3.4 15.8-4.7 5-1.2 10-2.6 15-4C445.8 19.2 464.9 14 485 15h1c4 .2 8.3.3 9 5.5.6 5.1-3 5.8-6.6 6.5l-2 .4-42 9.9C418 43.5 391.7 49.8 365 55.6c-11.5 2.5-23.5 3.2-35.4 4l-8.8.6c-8.6.6-16.7 1.7-23.8 6.3 25.8 16.1 41 37.8 40.6 68.8-.3 18.3.5 36.5 1.2 54.8 1 24.1 2 48.2.6 72.3-1.7 31.5-5.2 62.6-9.9 93.8-2.7 18.1-4.7 36.4-6.8 54.6-2 17.2-4 34.4-6.4 51.5-2.5 17-4.1 34.2-5.8 51.3-1.5 15.8-3 31.6-5.2 47.4-2.6 18.5-4.4 37-6.3 55.6-1.6 16-3.2 32.2-5.3 48.2-.5 4-.7 8.2-1 12.3-.5 8.7-1 17.5-4 26.5-5.7 1-11.4 1-17 0a770 770 0 0 0 16.7-101l.4-3.8c2-16.5 3.4-33 4.9-49.6 2.3-27 4.7-54 9.3-80.8a345 345 0 0 0 3.5-32.5c1.1-14.1 2.2-28.2 5.5-42.1a595 595 0 0 0 13-106c2.8-52.3 3.5-104.8.3-157-1-16.7-4.6-33.5-19.5-47 1.6 5 3.3 9.7 5 14.3 3.7 9.8 7.2 19 8 28.5a779 779 0 0 1 2.2 82.7c-.5 32.2-4 64.2-7.6 96.2l-3.5 33.1C306.3 375 301.2 411 296 447l-6.7 48.1c-2 14.5-3.4 29.1-5 43.7-1.7 17.5-3.5 35-6.1 52.4-1.6 11-2.6 22.2-3.6 33.3-1.7 18.5-3.3 37-8 55.1-.2 1.2-.6 2.5-1 3.7-1.9 6.8-4 14-.5 21.3a100 100 0 0 1-16.7-1c.8-7.8 2-15.3 3.2-22.7 1-6.5 2.1-13 2.8-19.6 1.4-13.7 3-27.3 4.5-40.9l5-45.1c3-29 6.8-57.9 10.7-86.8l5-37c-2 8.2-4.4 16.2-6.8 24.1-3.5 11.5-7 22.9-8.8 34.6-2.6 16.8-6 33.3-9.6 50-4.5 21.5-9 43-11.6 65l-3.1 22.7a361 361 0 0 0-5.3 56.7H215Zm60.3-554.3a93.8 93.8 0 0 1 20.5-17c6.7-3.8 8.6-10 6.2-16.3-1.2-3-1.6-6.5-2.1-9.9-1.1-7.8-2.2-15.7-11.6-19.7-5-2.2-9.8-.3-13.3 2.2a70.8 70.8 0 0 0-17.4 16.6c-17.2 26-26.7 55.2-35.7 88.3 11-11 22.2-19.5 33.3-28.1 6.8-5.2 13.5-10.4 20.1-16Zm-37.6-40c-9.8 23.6-19.7 47-22 73a56.4 56.4 0 0 1-11.4 31.2l3.7-18c6.8-33.4 13.6-66.9 33.8-96l-4 9.8ZM1276.5 559.3c15.8 47 24.1 96 31.6 145.2 5.5 0 10 0 14.6-1-4-39.4-12.7-76.7-21.4-114l-.2-.6c-4-17.6-9.8-34.7-15.6-51.8l-5-15a1501 1501 0 0 0-43.6-120.6 660.7 660.7 0 0 0-30.5-60c-4.7-8.5-9-17-13.3-25.7a333 333 0 0 0-35.9-59.7c-5.8-7.4-11.8-14.9-14.5-23.3a2262.2 2262.2 0 0 0-37.2-102.7 155.7 155.7 0 0 0-32.7-54c-20.4-21-48-28.5-75.1-35-23-5.4-46.1-10-69.2-14.5L888 18.4a354 354 0 0 0-103.9-6c-5.5.5-10 1.8-12 10.6 14.6 1.7 29.2 2 43.7 2.4 24.2.7 48.4 1.3 72.4 7.9 25.2 6.8 51 12.3 77.4 17.9 12.5 2.6 25 5.2 37.9 8.1-9.2 9.7-9.5 19.4-9.8 29l-.1 4.5c-.8 14 1.4 27.7 3.5 41.4 1.5 9.4 3 18.8 3.5 28.2 2.4 44.8 9.6 89 16.8 133l1.3 8.4c3.5 21.3 6 42.7 8.5 64 2.3 19 4.5 38.1 7.5 57 4.7 31 6.4 62.4 8.1 93.7 1.2 21.3 2.4 42.6 4.5 63.9 2 21 3.6 42.1 5.1 63.3 1.4 19.6 2.8 39.2 4.7 58.8h11.8c-.6-49.1-4.2-98-7.9-147-1.8-25.2-3.7-50.3-5.2-75.4a769.2 769.2 0 0 0-7-62.6c-1.6-10.8-3-21.5-4.4-32.2-3.7-31.7-8.7-63.2-13.7-94.7-4.3-27.2-8.6-54.3-12-81.6-1.8-13.2-4-26.2-6-39.3-4.6-27.2-9-54.3-9.4-82-.1-11 3.4-19.7 12.5-27-14.6 30.1-8.2 59.2-1.8 88 1.7 7.7 3.3 15.2 4.6 22.8 1.2 6.7 2.5 13.3 4 20 2.7 13.3 5.5 26.7 6.2 40.2.6 11.2 2.8 22 4.8 32.7 1.5 7.5 3 15 4 22.7 2.4 19.7 5.6 39.3 8.8 59 5 30.6 10 61.2 12.2 92.3 1.8 26.5 7 52.9 12 79l.7 4c2.5 12.8 3 25.8 3.4 38.4l.1 2.1a972 972 0 0 0 4.2 55.3c2.2 24 4.5 47.9 4.5 72l-.3 4.4c-.1 2.4-.3 5-.1 8a47 47 0 0 0 11.4 1c2.7-45.3-.4-90.4-4.4-138 14 40 21 79.4 28 119.4l3 17.4c5.4 1 11 1.2 16.5.3-4-8.8-4.6-17.9-5.2-26.8-.5-5.6-.9-11.1-2-16.5l-3.4-14.6c-7.8-35-15.6-70-30-103.5l-3.1-6.9a74 74 0 0 1-8.3-25.2c-1.1-15-4.1-29.7-7-44.2l-2.5-12.3a723.9 723.9 0 0 1-7.8-56c-2.2-19.1-4.4-38.3-8.1-57.3-3.7-18.8-7-37.7-10.1-56.6-5-29.5-10-59-17-88.3l-2-8.4a204.3 204.3 0 0 1-6.7-36.9c1.6.7 3.1 1.1 4.4 1.6 2.4.8 4.2 1.4 5.7 2.5l1 .8c31.2 24 62.6 48.2 87.1 79.5a488.4 488.4 0 0 1 56 87.2c5.8 12 12 24 18 35.9a951.4 951.4 0 0 1 37.1 78c11.8 28.9 21.4 58.5 31 88 3.8 12 7.7 23.8 11.7 35.6Zm-243.6-422.8c-6.1-3.5-10.4-8.2-11.4-15.4a65 65 0 0 1-2.9-33.4c2.2-15.3 12.7-19.6 26.5-13 19.9 9.3 28.6 27.5 37.1 45.2 1 1.8 1.8 3.7 2.7 5.5 8.2 16.9 15 34.5 22.2 53.2l10 26-11.4-10.8a453.4 453.4 0 0 0-55.4-46.7c-5.6-3.8-11.5-7.2-17.4-10.6Z"/></g><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  },
  variant01: (components, colors) => {
    var _a, _b;
    return `<path d="m1315.2 701.4-1308.5.9S79.6 422 99 389.8c19.5-32.1 97.6-140.4 96.7-158.8-.9-18.4 1.5-83.8 14.7-109.6 13.2-26 55.2-61.3 71.6-64 16.4-2.5 71.7-5 106.2-13.7 34.5-8.6 66.4-19.3 101.5-19.3 5.7 0 .2 12.5.2 12.5s1.8 122.3 164.8 130c121.5 5.7 161.7-117.6 161.7-117.6s-26.7-23.8-18.6-24.4c95.6-8.2 145.7 13.2 174.7 18.8 26.8 5.2 49.2 5.2 76 24.2 30.7 21.7 46.5 71 80.9 146.5 39.3 86.6 194.1 349.3 185.8 487.6" fill="#fff"/><g fill-rule="evenodd" clip-rule="evenodd" fill="#000"><path d="M1003.5 704.5c-.8-17-1.1-34-1.5-50.9-.8-37.1-1.6-74.3-6.4-111.5-4.4-34-9.5-68-15-101.9A2951.8 2951.8 0 0 0 947 274.4c-4.2-18.9-11.5-37.4-19.3-55.3-5.7-13-10.4-26.4-15.2-39.8-5.5-15.3-11-30.6-17.8-45.4-1.2-2.6-2.7-5-4.2-7.4-3-4.5-6-9.3-7.5-16.4-47.5 93.4-120.4 141.8-223.2 142.3-101.2.4-176-46.2-230.6-130.3-8.6 7-12.5 17-16 26l-1.4 3.3c-18.6 45.9-36 92-41.5 142.2-3.1 29-7.6 58-12 86.8l-1.8 11.4c-6.9 45.2-13 90.7-16.2 136.4-4.3 58-8.8 116-13.4 175.2-4.7 1.1-9.1 1.1-14.6 1.1a688 688 0 0 0 5.2-74.8c1.6-49.7 7.3-99 13-148.2L335 441c3-28 7-56 11.1-83.8 4-27.5 8-55 11-82.7 4.9-44 21.9-85.2 40-125.6l.8-2c10.4-23.3 20.8-46.7 37.5-66.5 12.9-15.3 27.5-28.9 44.8-39 13.9-8.1 18.4-6.4 23.1 9 9.6 31.5 26.3 58.5 53.3 76.9 42.8 29 89 42.2 141.3 26.9 36.5-10.7 66.6-29.1 88.3-60.2 8.4-12 16-25 18.5-40a205.3 205.3 0 0 1-18.2-7v-.1c-3-1.4-6.7-3-5.1-7.5 1.2-3.4 4-5.9 7.8-5.3 33.1 4.5 64.5 11.7 86.4 41.1a347 347 0 0 1 47.4 89.2l7.5 20.4c12.6 33.7 25.1 67.4 34.4 102.2 3.6 13.8 6.4 27.7 9.1 41.7l3.6 17.9 5.2 23.7c4 18.2 8 36.3 10.9 54.7 2 12.6 4 25.2 6.2 37.8 6 35.8 12.2 71.7 13.8 108.2.8 18 2 36 3.4 54 1.1 15 2.2 30.1 3 45.3.4 8.2-.4 16.5-1.3 25l-.8 8.6c-4.8.6-9.7.9-14.6.7ZM818.4 64c-8 18.5-15.8 37-29.3 52.4-34.3 39.1-78.7 57-129.4 58.5-34 1-67.5-6-97-25-28.5-18.4-53-40.7-65-74l-1.2-3.8c-2-5.8-4-11.8-8.6-16-13.2 3-16.7 11.3-14.6 23l.9 5.8c.5 4 1 8 2.4 11.7 12.5 35.4 37 61.4 68.3 80.4 24.6 15 51.4 24.8 80.8 28.5C686 213 742.2 205 792 167.7a128.3 128.3 0 0 0 53.4-90.4c1.7-15-7.2-22-24.7-18.7l-2.3 5.4ZM457.2 79.8c20 82 77 121.4 153.7 138.6 39 9.8 76 8.2 113.1-1.5 41.3-10.7 77.6-29.3 104.8-63 16.6-20.8 28.9-43.7 29.3-71.6 15 7.8 16.5 13.2 6.5 32A229 229 0 0 1 768 212c-46.4 24-96.4 30.4-148.6 22.5-54.2-8.1-98.7-33.7-137.7-70.4a245.5 245.5 0 0 1-35.2-45.3l-6.8-10.3c-2.7-4-1-7.2 1.7-10.3a4082.7 4082.7 0 0 1 15.8-18.5Z"/><path d="M215 704.5c4.6-15.4 6.3-31.3 8-47.3.8-8 1.7-16 2.9-24l2.7-18c3.5-24.2 7-48.4 12.4-72.4l4.9-20.6c3.1-13.3 6.3-26.6 8.7-40.1 4-23 10.8-45.5 20.4-66.9a251 251 0 0 0 22.2-102 470 470 0 0 1 4.7-52.5c1.7-13 3.3-26 4.1-39 1.6-24.7.4-49-1-75.6-3.8 3-7.5 6-11 9a714 714 0 0 1-22 17.6c-43 32.4-76.4 73.2-105 118a613.1 613.1 0 0 0-29.8 54.7c-3.8 7.5-7.5 15-11.4 22.4A833.1 833.1 0 0 0 85.5 462c-2 5.8-4.3 11.5-6.4 17.2-17.9 47-35.8 94.2-42.8 144.4-2 14.4-6 28.2-9.9 42.1-3.5 12.4-7 24.8-9.3 37.9-5.5 1-10.8 1-17.1 1l2.8-9.8c8.4-29.5 17-59.1 21.3-90 2.1-15.6 6.6-31 11.1-46.2l3-10.5c4.5-15.5 10.3-30.5 16-45.5 5-13 10-26 14.2-39.5 4.9-15.8 11.5-31.2 18-46.5 2.5-5.7 5-11.3 7.3-17 16.6-40.3 37.4-78.6 59-116.3l.3-.5c7.4-12.9 15-26.1 26-36.7 8.7-8.3 9.2-19 9.7-29.7a105 105 0 0 1 2.4-20.1c5-31.7 10.1-63.6 26.2-91.8 16.8-29.4 44.6-45.7 77-53.6 23.6-5.8 47.6-9.4 71.8-11 10-.5 19.8-3.7 29.6-6.9 5.2-1.7 10.5-3.4 15.8-4.7 5-1.2 10-2.6 15-4C445.8 19.2 464.9 14 485 15h1c4 .2 8.3.3 9 5.5.6 5.1-3 5.8-6.6 6.5l-2 .4-42 9.9C418 43.5 391.7 49.8 365 55.6c-11.5 2.5-23.5 3.2-35.4 4l-8.8.6c-8.6.6-16.7 1.7-23.8 6.3 25.8 16.1 41 37.8 40.6 68.8-.3 18.3.5 36.5 1.2 54.8 1 24.1 2 48.2.6 72.3-1.7 31.5-5.2 62.6-9.9 93.8-2.7 18.1-4.7 36.4-6.8 54.6-2 17.2-4 34.4-6.4 51.5-2.5 17-4.1 34.2-5.8 51.3-1.5 15.8-3 31.6-5.2 47.4-2.6 18.5-4.4 37-6.3 55.6-1.6 16-3.2 32.2-5.3 48.2-.5 4-.7 8.2-1 12.3-.5 8.7-1 17.5-4 26.5-5.7 1-11.4 1-17 0a770 770 0 0 0 16.7-101l.4-3.8c2-16.5 3.4-33 4.9-49.6 2.3-27 4.7-54 9.3-80.8a345 345 0 0 0 3.5-32.5c1.1-14.1 2.2-28.2 5.5-42.1a595 595 0 0 0 13-106c2.8-52.3 3.5-104.8.3-157-1-16.7-4.6-33.5-19.5-47 1.6 5 3.3 9.7 5 14.3 3.7 9.8 7.2 19 8 28.5a779 779 0 0 1 2.2 82.7c-.5 32.2-4 64.2-7.6 96.2l-3.5 33.1C306.3 375 301.2 411 296 447l-6.7 48.1c-2 14.5-3.4 29.1-5 43.7-1.7 17.5-3.5 35-6.1 52.4-1.6 11-2.6 22.2-3.6 33.3-1.7 18.5-3.3 37-8 55.1-.2 1.2-.6 2.5-1 3.7-1.9 6.8-4 14-.5 21.3a100 100 0 0 1-16.7-1c.8-7.8 2-15.3 3.2-22.7 1-6.5 2.1-13 2.8-19.6 1.4-13.7 3-27.3 4.5-40.9l5-45.1c3-29 6.8-57.9 10.7-86.8l5-37c-2 8.2-4.4 16.2-6.8 24.1-3.5 11.5-7 22.9-8.8 34.6-2.6 16.8-6 33.3-9.6 50-4.5 21.5-9 43-11.6 65l-3.1 22.7a361 361 0 0 0-5.3 56.7H215Zm60.3-554.3a93.8 93.8 0 0 1 20.5-17c6.7-3.8 8.6-10 6.2-16.3-1.2-3-1.6-6.5-2.1-9.9-1.1-7.8-2.2-15.7-11.6-19.7-5-2.2-9.8-.3-13.3 2.2a70.8 70.8 0 0 0-17.4 16.6c-17.2 26-26.7 55.2-35.7 88.3 11-11 22.2-19.5 33.3-28.1 6.8-5.2 13.5-10.4 20.1-16Zm-37.6-40c-9.8 23.6-19.7 47-22 73a56.4 56.4 0 0 1-11.4 31.2l3.7-18c6.8-33.4 13.6-66.9 33.8-96l-4 9.8ZM1276.5 559.3c15.8 47 24.1 96 31.6 145.2 5.5 0 10 0 14.6-1-4-39.4-12.7-76.7-21.4-114l-.2-.6c-4-17.6-9.8-34.7-15.6-51.8l-5-15a1501 1501 0 0 0-43.6-120.6 660.7 660.7 0 0 0-30.5-60c-4.7-8.5-9-17-13.3-25.7a333 333 0 0 0-35.9-59.7c-5.8-7.4-11.8-14.9-14.5-23.3a2262.2 2262.2 0 0 0-37.2-102.7 155.7 155.7 0 0 0-32.7-54c-20.4-21-48-28.5-75.1-35-23-5.4-46.1-10-69.2-14.5L888 18.4a354 354 0 0 0-103.9-6c-5.5.5-10 1.8-12 10.6 14.6 1.7 29.2 2 43.7 2.4 24.2.7 48.4 1.3 72.4 7.9 25.2 6.8 51 12.3 77.4 17.9 12.5 2.6 25 5.2 37.9 8.1-9.2 9.7-9.5 19.4-9.8 29l-.1 4.5c-.8 14 1.4 27.7 3.5 41.4 1.5 9.4 3 18.8 3.5 28.2 2.4 44.8 9.6 89 16.8 133l1.3 8.4c3.5 21.3 6 42.7 8.5 64 2.3 19 4.5 38.1 7.5 57 4.7 31 6.4 62.4 8.1 93.7 1.2 21.3 2.4 42.6 4.5 63.9 2 21 3.6 42.1 5.1 63.3 1.4 19.6 2.8 39.2 4.7 58.8h11.8c-.6-49.1-4.2-98-7.9-147-1.8-25.2-3.7-50.3-5.2-75.4a769.2 769.2 0 0 0-7-62.6c-1.6-10.8-3-21.5-4.4-32.2-3.7-31.7-8.7-63.2-13.7-94.7-4.3-27.2-8.6-54.3-12-81.6-1.8-13.2-4-26.2-6-39.3-4.6-27.2-9-54.3-9.4-82-.1-11 3.4-19.7 12.5-27-14.6 30.1-8.2 59.2-1.8 88 1.7 7.7 3.3 15.2 4.6 22.8 1.2 6.7 2.5 13.3 4 20 2.7 13.3 5.5 26.7 6.2 40.2.6 11.2 2.8 22 4.8 32.7 1.5 7.5 3 15 4 22.7 2.4 19.7 5.6 39.3 8.8 59 5 30.6 10 61.2 12.2 92.3 1.8 26.5 7 52.9 12 79l.7 4c2.5 12.8 3 25.8 3.4 38.4l.1 2.1a972 972 0 0 0 4.2 55.3c2.2 24 4.5 47.9 4.5 72l-.3 4.4c-.1 2.4-.3 5-.1 8a47 47 0 0 0 11.4 1c2.7-45.3-.4-90.4-4.4-138 14 40 21 79.4 28 119.4l3 17.4c5.4 1 11 1.2 16.5.3-4-8.8-4.6-17.9-5.2-26.8-.5-5.6-.9-11.1-2-16.5l-3.4-14.6c-7.8-35-15.6-70-30-103.5l-3.1-6.9a74 74 0 0 1-8.3-25.2c-1.1-15-4.1-29.7-7-44.2l-2.5-12.3a723.9 723.9 0 0 1-7.8-56c-2.2-19.1-4.4-38.3-8.1-57.3-3.7-18.8-7-37.7-10.1-56.6-5-29.5-10-59-17-88.3l-2-8.4a204.3 204.3 0 0 1-6.7-36.9c1.6.7 3.1 1.1 4.4 1.6 2.4.8 4.2 1.4 5.7 2.5l1 .8c31.2 24 62.6 48.2 87.1 79.5a488.4 488.4 0 0 1 56 87.2c5.8 12 12 24 18 35.9a951.4 951.4 0 0 1 37.1 78c11.8 28.9 21.4 58.5 31 88 3.8 12 7.7 23.8 11.7 35.6Zm-243.6-422.8c-6.1-3.5-10.4-8.2-11.4-15.4a65 65 0 0 1-2.9-33.4c2.2-15.3 12.7-19.6 26.5-13 19.9 9.3 28.6 27.5 37.1 45.2 1 1.8 1.8 3.7 2.7 5.5 8.2 16.9 15 34.5 22.2 53.2l10 26-11.4-10.8a453.4 453.4 0 0 0-55.4-46.7c-5.6-3.8-11.5-7.2-17.4-10.6Z"/></g><g transform="translate(396 278)" style="mix-blend-mode:difference">${(_b = (_a = components.bodyIcon) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g>`;
  }
};

// node_modules/@dicebear/notionists/lib/components/hair.js
var hair3 = {
  variant63: (components, colors) => `<path d="M406.9 388c36.2-56.5 109.8-129.4 201.5-129.4 53.8 0 130 22.2 171.8 64.1 34.7 34.7 49 102.9 49 102.9s-69.6-44.1-92-63.5a1618.8 1618.8 0 0 1-87.3-84.4s-59.2 80.4-121.6 112.8c-40.6 21.1-154 99-154 99S374 439.4 407 388Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M369 889.9c10.4-.4 16.5 1.1 19 12.5.8 4.6 3.1 7.5 5.4 10.3l1.2 1.5c25.9 33.7 63.7 44.5 102.6 49 29 3.3 58.5.7 87.8-2l9-.8c22.3-2 44-7.6 64.6-16.6 8.5-3.6 16.5-8.3 24.5-13 10.6-6.2 21.2-12.4 32.9-16.2 26.5-8.6 52.5-10.9 74.7 11 17.8 17.5 37.7 25.8 62.2 14a16 16 0 0 1 3.9-1.2l2.2-.5c12-3.3 20-11.5 28-19.8 3.9-4 7.8-8 12-11.3 60.1-48 35.4-125 22-166.4v-.2l-.8-2.3c-28.6-89-31.3-162-33.7-227.5-3.8-104.5-7-189.6-114-289.4-61.1-57-135.7-57.6-180.3-58h-8.8c-167-2.3-302.7 168-323.8 242-39.9 139.5-5.8 290.1 95.4 366.5 18.7 14.2 33.1 33 47.4 54C385 817 372.2 804 359.7 791c-9.6-10-19.2-19.9-30.8-27.4a127 127 0 0 0-35.1 28.5c-21.4 27.2-46.7 48.5-79.5 60.3-23.8 8.6-39.2 26.2-49.2 48.6a217.7 217.7 0 0 0-11.7 38.7c-2.3 9.5-4.5 19-7.7 28.2-1.5 4.4-1.2 8.7 3 11.5 4.8 3.1 10.5 3.3 14.3-.3 5.7-5.3 12.2-5.4 18.8-5.4h6.6c4.4.2 8.7.3 12.6-2 15-9 31.6-13 48.3-17 10.1-2.4 20.3-4.9 30.1-8.5 10.7-3.9 20.4-8.2 27.2-17.5 15.6-21.3 33.6-37.8 62.4-38.8Zm282-602.7c21.6 31 47.2 55 76.8 75 23.7 19.6 47 36.9 71.6 51.8 21.4 12.9 28 30.2 24.2 53.5a531 531 0 0 0-7.3 97.9c.1 6.8.8 13.6 1.5 20.4a256 256 0 0 1-9.4 104l-4 14.5c-4.3 16-8.7 32.1-16.4 46.9l-1 2c-11.9 23-24.1 46.8-47 60.7-32.7 19.9-68 29.4-107.2 22.3l-24.3-4.5c-11.4-2.2-22.9-4.4-34.3-6.3-13.8-2.3-26-10.7-37.4-18.7l-.8-.6a293 293 0 0 1-21.5-17c-7.3-6-14.5-12-22.3-17.4-18.8-12.9-32.6-30.3-46.3-47.7a776 776 0 0 0-11.5-14.4 267.7 267.7 0 0 1-35.2-57.1c-4.3-9.6-7.6-19.7-9.6-30-8.4-40.5-15.6-81-2.6-122 2.7-8.5 7.1-15 13.6-19.2 12-7.6 24.1-14.8 36.3-22.1a1044.1 1044.1 0 0 0 65-41.4c28.7-19.7 57.6-39.5 84.3-62.1 23.7-20 45.4-41.7 64.8-68.5Zm-46 32.7c9.3-9 18.9-18.4 25.4-31.8-75.5-3.1-137.6 22.3-186.4 76.3a219.7 219.7 0 0 0-54.1 102.1C462 427.8 530.9 385.2 594 331c3.5-3.8 7.2-7.5 11-11.1Zm73.6-24.8a166.3 166.3 0 0 1 102 47.5c18.2 18.6 34 36.5 35 63.3-9.4-6.6-18.8-13-28.3-19.5C748 359.6 709 333 678.6 295.1Z" fill="#000"/>`,
  variant62: (components, colors) => `<path d="M420.3 398c13.4-41.8 105.4-130.4 197-130.4 53.9 0 144.2 33.9 172 64.1 27.6 30.2 28 83.9 28 83.9s-11.7-15.1-34-34.5a237 237 0 0 0-138.5-54.4c-156.9-7-224.5 97.9-224.5 97.9v-26.7Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M528.1 990c-48.3 3-94.2-4-140-15.3l-2.7-.7-2.7-.7a591.7 591.7 0 0 0-84.2-16.5c-22.3-2.2-43.3 3.8-64.3 9.8l-8 2.3a382.1 382.1 0 0 0-59.4 20.7c-4.3 2-11.3 4.2-16.6-.3-1-3.6.8-5.3 2.8-7l1.6-1.6.3-.4c6.9-7.4 13.2-14.3 5.5-26.1-5.7-8.8 2.6-29.3 13.2-35.9 31.1-19.2 63.7-34.2 101.7-32h1.3c2.8.3 6 .7 9.4-3.2l-6.7-.1c-14.8-.3-28.6-.6-42.3 2.2-1.9.4-3.7 1-5.5 1.5a75.4 75.4 0 0 1-7 2c-9 2.3-18.2 4.6-25.4-4.8a32 32 0 0 1-3-36.2c11-19 10.7-38 5.6-57.8a96.8 96.8 0 0 1 7.9-72.9c5.7-10.6 14.6-18.9 25.4-19.2 9.1-.3 18.3-1.1 27.4-2 22.3-1.9 44.5-3.8 66.7 1.3 4.8 1.2 9.4 3.3 14.5 5.8l8.2 3.7c-.6-6-9.6-10.7-22-17.2-42.2-22.2-123.5-65.1-45.9-247.9 12.7-29.7 39-58.7 59.8-81.7 13.6-15 24.8-27.4 28.3-35.7a299.8 299.8 0 0 1 23.6-46c28.8-44.6 63-83.6 110-109.2 22.9-12.4 48-18.5 74-22.6A213 213 0 0 1 685 157.6c29.2 10.4 54.3 29.7 76.7 51.4 5.5 5.4 11.6 10.7 18 16.1 36 31 81.2 70 94.3 198a443 443 0 0 1-3.3 103l-3.3 22.8c-6.2 42.6-14.8 101-5.8 135.3l.5 2.4c.6 3 1.2 5.9 3.7 8.1 15.3 14 18.4 32.9 20.2 52 1.3 14.5 3.7 28.7 8.7 42.4 7.8 21.4 5.8 40.5-12 56.8a72 72 0 0 0-16.9 24.8l30-25.4c18.7 16.7 13 33-2.2 55.5-16 23.7-42 34.9-67.5 45.8l-1 .4c-41.2 17.8-84.7 28.2-128.1 38.7-4.4 1-8.8 2-13.1 3.2-18 4.3-37 3.5-56 2.6l-11.2-.4c-23.4-.8-46.7-2.1-70-4.6-3.7-.4-7.6.7-11.8 1.8-2.2.6-4.4 1.3-6.8 1.7Zm21.3-647.2c-44.7 12.7-83.7 34.8-114.2 70.1-12.7 14.8-25.3 30.8-29.8 50.1-13.3 56.6-6 112.5 11.7 167 15.1 46.9 39 90.5 70.6 128.4a334.8 334.8 0 0 0 74 69c1.5 1 3.2 1.9 5 2.8 7 4 14.6 8.2 15 18.5.3 2.3 2.3 4 4.6 3.8 6.6-.3 13.3.2 20 .6 14.2 1 28.4 2 41.7-4.4 8.1-4 16.8-4.9 25.4-5.8 8.7-1 17.2-1.9 25.2-5.8 1.4-.6 4.2.8 5.9 1.8 6 4 11.3 2.1 16.5-1.4a170 170 0 0 0 40.6-37.7c28.7-37.4 43.6-80.1 55.1-125.7 6.3-24.8 7.2-49.8 8.2-74.8a462 462 0 0 1 4.4-56.7c3.1-19 0-39-3.1-59l-2.9-19.4c-2-15.9-4.1-32.5-13.8-46-40.4-56-98.2-79.7-164.7-85.5-32.2-2.9-64.6.6-95.4 10ZM425 409c10.8-36.2 64.5-86 124.1-109.1 111.3-39.1 235.5 3.9 255.6 95.6-52.6-55.4-118.8-75.6-192.7-72.3-73.5 3.3-137.2 30.1-187 85.8Z" fill="#000"/>`,
  variant61: (components, colors) => `<path d="M393.2 749.9c-56.5 18.4-150.5-40-180.6-70-46-46-58.2-136.2-43.3-204.5 14.8-68.3 111.4-415.7 409.3-440C757.2 20.6 847.6 134 888 193.2c63 91.8 99.7 223.2 63 317.3-19.2 49.3-89.7 135.8-106.6 126.5-16.9-9.3-23-118.2-15-184.1 14-116.2-176.8-196.2-176.8-196.2S594.2 307 505.2 396c-89 89-126.6 162.8-129.7 220.9-3.4 63 17.7 132.9 17.7 132.9Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M382.9 645.7c-1-17.7-2-35.6 1.8-54a157.3 157.3 0 0 1 24.8-71.3c27-45.1 62-84.3 98.8-121.4 27.4-27.7 54.3-51.6 81.6-75.8 19.4-17.2 38.9-34.6 59-53.5 8.3-8 96.4 41 128.6 73.3 20.4 20.5 40.4 44.4 45.3 66.5 4.6 21.2 2.7 42.8.8 64.4-.6 7.3-1.3 14.6-1.6 21.9-.4 6.8-1.5 13.6-2.6 20.4-2 12.4-4 24.8-1.6 37.6l4.5 22.8c4.1 20.2 8.3 40.4 9.2 61 .4 8.5 5.9 10.2 13.7 7.4 18.6-6.8 32-20.2 45.5-33.8 25-25 41.4-55.7 57.6-86.4 13.8-26.2 24-52.9 23.4-83.6-.2-7.7-.2-15.5-.2-23.3 0-9.1-.1-18.3-.4-27.4-.9-32.7-10.9-63.7-21.2-94-12-35.7-31.5-68.1-52.9-99.2-32.4-47.1-70-89-119-119.9-46.6-29.4-98.5-42.6-152.8-46.9-38.2-3-75.2 4.2-112 13.6-29 7.4-56 20-82.2 33.1a309.8 309.8 0 0 0-59.9 40.4c-45.5 38-87.4 78.5-119 129.3A895 895 0 0 0 192.2 363c-12.9 29.7-20 61.6-27 93.5l-2 9a276.3 276.3 0 0 0 22.3 186.8c22 44.9 60.3 74.3 107.1 91 27.4 9.7 55.3 19 85.3 19 14.7 0 17.2-.3 17-15.5-.1-12.4-2.9-24.5-5.6-36.6-3-12.7-5.8-25.4-5.7-38.7.1-8.6-.4-17.3-.8-26Zm453-190.6c.8-21.6-1-43.1-9.2-63.5-17.8-46.5-59-76.6-91-95.7a345.4 345.4 0 0 0-36.1-18c-10.4-4.7-19.5-8.8-26.8-13.7-10.2-6.8-11-8.7-1.5-17.4 1.3-1 2.5-2.3 3.5-3.7 10.7-16.9 32.1-32 49.6-39.5a72.3 72.3 0 0 0 39.9-40.7c1-2.5 1.7-4.9-2-8.9-13.8 21-30.4 38.8-57.2 48.6l10-17c10.3-16.8 20.2-33 25.7-53-10.3 2.7-13.3 9.9-15.8 16.1l-1.7 4a466.2 466.2 0 0 1-63.7 91.8c-18.1 20.7-37.2 36.4-56.5 52.3-14.4 11.8-29 23.7-43.4 38-11 10.8-22.2 21.1-33.5 31.4-20.5 18.8-41 37.6-59 58.7-25 29.3-49.2 59.4-71.4 91-15.2 21.6-19.7 48-23.2 74.5-6 46 1.7 90.7 9.7 135.5 3.5 19.3.2 23.7-19.2 24-23.7.3-45-8.2-65.6-18.4A265.4 265.4 0 0 1 223 679c-28.4-29.2-43.3-64.1-50.8-103.3-6.4-33.9-1.1-67 4.1-100l2.2-14c5-33 17-63.7 28.8-94.4 3.7-9.6 7.4-19.2 10.9-29 18.8-52 49.6-96.4 84.7-138 44-52.5 95.2-96.6 158.3-125.6 55-25.3 112.2-39.9 172.8-34.3 24 2.2 47.8 7.4 70.6 15.3a336 336 0 0 1 87.5 45.7 399 399 0 0 1 84.5 86c26.4 35 46.7 73.5 61.9 114.4a354 354 0 0 1 21.3 94c1.5 17 .7 33.8-.1 50.6l-.7 15.5c-.6 19-8.5 35.8-16.3 52.5l-2.8 6.3a310.6 310.6 0 0 1-80.2 104.8c-9.4 8.3-16.8 6.5-19.3-5.7a425.8 425.8 0 0 1-5.1-33.7l-2.4-18c-3.8-25.5-1.6-50.9.6-76.2 1-12.3 2.1-24.5 2.5-36.8Z" fill="#000"/><path d="M304 574.3c6.9-35.3 14.7-69.1 33.3-99.3a219.2 219.2 0 0 1 40.2-50.8c3.4-3 6.5-8.1 15-6.2-67 75.4-103.8 157.6-62.4 258.2-18.4-8.2-29.3-51-26-101.9ZM439.2 424.4l-40.5 54.8c2-35.7 141.3-200.3 176.8-203.6a875 875 0 0 0-136.3 148.8ZM919 480.2c-3.8 10.5-2.5 22-10.4 30.4-4.7-12 .6-22.7 4.5-33.1 1.4-4 4.7-1.8 6 2.7ZM935.2 441c5-5.4 7.4-3.1 7.5 2 .2 8.3-2 16-11 25 1.3-11 2.1-18.6 3.5-27ZM915.3 444.8c-1 4.9-1 9.5-7.4 10.6-4.5-9.9.8-17.1 5.4-25.5 6.5 4.6 3.2 9.4 2 14.9Z" fill="#000"/>`,
  variant60: (components, colors) => `<g fill="#000"><path d="M368.8 387.1c-2-.7-2.7-5.4-5.9-2.4-2.7 2.6-6.2 5.8-3.6 9.9 4 6.2 2.9 12 1 17.3-6 3.9-7.8-3.6-12.6-2.7-.7 1.3-2.3 3-2.2 4.3 1.4 10 3.4 19.6 1.2 29.9-.9 3.7 4.4 6 8.4 6.3 9.2.7 12.1 4.5 5.9 12-5 6.2-1.2 9.3 3.3 12.2 3.9 2.6 9.4 4.3 6.7 10.4-4 9.5-.1 17.7 3.9 25.6 7.8 15.6 7.7 32.2 8.3 49.1-6.3-.7-4.7-4.8-5.2-8-4.4-29-12.4-56.2-37-75.7-15.6-12.3-12.8-31.6-12.8-47-.1-23.5 2-47.4 10-70.4 11.5-32.5 29-61 52-86.6 23-25.4 50.8-44.5 80.6-59.5a318.3 318.3 0 0 1 62.8-21c30.7-8 61.2-7.2 91.8-6.2 37.6 1.1 72.5 13.3 106.2 30 51.1 25.3 106.5 54 134.2 125.1 19.1 49.4-20.4 131.2-23 125.3-8.2-19 37.8-91.4-.8-129.8-10.5-10.4-22.8-16.2-34.4-13.3-43.4 10.8-88 10.7-132.2 15-42 4-83.8 4.6-125.6 0A690 690 0 0 1 444.4 316c-16.7-4.5-34.9-3.1-51.5-9.4-3-1.2-7.1.6-7.7 3.2-2.5 11-14.2 13.4-19.5 21.7-3 4.6-6.1 9.6-5 14 3.1 11.1-1.6 19-10.7 28.2 8.4-1.6 15.2 4.8 20-4.1 4.5 4.7-.8 9.3.5 14.8-.4 1-1 1.8-1.7 2.6Z"/><path d="M377.7 317c3 2 5.6 3.6 8-1.4 1.7-3.8 5.1-8.3 9.6-3.5 4 4.3.2 9.3-3.2 12-4.2 3.4-10.3 5.3-7.2 12 .8 1.7 3.9 2.9 3.7 5.8-.2 3.6 1 7.7-3.2 10.1-13.2-14.8-15.6-21-8.4-34.2l.7-.8ZM383 431.6c.4-4.4-.9-6.8-5-5.3-5.2 1.9-7-.6-7.8-5-.7-4 0-7.6 3.6-10 4.3-3 7 0 10 2.4 12.4 10.2 13.3 14.9 3.7 21.3-3.4 2.3-4.4.3-4.5-3.4ZM418.2 399c-14.3-8.6-17-17.5-8-29 8.2 7.8 16.7 15 8.4 28.2-.2.7-.3.8-.4.8ZM385.6 459c-7.3.5-8.7 9.5-16 9-3.5-2.4-5-7.2-2-9.3 7-4.8 15-7.8 22.7-11.7 2.1 6.8-.8 9.2-4.7 12ZM369 387.6a5 5 0 0 1 1.8-2.8c5.9-1.9 9.7-.7 10.2 5.7.2 4-1.1 8.5-5.6 8.5-6.5 0-5.5-6.1-6.4-11.4ZM401.3 420.3c2.2-3.3 3.6-6.7 7.4-4.7 2.7 1.4 2.7 4.5 1.6 6.8-2.1 4.4-2 10.4-8.7 12.6-4.4-4.4-2.3-9.1-.3-14.7ZM386.3 374c4.5 1 9.3 1.7 11.7 7.5-1.9 2.8-4 6-6.2 9.8l-.1.7c-11.7-2.2-4.2-10.6-5.4-17.2v-.8ZM360.5 428.2c7.6-1.1 9.5 2.4 8 8.1-.8 3.7-4.1 7-7.4 5.2-5.4-3-5.3-8.1-.6-13.3ZM391.7 392c4.2.8 6.7 3 6.2 7.6-.3 3.3 0 6.9-3.3 8.8-1.1.7-3.6.8-4.5 0-3.1-2.4-2-5.9-1.2-9 .6-2 1.4-4 2.5-6.7l.3-.7ZM398 366c-3.9-7.8-2.2-12.5 6.4-14 2.7 7.3 2.7 12.6-6.5 14ZM398 473c-1.5 3.6-3 6.3-6.7 4.3a5.9 5.9 0 0 1-2.9-7.4c.8-2.3 2.5-5 5-4.9 4.6 0 4.8 3.7 4.5 8ZM420 346c-5.5-1-3.7-5-3.6-8 .1-3.6 2-6.4 6-7 2-.2 4.1.3 5 2.5 1.4 3.2 0 5.8-2 8a44.6 44.6 0 0 1-5.5 4.5ZM379.3 363c-3.2 1.3-6.3 2-9.3-2 .6-5 3.1-9.3 6.7-14 5.3 4.3 2.6 9.5 2.6 15v1ZM415 450.5c-1 4.3-1.4 8.3-6.9 9.5-4.6-6.8-.5-12.3 1.7-18 6.4.6 4.8 4.7 5.2 8.5Z"/></g>`,
  variant59: (components, colors) => `<path d="M572.8 193.4c27-2.9 53.2-.9 79.4-2.1 10.2-.5 11-8 11.9-15.1 2.6-20 7-37.9 19.4-55.8 12.8-18.7 28.5-35 40.5-54 3.6-5.7 9.3-5.5 14.1-7.6 15-6.6 27-20.9 46-17.5 5.2.9 7.5-7.6 13.6-8.6a211 211 0 0 1 50.3-2.5c8.4.6 16.8-1 25.8.9 26 5.5 46.4 21.8 69.8 31.7 24 10 28.7 32.8 42.1 49.7 6.2 7.7 10.3 17.2 15.6 25.6 2 3.1 3.3 6.5 2.4 9.7-3.4 12.7 1.5 25.2.3 37.8-.5 6-.2 11.9 5 16.4 2.2 2 4.2 5.7 2.7 8-8.4 13.4-6 29.6-12.4 43.4-1.3 2.6-3.5 5.4-3.4 8 .3 18.3-12.7 29.5-22.3 42.3-6.3 8.3-14.3 15.4-18 25.6-2.6 6.7-10 8-15.3 10.7-19.4 9.9-35.4 25.8-58.4 29.3-10.6 1.7-21.1.2-19.7 10.5 4.6 34.1-24.5 108.6-24.5 108.7-3.5 5.8-13.4 2.8-11.9-3.8 8.5-37.2 2-53.4-.4-65.7a72.9 72.9 0 0 0-29-46.3 19.5 19.5 0 0 1-6-7c-5.4-10.9-13.7-15.7-25.5-20.9-14.6-6.4-28-15.2-39.7-26-14.9-14.2-18.6-.9-30-19.5-18.7-30.6-62-.8-62.6 3.4-2.8 22.7-46-27.4-76 18.2-4.5 6.8-9.4 11-17.5 13.3a28 28 0 0 0-18.6 20.1c-3 12.2-9.2 17.8-21.4 16.2-7.3-.9-12 3-14.2 8.4a28.2 28.2 0 0 1-18.7 17.6 18.5 18.5 0 0 0-9.1 6.7c-9.4 14.2-26.5 18.9-37.5 31.1-3.9 4.4-10 4.3-15.6 4.1-9.8-.3-13 3.2-12.6 13.7.4 11.2 5 24.5-4.7 30-1.7 31.2 1.9 59.8-5.9 88-6.8-.5-6.9-6-7.4-9.5-3.2-19.7-12.8-37.2-19.5-55.7a35.5 35.5 0 0 0-19.8-22c-9.6-3.9-17-9-13.5-22 2.2-8.5-7.7-15.8-18.4-13.4-9.7 2.2-17-.7-25-5.4-11.3-6.5-24.5-8.7-36-14.4-10.5-5.2-19.9-13.9-28.2-22.6-14-14.6-28.2-29.5-39.3-46.3a73.2 73.2 0 0 1-10.3-36.1c-.7-20-6-40.5-.5-60.3 5-18.3 8.3-36.9 11.4-55.6.6-2.9 2.3-5.5 4.8-7a33 33 0 0 0 14.6-17.4c8.2-21.5 28-30.1 44.4-42.7 7.9-6 14.6-13.2 23.2-18.7 7.9-5 12.7-11.5 24.3-8 6.6 2 14.7-3.7 23.6-3.8 22.2-.3 42.3 13.4 64.7 7.9 10.3-2.6 17.8 5.1 26.1 8.3 23.2 8.8 46.7 17.3 57.7 44 6.4 15.3 21.4 25.5 33.2 37.3 2.3 2.3 5.5 3.5 8.2 1.8 20.8-13.3 45.5-8 67.8-14.5 2-.4 3.9-.6 5.9-.6Z" fill="#000"/>`,
  variant58: (components, colors) => `<path d="M905.4 472.7c1.9 45.5 12 86.6 43.7 120.1 12.9 13.6 11.3 19.9-3.8 30.7-6.3 4.6-13.6 6.7-20.4 9.8 3 20.4-2.3 24.6-33.3 26.7-4.5 9.7.3 19.2 1.2 28.7 2 23.2 2.9 47 12.3 68.7a213 213 0 0 0 41.4 63.5c8.7 9 6.2 17.7-6.3 19.8a84.4 84.4 0 0 1-42-1.7c8 14 5.7 17.4-10.5 21.3-32 7.7-51.6-9.5-69-33.5-.3 7.7 2 13.6 4.4 19.4 2.6 6.1.5 11.6-5 12.1-20 2.2-41 8-58-8.8a35.6 35.6 0 0 1-11.2-27.2c.1-6.3 2.7-9.3 7.5-13 37.7-29.7 61-66.8 63.3-116.6 2-42.3-3.5-83.7-7-125.6-3-37.3-4.7-74.7 2.4-112.9 6.9-36.6 2-73.3-20.6-107.4-20-30-45.7-51-75.8-67.7a107 107 0 0 0-56.8-12.2c-16.8.8-29.6 14.6-38.9 28.4-22.7 33.7-43.7 68.5-66.3 102.3-21.3 32-43.4 63.7-65.7 95.1a1014.3 1014.3 0 0 0-43.6 67.4c-1.3 2.2-2 5.3-4 6.4-22.2 13.2-15 34.8-13 52.8 2.3 20.4 3.9 40.6 4.3 61 .2 10.8-2.7 21.3-10.7 27.7-14.3 11.4-14.5 25-12 41.1 4 25.5 5.9 51.7-9.8 74.2-16.3 23.5-38 39.6-69.2 36.4-11.8-1.2-14.3-6.1-9.3-17 3.7-8 11-14.7 11.2-24.1l-3.7-3c-4 4.9-7.2 10.6-12 14.4-19.8 16.3-61.6 16-82 .2-6.3-5-5.6-11.6 2.5-15.9 10-5.3 18.4-12 23.4-22.5-.8-.7-1.3-1.5-2-1.7-7.3-1.5-17-1.1-19.4-9.3-2.3-8 6-12.5 11.4-17 30.3-25.1 33.7-58 27.8-93.7-4.6-27.4-20.8-50.9-25-78.5-5-32-4.5-62.7 14.8-90.6 2.1-3 4.9-6 4.5-11.2a96.9 96.9 0 0 1-25.8-17.2c-8.8-8.5-7.7-13.1 3.1-18 8.4-4.2 17.2-7.3 26.3-9.6 5-1.2 10.7-3 12.5-11.3-22.3 2.4-43.6 2-64.3-14.2 21.3-6.5 38-15.4 53.9-26 35.8-24 64.8-54.9 90-89.3 29.6-40.3 56.8-82.6 94.5-116.2A268.8 268.8 0 0 1 568 128.7c38.3-11.5 77.5-15.8 115-1.3 35.2 13.7 72.2 26.4 96.7 58.4 4.8 6.4 9.4 13.1 12.7 20.3a91 91 0 0 0 35.8 41.5c32.9 20.5 60.5 46.8 71 85 8.3 30 12.1 61.5 9 93.2-1.4 15.2-3.9 30.4-2.9 47Z" fill="#000"/>`,
  variant57: (components, colors) => `<path d="M372 289.7a220.2 220.2 0 0 1 53.4-51.7c-8-10-17.8-17.2-21.8-29-2.9-8.8-5.6-17.4-3-26.1 2.9-9.7-1.4-12.6-9.5-15.6-15.9-6-33.7-5-48.7-14-12.7-7.7-25.8-14.5-38.6-22-3.7-2-7.4-5-5.8-10.1 1.6-5 6.3-4 9.8-3.7 22.2 2.7 45 2 66 12.3 9.6 4.8 20.7 6.5 31.2 9.6 6-7 8.9-15 12.5-22.7 16.8-36 47-51.5 84.6-55.6 4.3-.4 8.6-.4 12.8 0 14.2.9 25.7-2.4 38.3-11.3 34-24.1 71.8-25.1 110.2-9.3a81.2 81.2 0 0 1 33.5 22c4.7 5.7 3.7 14.3 12.1 19.6 9.1-9.3 18.8-18.9 28.2-28.7a37.8 37.8 0 0 1 19-12.3c5.3-1.1 10.5-.2 14 4 4.2 4.7 1.6 9.6-1.3 14a318.8 318.8 0 0 1-36.9 43.7c-6 6.3-9 11.5-4 21 16.7 32.2 10.6 62.2-13.2 90.3 10.8 7.3 21 14.6 31.4 21.4 45.7 30 99 54.8 115.3 108.2 9.7 31.6 12.1 64.4.2 96.4-7.7 20.7-17.6 52.4-9.5 70.6 8.4 19 23 34.4 34.7 51.5a125 125 0 0 1 23 77.4c-1.1 25.5-8.5 50-29.6 68a51.5 51.5 0 0 0-8.8 69.7c4.4 6 1.6 8.8-4 9.6-8.4 1-16.1-.9-21.7-8-13.7-17.2-18.9-37.7-2.6-63.4 12-19.1 29.2-34.8 35.4-58 7.6-29.1-3.5-52.3-18.4-75.3-9.8-15.2-32.6-36.3-35.6-55.2-4-25 .8-49.4 1-55.5 1.8-62.4-9.6-89.7-60.8-116.4-27-14-65.5 2.9-112-15.4a270.5 270.5 0 0 1-78.2-51c-5.8 13-30.7 46.6-51.4 65.3a337.6 337.6 0 0 1-70.7 49.2 132.6 132.6 0 0 0-68.2 81.7c-5.5 18.3-6 37.6-4.5 56.7.4 5.6 1.4 10.8-6.4 15.9-2.4-15.1-6.8-28.1-12.2-40.7-8.2-19.2-18.6-36.8-39.2-45.3a10 10 0 0 1-6.7-10c.3-12.3-1.2-24.5 1.6-36.9 5.3-23.1 10-46.4 19.8-68.2 10.1-22.7 21-45 35.3-66.7ZM310.7 816.3c-12.1-28.6-5.1-51.7 25.3-67 4.6-2.2 9-4.8 13.1-7.7 21.7-15.9 18.8-44.6-5.5-57-4.3-2.2-8.2-4.7-10.3-11.1 9.7-6 18.6-13.2 24.9-24 5.1-9.2 10.7-6.7 16 2.8 7.6 13.5 1 28.7 6.4 42.4 2.8 7 4 14.8 5 22.4 4.1 27.8-10 45.4-33.7 56.3a48 48 0 0 0-22.2 23.5c-5.7 10.8-3 16.3 9 19.8 7.6 2.2 15.6 3 20.6 10.8 3.6 5.7 4.5 11 1.7 16.8-3.2 6.7-9.4 9.6-16.3 11-2.4.5-4-.8-5-3-2-5.6 5.4-6.2 5.5-12.7-10-8-26.6-8.8-34.5-23.3Z" fill="#000"/>`,
  variant56: (components, colors) => `<path d="M312.7 272.6c3.8-10.5 11.7-7.8 18.6-6.8 16 2.3 31.4 3.5 47.8.4 18.7-3.5 31.6-13.7 43.2-26.4 19.8-21.5 38.8-44 63.8-59.6 45.7-28.6 94.5-40 148.3-27.4 22.8 5.3 44.4 13.9 66.9 19.5 24 6 49.7 11 69.8-11.7 12.4-13.9 16.5-31 19-48.8.6-4.5-1-10.1 5-11.9 4.8-1.4 9.2.8 13 3.8 16.5 13.2 33.7 25.9 40 47.9 1.4 4.5 3.8 8.6 7 12 24.8 26.3 18.7 53.8 2 80.5-6.4 10.4-12 21.3-25.6 29.7 11.1-2 19.6-9.2 34.9-28.5 9-11.4 10.8-26.8 21.4-38.7a52.8 52.8 0 0 1 9.9 49.3c-3.3 12.6-.2 24.3-.7 36.4 0 1.2.1 3.1.9 3.6 14.6 9.6 6.2 22 3.4 33-2.4 9.5-2 18.6-1.9 28a63 63 0 0 1-23.8 51c-11 9.6-18.3 23.5-24.9 37.1-5 10.5-7.6 22.3-17.8 34.1-4.5-38-5.5-75.3-48.1-93.3 15.8-6.2 29.5.4 42.7-6-8.4-5.8-17.6-2.4-25.2-7.2-7.3-4.5-13.5-9.4-16.6-16.8a25.5 25.5 0 0 0-19.1-16.7c-8.3-2-16.3-4.9-23.9-8.7-24.7-12.3-50.6-8.5-76.2-4.6-27.8 4.2-55.2 1.1-82.7-1.6-30.1-3-113-33.4-153.2 85-9 26.6-9 54.5-10.2 82a32.2 32.2 0 0 1-7.6 21.4 102 102 0 0 0-23.7 44.4c-1.1 3.8-2 9.2-7.4 9-6.6 0-5.2-6.1-6.4-10.5-8.3-28-16.2-56.7-42.5-74.4a27 27 0 0 1-12.8-23.5c0-13.7-7.3-24-14.4-34.6-4.6-6.8-10.6-13.7-5.3-23 .4-.6.8-2 .4-2.4-9.7-9.6-3.3-23.7-9.5-34.2-4.7-8.1-9-15.7.1-23.9 2.4-2-1-6.7 2.5-10.2 14-5.3 24.3 15.6 42.1 6.3-16-5.9-23.5-18-31.6-29.5-7.6-11-4-21.5 9.3-24l-1-9.5Z" fill="#000"/>`,
  variant55: (components, colors) => `<path d="M653 303.5a178 178 0 0 0-130 3.8c-20 8-40.4 15-57.8 28.5-21.5 16.8-35.9 39.1-49.2 62.3-13 22.8-19.8 47.8-26.9 72.7-6.3 22-2.6 11.8-1.2 33.7 1.1 18.5 1 36.4-4.1 54.3-1.2 4-3.3 6.7-7.8 8.7-9.4-14.5-10.7-32-17.9-47.2-6.8-14.6-14.3-29.1-27.7-37.1-19.3-11.4-21-28.5-20.7-47 .4-33.2 0-66.6 9-98.8 3.7-13.7 12-26 17.5-39.2 13.3-32 36.5-55.7 62.7-77 15.2-12.2 20-12.1 36.5-2.5 5.1-5 2-9.9-1.5-13-7.6-6.8-5.4-12.6.5-18.3 8.6-8.5 16.2-19.3 31.4-14.4 4 1.2 7.6-3.2 11.3-5 18.1-8.8 36.3-18.5 57.3-5 7.3-20.4 23.6-24.8 41.8-27.3 30.6-4 61.3-3.3 92-2.7 12.6.3 17.4 5.8 17.7 18.3.2 4.6 0 9.2 0 15.6 10-4 13.9-11.6 16-19 3.4-13.2 10-19 24.4-18.3 13.1.7 26.1 3.5 38.5 8.1 23.8 8.7 49.5 12.5 71 27.4a43 43 0 0 1 15.6 19.2c7.7 17.4 21.7 33.2 13.8 54.9 7.9-9.8 3.7-20.5 3.8-31.6 11 2.8 10.4 12.4 12.7 19.1a37.8 37.8 0 0 1 1 20.2c-4.5 18 4.7 32.4 10.7 47.9 5 12.5 3.6 25.9.4 38.8-9.7 39.1-25.5 76-44.2 111.6-3 6-8.1 10.7-9.3 17.8-.4 2.4-2 4.7-5.5 3.9-3-.8-5-2.8-4.3-5.5 9.2-33-11.7-59.8-19.2-89.3a176 176 0 0 1-6.7-52.9c.5-9.1-3-12.7-12.4-13.5-40-3.5-76.2 19.4-114 5.8-8-2.9-16.1-5.1-25.1-8Z" fill="#000"/>`,
  variant54: (components, colors) => `<path d="M304 281.5a44 44 0 0 1 14.7-13.4c9.7-6 18.3-13.6 25.5-22.5 8.4-10.5 21.6-16.2 34.5-20.7 9.5-3.2 15.2-7 17.2-18.7 2.5-14.7 17.7-19.1 30-22.4 38.7-10.2 72.9-28.8 105.8-51a343.3 343.3 0 0 1 88-43.2c24.8-7.8 49.2-11 74.2-8.6 31.5 3 61.8 12.5 81.3 39.2 21.4 29.3 28.9 63 19.7 99-2.2 8.6-4.9 17.1-7.6 26.8 11 9.5 25 16 35.7 27 11.7 12 21.6 24.6 26.6 40.7 1.2 4 3.5 8.6 2.6 12.3-4.7 18.6 8.7 35.7 9.9 53.6 2.4 36.4-21.4 94.6-23.7 95.7-1-5.7-10.2-2.7-7.6-12 6.6-23.5-6.8-58-9.6-74.4a58.4 58.4 0 0 0-21.2-37.3c-91.2-76.2-90.1-76.3-187.6-43.4-31 10.5-57.3 30.9-85 47.8-6.9 4.1-12.5 9.7-20.6 12.5-16.9 5.7-22.6 2.9-24.4-15l-.9-5c-9.6-.7-15.3 5.7-21.2 10.8-28.1 24.5-48 52.6-40.9 92.9a33 33 0 0 1-4.7 20.9c-14.5 26.4-18.3 55.3-20 84.6-.6 9-4 14.5-13 16-10 1.8-10.8-5.5-13.5-12.6-7.8-20.4-10.6-42.7-25.2-60.4-12-14.6-25-24.4-44.8-15.7-10.2 4.4-14.9-2.9-20-9.1-15.7-19.6-19.7-42.8-20.6-67-1.7-45 11-85.3 39.6-120.4 1.8-2.3 4-4.3 6.8-7Z" fill="#000"/>`,
  variant53: (components, colors) => `<path d="M401.3 246.7c8.1-5.9 18.5-6.8 20.8-19.3 1.3-7.2 9.5.4 14.5-1.3-8.3-22.8-3.5-31.4 17.3-31.1 11.8-21 14.1-22 30.3-10.7 5.3-8.2 2.6-17.4 3-26 .6-8.9 0-18 1-26.7.8-5.4 3.5-11 10-12.1 6-1 10 2.1 13.9 6.8 7.3 9 18.6 14 23.4 29.2 8-24.7-7.1-49.2 14.3-67.2l32.8 25c3.6-7.3 1.2-15 1.7-22.1.4-6.8 0-13.7.4-20.5.2-4.3 1.2-9 6-10.3 4-1.1 5.5 3.1 8 5.4 15 14 29.5 28.6 39.4 47.7V86c-.2-5.1 1-10.2 3.2-14.8 4-8 8.6-9.6 15.7-3.2 13 11.9 24.8 24.5 29.3 42.2.7 3.8 3.2 6.9 6.8 8.4 3.7-14.4-2.2-26.8-6.2-39.4-3.3-10.5-4.7-20.4 2.6-30.3 5.1-6.9 10-7.3 13.7-.4 9 16.6 31.4 17 40 33.7 20.7 1.5 29.8 16.7 38.6 32.3 3 5.2 4.5 11.2 4 17.2-.6 8.2 2 15.8 5.1 23.6 3-10.1 12.8-17.8 6.3-31.7 10.1 3.2 14.7 7.6 16.7 14.2 2.7 9 10.2 15.7 12 25.2a7 7 0 0 0 4.1 4.5c31.4 9 36.5 35 40.3 62 3.4 24.4-7.1 45.8-14 68-1.3 4.4-3 8.7-5.4 16 7-4.4 12.3-6.6 16.2-10.4 7-6.9 12-4.3 16.6 2.4 7.6 11.3 5 24 3.4 36-1 8.1 17.1 49.6-14.4 89.5-8.9 11.2-19 17-25.8 28-2.8 4.6-7.8 2.2-9.7-2.6-1.9-4.7-4.2-9.8-4.2-14.7.5-37-15.6-66-43.3-89.4-1-.8-2.7-1.4-2.9-2.4-3.5-19-18.4-14.1-31-15.6-18.4-2.1-37-5.2-50.1-20.6-3.3-3.8-7-4-11.2-4.8-23.3-4.2-46.4 27.3-62.4 9.4C616.8 301 599 300.1 579 303c-23.2 3.2-41.8 16.8-60.8 28.3-19.1 11.6-104 41.6-114.4 124.4a62 62 0 0 0 4 31c4.3 10.5 4.7 21.6 8.5 32 4.3 11.7.2 23.2-6.7 32.6-6 8.4-10 17.7-14.8 26.6-2.2 4.4-4.5 9.3-9.6 8.8-6-.6-7.5-6-8-11.5-2-24.2-6.5-47.8-20.2-68.7-4.1-6.3-7.6-13.4-12.9-18.7-11.4-11.5-13.9-26-15.3-40.8-3.5-36.1 7.2-69 19.6-102.6 13-35 35-64.5 53-97.6Z" fill="#000"/>`,
  variant52: (components, colors) => `<path d="M717.4 288.7c-32.8-.4-59.2 42.4-81.9 43 12-34.2-8-19.1-14.2-18.5-13 1.3-16.1-17-27.8-21.2-20-7-72 25.4-91.6 60.4-13 23.2-17.1 36.6-34.5 57.6a185 185 0 0 1-27 26.3c-5.5 4.5-11.6 8.3-19.5 13.9 13.5 2.5 11.2 9.3 6 15.2a42.2 42.2 0 0 1-23.5 14c-11 2.3-18 8.3-19.2 20.5-1.7 16.5-3.3 33 0 49.5 1 5 2.3 11-2 15.5-4.3 1-6-1.3-6.3-4.6-2.7-25-13.1-46.7-28-66.9-12.4-17-25.6-22.1-45.5-14.7-1.8.7-4 0-6.6 0-1-12 .8-22.2 9.6-30.7 10-9.8 10.2-17.7 1.8-29-2.8-3.7-5.6-7.2-6.9-12-3.9-14.4 1-20.5 15.8-19.3 2 .2 4.2 0 9 0-10.3-5.7-19.7-8.3-26.8-14.7-2.5-2.3-6.3-3.5-5-7.8 1.3-4.4 5.2-5.2 9.2-5.2 10.2-.1 20.5.2 30.7-.4 6.7-.4 12-5.8 6-10.8-17.7-15-25-37.4-41-53.2 6-10.6 15.7-13.3 30.1-7.7 13 5 25.7 10.6 40.7 16.8-5.6-13-14.9-21.2-18.6-32.4-1.6-4.7-5.8-9.6-2.1-14.3 3.6-4.5 9.3-2.6 14.4-1.6 13.3 2.6 27 2.6 40.3-.1-10.4-13.7-20.6-26.1-23.1-42.7-.8-5-1.8-10-1.9-15.2-.3-20 1.2-21 21.2-14-9.2-15.8-17.8-31-11-49.2 1.7-4.2 1.8-9.7 8-10.2 6-.4 5.5 5.3 7.7 8.5 3.7 5.5 8.7 10 14.4 13.1 4.4-3 1.8-5.7 1-8.3-1.6-4.9-3.1-9.7-2.9-15 .4-7.7-.3-17 6.4-21 6.4-3.7 13.5 2.3 19.5 6.3 11 7.3 24 11.5 37.2 12.2 36.6 1.6 72.3 10.3 109 11.3 23 .7 43.5 10.5 63.6 20.5 3.8 2 7.3 4.4 12 2.6-2-7.6-10.1-10-13.5-16.8 5.4-7.1 11.7-7.5 19-3.7 5.3 2.8 10.7 5.8 17 5 10.2-1.6 18 2 24.5 9.8 10.7 12.8 26 18.7 40.7 24.7 36.5 14.8 63.2 37.6 68.8 79.2.6 4.2 1.4 9 8.3 7.3 3.1-.8 3.2 3 4.4 5.2 6.7 12.6 10.2 26.1 12 40.2 1.4 10.4-2.8 21.3 8.5 30.5 6.4 5.2 17.5 39.6 15.7 60-1.8 22-10.9 42.5-31 87-16.1 14-3.3-32.4-1.4-44.8 3.7-25.4-6-46.3-20.1-65.7-7-9.5-17-16.4-22.8-27.2-2.9-5.3-17.7-20.4-26.2-19-13.9 2.4-60.1-13.3-51.5-23 16.2-18 9.4-15.2 1-15.2Z" fill="#000"/>`,
  variant51: (components, colors) => `<path d="M411.2 302c10.3 9.5 20.8 17.4 27.7 29 12 20-3.7 57-22.3 70.1a645.4 645.4 0 0 0-31.4 23.7c-7.5 6-13 5.4-19.7-1.6a231.2 231.2 0 0 1-44.3-69.2 416 416 0 0 1-28.4-84.1 56.9 56.9 0 0 1 .1-27.8c3.7-12.4 10.8-15.7 22.1-9.7 35 18.6 67.4 40.8 96.2 69.5ZM793.3 286.7c-2.2 7.5-4.7 13.9-5.8 20.5-4.1 24.7-12 30.7-34.2 21a164.5 164.5 0 0 1-51.9-33.4c-18.4-18.4-16.3-21.8-3.7-45.4 16-30 42.1-51.6 65.2-75.8 12-12.5 24-25.1 38.5-34.8 5.7-3.7 12.8-9.8 19.7-5.3 7.6 4.9 6.6 13.6 5.1 22a612 612 0 0 1-19.4 84c-4.8 15-11.7 30-13.5 47.2ZM572.4 197.1a740.6 740.6 0 0 1 28.5-99.7c.7-2 .7-4.6 2-5.9 5.9-5.8 7.8-17 17.7-16.8 10.1.2 10.9 11 14 17.9 12 27.3 15.8 57 21.2 86 4.6 24.9 9.9 49.8 11.1 75.4.6 12-2.6 18.7-16 20.6-16.3 2.4-31.7 9.3-48.6 9.2-10.6 0-21-2.7-30.3-7.8-12.5-6.6-15.5-16.4-12.8-28.6 3.7-16.6 8.5-32.9 13.2-50.3ZM442.4 255c-5.3-41.5-15-81.4-12.9-122.6.3-5.6 0-11.7 6.8-13.6 6-1.8 11.6-.7 16.2 4.4 18.4 21 35.4 43.3 50.7 66.7 11.6 17.7 23.4 35.3 33.2 54.2 11.2 21.6 10.3 35.5-6 52a75.4 75.4 0 0 1-44.6 22c-28 3.8-32.4-10.6-37.6-32.2-2.4-9.6-3.8-20-5.8-31ZM367.3 485.3c-.3 6.9 1 12.8-1.7 18.5-15.3-9-27.2-22.9-46.2-20.4-2.5.3-5.6-.3-7.5.9-12.7 7.9-20.2-.1-26.7-8.9a370 370 0 0 1-50.2-87.8c-2.5-6.5-5.4-14 .5-19s13.2-2.2 20.3.5a332.7 332.7 0 0 1 78 44.6c10.8 8 21.9 16 31.2 25.6a24.8 24.8 0 0 1 6 25c-2 6.5-4 13-3.7 21ZM873.4 357c-5.2 11.8-12.9 20.9-20.1 30.2-7 9-15 9.2-23 2-13.3-12-23.2-26.9-30.5-43.1-4.2-9.3-2.7-19.6 5.4-25.8 25.4-19.3 46.4-43.5 72-62.5 12.5-9.3 24.7-19.2 38.7-26.3 4.1-2.1 8.6-4.5 13-.4 4.3 3.9 3.2 8.7 1.2 13-12 25-24 50.2-36.4 75.2-6.2 12.5-13.2 24.7-20.3 37.7Z" fill="#000"/>`,
  variant50: (components, colors) => `<g fill="#000"><path d="M890.2 299.7c7.5 37-1.8 77.7-15 112.3-7.4 19.3-20.2 42-31.3 54.3-9.2-2.8-14-14.4-18.3-19.8A116.1 116.1 0 0 0 756 404c-36.6-8.2-72.7-3.6-109.1-.4-31.8 2.8-63.7 5-95.6 5.8-15.6.3-31.1 5.4-47 1-1.9-.5-5.2 1-6.8 2.6-17.2 17.8-39 30-56.8 47.2-18.9 18-25.2 41-26.4 65.6-.7 16-4.4 31-7.7 46.4-2.7 13-13 12.7-21.9 12.4-9.8-.3-6.7-9.5-8.4-15.6-8.6-29.5-11.9-61.4-37.6-83-3.9-3.3-8.2-7.7-12.7-8.1-12.5-1.3-13.5-9-13.5-18.7 0-24.7-26-41.5-24.2-66 3.6-47 41.8-98.4 72.9-135.2a130 130 0 0 1 61.2-40.9 540 540 0 0 1 87-22.7c43.5-6.3 87.4-12.7 131.6-4.6a160 160 0 0 0 35.6 3c35.4-1.6 68 8.2 100 21.9 8.9 3.8 18 24.6 27 27.8"/><path d="M404.2 295c10.3 9.5 20.8 17.4 27.7 29 12 20-3.7 57-22.3 70.1a645.4 645.4 0 0 0-31.4 23.7c-7.5 6-13 5.4-19.7-1.6a231.2 231.2 0 0 1-44.3-69.2 416 416 0 0 1-28.4-84.1 56.9 56.9 0 0 1 .1-27.8c3.7-12.4 10.8-15.7 22.1-9.7 35 18.6 67.4 40.8 96.2 69.5ZM786.3 279.7c-2.2 7.5-4.7 13.9-5.8 20.5-4.1 24.7-12 30.7-34.2 21a164.5 164.5 0 0 1-51.9-33.4c-18.4-18.4-16.3-21.8-3.7-45.4 16-30 42.1-51.6 65.2-75.8 12-12.5 24-25.1 38.5-34.8 5.7-3.7 12.8-9.8 19.7-5.3 7.6 4.9 6.6 13.6 5.1 22a612 612 0 0 1-19.4 84c-4.8 15-11.7 30-13.5 47.2ZM565.4 190.1a740.6 740.6 0 0 1 28.5-99.7c.7-2 .7-4.6 2-5.9 5.9-5.8 7.8-17 17.7-16.8 10.1.2 10.9 11 14 17.9 12 27.3 15.8 57 21.2 86 4.6 24.9 9.9 49.8 11.1 75.4.6 12-2.6 18.7-16 20.6-16.3 2.4-31.7 9.3-48.6 9.2-10.6 0-21-2.7-30.3-7.8-12.5-6.6-15.5-16.4-12.8-28.6 3.7-16.6 8.5-32.9 13.2-50.3ZM435.4 248c-5.3-41.5-15-81.4-12.9-122.6.3-5.6 0-11.7 6.8-13.6 6-1.8 11.6-.7 16.2 4.4 18.4 21 35.4 43.3 50.7 66.7 11.6 17.7 23.4 35.3 33.2 54.2 11.2 21.6 10.3 35.5-6 52a75.4 75.4 0 0 1-44.6 22c-28 3.8-32.4-10.6-37.6-32.2-2.4-9.6-3.8-20-5.8-31ZM360.3 478.3c-.3 6.9 1 12.8-1.7 18.5-15.3-9-27.2-22.9-46.2-20.4-2.5.3-5.6-.3-7.5.9-12.7 7.9-20.2-.1-26.7-8.9a370 370 0 0 1-50.2-87.8c-2.5-6.5-5.4-14 .5-19s13.2-2.2 20.3.5a332.7 332.7 0 0 1 78 44.6c10.8 8 21.9 16 31.2 25.6a24.8 24.8 0 0 1 6 25c-2 6.5-4 13-3.7 21ZM866.4 350c-5.2 11.8-12.9 20.9-20.1 30.2-7 9-15 9.2-23 2-13.3-12-23.2-26.9-30.5-43.1-4.2-9.3-2.7-19.6 5.4-25.8 25.4-19.3 46.4-43.5 72-62.5 12.5-9.3 24.7-19.2 38.7-26.3 4.1-2.1 8.6-4.5 13-.4 4.3 3.9 3.2 8.7 1.2 13-12 25-24 50.2-36.4 75.2-6.2 12.5-13.2 24.7-20.3 37.7Z"/></g>`,
  variant49: (components, colors) => `<path d="M838 289.5c.2 17.7 1 25.4 1 42 7-16.5 7-24.5 5-41.7-2-16.7-2-33.7-10-49.8 27.7 2.1 54.1 30 56.2 56.6 2.8 37.8-1.8 77.8-15 112.3-7.4 19.3-20.2 42-31.3 54.4-9.2-2.8-14-14.4-18.3-19.8A116.1 116.1 0 0 0 756 401c-36.6-8.2-72.7-3.6-109.1-.4-31.8 2.8-63.7 5-95.6 5.8-15.6.3-31.1 5.4-47 1-1.9-.5-5.2 1-6.8 2.6-17.2 17.8-39 30-56.8 47.2-18.9 18-25.2 41-26.4 65.6-.7 16-4.4 31-7.7 46.4-2.7 13-13 12.7-21.9 12.4-9.8-.3-6.7-9.5-8.4-15.6-8.6-29.5-11.9-61.4-37.6-83-3.9-3.3-8.2-7.7-12.7-8.1-12.5-1.3-13.5-9-13.5-18.7 0-24.7-2-49.5-.2-74 3.6-47 17.8-90.4 48.9-127.2a130 130 0 0 1 61.2-40.9 540 540 0 0 1 87-22.7c43.5-6.3 87.4-12.7 131.6-4.6a160 160 0 0 0 35.6 3c35.4-1.6 68 8.2 100 21.9 8.9 3.8 17.7 8.9 27 10.8 22.3 4.5 25.6 22.4 30 39.5 2.2 8.6 2.7 17.6 4.3 27.5Z" fill="#000"/>`,
  variant48: (components, colors) => `<g fill="#000"><path fill-rule="evenodd" clip-rule="evenodd" d="M761.5 244c-8-3-16.2-6-23.2-12a1333.5 1333.5 0 0 1-21.2-8.2c-6-2.3-12-4.8-18-7.4-17.7-7.6-35.3-15.1-55.2-15.5-1.9 0-3.8.2-5.8.5-4.2.6-8.5 1.2-12.8-1.3 16.8-14.3 18-53.8-.6-63 10.7-29.5-2-54.6-32.8-60.8-23.2-4.7-36.2-20.3-46.6-38.8-10.6-19-29.3-27.2-49.7-20.1-3.5 1.2-7 2.7-10.5 4.3-8.4 3.7-17 7.4-25.9 6.7-10.4-.7-19.7.7-28 5.2A112.4 112.4 0 0 1 365 48.2c-3.2-.4-6.1.9-9 2.1l-2 .8c-20 8-24.5 27.7-28.2 44.5l-.2 1c-4.3 19.1-14.7 32.3-26.8 45.9-14.6 16.5-25 35.4-19 58A95 95 0 0 0 289 221a90 90 0 0 1 10.2 24.5l1.2 5.2c1.9 7.8 3.6 15.2 1.9 23.6-4.5 22.5 3.6 41.4 23.7 51.7 10.2 5.2 7.6 12 5.2 18.4l-.7 1.8c-2.6 7.2-5.6 14.2-8.6 21.3a257 257 0 0 0-12.8 34.7l-3.9 13.5c-4.4 14.6-8.8 29.4-7.7 45.8.8 12.6 2 14.7 14.2 14a39 39 0 0 1 36.6 18.5c10.9 15.6 14.8 33.2 18.8 50.7 1 4.6 2 9.2 3.2 13.7 1.5 6 4.4 11 9.7 8.2 7-3.7 14-4 21-4.3l6.2-.3c6.4-.5 10.1-4.2 11-10.5.5-5 1.8-9.2 7.8-10 6.6-.7 9.8-5.2 13.2-9.9a105.5 105.5 0 0 1 15-16c7.7-7 15.4-14 19.1-24.3.2-.4 1-.6 1.7-.7.7-.2 1.4-.3 1.8-.6 8.4-5.2 17.5-8.9 26.7-12.5 11-4.5 22-8.9 31.7-16 6.3-4.6 14-6.9 21.7-6.6 11.8.4 19.9-9.5 17.5-21.4-.2-1-.7-2-1.1-3-1.1-2.4-2.2-4.8.5-7.5l2.4.3a4 4 0 0 1 2 1.5c7 14.4 19.3 18 33.9 16.9 6.2-.5 12.5-.6 18.7-.7 9-.2 18-.4 27-1.6 20-2.7 39.7 1 59.3 5.3 2.2-12 1.5-23.5-5.9-35.2 7.3 3.5 9.8 8.9 11.7 13.7a23.4 23.4 0 0 0 14.7 14.6c11.5 4 22.2 9.5 33 15.1 15.4 8 32.4 9.8 49.6 11.5l14.6 1.6c1.3 3.1 2 6.6 2.9 10 1.8 8.3 3.7 16.6 13.2 21 13-10 16.3-25 19.5-38.8l2.2-9c7-25.8 3.2-53.2-4-79.7-2.6-10-7.5-18.7-12.4-27.4-3.3-6-6.7-12-9.3-18.4-4.5-10.7-12-19.8-19.5-28.8a242 242 0 0 1-10.4-13c-4.7-6.5-12.2-11.6-19.8-16.7-4.6-3.1-9.2-6.3-13.3-9.8a70.3 70.3 0 0 0-22.4-11.4Zm-141-79.8c0-2 0-3.7-.4-5.4l-.4-1.7c-.2-.6-.3-.8-.2-1 .4-.5.8-1 1.4-1.4 6.4 5.4 7.2 11.7 2.4 20.1-3-3.5-2.9-7.2-2.8-10.6Z"/><path d="M356.3 732c-4-5.9-7.3-10.4-13.4-13.8-12.2-6.8-13-21.8-20.2-32.5-2-2.9 1.1-6 4.5-8 12-7 24.7-12.7 33.2-25 4.5-6.4 13-3.3 14.9 5.3 2 10 3.3 20.1 3.8 30.3.7 19.3 3.8 38.6.3 58.7-10.2-1-18.9-3.3-23-15Z"/></g>`,
  variant47: (components, colors) => `<path d="M398.6 487.3c3.2 10.4-1 20-3.5 29.9-4.2 17-8.7 34-10.2 53.5-7-4.8-6-10.2-7-14.8-5.3-25.5-12.6-50-31.3-69.2-14-14.2-28.6-13.3-40.4 3.6a130.1 130.1 0 0 0-21.9 101.2 235 235 0 0 0 15.6 57.2c5.3 11.6 9.4 26.3 25.1 28.7 15.7 2.3 33.5-12.5 37.8-31.3 1.2-5 1-11 8.2-10.3 8.4.8 6 7.7 5.7 12.8-1.5 25-.6 50 .6 75 1.8 40.9-15.1 72.6-49.3 91.9-25 14-63.2 11.3-83.3-13-3-3.5-4.9-6.7-3.8-11.3 16.5-6.4 24-14.2 38.7-41.2-18.5 19.8-37.6 31.5-61.4 34.5-14 1.8-26-3-38-9-4-2-7.3-5.7-6-11.4 1.2-5.5 5.6-3.8 9-4 21.1-1 37.3-12.2 51.8-26.8 6.3-6.4 4.6-14.6 5.7-25.5-14 12.8-26.1 23.5-40.6 30.3-24.9 11.8-50.3 19.2-77.3 6.8a41.6 41.6 0 0 1-13-9.7c-8-8.4-7-13.3 3.7-18.3-15.9-8.3-31.5-17-44.2-30-5.6-5.7-11.2-12.2-8.7-21 2.6-8.8 11-8.2 18.3-10 36.4-8.4 67-26.8 90.5-57.4 29.2-38 47.3-82 61.6-127A879.4 879.4 0 0 0 260.4 348c4.4-26.7 11.9-52.9 18.8-79 7.4-28.3 15.2-56.4 23.9-84.2a210 210 0 0 1 74.2-105.7c38.2-29 81.7-48 128.8-54.9 21.8-3.1 44.7 0 66.1 7.2 32.7 10.9 63.8 25 88.3 51.2 16.8 18 27.8 38.5 28.6 64.1.3 9.4-5.3 10.5-12 10.2-7.6-.4-15.2-2-22.9.5 15.3 1.1 29.6 6.4 44.5 9 32 5.2 60.2 19.3 86.2 38.7 29 21.8 56 45.6 74.6 78.2 8.6 15 11.8 31.6 17.7 47.3 7.1 19 9.3 39.8 8.7 60-1 29.3-7.4 56.8-27.5 79.8-8.4 9.6-27.7 18-35.6 39-1.6 4.3-4-35-3.2-42.1 3.9-32-2.7-31.6-23.6-53.2-15.6-16-35.3-25.7-54.3-36.8-22-12.8-46.2-19.7-68.4-31.6-11.7-6.4-19.3-17-26.8-27.3-25.5-34.7-30-32.3-39-37.6 27.2 36.7 16.3 32.7 29 53.7 4.9 8 2.5 13.6-6.7 13.5-17.5-.2-34 6.5-51.2 8-8.7.6-14.7-1.1-20.3-8.4-16.6-21.6-22.3-23.8-39.3-45.2-1.8-2.2 9 29.7 22.8 56.5 5.2 10 2.8 15.6-7.8 18.8-19 5.9-37 14.4-53.8 25.5-6 4-9.5 3.5-13.6-1.2-12-13.5-20.6-28.8-34.3-41.3 6.3 13.4 8.8 29 16 42 8.7 15.7 8 21-4.9 33.6-8.4 8.1-16 17.2-23.6 26-7.8 9-11.4 9-18.4-.4-7-9.3-13.6-19-19.4-29.3-.2-.3 11.2 37.3 16.6 54.7Z" fill="#000"/>`,
  variant46: (components, colors) => `<path d="M202 925.6c-22 4.7-38.8 1.3-53.3-10.7 1.7-6.4 7.8-8.5 12.3-12.2 4-3.4 10-4.7 13.5-12.9-15 9.2-28.4 16.5-43.2 20.8-28.5 8.3-56.1 9-81-10.6a49.6 49.6 0 0 1-8.8-9.2c-6.4-8.5-4.9-13.4 5.3-17.1 12.6-4.6 26-6.1 38.6-11.9 35.2-15.8 52.7-43.6 61.7-79.2 15.8-62.2 15.8-126.1 22-189.5 5.6-58.3 4.2-117 15.3-175.2 13.3-70 38-134.6 78.2-192.6a331.1 331.1 0 0 1 124.8-109.6 243.8 243.8 0 0 1 138.1-25c37.3 4 70.8 16.4 101.1 37.8 11.6 8.2 20.4 4 30.7-2 25.9-15.6 52.7-26.6 84.1-17 14.3 4.3 25.5 11.8 28.9 26 4.4 18.4 6.2 37.4-12.4 50.9-1.6 1.1-2.7 3-5.3 5.6 18.5 3.2 34 10.2 48.6 19.4 26.3 16.8 40.6 42 51.9 70 16.3 40.7 17.9 75.2 14.4 116.8-2 24-14.7 56.2-22.8 79.5-1.4 4-4 6.2-8.6 6.4-.8-1.1-2.3-2.3-2.2-3 5.2-23-11-30.4-27-38.6a109.1 109.1 0 0 1-56.5-62.3c-.7-1.8-2.6-3.2-3.8-4.7-7.8.8-9.3 8.9-14.6 11.7-20 10.6-39.7 19.5-64 10.3-12.1-4.7-24.8-7.6-35.6-15.3-7.1-5-10 1.3-13 5.5a80.5 80.5 0 0 1-42.6 30.6c-25.2 7.5-45.7-2.3-65.5-15.9l-11.1-7.3c-5.4 8-6.8 16.8-9.5 25-11.7 34.4-39.2 55.5-76.6 51-8.2-.9-12 1.1-14 8.5-4 15-15.8 19-29.2 20.3-4.8.7-9.5-1.2-12.4-5a89.1 89.1 0 0 0-21.9-17.5c-24-14.6-38.4-2.6-49.4 17.2-17.1 31-16.5 64.7-12.4 99 2.6 22.2 11 41.3 23.2 59.5 17.2 25.8 40.2 22.9 61.4 11.8 5.1-2.6 7-8 8.7-13.5 1.4-4.5 4.7-8.7 10-8.7 6.5 0 7 6.3 7.6 10.4 3.9 28 13.6 55.3 11.9 84.4-1 17 3.2 33.6.8 51.5C394 822.2 377 848 358 872.8a186.7 186.7 0 0 1-82.1 60.4C261 939 245 943.5 228.6 940c-3.8-.8-8.8-.6-10.2-6.1-1.5-5.8 2.2-8.7 6.2-11.3 3.5-2.3 7.2-4.1 9.6-8.4-10.7 3.8-19.6 11.2-32.2 11.4Z" fill="#000"/><path d="M419 185.5c-7.7 1.6-12.2 6.8-16.5 13-8 11.7-5.4 24.7-5.3 37.2.2 13.5 7.3 23.2 19.2 29.3 3.1 1.6 8 1 7.8 7.5-4.9 1.4-10.7 1.6-14.2-1.4-12.1-10.4-20.8-4.2-29.6 4.5-3.3 3.3-6.8 6.4-10.2 9.5-27.8 25.8-54.2 52.6-68.2 89-3.7 9.8-.2 15.2 7.6 19.2 4.2-1.6 3.8-5 4.9-7.7a209.8 209.8 0 0 1 34.9-58.7c2.7-3.3 5.9-6.2 9.5-3.3 4.3 3.3.8 6.6-2 9.4-13.5 14.4-22 32-31.5 49.1-4.1 7.5-2.9 15.8-2 23.8.4 4 3.7 7.2 7.7 7.4 3.7.4 4.6-2.8 5.6-5.8a271.5 271.5 0 0 1 38.5-74 283.6 283.6 0 0 1 112.8-94c14.3-6.7 30.5-9.6 43.4-20.1-19.7-14.9-19.7-14.9-41.6-10-17.2 3.6-34.6 6.1-51 12.8 19.3-25 50.4-18.5 76-27-2.3-5.6-6.2-6.5-10-7-19.7-2.8-39.4-5.6-59.2-8-8.7-1-17 .6-26.6 5.3ZM612.9 208.6c21.6 4.7 44.3.4 65.7 6.7 12.4 3.7 25 3.3 37.4 4 8.8.5 17.7-1.9 19.3-13-7.2-7.4-20.6 3-25.8-10.8 7.8-1.4 14.7-1.6 21-4 24.4-9.2 40-25.3 31-53.3-5.6-17.5-32.7-28.4-55-23.4-37.6 8.3-65.4 32.2-94 56.1l7 14.6c14.6-4.8 27.3-13.5 41.4-18.9 13.9-5.3 26.9-15.9 44.6-11.5-3 6.3-8.3 8-12.7 9.3-17.6 5.4-33.9 13.6-50.7 20.7-11.7 4.9-24 9.2-29.2 23.5ZM567.9 211.8c10.3-2 20.8-2.3 30.2-8.7 5.6-3.7 11.3-7 10.6-14-.8-8.2-7-13-14.8-13.5-19.6-1.5-39 .1-57.8 6.7-7.4 2.6-13 6.4-10.9 15.7 2.2 9.1 8.1 13.7 17.3 13.9 7.7.2 15.4 0 25.4-.1ZM813.2 282.7c2.3.6 3.4 4 9.2 2.4-9-27.4-39.3-29.4-57-48.5 24.4 2.5 40.6 16.8 58.8 27.7-4.3-24-26.4-30.3-42.8-39.6-21.8-12.5-26.2-15.6-57.5 3.5a357.8 357.8 0 0 1 89.3 54.5Z" fill="#fff"/>`,
  variant45: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M770 271.4c-5.3-2.4-10.5-5-15.8-7.5-6.7-2-13.1-4.1-19.6-6.3a258.1 258.1 0 0 0-41.8-11.3c5.3-26.5-2.3-45.6-29.5-53.5-4-1.2-4.8-3.8-5.2-7.7-3.1-35.4-32.7-54-65-40-8.9 3.9-14.4 3-20-3.2-18-19.8-40.6-30.6-66.2-37.7-36.2-10-70.5-8.4-103.7 9.4a261.7 261.7 0 0 0-81.2 68.5 237.5 237.5 0 0 0-39.9 72c-13 38.9-25.7 77.9-32.6 118.9l-3.7 22.4c-6.3 39.4-12.7 78.9-27.2 116.7l-.5 1.4c-11 29-22 57.5-43.7 80.6-14.4 15.2-27.7 14.7-42.2-.4-4.1-4.2-7-9.2-10-14.4-3.4-6-7-12.1-12.7-18-22 25.2-22 53.5-16 83.8-5-2.4-6.9 0-9 3l-1 1.2c-12 14.8-5.2 62.7 5 78 22.2 32.8 54.1 43.9 91.8 45.4 14 .6 27.4-.6 39-8 4.1-2.7 8.6-4.6 13-6.5 8.1-3.5 16.2-7 22-14.5-10.4 23.5-25 41.8-50 51.5-6 2.4-12.3 3-18.4 3.5-6 .6-11.9 1.1-17.6 3.3-8.8 3.3-12 8.5-8 16.5a115 115 0 0 0 46.4 51.8c22 12.5 46 16.9 70.6 7.3 1.3 2.3.5 4.2-.3 6.2-.8 1.8-1.6 3.7-.9 6.2 20.4 1.6 41.3 1.6 61.6-2 14.3-2.5 67.8-39.1 67.6-57-.2-21.9-4.6-42.7-9-63.3-5.5-26.9-11.1-53.5-7.4-82.1.8-6-.8-36.5-6.5-39.6-5-2.6-18.1 15.1-24.7 24l-3.2 4.2c-30.9 36.5-118-55.1-78.3-165 14.4-39.6 61.7-49.6 83-12 9.2 16.2 5 33 .6 49.8l-.4 1.8c-9 35.2-6.2 61.4 36.1 78.7l2.8 1c4.3 1.5 8.7 3.1 11.4 8.6 9 18 11 35.1-1 52.5-.6.9-1.4 1.7-2.1 2.4-2.2 2.3-4.4 4.5-3 8.4l.9.6c.5.4 1 .8 1.4.7 22.2-6 34.5-22.7 42.1-42.5 6.4-16.6.2-31.8-11.4-44.5-6.3-7-12.5-14-17-22.2-9.4-17.7-1.9-35.8 17.2-41.7 1.9-.7 3.7-1.6 5.5-2.5l3.7-1.7a88.7 88.7 0 0 0 24-16.9c3.4-3 7-6 10.6-8.9 21.3-16 37.6-35.4 40.8-62.9 2-17.3 5.2-34.4 9.4-51.3a22 22 0 0 1 1.2 7.5c-.4 16.5 2 19.8 18.5 20.4 11.7.5 22.8-2.6 34.2-5.8 5-1.4 10-2.8 15.1-4 1 .6 1.5 1.8 2.1 3.2 1 2.6 2.3 5.4 6.4 4.8 5.3-.7 10.6-.6 16-.5 7.7.3 15.6.5 23.4-2.1 3.4-22.1 2.8-43.5 2-67-.5-18.5-1-38.2.2-60.7 7.2 11.2 17.8 53.4 18.3 64 3.2 66.4 11 67 16.5 67.5l2 .3c9.3 2.8 22 5 34.8 7.4 13.5 2.4 27.3 5 37.9 8l4-38.8 3.6-.3c.9 3.6 2 7.1 3.1 10.7 2.8 9 5.6 17.9 5.5 27.6-.2 10 2.7 17.4 15.8 20.7a203 203 0 0 0 6-41c.5-6.2 1-12.5 1.7-18.8a40.5 40.5 0 0 1 6.9 22.6l.2 6.2c.4 12 .9 23.8-1.9 35.6-1.8 8 3.8 12.5 9.1 16.8h.1c3.6 3 5.6.6 7.7-1.6l1.6-1.6c-2.6 16.3 6.7 27 15.9 37.5l6.3 7.4c4.3 5.5 12.8 1 14.9-4 2-5 4.8-9.4 7.7-13.7a99 99 0 0 0 6.2-10.5c12.2-25 15.7-52.2 16.2-79.4a128 128 0 0 0-7.8-44.8c-11-31-33.4-53.6-56.8-75.4-16-15-35.5-24-55.4-33.4Zm-406.2 72c.2-1 .4-2 .3-2.8 3.9-34.8 22-59.6 46.8-80 8.9-7.2 19.5-13.2 32.4-12.2 7.8.6 14 3 18.1 10.6-39.2 22.3-68.7 54.6-94 91.3-4.5-1.5-4-4.2-3.6-7Z" fill="#000"/><path d="M671.8 256c9.6-6.7 16.7-15.4 14-27.5-3-14.1-11-25-26.7-27.1-7.5-1-12.2-3.8-10.8-12.3 2.7-17.5-7.6-27-20.7-35.8-13.5-9-25.7-5-36.7 3-8.2 6-13.5 5.7-21-.7-18.2-15.2-34.3-14-50 3.6a32.1 32.1 0 0 1-19 11.8c-10.4 1.8-15 9.2-18.5 18.6-5.2 14.2-1.2 29.4-6.5 43.7-3 8.1-4.3 18.1 9 21 3.2.7 3 4.3 3.4 7.4 3.8 26.2 16 33.3 40.5 24a21 21 0 0 1 12.4-1.5c11.8 2.5 24 7.1 34.7-4 1.5-1.6 5.7-1 8.6-.5 15.2 2.4 28 0 35.5-17 18.5 10.8 33.7-1.3 51.8-6.7Z" fill="#fff"/>`,
  variant44: (components, colors) => `<g fill="#000"><path d="M323 464.2c.3-46.6 9.3-82.5 30.6-125.4a377 377 0 0 1 108-133.4c25.1-19.3 50.6-37.8 79.5-52.1 27.1-13.5 56.4-19.9 86.8-23.8 53-6.8 104.3.6 155.3 7.7 26 3.6 51.5 10.3 76 19.7 7.6 3 13.8 7.7 19.4 12.9 7.5 6.9-2.2 12.3-3.5 18.4-2.4 12.2-6 24.2-7.8 36.8 8.2-13 18-25.1 27.5-37.4 6.9-9 15-8.7 25.4-5.6 9.7 3 12.3 8 11.2 16.4-2.8 21-13 40.3-19.7 60.3-10.3 30.5-23.5 60.4-34.5 90.7-3 8.4-9 15.2-12.3 23.4-2.5 6.3-9.8 6.9-16.2 4-55-24.7-114.2-40.1-173.6-54.6-49.8-12-81.2-20.9-134-13.9-62 8.3-111.6 44.7-144.8 77.8-30.4 30.5-49 74.3-48 92 .5 7.1-25.3-7.6-25.3-13.9ZM369 517.5c-3.9-14.3 10.8-14.1 13.7-23.6 4.8 5.3 7.8 10.3 4 13.8a40.2 40.2 0 0 0-12.8 24.3c-5.9-4.4-4-9.4-5-14.5Z"/><path d="M360.4 477.5c11.2 4.8 12.5 14.6 3 27.5-7.4-7.6-3.2-16.7-3.6-26 .3-1.3.6-1.5.6-1.5ZM386.5 474.9c-2 6.6-1.8 13.5-8.3 18-8.4-8.1-2-15.5 1-21.8 1.6-3.3 6-1.4 7.3 3.8ZM370.8 419.1c-.7 7.3-.5 14.8-8 19-6.6-12.3-5.2-17.7 6-20.3 1 0 1.6.9 2 1.3ZM360 477.8c-6.2-10.2-6-19.6 3-30.6 5.8 11.8-.8 19.9-2.4 29.4-.2 1-.5 1-.6 1.2ZM405.4 414.7c-5.3 4.6-9 2.7-9-2.6-.1-4 0-10.3 5.9-11 5.6-.7 4.8 4.4 4.7 8-.2 2-.7 3.8-1.6 5.6ZM380 439.5c13.4 6.8 2 13 1 22.3-6.5-8.9-4.7-15.4-1-22.3ZM405.5 427c13.4 6.7 2 12.9 1.1 22.2-6.6-8.9-4.8-15.4-1.1-22.3ZM415.5 388.5c4.3-4.8 6.3-1.6 7.3 1.7 1.7 5.5-.1 9.8-5.9 12.5-3.2-4.3-.7-9-1.4-14.2ZM428 411.4c-2.9-6.6-3.6-12 4.4-15.6 3 7 7 13.2-4.4 15.6Z"/></g>`,
  variant43: (components, colors) => `<path d="M906.2 370.6c6 27.1 12 53.2 10.8 80.4-1.2 29 5 57.4 8.2 86.1 3.8 33 13 66.4 2 99.7-6.2 18.6-18.2 33-37.9 46.3V624c-3.7 40.6-8 79.4-51.3 100.5-8.2-12.8-4-25.7-4.1-37.4-.6-46.9-9.8-93-10.5-139.8-.4-21.5 3.2-42.4 8-63.1.1-.9.6-1.6.8-2.4 2.3-12 2.4-20.8-11.5-29a260.2 260.2 0 0 1-90.9-90c-50.7 35.8-106 49.9-166.4 37-15.4 30.1-38.6 52.4-62 74.8a654.1 654.1 0 0 1-83.8 66.4c-5.5 3.7-11.3 8.5-12.2 15.8-1 8.3-6.4 10.9-13.2 10.6-7.2-.2-12.5-3.5-14.7-11.5-4.6-16.4-10.3-32.4-15-48.7-3.9-13-13-21.6-22.8-29.7-11.4-9.5-33.5-4.9-44.4 9a91 91 0 0 0-17.7 45.6 172.3 172.3 0 0 0 29.6 123.4c21.5 30.5 43 20.4 59.5-4 3.8-5.4 6.6-11.5 12.8-15.5 7 5.3 7 12.7 7.2 19.6.8 18.3-.6 36.6 2.2 54.9 1.3 8 2 17.7-11 18.9-20.7 1.8-26.1-1-28.2-16-.6-4-.5-8.3-.7-12.8-.7.8-1.6 1.4-1.8 2-4.8 23-15.6 27.4-43.4 16.8-7.2-2.7-13.8-6.6-20.8-9.8-6.5-3-7.3-8.8-8-15-.6-5.7 1.4-11.7-1.7-18.2-3.3 5.7.9 14.1-7 16.5-7.8 2.4-12.9-3.5-18.3-7.3a70 70 0 0 1-20.9-25.2c-20.2-37-35.5-75.6-33.6-118.5 1.4-32.8 11-63 34.5-87.9 15.1-16 25.5-36 29.8-57.6C271.9 328.5 314.3 284 375 253.6c37.8-18.9 78.5-32.4 113.6-56.2 26.6-18.1 54.2-33.8 84.7-43C624.2 139.4 674.5 138 725 160c39.5 17.1 62 46.7 75.7 85.1 2.2 6.2 5.7 9.3 11 11 49 16.4 72.2 55.6 89 100.5 1.5 4.4 3.4 8.7 5.4 14Z" fill="#000"/>`,
  variant42: (components, colors) => `<g fill="#000"><path d="M669.9 194.7c53.8 12.1 86.3 87.2 29.6 145.9 3 4 7.2 3.1 10.3 1.3 25.7-15.6 47.5-34.3 53.4-66.1 4.3-23.3-3.7-42.6-18.3-59.7-13.8-16.2-30.8-29-46.3-43.4-4-3.7-8.7-6.8-10-13.8 10.2-.3 15 7.8 20.8 12.8 18.9 16.1 39.6 29.8 53.2 52 17.5 28.8 12 76.9-13.6 101.3-17.2 16.6-35.7 29.7-61.7 27.8-11.2-.8-17.5 11-27.8 14.3-8.4 2.8-16.2 4-26.8 2 11.8-6.7 23.6-8.3 33.3-15A202 202 0 0 0 704 320c28-32.6 19.6-95.1-28.8-114-17.8-7-37.8-11.3-50.6-27.8a55.2 55.2 0 0 1-3.7-5.2c-.6-1-.7-2.2-1.7-6.3 17 11.6 31.7 23.2 50.8 28ZM362 359.5c5-13.5 8.2-26.7 16-41.6-14.4 9.6-28.5 18.4-32.1 30.7-3.8 12.8-13.5 20.9-17.6 33a87.2 87.2 0 0 0-2.1 55c-12.3-16.2-13.7-33.7-6.3-53-7.2 5.7-7.9 5.8-7.7 13 .3 11-4.3 21.7-1.4 32.8.6 2.7-.9 5.3-3.4 6.3-3.6 1.5-5.8-.8-7.2-3.5a25.8 25.8 0 0 1-2.8-8.4 80.4 80.4 0 0 1 25.8-72.1c10.3-10 20.8-19.8 31-30 6.4-6.3 14-9.6 23-8 3.5.5 5.3-.4 7.6-2.9 26-28.4 59.8-39.6 99-44.2-7.4 9.8-16.7 11.6-25.2 13.4-32.8 7-58.8 23.6-77.1 51.9-6.4 9.7-9.7 20.7-13 31.6-2.3 8-5.6 15.7-10 22.8-5.1-10.8.1-18.2 3.5-26.8Z"/><path d="M770 360.4c-22 15.3-47.1 19.8-65.8 11.6 6.3-5.3 13.8-4.8 20.2-5 31.3-1.4 47.6-21.2 62.2-45.7 11.9-20 12.7-40.6 10-62.3-1.7-12.8-10.3-22.3-16.3-32.8-7.3-12.8-16.1-24.8-24.2-37.2-1.8-2.8-4.3-5.5-2-9.7.9.1 2.5 0 3 .6 15 21.4 33.7 40.5 43.1 65.5a98 98 0 0 1-5.3 83.3 114 114 0 0 1-24.9 31.7ZM832 379.2c18.8.4 27.3 7 30.8 24.8 5.6 29.2-5 53-25.7 73-2 1.9-4.3 4.4-9.5 1.9 17.7-28 27.4-56-9.6-78.1 11.5-10.3 19.5-2.5 27.7 4.3.2-12.2-.8-13.9-11.5-16.7-6-1.6-11.3-2.8-2.2-9.2ZM588.8 225c17.3 11 37 14.7 53.8 25 18.4 11.2 26.4 28 20.6 49a81.4 81.4 0 0 1-34.2 48.7 33 33 0 0 1-5.7 2.9c-.6.2-1.5-.3-3-.5.4-7.2 6.7-11.2 10.8-14.6 12-10.2 17.6-23.6 22.5-37.6 5.9-16.8-.3-31-15.5-39.6-21.4-12-45.2-19-65.3-33.6-15.7-11.5-23.8-34.7-14-53.6 0 25.9 8.7 43.3 30 53.8Z"/><path d="M757.3 378.5c31.4-13.6 45.6-39.9 57.6-68.9 13.2-31.6 3-61-5.3-90.7-2-7-2.3-7-1.4-15.8 9.1 8 10.1 19.2 13.4 28.5 18 52 5.1 99.7-32.6 139.3a57 57 0 0 1-43.4 18.4c-4.2 0-8.5.4-11-5.8l22.7-5Z"/><path d="M852.1 269.5c11.3 50.6-5.7 91.2-40.4 125.7a37.9 37.9 0 0 1-23.6 11.5c-4.7.4-8.5.3-9.8-5.8 5.1-7 14.6-3.7 21.2-9.2a128.1 128.1 0 0 0 46.1-82.1c3.9-23-3.4-43.6-8.3-65-1.2-5.1-4.1-10-2.4-15.8 8.7 12.1 14.6 26 17.2 40.7ZM397.2 446c9-20.1 19.3-38 36-51.3 4.3-3.4 8.1-8 13.7-2.8-45.4 44-64.5 96.4-51 162-17.3-17.7-14.8-75.8 1.3-108ZM597.1 321.6c17-28.8 3.9-44.6-19.3-61.2-14.4-10.4-32.5-14.4-46.5-25.8-12-9.8-17-22.7-18.4-38.2 6.2.5 7.3 4.3 8 7.3 4.7 20 19.1 29.6 36.5 37.5 15.2 7 31 13.1 42.8 26.6 13.8 15.9 16.1 37 4.5 53.9-2.1 3-2.5 3-7.6-.1Z"/><path d="M451.8 397.9c14.6-9.9 26.6-22.1 43-28-13 19-34.1 29.3-47.7 48-14.2 19.6-13.4 44-25.3 63.9-.8-31.5 9-59.2 30-84ZM846.7 368.8c3.3-9.8 9.1-9.8 14.8-4.3 17.5 17 27.4 42.9 6.4 69-2.7-.9-2.4-3.3-2-5.1 4.2-20.2 2.6-38.2-17.4-50-3.3-2-4.2-5-1.8-9.6Z"/><path d="M471.2 406.9c15.7-14.8 32.6-26 52.9-30.1 11.2-2.3 22-8.1 35.3-7.3-3.6 9.5-11.1 10-17.1 10.9-35.6 5-62 22.7-79.3 54.3-1.8 3.1-2.4 7.4-7.4 9.4-.3-14.8 6.6-26 15.6-37.2ZM380.4 545.6c0 4.5 2.6 8.4-1.4 11.5-17.4-29.5-21-109.6 11.7-125.4-20 36.4-19 74.4-10.3 114ZM503 285.7c-22-1.1-37.1 12.2-55.4 24.3 13.3-30.6 69.2-42.1 87.5-20.5-11.2 2.1-20.5-6-32-3.8Z"/></g>`,
  variant41: (components, colors) => `<path d="M286.1 399.8c9.9-14.7 13-31.3 21.2-46a328.8 328.8 0 0 1 57-72.4c26.3-26 54.7-49.7 88-66 45.4-22 93.8-33.6 144.2-30.8 32 1.9 63 10.8 92.8 24.6 29.7 13.7 102.5 9 155.6 113.1C906 442.4 866.2 503.8 873 565.1c6 52.4 27 99.3 32 151.8 5.3 56.9 20.2 141.3 1.7 200.3-4.3 13.8-13.9 17.3-24.3 17.5-22.9.5-44.5 8-66.7 10-25 2.1-49.3 8.8-74.6 9.7-18 .7-29-7.3-36.5-20.3a118.6 118.6 0 0 1-16.7-63c.2-9-.8-13.6-12-10.4-17 4.8-34.6 3.5-52 1-3.8-.6-9 .7-9.6-6.9a37 37 0 0 1 21-5.5c50.8-.5 93.5-20.1 126.8-57.8 22.6-25.5 41.4-55.1 49-88.2 6-26.4 7.5-54.5 10-82 4.6-49.4-3.5-99.5 9.3-149.7-19.8-3-37.6-12.5-56.4-19.4a175 175 0 0 1-41.2-21.9c-11.4-8-21-10.8-34.8-6.3-41.8 13.8-84.4 12.6-127 3.2-31-6.9-61.6-14.8-91.8-22.1-18.3 58.3-44 112-86.3 156.7-4 4.2-8.1 9.6-15.1 7-6-2.2-6.8-8-8-13.6-5-24.2-13.8-46-34.3-62-10.4-8-20.5-12.5-32.7-6.2a33 33 0 0 0-17.8 27.4c-3.5 33.1-3 66.3 0 99.4 1.4 14.4 5 28.8 12 41.4 12.7 23 45.4 23.3 62.7 1.6 4-5.1 6.3-12.3 13.5-14.2 19 10.5 10.1 29.5 13.6 44.3 6.7 28.5 8.2 57.9 13.6 86.7 7.6 40.8 12.7 82.1 18.7 123.2 3.9 26.8-4.6 33-31.3 35.1-28.5 2.2-54.6 11.5-81.5 18.6-20.5 5.4-40.8 11.4-61 17.2a24 24 0 0 1-21-3.4c-1.2 2-2.7 3.2-3 4.6-1.3 7-4.8 11-12.3 9.8-7.8-1.2-11.3-6.7-10-13.8 2.4-11.8.1-24.2 3-35.5 7-25.9 5.9-52.3 6.3-78.3.6-30.9 5.9-61 8.6-91.5 2.1-24 4-48.3 7.5-72.2C231.4 641 234.1 594 246 548c10.1-39.4 17.8-79.5 29.6-118.5 3-9.7 6.8-19.1 10.6-29.6Z" fill="#000"/>`,
  variant40: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M344.5 231.5c-11.9 1.6-20.1 8.2-25.8 19.7l-2.7 3c-1.8 1.9-3.4 3.6-4.2 5.7-7 18.3-8.2 38-8.7 56.9-.2 6.1 2.8 12 5.8 18 3.7 7.2 7.6 14.7 6.2 23.5-.2 1.5 2 3.7 3.5 5.1 2.8 2.8 3.5 5.7 1.9 9.2-8 17.1-8.6 35.6-9.2 53.8l-.2 5-.1 3.5c-.6 13.1-1.3 28.6 14.4 35.2 22.4 9.5 35.3 26.6 44.8 47.8 7.5 16.8 9.7 34.7 10.7 52.8 16.2-.6 23.1-6.3 24.4-22.9a144 144 0 0 1 12.3-42.7l1.9-4.6c21-52.7 58-94.1 95-135.5L529 349c3.1-3.6 6.4-6.4 12.1-3.8a1843.6 1843.6 0 0 0 62.2 26.5c9.2 4 18.4 8 28 9.6l8.8 1.6c15 2.6 30.2 5.2 44.9 8.4 24.4 5.3 49 9.4 73.7 13.4l20 3.4c13.8 2.3 28 6.2 38.7 17.2A56.3 56.3 0 0 1 830 481c-1.7 5.7 2 9.2 6.1 13l3.3 3.2c3.8-17.5 10-22.4 21.6-25.7 8.6-2.5 16.8-6.2 25-9.8 8.6-4 17.3-7.8 26.5-10.3 5.8-1.8 10.7-6 13.2-11.6 2.6-6 6.8-11 11-16 5.3-6 10.5-12.3 13-20.9l2.3-7c5.3-16.6 10.3-32.1-1.8-48.7-1.6-2-2.6-4.4-3-7-1.6-21-15.8-32.2-33-39.5a75.7 75.7 0 0 1-8.6-4.5c-8.9-5.3-18-10.5-28.8-2.4-7.6-13.4-8.7-24.6 6-33 3.9-2.2 6-7 6.8-12 .7-4.4 1.1-9 1.5-13.4 1.2-11.5 2.3-23 7.6-33.7 1.9-3.8 1-8.3.2-12.7l-.6-3.5c-.8-5.6-4.7-9.5-8.2-13.2-3.1-3.2-6-6.1-6.3-9.7-2.3-25.1-16.2-36.7-39-41-.2 0-.4-.3-.6-.4-.2-.1-.3-.3-.5-.3-19.3-10.7-38.2-12.3-56.8 1.8-3.4 2.5-7.3 3-12 2.4-10.6-1.2-22.7 1-27 10.3a137.5 137.5 0 0 1-24.3 35.1c-5.1 5.6-9 7.7-16 6.6-13-2-34.6-1.3-48.2-.8-5 .1-9 .3-11 .2-3.6-6.5-2.7-14.2-1.8-21.3 4.6-36.6-17.1-62.8-53.7-64.4-3-.2-5.8-.8-8.6-1.8a65.8 65.8 0 0 0-57 8.8l-3.1 2c-12.7 8-26 16.4-33.4 31.7-1.8 3.7-4.3 7-6.7 10.2-4.9 6.6-9.8 13.3-9.7 23.6 0 2.7-.2 5.4-.4 8.1-.4 5.1-.8 10.4.4 16 1.5 7-.3 14.2-9.3 18.6-8.4 4.2-16.3 9.5-24 14.9l-10 6.7a74.8 74.8 0 0 0-40.8-10c-1.7 0-3.4-.4-5-1-11.6-4.8-21.6-2.7-29.8 7a16.7 16.7 0 0 1-11 5.9ZM684 226c-.6-7.1-1.2-14-6-19.7-3.7-7.1-8.8-12-14-17-2.6-2.4-5.2-4.9-7.7-7.7 21.2-1 36.5 29.5 29.8 57.7-1.3-4.4-1.7-8.9-2.1-13.3Z" fill="#000"/>`,
  variant39: (components, colors) => `<path d="M461.8 533c2.5-18.5-.2-36 .9-53.5 1-16 4.6-31.2 15-43.9 2-2 2.6-5 1.8-7.6-6.3-3.4-10 1.8-14 5-20.6 15.8-25 39.2-26.3 62.5-1.7 28.2-14.6 51.8-25.3 76.6-12.4 28.7-18.1 58.4-11.2 89.5a163.6 163.6 0 0 0 31.4 70.1c4.6 5.6 12.6 7.8 14.9 17.2-11.3 4.3-20.3-1.3-29-6.9a128.1 128.1 0 0 1-45-52.4c-14-28.4-25-57.8-22.2-90.6.9-9.9 3.7-19.2 6.6-28.4 8.2-26.3 1.5-50.7-10-74-7.2-14.6-32.4-14-41 .6-12.4 21.3-11 44.4-5.7 66.9 4.6 19.4 17 35.7 26 53.3 25 48.5 54 96.3 52.9 153.3a125.1 125.1 0 0 1-29 77.4 47.8 47.8 0 0 1-27.6 17.4c-9.4 2-18.6 3.3-24.3-6.8-31.2 15.7-55.7 20.3-61 4.2-15.5 5.5-31.7 6.2-47.7 7.4-5 .4-10.8.4-13-5.7-2.1-5.7 1.2-9.3 5.2-13.1 24.6-23.4 39.4-51 41-75.8a90 90 0 0 1-34.4 9c-6.9.2-13.6-2.3-18.6-7-3.8-3.4-4.7-7.2-1.6-12.4a341 341 0 0 0 20.4-36.5c6.7-14.6 7.2-29.8 7.2-44.8 0-18.8-4-37.3-11.7-54.4-12.3-27.5-11.2-56-4.8-84 5-22 10.2-44.5 24.3-63.7 29.5-40.1 64.3-70 118.2-65.5.8 0 1.5-.7 3.3-1.5-2.6-26 1.8-51.9 6.6-77.8a258 258 0 0 1 22.7-64.5c20-41.6 50.7-74.1 87.7-100.8a241.7 241.7 0 0 1 90.3-39.2c21.7-4.8 43.3-8 65.7-7.8 85.8.7 157 33.3 215.7 95.4 32 33.8 51 73.9 62 118.1 6.5 26 13.4 51.8 13.7 79 1.6 119.4-3.5 176-6.7 221.6-3.3 48.5-9.8 90.6-47.8 123-3.9 3.2-8.5 5.5-13 8-5.3 3.3-6.1-1-7-4.8-26.2 21.5-56.9 26.2-69.4 9.6 24.8-3.5 36.6-23 52.4-38.8 29-29 36.7-58.6 38.6-85.6 3.9-56.6-20-61.2-24-96.7-2-16.8 7.9-47.9 8.9-64.7 3.2-53.3-32.5-76.7-74-105.8-19.1-13.4-68.7-64-77.7-100-3.1-12.5-24 94.5-81.4 106.7-29 6.1-49.4 32.2-66.3 57.7-6.1 9.2-8.2 18.8-8.4 28.8-.3 15.4-1.3 30.7-6 45.4a75 75 0 0 1-20.8 30c-30.3 29.2-39.6 65.2-35 105.7a54.8 54.8 0 0 0 12.6 26.2c3.4 4.5 7.5 9.9 3 14.8-4.5 5-10.4 1-15.4-1-29.8-12-36.1-50-32.2-78.7 3.8-28 18.3-50.8 32.7-73.8 2.3-3.6 4.4-7.3 6.8-12Z" fill="#000"/>`,
  variant38: (components, colors) => `<path d="M255 299.7c11-28 26-52.4 44-75.1a51 51 0 0 1 9-8.7c3-2.5 7.3-5.4 4.2-10.6-5.5-9.3-1.9-17.1 4.6-24.5-3.5-6-7.2-11.7-10-17.7-5.9-12.2.1-24.3 13.4-27.3 17.5-4 34.5-3.6 50 7 2.8 2 6.1 2.9 10 4.6 3.3-9.8 6-19 9.7-28 6.2-15.3 20-18 30.9-6.1 2.5 2.8 4.7 4.1 8.3 4.5 15.6 1.6 15.5 1.7 19.9 16.6 16.1-4.2 32.3-9 48.6-12.6 37-7.9 74.2-13.2 112.3-8.2a397 397 0 0 1 93.7 22.6c55.7 21.9 105.4 52.6 144.9 98.3 32.3 37.4 64.6 74.9 96.2 113 8.7 10.4 15.4 23 7.8 37.6-5 9.7-14 14.5-23.4 18.3-41.9 17.4-82.8 10.5-124.1-3.7-27-9.3-51-24.8-77.7-34.3-3.9-1.4-7.5-4-12.2-3-4 7.9-.9 16.9-6.5 25.3-12.2 18.1-30.6 17.3-47.8 17.7-27.6.6-55.2-2.4-82.1-8.9-30.5-7.4-60.9-14.7-90.1-25-4 4.5-.4 7 1 9.7 7.6 15.5-.8 29.8-17.8 30.3-8.2.2-16-.3-23.3-4.9-4-2.5-8.5-4-13.6-2.7-3 7.3 1 14.2 1.4 21.2 1 25.9-5.3 50.5-11.7 75.2-6.4 24.3-20.2 44.8-32 66.3-2.9 5.2-6.5 11.1-13.4 10.1-7.6-1-5.2-8.6-6.5-13.6-4.3-16.3-2.2-34-9.6-49.7-7.3-15.4-15.8-30.2-31.5-39-12.6-7-29.5-3.4-36.2 9.2-2.8 5.2-8.3 5.5-11.3 10.7-5.6 9.8-13.7 17.8-12.2 30.5.3 2.4-2.7 4-6.5 3.6a230 230 0 0 1-23-123c1.7-17.8 1-35.7 2.3-53.6 1.3-17.7 6.2-34.2 10.3-52Z" fill="#000"/>`,
  variant37: (components, colors) => `<path d="m689.4 239.4-11.1-16c4.8 8.9 5.6 19.1 11 27.8 11 17.8 5.6 33.5-13.5 42.6A123 123 0 0 1 652 303a28.5 28.5 0 0 0-19.7 19c-10.6 31.9-36.8 38.4-65 41.9-13.5 1.6-27.1 1.9-40.7 2.8a39.2 39.2 0 0 0-36.6 31.5c-2.4 13.4-4 27-5 40.5-1.8 24.6-16.7 41.1-33.6 56.4a266.3 266.3 0 0 0-41.4 46c-13.3 19.3-9.5 40.8-10.7 61.8-1.2 19.4 8.3 34.8 16.3 51.3 16 32.9 34.9 65.3 23.3 105-4.3 14.8 2.6 29.3 8.2 43.1 1.6 4 4.5 7.6.3 11.5-3.5 3.3-7.4 3.5-11.9 2.5-19.7-4.3-36.9-15-55-23.1-31.2-14.1-59.9-33.2-92.5-45-21.2-7.7-41.3-19-62.7-26.8-31-11.3-63.4-18.4-95.2-27.2-30-8.4-61-15.4-82.4-41.8a48.5 48.5 0 0 1-.3-58.8C61.2 576 82.3 566.6 95 548a55 55 0 0 0 11-29.4c.7-37 18.9-62 50.4-79.5 23-12.7 41.2-29.5 51.6-55.7 8.5-21.6 16.8-44.3 35.3-61a118.6 118.6 0 0 1 35.5-21.5c18.6-7.7 39.4-10.5 55.2-24.8a62.5 62.5 0 0 0 19.6-35.2c7.7-43.4 35-66.6 74.8-78.8 23.1-7 45.7-15.7 69-22a200.9 200.9 0 0 1 98.6-2.8c19.4 4.5 33.7 17.3 45.3 31 47.7-21.6 93.8-26.7 137.9 4.8 20.4 14.5 37 33.5 50.2 55 7.1 11.5 13.9 23.2 19 35.8a187.2 187.2 0 0 1 12 88.9c-3.3 32.9.7 65.5.2 98.3-.4 24.7-5.6 48-20.5 68.3a31.7 31.7 0 0 1-16 13c-4.8-4.7-3.5-9.6-3.4-14 .5-34.2-4-68-7.9-101.8-1.6-14.6-12.1-22.2-21.6-30.2-16.1-13.6-30.4-29.3-46.8-42.6a164.9 164.9 0 0 1-36.8-41.5c-6.7-10.8-7.4-22.4-9.5-34-1.8-9.6-3.9-19.1-8.6-28.8Z" fill="#000"/>`,
  variant36: (components, colors) => `<path d="M426.5 269.7c41.9-29.9 86-54 136-62.5 30.9-5.3 62.8-2.1 94 4.5a189.2 189.2 0 0 1 58.3 21c16 9.5 34.5 11 51.4 18 39.6 16.2 63.8 47 85.4 82 20.5 33.1 35.1 69.5 57.6 101.4 14 20 31 37 46.7 55.4a183 183 0 0 1 44.8 94A93 93 0 0 1 986 648c-25.5 38.1-24.4 79.2-19 121.5 4.8 37.8-3.6 72-28.5 101a75.6 75.6 0 0 1-44.8 24.8 145.1 145.1 0 0 0-58.8 21.8c-27 18.3-58.6 16-87.9 10.4-30.5-6-59.7-19-87.6-33.4a93.8 93.8 0 0 1-41.4-39.8c-4.2-8.4-11.5-9-18.4-11.8-8.2-3.3-18.5-2.5-24-12.4 13.7 4 27.6 5.8 41.5 7.1 45.7 4.5 90.6 4.6 128.8-27 15.7-13 24.5-31 34.7-48 18.8-31.4 36.3-63.7 41-100.5 3.9-29 7-58.3 3-87.7-.3-1.7-.6-3.4-.6-5.1 1.6-34.7-6.4-68.4-10-102.5A232.5 232.5 0 0 0 775 360c-3.5-5.3-7.4-10.2-11.7-16C749 377 724 395.5 692 408.4c-30.3 12.1-62 8.7-92.7 14.4-19.4 3.6-40.2 1-58 12-23.8 14.6-41.9 55.5-34.3 82 5.7 19.5 14.7 37.7 18 58.1 6 39.3-.5 74-30.2 102.7-5 4.8-10.4 9.7-16.5 11.6-16 4.8-18.6 16.5-19.1 30.5-1.4 42.7-22.2 75-58.1 95.2-38.5 21.6-79.7 26-121.9 7.2-27.7-12.3-58.4-13.2-87.6-20.4-28-6.9-57.5-11.7-77.8-34.3a87.4 87.4 0 0 1-22.5-51.7c-2.2-26.8-1.9-52.8 6.4-79.2 14.7-46.4 47.4-76.7 86.2-102 31-20.1 60-42.1 84-70.7a465.7 465.7 0 0 0 50-71.7c22.8-40.8 54-74.5 88.6-105.4 6.4-5.6 12.2-11.7 20-17Z" fill="#000"/>`,
  variant35: (components, colors) => `<path d="M311 308.3c49.8-98.3 306.2-189.8 285.5-205.6-.3-5.2 3-8 7.3-9.2 45-12.8 90.6-23.5 137.8-21.2 45.5 2.2 80.2 23.4 100.6 64.4 11.3 22.7 19.4 47.1 18 73.3a25.7 25.7 0 0 0 10.8 24c32.7 25.8 36 88.8 5.5 116.8-4.7 4.3-.7 9.5 1 16 4 16-6 30.7-14.7 43.8-8.6 13-9.3 29-18.2 42.6-1.3-45.3 6-91.7-16.7-136a158.7 158.7 0 0 1-78.5 56.2 248 248 0 0 1-130.4 9.2c-30-5.6-60.7-7.9-91.2-9.7a121.5 121.5 0 0 0-95.2 33.7 81.7 81.7 0 0 0-25.2 56.7c-2 31-4.4 62-2 93 .5 7.9-.8 16.5-10.5 17.9-7.8 1-14-3-19-9.8-8.6-12-7.2-27.4-15.1-40a84.1 84.1 0 0 0-57.2-40.4c-3.6-.7-6.5 1-9.7 2.3-10.8 4.6-14.8 1.2-16.7-10.7-4.3-28.3-15.9-69 33.9-167.3Z" fill="#000"/>`,
  variant34: (components, colors) => `<path d="M798.9 350c-49.4 15.4-99.5 21.4-149.5 28.3-31.9 4.4-63.9 1.6-95.8 2.6-22.5.7-43.7-6.4-64.9-12.4-7.7-2.2-11.3-.7-15.1 6.3-15.1 28-27 57.6-35.3 88.3-5.6 20-14.4 39-21.9 58.4-5.1 13.4-10.7 26.7-15.5 40.3-2.7 7.5-7.2 11.5-15.1 10.7-8.2-1-12.2-7-12-14.2.9-18.8-5.6-36-10.8-53.4-5.7-19.3-32.5-37.3-52.3-34.5-14.2 2-19 15.8-27.8 24.5-3.8 3.8-4.5 10-10.2 13.3-9.5-8.1-9.5-19.8-10.6-30.3-3.8-35.5.6-69.2 29.8-94.3a64.4 64.4 0 0 1 25.4-14c9.2-2.2 9.8-6.7 10.2-14.2 2.8-54.8 21-103.7 64-139 36.9-30.2 81.3-36.3 127.5-24.3 8.5 2.2 17.6 2 25.8 6.6 5.2 3 8.4-2.7 11.7-5.6 26-22.8 54.5-41.8 86-56 19.8-9 40.4-10.4 61.3-8.5a166.3 166.3 0 0 1 80.4 29c15.9 11 28.5 25.4 38.8 41.6 4 6.2 8.2 10.2 15.6 11.6a82.2 82.2 0 0 1 60.6 45.3c9.2 18.2 9.3 37.7 7.4 57.3a78.3 78.3 0 0 1-4.2 21.2c-5.3 13.2-9.7 24.4-3.5 40.4 7.3 19-2.3 38.9-13.6 55-14.4 20.8-35.2 35.7-53.5 53-1.1 1-2.9 1.4-5.7 2.8-8.5-18.3-14-36.8-14.7-56.3-.8-24.2-5.8-48.2-2.8-72.5.8-6.7-1.7-9.8-9.7-7Z" fill="#000"/>`,
  variant33: (components, colors) => `<path d="M340.4 262.8c4-1.4 8.2-2.5 12.5-3.4-1.2-4.4-2.2-8.8-3.5-13-11.7-38.3 7.6-68.9 47.4-74.8 5-.7 8.3-1.1 10-7.2 12.8-43.7 50-58.8 90.1-37l4.4 2.2c14-19.8 33.6-27.8 57.7-26.5 24.6 1.3 40.6 17.2 56.8 32.6 7-5.7 6.6-13.8 10.5-19.7a50.7 50.7 0 0 1 41.8-25.3c6.7-.3 11.5-2.4 14.7-9.4 4-9 11.5-15.7 20.6-20.1 16-7.6 27.7-9.8 46 7.1 1.9 1.7 4 3 5.9 4.5 54.6-43.3 195 37 181.3 116 14.8.6 28.9 3.9 42.2 11 27.9 14.8 33 66.4 5.3 88.2-9.2 7.1-11.6 14-9.5 25.8 5 27.7-11.8 45-39 48.8a47.2 47.2 0 0 1-28-3.4c-8.1 9.3-14 20.2-26.4 25.1-23 9-125.9-34.5-142.6-58.9-2.7-4-6.4-7.2-11.6-6.4-16.7 2.4-29.5-5.7-41.8-15.4-16.4 8-30.8 18.6-47.3 25.7-33 14.3-66.2 26.6-103.2 15.7-11.6-3.5-19.5.4-26.2 12.2-17.3 30.4-36 60-64.4 82-14.4 11.2-29 29-36.4 47.1-5.3 13.1-14.7 22.8-23.4 33-7 8.2-11.4 7-16-2.6-7.8-16.8-18.3-31-35.4-39.8-12.6-6.5-23.7-6.2-35.3 2.7-7.8 6-16.3 3.9-20.4-6a89.7 89.7 0 0 1-9.2-40.4c1.4-23.3-1.4-46.8 5.6-69.8 12.3-39.8 31.5-75 66.8-100.6Z" fill="#000"/>`,
  variant32: (components, colors) => `<path d="M392.5 323.4c31.7 28.4 50.7 55.3 49.6 78.8-1 23.5-14.3 64.5-20.4 75.7-6.2 11.3-6.7 29.7-12.8 50.6-6.2 21-8.6 38.7-25.5 36.6-16.9-2-6.2-19.7-22-47.8-16-28.1-24.1-41.4-44.6-43-20.4-1.5-21.1-28.2-14.3-48 6.9-20.2 16.9-86 34.3-99.3 17.4-13.3 55.7-3.6 55.7-3.6Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M493.2 369.5c-2.5 8.5-8.2 13.4-13.9 18.2l-3.2 2.8C461 404 453 421.8 445 439.7l-4.6 10c-11 23.5-18.9 48-26.5 72.6-1.3 4.3-2.1 8.7-3 13-1.5 8.6-3.1 17.2-8.4 24.6a6 6 0 0 0-.6 1.2c-.2.4-.3.7-.6 1l-1.5 2.5c-4.5 6.8-9.2 14-17.6 14.2-8 0-9.4-6.2-10.8-12.3-.5-2.2-1-4.3-1.7-6.1a91 91 0 0 1-5-19.2c-1.3-7.3-2.6-14.5-5.8-21.3-11.9-24.9-27.2-44-58.6-42.6-10 .5-9.2-9.3-7.8-15.4 1.9-7.8 3.3-15.7 4.7-23.7 2-10.8 4-21.7 7-32.3 2.6-8.6 4.9-17.3 7.2-26 4.6-17.5 9.2-35 15.9-52a210.6 210.6 0 0 1 58.2-82.2c32-28.3 67.7-50.8 105.5-70.6 45.5-23.8 94-38.2 143.9-49.5 41.7-9.5 83.6-9.1 125.2-.4 28.3 6 56 15.5 75.4 38.7 29.1 35.2 43.1 74.4 28.2 120.6a168.7 168.7 0 0 1-18.3 40.2c-20.5 32-52.6 39.1-87.3 40.2-31.7 1-63-3.5-93.3-12a189 189 0 0 0-114 2.7 124.7 124.7 0 0 1-44.3 4c-6.9-.2-11.6 1.6-13.2 10ZM373.9 506.7c-5.3 10.9-2.3 20.7.8 30.5a63.1 63.1 0 0 1 3.8 17.9c5-8 11.8-10.5 19.4-10.3l1.5-6.2 3-12 2.2-6.6c2.8-8.2 5.6-16.3.8-26-3.1-6.3 1.8-14.5 8-18.7 8.5-5.7 11.7-13.5 13.7-24.7-8 11-8 11-16 12.3-4.2-19 0-24.5 19.6-25.6 9.2-20.8 3.3-46.5-15.3-65l-2.5 3.8c-2 3-4 6-6.2 8.7-2.6 3.2-6.7 5-10.2 2.8-3.7-2.2-2.3-5.6-1-9l.5-1.2a33.1 33.1 0 0 1 13.7-14.8c-6.6-12-15-21.6-26-28.2-18.6-11.2-41-2.5-46.5 17.6-1.2 4.4-2.6 8-6.4 10.4-8.8 5.7-10.7 14.7-12.3 27l.8-1.3c3.4-5.3 5.8-9 10.7-7.8 2.6.6 4.6 3.6 3.6 6-.8 2.2-1.4 4.6-2 7-1.3 5.8-2.7 11.6-8.6 15.1-.6.4-1.6.3-2.3.2l-.6-.1c-2.3-1-2.5-2.9-2.8-4.8-.2-1.6-.5-3.3-2-4.6a51.6 51.6 0 0 0-1 14.8c.2 9.7.4 19.1-9.5 26.3l2.3-.7c5-1.6 9.7-3 11 3.1 2.1 10.4-3.8 17.1-15 20.3a46.5 46.5 0 0 0 26.5 8.3c1-1.6 1.8-3.2 2.6-4.8l.7-2.4c1.3-4.2 2.6-8.6 8.8-6 5.7 2.4 3.2 7.2 1.3 10.9l-.5 1c-2.5 5-2 8.5 2 12.3a228.6 228.6 0 0 1 14.8 15.3c1.6-.7 3-2 4.3-3.2 2.5-2.3 4.7-4.4 8.4-2.3 4 2.3 3.4 6.2 2.5 10.9a65 65 0 0 0-.6 3.8Zm458-194.8c16.6-25.3 19.3-54.1 21.7-83l-2.6-15-.2-1.2a96 96 0 0 1-18.9 99.2Z" fill="#000"/><path d="M830.1 484.3c-1.1-21 5.3-40.3 7.6-60.1 2.6-22.2 1.6-44.2 1-66.3-.1-4.6 0-9.1.5-13.7.7-6.7 3.2-12.5 10-13 6.2-.3 8.6 5.6 10.3 11.2 6.5 21 8.5 41.8 3.4 64a474 474 0 0 1-22.3 67.4c-1.7 4.5-2.9 11-10.5 10.5ZM352.8 342c13 3.2 4.6 11.2 4 16.9-.7 6.7-5.4 12-12.4 12.4-5.4.3-7.2-4.4-5-9 3.4-7.1 5.3-15.2 13.4-20.4ZM410 427.9c-6.1-7.6-3.8-22.2 3.2-26.6 2.3-1.5 4.7-2 7.2-.4 2.3 1.5 3.7 4 3 6.5-2 8.1-2.8 17-13.4 20.5ZM395.9 459.7c7.5 11.8-1.8 18.6-7 26.2-1.8 2.8-6.2 2-7.8-2.5-3-8.4 4.4-21.3 14.8-23.7ZM364.4 384.6c-2.3 6-4.8 10.9-6.7 16-1.8 4.5-4.9 5.8-9 4.2-4-1.7-3.4-5.5-2.7-8.8 1.2-6 4.6-10.9 8.6-15.2 4.7-4.9 8-3.4 9.8 3.8ZM389.8 353.9c-4.1 9-4.5 20-17 23.6-3-11.6.7-19.9 8-27 4-4 6.7-1.4 9 3.4ZM372.3 460.6c-1.4 3.6-2.2 6.7-4.1 8.7-2.6 2.9-3.6 9-9.2 6.9-5.2-2-3.7-7.4-3-11.2 1-6.6 4.9-12.3 11.2-13.7 5-1.1 5.1 4.3 5 9.3ZM349.7 429.7c1.3-2.8 1.8-5 3.2-6.5 2.9-3 3-10.9 9.3-7.7 6.4 3.2 3.5 10 1.7 14.7-1.8 4.8-5 10.8-11.3 10.3-6-.5-4.6-5.7-2.9-10.8ZM392.9 420.6c.4 7.4.6 13.8-3.8 19.2-2 2.4-4.5 3.8-7.8 2.5-3.7-1.5-3.6-4.4-2.7-7.4 1.2-4.1 1.9-8.4 3.7-12.2 2-4.3 5-8.5 10.6-2.1ZM385.7 513.1c4.2-4 4.7-13.9 11.6-9.9 7.7 4.4 1.6 11-1.3 16.5-1.8 3.6-4 7.5-8.4 6-6.4-2.3-4-7.4-1.9-12.6ZM323.8 440.5c-2-3-2-5.4-.5-7.7 2.5-4 2.4-11.1 9.3-10 5.9.9 4.4 6.7 3.7 10.3-1.1 6-3.7 11.6-12.5 7.4ZM384.7 393.4c.8 1.6 1.3 2.4 1.2 3.2-.6 4.6-.7 9.8-6.7 10.7-3.7.6-5.7-2-5.4-5.4.5-6 2.6-11 11-8.5Z" fill="#000"/>`,
  variant31: (components, colors) => `<path d="M907.4 335c2 23.5-6.8 42.5-19 61.6 8.8 5.7 4 12 .8 19.1-10.2 23-28.7 37.5-48.9 50.4-2.3-.7-3.9-2.5-3.5-4.7 2-10 4-19-10.4-22-4.1-.9-4.7-7 1-9.7 3.6-1.6 7.5-2.7 13.5-4.8-40.4 2.5-91.6-21.2-102-46.8-13.2 5-26.6.5-39.8-1-8.6-1-16 .6-23.5 3.2a472.3 472.3 0 0 1-136 25.4c-12.1.4-23.6-2.5-35.2-5-26.4-6-53.9-7.2-79-18.4-7.8-3.5-10.8 1-9.5 8a115 115 0 0 1-2.4 57.7c-3 9.6-6.8 19.1-12.6 26.2-16.1 19.8-17.3 41.4-12.8 64.8 1 6.3 1.6 12.7 1.6 19 .2 5 .7 10.6-7 11.4-7.2.7-10.2-3.8-11.2-9.6-1.6-8.7-2.7-17.4-5.4-26-8-26-17.9-34.4-45-36.4-9.3-.8-18.4-3-27-6.7-19.4-7.6-17.9-25-6.6-33.9 12.7-10.1 18.6-23 25.4-36.7 6.1-12.4 19.6-18.6 32.7-23 5.8-2 9.4-4.9 12-10.2a48.8 48.8 0 0 1 32-27c7-2 9.8-6.7 11.6-13.7 6.3-25 19.8-46.6 44.8-54.5 27.9-8.8 36.1-31.4 46.4-53.6 7.6-16.4 17.6-30.9 31.5-42.4 19.4-16 40.1-16.7 57.4-2 26 22.2 42.7 17.3 67.5-5.2 17.6-16 35-31.7 60-35.6 47-7.3 86.6 13 105.6 56.7 1.7 3.8 2 8.3 5.8 11 20.9-12.5 37-6.9 42.7 17 2.6 10.6 11.7 11.5 17.4 16.9 17.4 16.3 22.9 37.2 26.6 59 1.1 6.7.4 13.6.5 21.5Z" fill="#000"/>`,
  variant30: (components, colors) => `<path d="M876.9 270c12 24.9 13.2 51.2 14 76.7 1.3 35.6-5.7 70.3-27 100a79.8 79.8 0 0 1-33.3 27.6c4.8-23.1-11.3-31.2-25-39.3a785.3 785.3 0 0 0-70.6-37c-29.4-13.5-46-37.7-59.4-65.3-.7-1.5-1-3.3-1.6-4.8-6.7-16.3-10.3-17.2-22.7-4.9-16.8 16.8-38.5 25.7-58.3 37.8-32.6 20-69 21.5-105.3 24.4-48.4 3.8-51.5 26.7-55.8 60.1-2.9 22-4.7 43.8-10.7 65.2-1.7 6.1-5.9 10.3-9 15.2-12 18.7-29.5 34.1-31.5 58.3-12.6-2-17.8-7.9-17.5-19.1.3-12.4.3-24.8 0-37.1-.4-23-23-47.3-45.5-49.4-19.8-1.8-26.5 3.2-34.4 26-5 14.3-7.3 15.2-22.3 11a119 119 0 0 1-86.7-88.2c-12.8-48-6-107.5 42.9-143.3 23.2-17 50-20.8 77.8-15.8 8.2 1.4 11.4-1.7 13.2-7.8 14.8-48 47-82.3 86.2-111.8a298.6 298.6 0 0 1 121-54.1c42.5-8.6 86.7-9.6 127.9 9.2C665.7 114 686 128 697 151.4c2.6 5.7 6 6.3 11 5 42.5-9.9 80.3.4 112 29.2 25.3 23 45.7 50.3 56.9 84.4Z" fill="#000"/>`,
  variant29: (components, colors) => `<path d="m316.3 305 31.4-34.4c-12.2-11-21.7-26-17-45.4 4.6-19.4 18-30 37.4-33 1.4-29.5 9.3-37.5 38.8-37.5 9.3 0 10.7-4.8 11-11.8.8-32.3 22.3-48.4 48.7-58.7 31.1-12.2 73.7 5.1 91 34.7a85 85 0 0 1 12 37.2c.7 9.3 3.4 13.7 14.3 12 47-7.7 90.4 5.3 133.3 22.9 47.9 19.5 86 52.3 119.8 89.7 20.8 23 37.5 50.1 41.2 82.7 2.2 19-2 35.1-18.9 46.6-22 15.2-47.3 19.8-73 22.6-13.4 1.5-27.2-.3-40.8.4-34 1.8-65.1-9.5-97-18.4-30.8-8.6-60-20.4-87-37.4-2.3-1.5-5.6-1.4-7.8-2-6.9 5.5-4.2 13.3-6.9 19.5-13.2 31-38.5 48.7-66.5 63.7-14.2 7.6-29.1 13.9-43.3 21.4-19.2 10-28.8 29.4-35.7 49-3.8 11.1-8.5 22.2-9.5 34.3-.4 4.9-3.5 11.7-10.8 10.3-6-1.1-7-7-7-12.2.2-29.1-14.2-53-29.1-76-12.2-18.7-37.8-19.9-53 2.4-4.8 7.1-7 15.6-11 22.9-3.8 7-7.3 14-11 22-9.4-4.2-11.9-12-14-20.1-4.8-18.7-1.4-37.3 1-55.7A337.7 337.7 0 0 1 291 344c7-13.6 16.4-25.5 25.4-39Z" fill="#000"/>`,
  variant28: (components, colors) => `<path d="M927 341a122 122 0 0 1 .7 98.3c-12.7 29.6-25.3 59.3-36.6 89.5-13.4 35.6-7.7 69.6 10 103 21 39.5 44.8 77.8 58.2 121.1 13 42.5 18.3 85.5.5 127.2-15.2 35.9-33.6 70.5-71 89.8a131 131 0 0 1-94 10.5c-36-8.5-62.3-31.3-88.6-55a723 723 0 0 0-47.4-40.2c-12.6-9.6-20.4-22.8-30.4-34.3-1.6-1.8-1.9-3.9-.5-5.8 1.3-2 3.3-1.8 5.6-1.3 52.1 13 86.3-14 116.2-51.6 30.7-38.6 49.2-83 62-129.9A519.9 519.9 0 0 0 830.5 492c-2-29.8-6.4-59.7-14.4-89-8.6-31-19.8-60.2-38.2-86.7-6.4-9-14.7-16.1-21.9-25.6a346.7 346.7 0 0 1-57.6 49.3 606.7 606.7 0 0 1-135.2 71.5c-42.6 16.7-88 21.7-131.2 35.4a61.5 61.5 0 0 0-35.1 27.9 108.5 108.5 0 0 0-13.9 76.1c1 5.2 2.9 11.5-4.2 12.4-6.5.8-5.2-6.2-6.4-10.5-4.8-17.5-8.2-35.4-15-52.4-7.6-19-31.8-33.4-49-28a35.8 35.8 0 0 0-22.3 23.1 184.5 184.5 0 0 0-11.6 89.8c2.7 20.7 14.1 36.7 25.7 52.8 15.8 22.2 26 25 51.8 17.5 8.5-2.6 12.4-8.3 16.3-15 1.6-2.9 3.6-6.4 7.6-5.6 3.9.6 7 3.6 8 7.5 8 36.4 20.3 71.8 21.5 109.7 1.7 55.6-47 106.3-99.5 107.2-33 .6-65-4-97.3-9a182 182 0 0 0-67.2 2.4c-23.9 5.3-47 11.6-66.6 27.1-5.3 4.2-9.6 2.1-13.2-4-19.8-33.4-38.4-67.2-48.6-105C0 722.2-6 674 7.9 623.8c5.5-20 10.2-40 19.4-58.6 16.8-34 39-63.4 70.6-85 35-24 70.2-47.6 105.2-71.5 29-19.7 51-46 70-75 34.5-52.6 73.8-101 123.7-139.5 34.7-27 72.5-49.4 115.6-59.8 30.6-7.6 62.4-9 93.6-4.1 23.6 3.6 46.5 8.4 67.3 20.3 12.4 7.1 25.2 14.1 36 23.3a120.7 120.7 0 0 0 41 21.1c40 13.3 76.7 32.1 109.4 58.6 29 23.5 54 50.4 67.3 87.3Z" fill="#000"/>`,
  variant27: (components, colors) => `<path d="M312 312.3c15-22 35.7-36 57-49.4 28.5-18 59-31.6 90.8-42.7 22.3-7.8 45.7-12.8 67.7-21.4 26.8-10.3 54.2-20.3 73.6-43.3 18-21.2 17-33-3.6-48.8-.3-5.2 3-8 7.3-9.2 45-12.8 90.6-23.5 137.8-21.2 45.5 2.2 80.2 23.4 100.6 64.4 11.3 22.7 19.4 47.1 18 73.3a25.7 25.7 0 0 0 10.8 24c32.7 25.8 43 83.8 12.5 111.8-15.5 14.3 8.6 20.5-20.7 64.8-8.6 13-9.3 29-18.2 42.6-1.3-45.3 6-91.7-16.7-136a158.7 158.7 0 0 1-78.5 56.2 248 248 0 0 1-130.4 9.2c-30-5.6-60.7-7.9-91.2-9.7a121.5 121.5 0 0 0-95.2 33.7 81.7 81.7 0 0 0-25.2 56.7c-2 31-4.4 62-2 93 .5 7.9-.8 16.5-10.5 17.9-7.8 1-14-3-19-9.8-8.6-12-7.2-27.4-15.1-40a84.1 84.1 0 0 0-57.2-40.4c-3.6-.7-6.5 1-9.7 2.3-10.8 4.6-14.8 1.2-16.7-10.7-4.3-28.3-3.7-56.7.5-84.8 4.5-29.6 15-57.2 33.4-82.5Z" fill="#000"/>`,
  variant26: (components, colors) => `<path d="M395.3 584.5c-15.6 22-15.7-16.2-23.7-50.6-8.4-36-18.1-44.8-38.3-44.8-20 0-43 8.6-49.8 23.4-6.8 14.8-24.1-12.1-16.7-44 7.5-31.7 36.6-95.8 52.8-112.1 16.2-16.3 21.2-31 36.6-1.3 15.4 29.7 39.5 30.6 63.6 44.4 24.1 13.8 33.7 11.3 29 34.3-4.5 23-21 52.5-31 72.6-10 20-16.8 70-22.5 78.1Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M649.2 119a351.5 351.5 0 0 0 47.5-45.2 34.2 34.2 0 0 1 27-13.8c48.4-.7 85.8 28.2 94.7 82.2.2 1.6.6 3.3 1 4.9.7 3 1.5 6 1.4 8.9-.2 8.4 3 13.7 10.1 18.6 22.7 15.7 23.5 39.2 20.8 63.6l-.3 2.6c-.3 3.6-.6 7.5-2.5 9.6-11.1 12.2-4.9 20 3.8 30.6a77.4 77.4 0 0 1 16.8 46c1.1 30.6.9 61-6.2 91.5-2 8.4-4.2 16.9-6.5 25.3-2.9 10.7-5.8 21.5-8 32.4-2 9.7-9.4 16.5-16.8 22.6-5.3-3.6-4.7-8.2-3.8-12.2 5.8-27-.3-52.3-10-77-3.3-8.5-6-17.1-5.8-26a43.8 43.8 0 0 0-18.2-36.8 23.7 23.7 0 0 1-6.5-7c-8.4-16.9-20.4-15.3-35.5-10.1-20 6.9-40.2 3.3-60.3-.4l-13.6-2.3c-29-4.4-57-1.3-84.8 8.5-24.7 8.7-48 21-69 36.7a296 296 0 0 0-81.2 92.6c-15.9 27.7-25 57.8-34 87.9l-4.7 15.2c-1 3-1 6.3-1 9.6v4.4c-.4 6-2.4 10.8-9.2 11.8-6.7 1.1-11.6-1.2-14.7-7.3-1.6-3.2-2.2-6.6-2.8-10l-.6-3.5-2-10.7c-3.6-20-7.2-40.2-23.4-54.5-24.4-21.6-47.6-15.7-64.3 10.5-9.7 15.2-16 32.8-11.7 52.1.9 4-.2 8.4-5.5 11.4a93 93 0 0 1-6.7-35.7c-1.4-37.8-2-76 10-112.3a273.4 273.4 0 0 1 75-114.6c33.1-31 69.9-57.3 109.1-79.8 28-16 56.9-30.7 85.7-45.4l2.5-1.3a370.2 370.2 0 0 0 52-34.2c8-6 16.1-12 24.5-17.8 7.2-4.9 14-10.4 21-16.2l6.7-5.4ZM423 456.3c1 6 2.2 11.8 3.2 17.4 10.3-9.5 16.2-20.2 13.7-33.9a36.7 36.7 0 0 0-21.2-28.4c13.4 9.5 14.3 23 13.1 37.4-.5 6-2.2 9-8.5 4.3 3.2-23-5.5-32.8-27.9-36-19.8-2.8-40.2-5.8-54.2-23.6-7.8-9.8-10.4-21.4-13.1-33.8l-1-4.1c-4.4 4.1-5.5 8-5.2 12.4 1.3 16.4 17 47.1 42 50.2 25.3 3.2 49 9.2 59.1 38.1Zm-108.8-35.6 2.5 4.2a62.2 62.2 0 0 0 40.3 20.4c26 4 35.5 13 39.1 43.4-9.2-17.9-21.6-27-36.7-32.2-4.5-1.5-9-2.7-13.6-3.9a173 173 0 0 1-14.2-4.2c-19.5-6.9-28.7-22.8-33.5-40.3-2.3-8.5 3.1-16 8.6-23.6 1.7-2.4 3.4-4.7 4.9-7.1a53 53 0 0 1 8.3 15.2c1.9 4.6 3.7 9 6.8 12.9 11 13.8 24.7 19.6 41.8 22.9 24.4 4.6 39.5 8 44.8 41 3.2 19.9 3.6 37-7.6 56.7a98.6 98.6 0 0 0-10.4-31.8c11.2 2 11-3.3 10.6-11a48.3 48.3 0 0 0-31.3-45.3c-3.8-1.7-7.7-1.8-11.7-1.9-3.2 0-6.4 0-9.6-1-16.5-4.8-30.1-13.1-37.8-29.2-1.6-3.3-3.7-6.9-7.5-4.8-4.5 2.4-2.4 5.7-.4 8.7l.6 1 6 9.9Zm74.7 155 .6 1 2.1 3.2c10.9-24 11.3-31.3 3.9-53.3-.5-1.4-.6-3-.8-4.5-.1-1-.2-2-.5-3-5.8-27.6-16.3-50-48.3-56.2-24.5-4.8-47.4-14.7-53.2-43.7-7.2 2.2-7 7.2-6.3 11.7 2.7 15 22 31.2 38 33.7 12.7 2 26.2 4.2 36.6 11.8 15.9 11.6 21.8 29 27.6 46.5 2.2 6.3 4.3 12.6 7 18.7.9 2.1-.6 5-4 5.3-2 .2-3-1.4-3.8-3-.8-1.7-1.7-3.4-4-3.6l.5 3.6 4.6 31.7Zm-76.5-98.1c-1.9-1-3.7-1.9-5.6-2.6-20.1-4.5-31-19.1-26.3-35.4 8.4 23 25.6 30.9 47.2 35 20 3.9 39.5 11.4 46.6 34.3l1.9 6c.1.8-.1 1.6-.3 2.5l-.3 1.3c-4-.3-5.4-2.8-6.8-5.5l-1.1-1.8c-10.2-16-20.7-31-43.2-30-4 .2-8-1.8-12-3.8ZM299.8 492l14.2-3.8-6.6-1.9c-11.6-3.2-22.8-6.3-30-18-4.7 6.8-3.2 11.1 2.7 14.3 6 3.1 12 6 19.7 9.4Zm-7.8 5.6c-9.2 6-14 4.6-17.5-5.3 7-1.3 11.7 1.7 16.4 4.6l1 .7Z" fill="#000"/>`,
  variant25: (components, colors) => `<path d="M800.8 351.8c-1.3-5.4-2-10.1-5.6-13.7-8.6 33 .4 28.8-36.4 29.5-54 1.2-108 3.8-161.3 12.5-16.2 2.6-25.3-2.3-26-21.8-12.3 11.1-12.8 24.7-18.8 35.3-16.7 30.1-37.2 57.5-69.2 72a62.7 62.7 0 0 1-58.5-4.8 213.4 213.4 0 0 1-47 88.7c-7.4-10.8-8.6-23.7-12.1-35.5-5.7-18.7-21-33.8-39-35.3-13.4-1.2-36 13.6-42.4 27.5-3.7 8-7.8 15.9-11.7 23.6-1.6-.2-3-.1-3-.4-8.2-26.8-26.5-50-31.6-77.3a154 154 0 0 1 13.7-101.7 340.8 340.8 0 0 1 103.5-121.7c40.5-29.2 85.6-48 133-61a579 579 0 0 1 171.8-19.1c29.2 1 57.7 7.5 86.1 15.3 24.7 6.7 48.6 14.9 70.8 27.7 37.9 21.9 66 52.4 82 93.7 11.6 29.8 9.5 59 1.8 89.7-9 35.5-27.6 64.2-52.2 90.2-9.6 10.2-12.6 23.7-15.8 36.8-1 4.1-.2 8.7-7 10.8-8.1-10.3-9-23.3-9.4-35.3-1.2-37.5-3.1-74.7-11.2-111.4-1-4.6-2.9-9-4.5-14.3Z" fill="#000"/>`,
  variant24: (components, colors) => `<path d="M841.5 278.8c15 39.8 28.8 69.8 26.2 111.7-1 15.4-12.2 39.7-16 54.5-5.3 20.4-16.4 39.1-17.7 60.7-.2 2.7-2.2 4.5-6.8 5.4-7.8-10.2-8.8-23.2-9.2-35.2-1.2-37.5-3-74.8-11.4-111.4-2.4-10.3-6.3-20.1-10.4-32.7-3.7 34-3.7 33.8-34.6 34.3-55.6 1-111 4.3-166 12.3-15.7 2.3-17 1.3-27.8-18.8-11 7.4-10.7 20.6-16.2 30.6-16.7 30.9-38.2 57.1-70 73.9-11 5.8-33.4 5-58.8-1.7-9.5 30.3-32.5 56.6-24.4 92.2a41 41 0 0 1-7 34c-3.8 5.4-8 6.3-13.2 4.7-5.3-1.6-2.8-5.9-2.7-9.6.5-32.6-7.4-63.5-25.9-90.3-17-24.8-57.1-18.6-69.9 9.4-2.3 5.2-3.4 11.4-11.5 16.4-1.5-18.3-1.8-35 .1-51.5a486.2 486.2 0 0 1 25-112.7 307.7 307.7 0 0 1 95.3-135.4 300.6 300.6 0 0 1 162-65.4c12-1.3 23.9-3.6 35.9-4.8a284 284 0 0 1 124.4 15.8c53.8 19 100.2 48.2 124.5 102.7 1.5 3.5 3.7 6.7 6.1 10.9ZM365.7 632.1c4-1.1 6.8-.9 8 2.9 8.6 24.2 9 49.4 7.8 74.5-.5 9.6-16.4 21.2-29.7 23-12.7 1.6-24.5-.1-32-12-4-6.3-1-13 1.3-20.5-14.3.4-26.7 6-39.5 0-17-7.9-18.7-15.4-5.2-28l3.5-4.3c-6-7.6-15.8-8.7-22-15.5-6.9-7.3-7.9-14.2-2.3-21.5 7.4-9.5 19.2-11.3 27.2-5 3.1 2.2 5.7 5.2 7.5 8.6a44.5 44.5 0 0 0 40.7 24.6c18.2.5 28.3-10.3 34.7-26.8Z" fill="#000"/>`,
  variant23: (components, colors) => `<path d="M389 234.8A329 329 0 0 1 495 170.3c35-13.4 69.8-16.6 106.1-16.5 40.6.2 74.5 18.6 112.4 32 57.4 20 176.1 126 141.5 262.2-4.6 18-7.6 35.8-12.8 52.8-7 22.5-3.2 43.3-1.6 65.2 3.8 49.7 46.1 114 51.6 163.2 3.9 34.6 6.2 68.6.7 102.8-4.4 27.9-21.6 71-29.9 97.5-5.5 17.8-39.4 4-54.3 17.3-5.3-2-6.5-4.6-7.2-9-2.6-17.8 3.2-33.3 10.4-49 6-13 7.5-27.4 11.8-41.1a190666.9 190666.9 0 0 1-31.2 56.5c-10 15-14 16.4-30.1 9.1-15-6.8-29-15.8-44.4-21.7-4.4-1.6-8.3-3.5-13.1-4-13.3-1.3-18.6-12.3-24.8-21.8-2.1-3.3 1.4-5.7 4.2-8a277.8 277.8 0 0 1 56-34.8c30-15.5 44.8-41.6 57.8-69.8 13.2-28.3 19.2-58.7 24-89.2 5-32 .7-64.1-1-96.1-1.3-21.6-5-43.1 3.3-64.2 1-2.6.8-6 .1-8.9a653 653 0 0 1-16-92.6c-2.8-30.5-44-150.6-116.4-102.7-21.5 14.2-30 31.3-46.6 62.2-18 33.7-44 58.8-76.7 77.8-17.5 10.2-35.6 20.4-55.2 24.8-23.5 5.2-46.8 12.2-71.1 13.8a73.6 73.6 0 0 0-43.2 20.1c-24.5 21.4-20 44.7.5 72.5 24 32.5 45 67.1 51.2 106.6 5.2 33.4 6.4 68.2-5.7 102.2-7 19.7-16.9 37.5-25.3 56.3-11 24.6-8.2 49.5 2.2 74.8-31.7 19.8-65 14.4-99.2 9.4 1.7 9.5-5.6 9.4-12.8 9-27.9-1.4-56-1.3-82.4-12.9-1.9-.8-4.8-1.8-6-1-5.4 3.8-27.7 17.4-63-36.6-14-21.7-17.5-46-16.6-70.7.8-23.6 4.1-47.4 8.4-70.7 10.7-58.4 38.5-108.8 76.1-154 25.6-30.7 43.6-65.2 49-104.6 3.3-23.5 5.2-47 11.3-70.2A339.3 339.3 0 0 1 348 280.9c12.6-16 25-32 41-46.1Z" fill="#000"/>`,
  variant22: (components, colors) => `<path d="M313.9 274.5c5.3-4 4.1-9 4.2-13.6.4-22.7 11.9-37.6 33.8-43.1 7-1.8 11.9-5 12.1-12.6.8-25.2 39.8-49.6 64-42.7 5.3 1.4 10.7 2.3 16 3.5 8.9-41.5 37.2-54.7 62.2-52.7 9 .8 17.7 2.7 26.2 5.6 6.5 2.2 10.2.5 14-4.7C583 63 658.8 47.9 715.2 73.2a85.6 85.6 0 0 1 26 17.5 21.9 21.9 0 0 0 21 7.1c32.7-4.3 54.4 22.2 61.3 46.6 4.8 17.1 10.1 31.3 24.7 43.2 68.2 56 39.4 119 39.2 119.6-14.3 33.2-3.3 34 3.5 50.9 9.5 24 7.7 47.3-10.8 66-7.1 7.4-10.8 12.4-11.2 23.4-.8 20.4-11.4 34.1-36.8 36-8.5-51.8 1.7-95.7-2.5-149.4a53.8 53.8 0 0 1-43 1.2c-2.9-1-5.3 2-7.3 4.4a72.3 72.3 0 0 1-87 23.7c-10-4-15.7-1.3-22.4 5.2a63 63 0 0 1-56.5 18.5c-8-1.3-16-2-24-2.3-7 0-11.6 4.4-14.7 10.7-14.4 28.7-38 42.1-69.9 40.7-19.9-.9-32.2 7-40.2 25.7a45.3 45.3 0 0 1-35.8 26c-27.6 3.6-37.3 30-40.2 52-1.5 11.6-1.1 23.7-6 34.4-8.4.3-7.5-5.3-8.4-9.7-3.9-20-7.5-40.3-18-58.1-7.7-13-16.4-25.6-34.8-23-11.3 1.5-18.4 9.8-26.5 16.4-3.2 2.7-5.8 6.2-8.6 9.4-14.3 16.3-17.5 16.5-30.4-2.6-13.7-20.3-23.5-44-12-69.7 4.6-10.5 0-19.7-2-29.7-6.8-35.6 3.8-67 25.1-95.3 12.2-16.3 28-28 46.9-37.5Z" fill="#000"/>`,
  variant21: (components, colors) => `<path d="M338.9 319c27.5-42.5 62.9-75.1 104.2-102.5 25.8-17.2 79-44.7 95.7-54.5 21.2-12.5 33.7-28.9 32-54.9-.7-10.4 8.4-13.1 17-12.6 23 1.4 45.9 2 68.5 6.4 3 .6 5.9 1 8.9.9 50-1.3 99 7.2 147.4 18.3 12.5 3 17.9 13.7 20.1 25.5 6.8 35.1 12.1 70.4 10.5 106.4-.2 4.5 1.8 8.2 4.2 11.8 19.1 28.8 19.7 51.7 23.2 85.6 4 39.9-11 69.6-20.4 102.2-1.4 4.9-6.7 19.3-9.6 23-2-5-9.4-3.1-7-10.2 3.8-11.3 2.7-27.7 2.6-33.4-.2-28.6-12.7-39-23-66-5-13.6-8.4-28.6-21.4-39-29.8 19.3-62.8 25.4-97.4 23-16.5-1-32.7-4.6-49.3-5.6a213 213 0 0 0-82.5 11.6 245 245 0 0 0-88.8 50.6 225.2 225.2 0 0 0-50.2 68.2A256 256 0 0 0 400 554a28 28 0 0 1-5.5 12.7c-3.1 4.4-7.8 4.2-12.7 3-4.5-1-5.5-4-6.5-8.2-6-26.3-11.6-52.8-28.6-75.1a26.6 26.6 0 0 0-30.3-10.2c-5.2 1.5-10 5-19.2 4 2.5-56.6 11.2-111 41.6-161.4Z" fill="#000"/>`,
  variant20: (components, colors) => `<g fill="#000"><path d="M1015.2 426.7c-1.3 43.6-21.8 77-52.8 103a274.8 274.8 0 0 0-52.9 58.7c-16 24-39.5 40.5-66.4 51.8-8.3 3.5-14 .8-17.4-7.2-.7-1.6-1.7-3.2-1.8-4.8-4.2-39-19.2-76-4.8-117.7a177.8 177.8 0 0 0 4.1-92c-14.2-71.4-55.7-119.7-56-120.2a8.3 8.3 0 0 0-14.3 0c-17.2 29.5-36.4 40-66.8 55.3-33.3 16.7-68.4 25.2-106.6 18.9-28.4-4.7-57.3-9-85.3 3.8-64.4 29.2-96.4 80.2-101 149.6-.8 10.3-1 20.5-5.3 30-2 4.3-4 9.2-9.5 9-5.3 0-5.7-5.6-7-9.5-6-19-14.3-37.1-24.6-54.2a66.1 66.1 0 0 0-22.2-20.8c-11.2-7.2-22.3-5-32 5.4-13.5 14.5-18.1 33.3-19.2 51.7-1.7 26.6-3.2 53.6 8.6 79.2 3.3 7.3 1.3 13.1-8.6 17.3-22.6 9.5-44 12.6-65.9-.5-2.2-1.3-5.6-2.1-6.3-4-6-14.8-19-14.1-31.3-14.7-37.8-1.6-49.7-36.4-38.8-64 3-7.4 4.4-15.4 10.4-21.7 4.7-5 2.3-9.6-4-13-36-19-38.7-69-5.6-94.4 9-6.8 12.1-2.6 22.6-7.4a8.3 8.3 0 0 0 4.8-8.4 398.2 398.2 0 0 1-1-47.3c1.7-38.7 16.5-68.4 53.7-84.8 9.8-4.3 19-9 29.9-10 8.1-.7 13.2-5 14.8-14.5 2.5-15 5-30 12-44 14.2-29.4 37.7-45.4 69.7-51 21-3.6 41.8-7.2 63-8.8 13.4-1 17.9-12.3 24-21A212 212 0 0 1 529 46.1c38.2-14 77-14.8 115.6-8.3a228 228 0 0 1 74.1 29.3c22.8 13 41.5 30.4 58.5 50 5.7 6.7 13.2 6.8 21 6.4 26.2-1.5 52.3.4 75.4 13.5 34.8 19.8 58.4 44.3 54.1 81.2-2 17-11.5 44.7-22 59.9a8.3 8.3 0 0 0 3 12.2c59.5 30.8 109.2 61 106.4 136.4Z"/><path d="M325.2 696.6c-15.7-1.5-24.3-10.8-23.3-23.7.6-7.6 3.7-9.7 10.8-6.1 27.9 14 43.6 7.5 52.8-22 1.1-3.7 1.6-7.4 6.2-8.7 7.3 2.6 7.4 10 7.2 14.9-1 22.6 4 44.5 6.5 66.6 1.3 11-2.4 15-13.5 14.4-19.8-1-31.2-9.5-36.7-28.8-1.5-5.4-4.2-6.8-10-6.6Z"/></g>`,
  variant19: (components, colors) => `<path d="M873.7 286.9c-3 3.5-7.7 4.1-8.3 9.7 12.2 7.6 24 16.3 29.7 30.8 7.3 18.3 1.5 35.4-4.7 52-10.2 27.1-25.4 51.8-39.4 77-4.5 8-6.2 17.5-13.6 26-3.8-9-1.8-16.6-1.3-24.4 3-49-2-96-37.3-134.2a60.8 60.8 0 0 0-27.4-19.3c-7.3 12.3-11.1 26.4-21 37.3-27 30-60.6 48.1-98.6 60.5-14.3 4.6-28.8 6.7-43.4 9.2-6.2 1-11.7 3.9-15.3 8.5-6.6 8.4-15.6 13-24.7 17.6a151.3 151.3 0 0 1-87.7 15.4c-5.8-.6-8.9.6-11.7 6.6-12.6 26.4-29 49.3-57.9 61.1a37.6 37.6 0 0 0-23.8 32.5c-.4 3.6.9 7.8-3.5 10.8-8.8-1.4-5-8.8-6-13.9-5.6-27.8-15.9-52.8-39.5-70.8-20.9-15.7-50.5 1.7-55.5 18.2-7.4 24.4-13.8 48.9-7.9 75.8 5 22.9 11.4 45.2 18.2 67.5.7 1.8.2 4-1.3 5.2-11.7-5.1-16.9-16.8-22.2-26.5-15-27.5-30.2-55.4-35-86.8-4.6-31.3.3-61.3 19-88.3 13-18.7 28.7-34.5 47.9-46.6 15-9.6 21.5-25 27.2-40.3 18.7-50.4 52.7-88.5 93.8-121.6a453.5 453.5 0 0 1 95.2-61c44.5-20.4 90.3-37.6 140.3-39.5 9.3-.4 18.4-2.7 27.9-.3 24.4 6.2 36.2 19.1 35 44-.3 6.8-1.2 13.5-1.9 21.6a97 97 0 0 0 33.5-6 588.8 588.8 0 0 1 87-19.9c18.6-3.2 37 .9 52.9 10.7 25.2 15.5 25 54.2 5.7 78-7 8.7-17 14-24.4 23.4Z" fill="#000"/>`,
  variant18: (components, colors) => `<path d="M324.7 314c15.4-17.5 31.1-32.4 53.6-39.5 24-7.6 45.4-3 66.4 8.4 5.2 2.8 10 6 15.7 9.3 30.5-37.7 62.8-73 100-103.5a387.2 387.2 0 0 1 93.2-56.9 165 165 0 0 1 96-11 96.6 96.6 0 0 1 57.8 35.6A165.5 165.5 0 0 1 843.7 258c0 7.8 3 11 10 13.5 14.3 4.8 28.4 9.6 36.8 24.6 13.5 24.5 13.2 49 3.4 74.2-11.6 29.9-32.4 54.3-47.8 81.8-11.2 20-20.4 41.8-20 66 0 7 1.5 14.4-4 20.9a22 22 0 0 1-5.1-15.8c.4-29.2-3.2-58.4-.2-87.7 1.1-11.1 6.8-21 3.8-33.6-4.4-18.8-18.1-31.2-26.7-47-2.2-4-7.5-4.8-12.2-6a1317 1317 0 0 1-54.6-14c-41.3-12-81.8-27.3-125-31.1A18 18 0 0 0 588 308c-17.7 15.7-39.6 25-58.1 39.3-44.4 34.4-91 66.6-124.3 113.1-14 19.7-26 41.6-28.5 67-.2 2-.3 4.3-2.6 5.6-5.8 1.2-7-3.8-8.4-7.5-6.3-15.7-15.8-30-28-41.6a27 27 0 0 0-37.1-1.3 89.4 89.4 0 0 0-21.4 34c-1.8 4.5-2 10.3-10.6 12.5-.7-77.2 10.1-150.1 55.7-215Z" fill="#000"/>`,
  variant17: (components, colors) => `<path d="M879.9 432.4c-70.1 14-182-53.7-265.8-105.6-4.9-3-11.3-3.2-13.7 4-12 36.1-42.4 55.2-70.3 76.6-11.3 8.7-23 17.3-35 25-29.7 19.1-39.7 50.9-53 80.6-10.5 23.8-26.3 42.2-51.3 51.4-11.7 4.4-14.3 2.7-14.2-10.1.1-22-6-43-18.8-60-20.4-27-38.8-31.2-67.5-11.4-6.5 4.5-9.1 14.7-14 22.9-9.7-3.4-13.6-12.8-18.2-19.9-24.7-37.9-35.1-80.4-37.6-125.1-1.1-21.3 6.1-41.3 11.8-61a192.4 192.4 0 0 1 51.5-89c23.8-22.6 52.3-34.5 84.1-41.2 26.6-5.5 53-6.5 79.7-4.4 8 .7 13.1-3.4 17.5-8.5a246 246 0 0 1 109.3-76.3c119.3-40.5 209.2 122.2 216.2 130.8 3 3.8 5.6 6.2 10.6 4.1 38.1-16.3 78.4-18.7 118.8-15 32.7 2.8 71.1 9.2 83.3 41.8 29.4 78.6-60 177.6-123.4 190.3Z" fill="#000"/>`,
  variant16: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M714 325.2c2.8-5.5 5.3-10.2 12.3-3.2a353 353 0 0 0 54 35.7c14.3 7.5 28.7 15 36 32 2.7 6 4 12.1 5.2 18.2.8 3.7 1.5 7.5 2.6 11.2 5.6 19.2 6.8 39.5 3.4 59.3-1.3 7.7-1.9 15.5-2.5 23.1l-.8 10c4.3 2.3 7.2 1.2 10.1 0l.9-.3c43.6-16.3 59.8-61.8 58.3-99.6-1-25.8-10.2-50.5-21.5-74l-9.2-19c-10.6-21.8-21.2-43.6-30.9-65.8a147 147 0 0 0-60.6-66.4A239 239 0 0 0 656.6 153c-52-2.5-104-4.3-156-3.2-8.9.3-17.7 1.6-26.4 3.9-33.8 8.1-62.7 26-89 47.5a542.4 542.4 0 0 0-104.9 113.9 187.4 187.4 0 0 0-26.4 56.2c-7.7 28-10.6 57-8.4 85.9 1.3 16.8-1 32.1-13.4 44.8-6.3 6.4-3.6 11.2 3.7 14.7 12.5 6 12.9 7.3 2.8 17-3.8 3.7-4 7.4-3.1 11.6.9 4.7 4.4 7 9 8 14.8 3.5 26-2.6 29-18.2a79.8 79.8 0 0 1 18-37.3c19-22.3 40.8-17.9 53.3-3.4 5 5.8 10 11.6 14.6 17.6 3.5 4.4 8.3 7.7 13.3 5.2 4.9-2.4 10-4.5 15.1-6.6 14.5-6 29.1-12 38-24.9 18.6-26.8 45-39 73.9-49 29-9.9 45-30.7 49.6-60.5a28.3 28.3 0 0 1 27.4-25c15.6-1.2 29.4 4 43.1 9.3l12 4.4c13 4.4 25.2 6 38.5 1a80.7 80.7 0 0 0 43.6-40.7Zm-68-7.2 2.9-3.1c2-2.4 3.1-3.6 4.2-4.7-.8 8.4-3.4 15.4-13.3 19.3.4-5.7 3.4-8.7 6.2-11.5Z" fill="#000"/>`,
  variant15: (components, colors) => `<path d="M312.8 320.2c21.6-47.5 56-81 101-104.8 24.8-13 49.8-26.4 77.3-32 39.6-8.1 79-7.8 117.7 7.6 38.2 15 77.3 10 116.6 1.4 50.3-11 95.4-1.3 134 35.8 34 32.7 51.1 70.8 49.8 117.8-.7 24.8-8.4 30.5-32.2 21.1-2.1 14.7-1.6 29.6-7.4 43.5a224 224 0 0 1-22.4 44c-6.2 8.7-5.2 20.1-9.9 29.4-8-.8-6.7-6.4-6.6-10.7a333 333 0 0 0-5.5-80c-5.8-25.8-16.3-49.6-41-63a45 45 0 0 0-38.5-.9c-20 9-36.9 4.5-54.8-4.3-29.6-14.5-59.8-13.5-89.9-1.4-32 12.8-50.5 39.2-65.3 68.3-4.3 8.4-4.1 19-6.2 28.5-1.1 5-2.2 10.7-8.5 11.3-5.7.5-10.4-2.3-14.4-6.7-11-12-12-27.7-16.2-43.3-7 15-6.8 29.8-6.6 44.5 0 6 .4 12 0 18-.6 9.2-2.1 19-13.6 20-10.3.8-17.1-6.2-21.2-15.1-2.7-6.2-4.6-12.7-7.4-20.6-6.7 7.6-6.5 15.8-8.4 23.2-4.4 16.7-7.8 33.8-16 49.4-2.6 5.3-4 10.7-12 11-8.3.3-9.5-5.3-11.8-10.7-.8-1.9-2.2-3.5-4.8-7.3-4.8 24 2.2 47-5.4 68.8-5.8-2-5.3-5.9-5.5-9-.7-19.8-8.4-37.6-18.4-53.6-9.9-16-22.5-30.5-45.6-27.6-7.2.9-11.7 6.8-19.3 7-13.9-55.3-6-108 18.4-159.6Z" fill="#000"/>`,
  variant14: (components, colors) => `<path d="M613 324c-59.5-29-155.6-70.2-189.9-89.6-34.2-19.4-9.5-18-11.6-69-2.1-50.1-25.2-85.3-9.2-98.8C430 43.6 502.4 27 589 39.5c96.3 14 156.3 39.4 185.3 97.6 27 54.3 24.5 91.5 11.2 119.5-17 35.5-48.8 79.3-80.4 82.3-31.6 3-92-14.8-92-14.8Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M405.9 185.5c-1.6 16.4-3.2 33.5-24 41.8-41 32.5-61.3 78-79.2 123.6-9.2 23.5-14.6 48.8-20 74l-2 9.1c-3.5 16.5-5.4 33-7.4 49.7-1.3 11.2-2.6 22.3-4.4 33.5-.6 3.2-.2 6 4.5 7 4.2-2.7 5.8-7.2 7.5-11.6.8-2.2 1.6-4.4 2.7-6.4 8.2-14.8 31.4-29.8 42.2-24.8 16.9 7.6 31.8 18.4 37.3 37.4 3.3 11.2 6 22.5 8.8 33.8l2.5 10.6.3 1.4c.5 2.5 1 4.8 4.8 5.1 3.8-2 3.9-5.4 4-9v-3.1c.4-2.6.4-5.2.4-7.7 0-5.8.1-11.6 3.5-17.2a166 166 0 0 1 98-78 98.3 98.3 0 0 0 46.9-29.1c23.5-27 48.2-52.8 80-70.4 17.4-9.7 35.1-15.9 56-11.7h.2c16 3.3 33.5 6.9 48.4-2 19.2-11.5 34.6-6.3 50 6.1 1.4 1.2 3 2.1 4.4 3 1.4 1 2.8 1.7 4 2.7 39.3 30 66.7 65.5 55.4 119v.3c-.7 3-1.4 6.7 4 9.5a111.9 111.9 0 0 0 32-89.6c-3.7-55.2-25.3-101.4-79.2-126l.7-2.4c13.5-45.8 13.7-46.4 8-79.4-10.7-63.7-48-105-108.2-125.9a556 556 0 0 0-81.4-19.5c-33-6.2-65.6-8.1-98.8-9-35.5-1.1-67.4 9.4-96.6 27.2-23.3 14.4-23 18.6-15.1 42.6 7.8 23.8 15.5 48.3 11.2 73.7-.6 3.7-1 7.7-1.4 11.7ZM600 128.6l10 5c41.4 15.2 56.4 48.4 66.8 85.2 9.3 32.6 4 63.8-8.7 94.4-4.3 10.2-12.3 13.4-21.7 8.8-10-4.9-20.4-8.2-31-11.5a208.9 208.9 0 0 1-32.9-12.6c-13.9-7.1-28.2-13.4-42.5-19.6a1161 1161 0 0 1-57.4-26.6c-19-9.3-38.1-18.6-57.7-26.7-13.4-5.5-15-13.7-12.3-24.6 3.7-15.4 6-30.6 4.6-46.5-1.8-20-4.4-39.7-12.7-58-3.9-8.5-3.4-11.5 7-11 56.8 3 113 14.2 166.5 33.5 7.6 2.8 14.8 6.5 22 10.2ZM770 137l-2.4-4.5c-4.7-9-9.4-17.8-16.6-25.2-5.1-5.4-10-5.8-17-3.7-5.7 1.8-11.2 3.9-16.7 6-9 3.4-18 6.9-27.9 8.7-16.1 3-32.2 9.3-46.1 19.8 52.6 58.2 60 122.5 28.6 192.8 22.4 8 42.5 3.6 59.9-10.5 26.8-21.7 46-48 56.4-82.4 11.4-37.5-2.4-67.9-18.2-101Zm-99.6-75.7c17.8 4.6 35 12.6 51.3 22l13 8.8c-14.5 7-29.3 11.8-43.8 16.6a745.8 745.8 0 0 0-26.6 8.9c-9 2.9-17.9 5.8-25.5 11.8-5.7 4.4-11.2 1.8-16.5-.7l-1.4-.7-13.3-6.2c-15.8-7.7-31.6-15.3-48.9-19.8l-17.2-4.6c-41-11-82-22-125.2-20.7-2 .1-3.8 0-6.1-.3l-4-.4a38.4 38.4 0 0 1 16-14.8c43.7-23.5 90.4-23.5 138-19.8 37.5 3 74 10.6 110.2 19.9Z" fill="#000"/>`,
  variant13: (components, colors) => `<path d="M829.6 275a191.3 191.3 0 0 1 18.7 70.6c.7 8.5 8.4 11 11.2 17.9 10.6 25.8 1.5 49.3-6.6 73-3.5 10.5-9.9 19.9-12.2 30.9-1.2 5.6-5.2 5.7-10.6 3.5 6-19 9.6-38 4.4-57.7a178 178 0 0 0-15.9-38.7c-3.4-6.4-10.6-6.7-15.2-10.7-9.3-8-21.1-12.8-28.8-23-3.7-4.8-9-4.3-13.5-.2a181.7 181.7 0 0 1-74.6 41.5c-35.3 10-71 19.6-108.4 21-32 1.2-63.7 2.2-95.3-2.5-5-.8-8.5 1.2-10.2 5.7-12.5 33.8-36.3 59-63 81.8a65.5 65.5 0 0 0-21.5 40.5c-2.3 12.5-5.6 24.8-6 37.7-8.7.6-8.3-4.9-8.6-10-1.8-30-29.8-63-59.4-70-9.7-2.2-24 7-30.6 20.2-2.9 5.7-4.9 11.8-12.2 14.6-10.4-13.8-9.5-30.6-12.6-45.9-6.7-33.5-1-66.8 5.4-100a308 308 0 0 1 37.2-92.8 277.3 277.3 0 0 1 82.3-92.4c23.4-16.2 47.2-31.2 74.8-39.5 18.1-5.5 33.1-17.3 49.6-26.2 17.2-9.3 33.8-17.4 53.8-15.3 13.3 1.4 23.3-1.7 30.8-14.9 5.5-9.5 16.2-13.5 28.8-11.7 19.7 2.8 38.8 8.5 59 9.8 30.8 2 55.8 17.9 78 38.5 24.4 22.5 40 49.7 47.5 82 3 12.9 5.6 25.7 7.4 38.7 1.4 9.7 11.2 14.6 16.3 23.5Z" fill="#000"/>`,
  variant12: (components, colors) => `<path d="M308.3 240.8c21.5-29 49-49 78.1-67.6 12.4-8 24.8-15.4 39-19 10.8-2.7 13.2-9.2 9.6-18.7-5.5-14.3-3-28.2-.2-42.5 5.8-29.4 29.2-32 51-16l4.1 2.7c8.4-7.2 7.3-18.8 13.5-27 8-10.5 15.8-19.3 30.5-17.4 13 1.6 17.5 11.9 22.1 21.7a92 92 0 0 1 6.6 41.2c0 8.3-1.3 16.8 1.2 26.5 18.5-7.8 37.4-12.1 55.9-17.8 33-10 66.2-9.9 100-9 24 .6 46.9 6.5 69.8 12.1a106 106 0 0 1 45 23.7c15.2 13.6 15.3 25.7 2.7 48 2.2 5.2 7.7 6.2 12 8.4a76.7 76.7 0 0 1 37.4 45.6 40 40 0 0 1-24.7 52l-10 4c3.8 8.6 9.7 16 11 25.3 3.2 22.9-13.4 44.6-38.3 50-34.1 7.5-67.4 3.6-100.6-6.7-30.4-9.5-59.2-22-86.1-39.2-10.5-6.6-20-14.7-30.2-22.3-11.2 9-12.8 22.6-17.7 33.8-13.8 31.3-38 51.8-64.5 70.5a141 141 0 0 1-70.9 25.3c-8.4.7-11.3 7.3-14 13a96.2 96.2 0 0 1-41 45.8c-14.2 7.9-19.1 22.8-24 37.8-8.7-3.2-10.6-10.3-13-17-10-29-47.5-41-69.8-23a60 60 0 0 0-20.6 29c-16.1-.8-27.9-11.8-34.7-30.5-10.7-29.2-5.2-56 11.6-80.5 4.7-7 4.8-13.7 6.1-21.2 8.9-50 18-100.2 53.1-141Z" fill="#000"/>`,
  variant11: (components, colors) => `<path d="M257.6 347.8c14.4-9.4 30.2-13.4 45-19.4a70.4 70.4 0 0 0 34-31.2c25.7-42 55.2-81.3 87.4-118.4a210.3 210.3 0 0 1 105.7-66.4c48-13.3 94.6-13.8 142.6.1 22.4 6.5 42.8 15 62.1 27.7 16.7 11 29.3 26 40.9 41.4 8.2 11 18.8 17 30.2 21.6a360 360 0 0 1 97 57.2c31 26 60.2 54.5 75.6 93 15.8 39.3 28 79.6 12 122.3-10 27-19.8 54-44.4 72.3-20.5 15.2-24 38.5-27.6 61.8-1.5 10-1.2 20.2-5.3 29.9-9.7 23.2-29 34.9-51.9 38.3-31.8 4.6-29.5 12.6-34.5-24.1a477.2 477.2 0 0 1-2.8-77.4c1.7-59.1 5.1-118.2-9.8-176.3-7.7-30-22-56.9-37.4-83.4-2.1-3.7-4.6-7.3-7-11-16.2 10.9-23.6 25.2-35.2 35.6-14.1 12.6-26.6 27.1-40.6 40-14.8 13.4-33.8 19.5-52.4 24.7-34.2 9.6-67.4 22.7-104.2 22.8-20 0-42.9 21.6-49 45.7-9 34.7-21.7 68-50.1 92.3a91.6 91.6 0 0 1-47.7 19.5c-11.5 1.7-16.8-3.2-16-15 1.5-24-1.9-47.2-16-67-9.8-13.4-21.2-27.4-41.8-23.2-18.3 3.7-25.2 16.5-31.2 33-9.5 25.8-11 52-9.6 78.9.1 2.4-.7 4.9-1.3 8.4-18.5-1-32.8-10.7-45.6-21.1-27-22-41.6-50.3-44.8-86.3-5.9-64.6 23.9-109.6 73.7-146.3ZM336.3 670.7c15.4-8.6 27-20.3 37.1-33.7 7 4.4 9.2 9.7 9.8 16.4 2.6 28 2.3 56 7.5 83.8 1.3 6.6 2.3 13.4 4.3 19.8 3.6 11.6-1.1 17.8-12 20.8-18.4 5-42.6-11.2-42.6-29.3a72.1 72.1 0 0 1-38.7-2.5c-20.4-7-23-22.3-8.4-38.2-14.2-5-29.2-7.9-38.6-22-5-7.6-3-13.8 0-20.3 2.9-6.2 9.6-9.5 16.2-8 16.6 3.9 35.2-.5 49.7 12.4 4 3.5 9.7 2 15.7.8Z" fill="#000"/>`,
  variant10: (components, colors) => `<path d="M285.9 361.5a626.9 626.9 0 0 1 50.8-83c14.5-19.4 28.8-39 47.6-54.5 24-19.9 50-35.2 80.2-44.6 25.8-8 51.2-6.9 77-5 7.7.6 11.5-2 11.8-9.5.3-7.6-.3-15.4.3-23 1.6-22.8 20-31.6 39-19.2a124.8 124.8 0 0 1 36.9 36.2c1.8 2.9 4 5.6 8.7 6.2 5.4-5.7 8.5-14 15.7-18.7 6-3.9 12.2-9.2 19.9-5 6.9 3.7 10 10.2 9.4 18.2v5.1c.1 13.4 0 23.1 18.4 29 26.3 8.4 49.2 26 70.6 44.5 40 34.8 62.7 80 73.3 130a488 488 0 0 1 12 107.6c-1 68 4.6 136 16.7 203 6.4 34.9 15 68.8 27.3 101.7 3.9 10.3 8.6 20.3 14.1 29.8 13 22.2 2.6 32.2-17.2 38.8-5 1.8-10.8 1.6-17.4 2.5 5.1 11.6-.8 15.3-11.5 17.2-43 7.7-30 7.8-71.5-4 6 11.6 0 15.8-10.1 17.3-26.6 4-52.5 4.8-75.3-13.2-6-4.7-9.4-10.8-12.8-17.2-4.3-8.2-2.4-14 6.2-18.6 34.4-18.4 57-48 74.3-81.7 15-28.8 25.6-59 30.1-91.4 1.7-11.7-.3-22.8-.4-34.2-.5-40-3-80.1 1.2-120 2-19.4 6.8-38.5 6-58.3-.6-18-6.5-27.4-23.5-31.4-27.7-6.6-54.7-14.5-79.1-29.8-6.6-4.1-15.6-3.2-22.6-.5-35.4 13.7-67.6 1-99.4-12.3-16.1-6.7-20.1-7.4-28.5 6.8-19.1 32.8-50.5 51.8-79.6 73.7-24.4 18.4-54.2 27.5-77.8 47.8-21.7 18.7-29.8 40.5-24.7 67.7a107.8 107.8 0 0 0 25.7 50.5c14.8 17.2 32.3 32.3 42 53.8 16 35 24.5 71 12.6 108.3-8 25.1-22.3 47.6-41 66.7-8.8 9-21.3 8-32.6 9.1-18.1 1.8-36.5 2.1-54.8 2.9-4.2.1-9.6.2-11.1-4.4-1.5-4.5.7-9 4.4-12.6 17.3-16.4 20.7-38.3 23.5-60.5a558.3 558.3 0 0 1-33.5 43.2c-10.7 12.5-21.4 25-36.5 32.8-28.1 14.4-56.6 12.3-85.3 2.5A108 108 0 0 1 169 849c-13-9-13.9-12.3-4.8-26-17.1-2-34-4.2-47.8-15.2-7.9-6.3-7-11.4 2.6-14.2 34.2-10.1 56.9-33.7 76.2-62.2 23-34 28-72.2 27.7-111.7 0-25.7 4.6-50.6 8.6-75.8 4.2-26.4 8.3-52.8 15-78.7 7.1-28.3 15.4-56.2 29.9-81.8 3.7-6.7 6-14 9.4-22Z" fill="#000"/>`,
  variant09: (components, colors) => `<path d="M696.2 325.5c-52.9-46.6-113 23.7-161.2 49.6a259.7 259.7 0 0 1-92.5 27.2c-10.3 1.2-21.4-2.5-33.4-4 5.7 12.2-.6 22.3-4.3 32.3a383.8 383.8 0 0 0-21.2 102.7c-.8 10-.8 29.5-10.2 31.3-8.5-11.5-10.5-23.4-14-34.7a88.2 88.2 0 0 0-33.9-45c-7.8-5.7-16.9-9.5-26.2-2a14 14 0 0 1-9-9.5c-7.7-25.8-14.2-51.6-7.5-78.8 6.6-26.7 12-53.7 22.8-79.4 5.3-12.6 15-22.4 24.6-32.4 2.7-2.9 6.4-5.2 5.8-9.5a110.4 110.4 0 0 1 5.9-43.5c5.5-19.9 18.2-37 35-51.5a211.3 211.3 0 0 1 55.7-33.1c6.8-3 10.3-7 11.5-13.6 10.6-55.4 80.7-79.5 128.6-62l1.2.4c11.8 3.3 45.6 5.8 58 3 25.8-6 49 2.7 72 9.7a149.8 149.8 0 0 1 58.1 33.7c3.7 3.3 7.7 4.6 12.6 4.2 21.8-2.1 39.8 4.7 55 18.1a16 16 0 0 0 11.2 4.5c36.3 0 58.6 16.6 69.3 46.4 1.5 4.5 4.9 7 9.4 8.6 28.6 9.8 41 30.4 46.4 55.1 1.2 5.6 4 8.8 8.8 11.4 13 7.2 21 17.2 22.2 30.9.4 4.3.8 8 6 10.2 16.8 7.2 20.2 20.8 19.3 35.1-.6 8.8-.6 18.2-7.4 25.8-4.3 4.9-.5 7.6 4 9.7 6.8 3.3 12.3 8.1 17.5 13 13.4 12.5 18 27.4 11.3 43.6-2.8 6.7-1.1 11.5 2.7 16.6 9.4 12.2 12.4 25.7 3 38.1-10.5 13.8-10.2 29.8-14.5 44.7-4.6 15.8-32.2 29.7-48.6 21.1-8-4.1-12.4-3-18.4 4.2-11.2 13.4-38 14.6-56 5a91 91 0 0 1-32-29.7c-2.2-3-3.3-5.6-8.6-5a54.8 54.8 0 0 1-56-28.1c-5.4-9-9.2-13.4-22.5-12-23.4 2.6-51.7-23.9-52.6-46.8-.4-10.1-.4-20.3-.1-30.5.2-8.8-4.3-15.8-12.2-20a49.5 49.5 0 0 1-27.4-34.8c-2.2-9.9-6-19.5-8.2-30.3Z" fill="#000"/>`,
  variant08: (components, colors) => `<path d="M853.5 464.9c-23.5-8.4-18.4-30.2-55.7-80.8-37.2-50.5-99.5-83.5-144.9-95.4-45.4-12-71.6-16-104.6.5s-100 59.7-121.6 100.6c-21.6 41-38.6 57.4-44.3 87.6-5.7 30-.7 48.2-18.8 30-18-18-33.5-17-26.1-56.2 7.4-39.2 91.5-225 270.5-225 105.6 0 207.5 86.3 228 131.2 20.4 45 17.5 107.5 17.5 107.5Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M887.2 963.3h8c5.2-.1 10.2.3 15.1.8 8.2.8 16 1.5 24-.6 1.4-.3 3-.3 4.6-.3 3.7 0 7.4 0 8.3-4.8 1.2-6-3.5-9.5-8.1-13h-.2c-39.6-29.8-34.5-74-5.6-103.3 15.6-15.7 32.2-32.7 36.8-54.3 10-46.7 3.8-92.1-23.3-133a448.8 448.8 0 0 1-39.1-77.2c-10.5-25.3-11.3-52.1-12.1-79-.4-13.1-.8-26.3-2.3-39.4-3.2-26.2-6.4-52.6-16.4-76.9a314.1 314.1 0 0 0-44.5-75.7c-28.8-36.3-60.8-68.6-103.4-88.1l-5.1-2.3c-21-9.7-42.1-19.4-66-20.4l-2.4-.1c-9.4-.4-18.8-.8-28.2-1.7a261.7 261.7 0 0 0-109 13.7 325 325 0 0 0-103.4 56 281.5 281.5 0 0 0-80 100.7c-4.4 9.4-8.4 19-12.4 28.6a321.1 321.1 0 0 1-28.4 57.5 330 330 0 0 1-15 20c-8.3 10.5-16.5 21-22.5 32.6l-4.4 8.6c-16.7 32.7-33.3 65.2-37 103.7-5.4 54.5 8.2 101.1 46 139.8 23.7 24 35.2 77.6 22 103-8.4 16.1-16.8 31.8-32.2 43.2-2.4 1.8-5 3.5-7.5 5.2a90 90 0 0 0-23.1 20.3c3.3 4 6.6 5.4 10.7 5.6l35 2 59.2 3c11.8.5 23.6.4 35.5.4 16.7 0 33.4 0 50 1.4 14.3 1.3 28.9 2.5 43.3-.8 7-1.6 11.2-5.5 11.8-11.7 2.3-21.8 3-43.4-15.1-60.4a114.1 114.1 0 0 1-14.8-17.6c-9.5-13.3-14-27.3-7.9-44.2l4.4-11.2c4.3-10.7 8.6-21.4 9.8-33.5 3.3-33.2-3.5-61.4-31.6-82.3l-7.8-5.5c-12.6-8.7-25-17.3-29.4-33.7-5.5 2.7-6.6 6.6-7.5 10.2a38 38 0 0 1-32.3 30.4c-15.8 2.4-28.9-10.5-36.9-21-14.6-19-21.3-43-22-67.7-.6-25 4.7-49 11.6-72.7 4-13.4 10.5-26 23.2-34.3 5.9-3.8 11.6-5.4 17.9-1.7 27.4 16 44.6 38.8 48 71v2.5c0 2.9-.2 5.8 3.8 7l.3-.5c4.2-6 4.3-6.3 4.5-14.5 1-41 15-76.8 42-108a459 459 0 0 1 43.9-42.5 1094 1094 0 0 0 19-17c6-5.6 11.7-10.5 17.3-15.3 18.2-15.6 33.8-29 45.8-53.7 1.6-3.2 7.4-15 13.4-15.1 2.5 2 1.6 6.2.7 9.8-.3 1.4-.6 2.7-.7 3.8-2 25 19.6 51.5 42 63 27 13.8 55.3 18.2 85 17.8 25.5-.3 41 11.2 49.7 34.5a59 59 0 0 0 38 38.2l1.7.6c11.8 4 25.7 8.6 29.8 21.2l1.4 4.2c3.8 11.3 7.6 23 7.9 35.3l1.4 69.2 1 46.7c1.5 71.2-24 130.7-77.2 178.3-1.6 1.4-3.6 2.4-5.6 3.5-5 2.7-10 5.4-8.5 12.3 1.4 6.3 6.1 6.3 11 6.3 3.1 0 6.3 0 8.7 1.6.5 4-1.2 7.3-3 10.6l-1.6 3.6c-21 50.3 8.6 87.4 53.3 99.5 28.3 7.7 57.1 7.7 86.7 7.8ZM701.7 282.6c-78.4-30.5-151.5-14.2-220 31.1a297.8 297.8 0 0 0-64 62.1 258.3 258.3 0 0 0-41.7 82.4c-1.2 4.1-2.6 8.2-4 12.3-3.5 9.6-6.9 19.2-7.2 30-13.4-8.5-16.9-18.7-13.5-34.2C367 395 399.8 334 459.5 291a252 252 0 0 1 101.2-42c182-35.5 297 108.4 279.5 203.6-16.6-81-61-139.9-138.5-170Z" fill="#000"/>`,
  variant07: (components, colors) => `<path d="M487.3 374c4 2.2 10 3.6 6.7 9-3 4.7-10.5.3-13.3-1.6-5.6-3.6-15.6-8.6-30.5-17.5-4.5-2.7-16.8 5 27.1 27.1 4.1 2.1 19.1 18.1-11.7 7-31-11-39-15.9-41.3-12.7-5.8 8.2 2.2 13.4 28.8 34 4 3 8.5 5.6 12.7 8.4 3.4 2.3 6.5 5.4 3.6 9.4-3.1 4.5-6.8 1.1-10-.8-33-19.3-43-23.2-49.2-24.2-4.4-.6-45.5-7.4 30.4 37 5.6 3.2 14.6 5 10.8 16.1-16.8-2.7-30.8-11.5-45.1-19.3-9.3-5-17.8-11.5-26.7-17.2-3.3-2.1 6 3.6 1.2 8.3-3.5 3.5 6.4 13.6 15.6 19.3 11.5 7 23.7 13.2 35.6 19.8 3.8 2 8.7 4.3 6.7 9.3-2.4 6-7.3 2.4-10.8.6-14-7.2-27.9-14.4-41.3-22.3-7.7-4.5-1.6 34.9 37.3 41.2a5.8 5.8 0 0 1 4.6 6.8c-.9 4.3-4.7 4.5-8.2 3.5-5.7-1.6-11.5-2.9-16.6-6.3-8.6-5.8-14.3-2.3-18 6.5-4.4 10.8-2.7 21.7-.7 32.6 1 5.4 2.8 10.7-.9 15.6-3.9 1-5-1.8-5.7-4-10.3-33.1-32.2-58-55.8-82-17.4-18-18.4-40.8-18.4-64.3 0-22.3 8.3-42.5 13.4-63.4 6.8-27.9 15.5-55 16.3-84.4a76.4 76.4 0 0 1 22.6-51.5c33.7-34.4 70.1-65.8 115.3-83.8 33-13.2 67.5-22.3 103.7-23.8 44-1.9 86.4 4.4 126.2 22.4 25.4 11.5 48.7 27.1 65 51 10.6 15.4 28.4 21 43.6 29.7C851.8 233 889 261.3 915 302c17.3 27.2 21.4 56.2 6.8 85.6-11.6 23.2-34.2 27.1-57.4 28.4-50.3 3-96.6-10-139-36.6-14.9-9.2-29.3-3.2-44.1-2.6-34.4 1.3-69.2 7.3-103.1.4-93.3-19.2-100.8-9-91-3.3Z" fill="#000"/>`,
  variant06: (components, colors) => `<path d="M289.9 351.2c15.7-46 43.6-81.8 80.1-112a353.8 353.8 0 0 1 109-61.4 467.6 467.6 0 0 1 120.3-25.4c38.5-2.9 76.8-2 114.4 4 29.4 4.8 61.2 23 67 61.4 1 6 112.3-13.1 144.9 39.4a78.2 78.2 0 0 1 9 45.6c-3.9 37.2-42.5 57.8-68 69.3-55 24.7-97.5 4.7-127 13.8-40.1 12.4-81 20.5-123.7 20.7-48.2.2-91.9-12.3-133.3-35.6-3.6-2-7.5-3.8-11-5.5-5 2.8-5.4 7.6-5.3 11.5.2 34.7-14.2 63.7-34.8 90.5a119.2 119.2 0 0 0-20.1 48.9c-3 14-5.3 28.5-11.5 41.6-2.7 5.8-6.3 13.3-15 11-8-2.1-8.2-10.1-7.8-15.9 1.2-19.7-8.4-35.2-17.8-50.9-17-28.4-46.1-33.4-67.6-4.2-3.9 5.4-6.8 12.5-18 9.7-3.9-52.3-3.8-104.8 16.2-156.5Z" fill="#000"/>`,
  variant05: (components, colors) => `<path d="M268.8 275.8c22.7-44 55.7-78 93.1-107.8 36.3-29 78.8-49.4 124.2-59.5a359 359 0 0 1 144.3-3.9A341.5 341.5 0 0 1 783.6 172c30 23.7 57.2 51.4 75.3 86.1 3.7 7 6.8 15.2 7.3 23 1.6 25.3 16.6 46.4 20.2 71.2 4.7 31.7-25 56-51.3 49.6-9.7-2.3-13.8.5-17.6 9a31.7 31.7 0 0 1-42.3 14.5c-12.3-6.4-23.6-13.5-38.8-13.3-9.7.2-18.2-7-25.2-15-5.5-6.3-12.3-11.4-19.6-18-15.2 13-29.6 4.7-39.7-6.8-28.2-32-62.6-32.8-101.2-28.2-36.4 4.3-60.2 23.9-82 50.3-16.8 20.4-56.9 24-66 21-19-6-16.4-2.8-10.5-.5 16.9 6.8 23.9 36 23.5 51.1a99.4 99.4 0 0 1-9 42c-4 8-2.8 16.7-2.6 25.2a91.4 91.4 0 0 1-16.6 53.8c-3.4 5.1-7 9-13.3 7.3-6.8-1.8-7.3-8.5-7.1-13.5.7-16-3.8-30.5-10.8-44.2-7-13.9-14.5-27.5-29.4-35.3-17-8.9-28.5 1.1-40.3 10-11.8 8.8-15.3 8-21.9-5.4-20-40.4-20-83.7-18.6-127.3.2-6 4.3-8.8 7.4-11.4-11.6-33.4 4-61.6 15.3-91.3Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M312.3 277.5a421 421 0 0 1 63.7-72.3 299.3 299.3 0 0 1 129-69c32.9-7.8 67-9.5 101.3-3.3 47 8.5 89.1 26 125.2 57.6 6.7 5.8 14.1 8 23.2 8.5 22.8 1.4 43.7 10.6 64.1 19.7a302.2 302.2 0 0 1 72.6 43.8c14.6 12.3 28 25.2 34 44.5 7.6 24-1 38.8-26.3 42.2-3.4.4-6.8.4-9.9 4.2 6.5 18.6 17.2 36.2 19.8 56.7 6.8 56.1-9 100.5-63.8 124-5.5 2.4-11 5.5-16.7.6-5.7-4.9-1-9 .6-13.7.7-2.2 1-5.4 0-7.3-6.5-12.2-6.6-25.4-7.3-38.6-.4-9.2-4-14.8-13-20.7-44.8-29.1-81.6-66.3-103.6-116-2.2-5-3.2-10.3-5.2-16.7-10.3 11-14.5 24.2-22.1 35.2-17.5 25.4-36.7 49-64 64.8-18.3 10.6-35.4 11.3-50.8-6.6-10.2 10-19.6 19.6-29.4 28.8a122.6 122.6 0 0 1-44 27.4c-8.1 2.9-16.7 5.3-24.7.6-6.5-4-10.5-.6-14.5 3-20.2 18.4-43 28.6-71.8 23.4-8.3 23 5 45.7 2.1 67.8-6.7 1.4-7.8-2-8.5-5.4-2.8-13.3-5.5-26.6-8-40a72.8 72.8 0 0 0-30.7-45c-16.1-11.9-39-1-48.8 19.9-15.7 33.7-14.2 68.5-5.7 103.5 4.5 18.6 12 36 21.2 52.9 5.6 10.2 15 15 23.4 21 6.2 4.5 22.6-3.6 30.5-13.8 2-2.7 3.5-6 6-8.3 9.4-9.5 16.3-7.9 19.4 5.2 5.9 25.2 9 51 11.9 76.7 2.7 24 2.9 48.3 11.4 71.5 8.6 23.2.7 41.2-22 50.5-18.5 7.5-60.3 7.3-75-13.2-8.3-11.5-19-14-30.8-17a70.1 70.1 0 0 1-52.2-47.4c-2.4-6.8-3.7-13.6.7-19.6 31.9-43.4 22.3-87.5 1.6-131.2-7-14.6-11-30.4-11.7-46.5-2.3-47.2 5.1-92.8 20.5-137.7 17.7-51.7 42.2-99.9 67.4-148 3-5.5 6.8-10.6 10.9-16.7Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M487.2 278c27.1-13.3 48.2-33.2 69-53.1 20.2-19.1 37.6-41.3 61.5-56.2 28.8-18 61.3-29.3 95.1-33 16.6-2 33-1.2 49.6-.6 46.6 1.5 93.1 48.7 88.6 96.8-1 11.3-.4 22.8-5 35.3 10.5-1.8 20-2.3 28.6-5.2 26.2-8.8 53.4-7.5 79.9-5.3a87.7 87.7 0 0 1 62.2 36.4c20 26.4 32.3 55.1 18.4 89a97 97 0 0 1-41.6 49.6c-12.5 7-20.5 14-22.4 29.6-5.2 41.5-50.2 69.6-90.6 57.2a87.3 87.3 0 0 0-35-4.5 104 104 0 0 1-73.3-20.6c-22.7-16.7-47-22.7-73.2-24.8-29.9-2.4-58-13-87.5-16.8-27.4-3.6-54.2-10.4-81.5-14-16.2-2.3-29 7.6-40.6 17.9-33 29.2-53.8 66-66.2 108-6 20.4-18.6 36-37.2 46.7-6.9 4-10.6.8-10.1-5.3 1.7-23.2-5.8-44.7-10.8-66.6-4.7-20.2-12-39.8-26.3-55.8-12.9-14.5-31.5-18.2-42.9 6.3-15.8 34-16.2 69.6-11.9 106 2.4 20.3 7.5 39.1 19 56a69.8 69.8 0 0 0 21.5 19.5c11 6.8 30.4-2.4 38.8-17.8 2.5-4.7 3.3-11 11-11.5 10 69.2 22.2 138 35.2 206.6.5 2.6-1.3 5-5.3 5.8-6.4-4.4-7.2-12.8-9.3-19.4a44 44 0 0 0-12.4-18.8c-26.7-26.1-58.4-46.4-85-72.7-32-31.7-47.2-69.7-43-115 3.6-37.7 6.7-75.4 6.8-113.3.3-49 11-95.3 40.4-135.6 27-37 61.4-62.5 108.1-69.6 19.8-3 37.8-12.5 56-20.6 7-3 13.8-6.6 21.4-10.5Z" fill="#000"/>`,
  variant02: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="m765.1 235.9-.5-.7c-32.5-40.3-71.6-67.2-123.5-75a296 296 0 0 0-183.2 28 246.7 246.7 0 0 0-92.3 78.2l-.4.5c-10.1 14.4-20 28.4-40.2 30.4-10.5 1-19 8-27.4 14.6l-1.3 1c-26.3 21-44.3 48-56.2 78.9-7.6 19.8-14.1 40-19.6 60.4-3.2 12.1-6 24.5-8.7 36.8-3.9 17.5-7.7 35-13.1 52-11 34.6-23.7 68.6-36.5 102.6a11512.9 11512.9 0 0 0-7.9 21c-5.6 15-11.2 30.2-19.7 43.5-14.3 22.7-28 45.4-35.8 71.3-6.4 21.2-2 38.8 16.4 51.8a530.3 530.3 0 0 0 80.2 46.5 558 558 0 0 0 114 39.2c29 6.6 59.4 9.8 86.3-4.2 14.4-7.5 28.7-9.6 43.4-11.8l3.5-.5a18.6 18.6 0 0 0 16.4-13.8c11.3-34.1 18-69.1 16-105.1-.5-9.7-2-19.3-3.6-29-1.3-8.4-2.6-16.9-3.3-25.4-3.7-46.5-21.4-88.7-40.8-130-13.6-29.4-25.4-58.2-21.2-91.6 3.2-26.3 24.9-53.9 44-58 9-2 18-3.8 27.1-5.7 18.4-3.8 36.7-7.6 55-12 43.3-10.2 82.2-29 117.7-55.4 3-2.2 5.6-4.8 8.2-7.3 4.2-4.2 8.4-8.3 13.8-10.7l1.4 1c.6.5 1 .8 1.3 1.3 20.2 42 51 74.4 90.1 99.4 12.8 8.2 25.6 16.4 38.2 25 13.7 9.2 23 20.2 21.9 38.8-.7 12-.5 24.2-.3 36.4.3 13.4.5 26.9-.5 40.3-.7 10.6.6 21 2 31.3 1.8 14.9 3.7 29.8-.4 45.5-1.5 5.6-2.8 11.2-4.1 16.8a282 282 0 0 1-13 43.8 163.6 163.6 0 0 1-54.4 69.7l-4.8 3.5c-13.8 10.4-28 21-45 27-.1 0-.3 0-.5.2-4.8 1.6-10.5 3.6-8.8 11.6 8.8 2.4 16.6-.4 24-4.7a94 94 0 0 1 10.1-5l16-6.7c17.4-7.2 35-14.4 51.2-23.7a393.8 393.8 0 0 0 58.5-39.8c33.6-28.2 63.4-58.3 73.3-103.5 6.7-30 .7-55.4-21.3-77a30 30 0 0 0-2-1.6c-1.9-1.6-3.8-3.2-4-5.8 25.3-44.4 41-90.9 33.2-142.5-6.8-46.2-25.6-86.9-59.9-119.4a209.6 209.6 0 0 0-82.7-46.4c-5-1.6-8-4-9.8-8.8-3.4-10-9.7-18.3-16.5-27.2ZM379.3 587.4c0 .9.3 1.7.5 2.5 2.8 15.4 4.8 28.8 7.2 44.2v.2c-11.4-7.4-15 .4-18.9 8.4l-.1.3a65.5 65.5 0 0 1-14.6 20.4c-16.9 15.7-45.2 3.5-57-22.4a221.2 221.2 0 0 1-22.4-89.5l-.1-4.8c-.3-18.8-.6-38.5 13-54.9 6.6-7.9 15-14 24.5-17.9 10.5-4.2 20.5-3.5 28 7.7 21.5 32.2 37.2 66.5 39.9 105.8Z" fill="#000"/>`,
  variant01: (components, colors) => `<path d="M231.7 284.6c33.2-22.3 65-45 88.9-76.5 14.5-19.2 26.5-40.7 42.8-58.3C396 114 432.8 83 477.2 61.6c40-19.2 82-25.4 125.4-29.8 32.6-3.2 65.4-2 97.7 3.7 32.9 5.6 56.5 19 58.8 60.4.5 9.9 4.2 14 14 13.2 29-2.5 55.5 7.2 81 19.2 27 12.7 45.7 40.7 24.8 78.7a272.8 272.8 0 0 1 53.3 30.6c25.8 18.7 38.6 57 25.4 84.7-9.6 20-29.7 26.8-50 31.9-18 4.5-36.2 2.5-54.9-1-5.6 13.1-9 26.9-23.3 33.7a97 97 0 0 1-58 9.3c-26.4-4-50.6-15.2-69.3-32.6-22-20.7-45.6-20.9-72-16.5-15.6 2.6-31.5.7-46.6-3-24.3-5.8-48-13.8-72-21.1-17-5.3-30 .3-37.5 16.3-11.7 24.8-11.6 52.2-15.8 78.3a148.6 148.6 0 0 1-33.7 76.6c-16.3 18.8-20.6 41.2-23.6 64.5-.9 6.6.5 14.4-7.5 17.4-8.3 3.1-12.1-4.1-16.8-8.8-11.5-11.7-14.7-27.4-20-42.1a140.3 140.3 0 0 0-24-43.1c-12.7-15.3-25.5-14-39.4-.4a51.6 51.6 0 0 0-15.7 35.8c0 4-2.3 7.6-5.8 9.5-11.5-17.7-24.5-34.5-34-53.2-10.3-20.4-23.5-39-33.1-60-20.5-44.2-13.5-97.5 27-129.2Z" fill="#000"/>`,
  hat: (components, colors) => `<path d="M319.4 447.9c-5.2-33.5 7.2-101.6 19.9-129C352 291.7 387 229.5 411 213.5c24-15.9 77.8-40 96-50.3 18.2-10.3 60.4-19.7 89-18.5a312 312 0 0 1 95.3 19.8c30.3 12 73.4 32.5 95.2 57.3 21.9 24.7 25.4 22.7 43.8 52.8 18.4 30.1 21.2 48.8 28.4 59.8 7.3 11 31.8 25.5 51.4 50.6 19.7 25 28.5 28.9 34.7 51.8 6.3 23 7.3 29 2.5 37.3-4.7 8.2-14.9 21.3-27.1 21.3-12.3 0-28 2-46-11.7-18-13.8-34.5-17.2-47.7-33.9-13.2-16.7-26.7-14.6-42.2-30-15.5-15.6-27.7-12-56.4-21.4-28.8-9.4-36 9.6-63.2-3.4-27.1-13-32.6-1.6-51.8 10.5-19.2 12.1-38 24.7-58.5 31.8-20.5 7-67.3 20.9-87 18.4-19.6-2.5-44.3-13-65.6 1.2-21.4 14.2-28.9 18.8-37.2 21.8-8.4 2.9-7.6 2.2-15.5-5-7.9-7-6.1-7.5-13.7-10-7.5-2.6-16-15.7-16-15.7Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="m353.3 506.3-2.7-7.4a64 64 0 0 0-5.7-13.4c-6.9-11-2.4-17 7.1-22.5 5.8-3.4 11.3-7.3 16.8-11.2l3.3-2.3c19.6-13.8 39.7-17 62.2-6 21.3 10.6 43.7 7.2 66.2 2.4 47.7-10.2 90.2-31.4 131.2-57.1a296.8 296.8 0 0 1 86.3-37c32.8-8 66.5-6.5 99.5 4 23.3 7.5 46.2 15.5 65.1 31 23.2 19.2 45.4 39.7 54.9 69.8l.5 1.6c1.5 4.4 3.4 9.8-2.8 11.5-4.5 1.2-5.7-2.7-6.9-6.4-.3-1.2-.7-2.3-1.1-3.2a165.9 165.9 0 0 0-77-79 195.5 195.5 0 0 0-123.9-18.7c-12.5 2-24 7-36.1 12.3-7.5 3.2-15 6.5-23.3 9.2 6.3 3.4 11.5 3.9 16.5 4.4.6 0 1.3 0 2 .2 47.8 5 93.8 15.8 133.5 45a215 215 0 0 1 17.8 15.1c5.1 4.7 10.3 9.5 15.8 13.7l1.5 1.2c15 11.5 30 23 49.4 26.7 28.4 5.3 47.2-13.8 39.8-41.6-8.3-30.9-29.7-53.1-52-74a258.5 258.5 0 0 0-89.5-54.4c-41.9-15.3-85-17.5-128.3-13.6-43.2 4-86 12.4-126.6 28.2-20.5 8-40.4 17.7-60.2 27.4a4282 4282 0 0 1-8 4c-39.8 19.3-74.3 46.5-108.8 73.6l-16.3 12.8c-2.1 1.7-3.7 4-5.3 6.4-2.9 4.3-5.8 8.8-12.6 9.4-1.7-11 5.8-17.7 12-23.2l1.5-1.3c23.1-20.5 46.5-41 72.8-57.5 7-4.4 9-10 9.6-18a371 371 0 0 1 37.9-140.2l7-14.5c6.8-14.7 13.7-29.4 23.4-42.9-58.2 21.7-101.9 60-134 113.2-32.3 53.4-40.2 111.8-37.5 174.8-8.8-5-9.2-10.7-9.6-16.6a285 285 0 0 1 19.6-130 270 270 0 0 1 77-106c26.4-21.7 55-39.5 88-49.4 6.3-1.9 8.4-6.7 10.6-12l.5-1c6-14 9.5-14.8 20.5-4.9 5.5 5 10.7 6.4 18.5 5 32.1-6.1 64.1-4.7 96.3 1.6 71 14.1 127.8 51.1 172 107.4a223.4 223.4 0 0 1 39.2 75.2c2.7 9 8.4 17 16.2 22.3 29.9 21.3 54 47.6 70.1 80.9 7.3 15 10 31.5 1.9 45.2a42.4 42.4 0 0 1-47.2 22c-18-3.2-32.8-10.7-46.6-21.6l-14.7-12c-20.3-16.6-40.6-33.3-65.5-43.6a299.6 299.6 0 0 0-125.6-23c-13.6.5-25.1 7.9-36.4 15.1l-8.2 5.2c-40.5 24.2-85.4 34.8-131.1 42.8-9.7 1.7-19.7.2-29.1-2.6-7.5-2.3-11.1.7-14 7-10.2 22-18 44.7-18.3 69.6 0 7.5-.8 15-1.5 22.6-.4 4-.8 7.8-1 11.7-.5 6.1-3.6 9.6-9.7 9.7l-4.5.2c-6.1.2-12.4.5-19-1.5-3.2-15-8.5-29.4-13.9-44-3.3-9.2-6.6-18.3-9.5-27.8ZM676 175a274.3 274.3 0 0 0-107.7-22.3c-34.8-1-58.8 17.8-72.8 48.1l-7.9 16.8a523 523 0 0 0-32.1 79.2c-6.5 23-10 46-13.7 71.8l-.6 4.6c110.7-63.6 226-93.4 351.7-69.7-11.2-31.4-32.2-54-52.8-76.3l-1.7-1.9A225.9 225.9 0 0 0 676 175Zm30.9 3.7a143.6 143.6 0 0 1 45.8 24.7c46 32.5 76.4 74.6 96.3 125-10.5-3.3-20-8-29.3-12.8L811 311c-4.6-2.2-7.4-8.6-10-14.5l-2-4.3a317.8 317.8 0 0 0-89.7-109.1 6.4 6.4 0 0 1-2.4-4.6Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/lips.js
var lips = {
  variant30: (components, colors) => `<path d="M169 101c4.8-14.2 4-16.2-9.8-18.7-10.2-1.8-19.3-6.3-29-9.4-10.9-3.5-18-13.8-29.5-16.5-6 29.8 33.7 56.5 68.2 44.7Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M97.6 96.6a76.7 76.7 0 0 0 67.5 21.2l6.4-2.5c4.8-1.9 9.2-3.5 13.2-5.8 5.2-3 9.3-9.2 4.8-13.8-10-10.3-5-16.2 4-22.2 4-2.6 6.4-6.2 4.3-10.7-2.7-6-8-3.8-12-2a50 50 0 0 1-17.4 3.3c-24.8 2.8-44.9-9-64.8-20.5l-.6-.3c-11.8-7-19-4.6-20.5 9.2a50.7 50.7 0 0 0 15.1 44.1Zm61.6-14.3c13.9 2.5 14.6 4.5 9.7 18.8-34.5 11.8-74.2-15-68.2-44.7 6 1.5 11 5 15.8 8.6a49 49 0 0 0 13.7 8c3.3 1 6.5 2.2 9.7 3.4 6.3 2.4 12.5 4.8 19.3 6Z" fill="#000"/><path d="M67 37c8.2 3.7 7.7 9.3 4.2 15-2.6 4.5-6.5 7.2-11.7 4-4.8-3-3.7-7.1-1-11 2.2-3 3-7.3 8.5-8Z" fill="#000"/>`,
  variant29: (components, colors) => `<path d="M141.7 79c-3.2 7-5.7 14.2-6.1 22-.2 4.6.8 9.8 6 11.6 5.4 1.9 9.1-1 12.8-5.6 6-7.5 7.4-16.2 7.5-25.1 0-5 1.3-11.8-6.1-13.7-7.6-2-10.7 3.1-14 10.7Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M140.4 59.5c-14.9 15-17.2 33.4-14.1 54.3 5.4 10.8 14 11.2 23.4 9.9 21.3-2.9 39.6-34.7 26-58.5-9.4-16.3-22-19-35.3-5.7Zm-4.8 41.4c.4-7.7 2.9-15 6.1-22 3.4-7.6 6.5-12.7 14-10.7 6.7 1.7 6.4 7.3 6.3 12v1.7a39.1 39.1 0 0 1-7.6 25.1c-3.7 4.6-7.4 7.5-12.8 5.6-5.2-1.8-6.2-7-6-11.7Z" fill="#000"/>`,
  variant28: (components, colors) => `<path d="M177.4 123.6c-9.2-12.1-17.5-25.4-34-29.1-3.8-.9-5.8-3.7-5-7.6.7-4.3 4.2-5 7.7-5 7.2-.2 14 .3 18.7-7.5 2.4-3.9 8.7-4 13-2 22.9 10.8 42 32 41.6 60-.2 11-6.1 17.2-14.7 22-7.9 4.5-14.7 2.6-22.5-2.2a71.7 71.7 0 0 1-24.3-23.4 105 105 0 0 0-27.1-26.7c-1.7-1.3-3.5-2.6-2.6-6 15-2.2 25.4 5.6 34 16.3 3.8 4.8 11.8 23.8 26.6 30 11.1 4.7 19.1 2.2 20-9.5 1.4-18.4-24.7-47.3-43.9-46.8 12.7 12 23.4 24 25.5 40.9-6.5 2.5-9.4-1.6-13-3.4Z" fill="#000"/>`,
  variant27: (components, colors) => `<path d="M203 92.2c5.7-4 7-10.6 8.7-16.5 2-7-1.7-13-8.8-12-8.2 1-16.6 1.4-24.6 5a65 65 0 0 1-54 1.2c-8.1-3.7-16.7-6-25.5-7.1C86 61.3 80.5 67 81 79.5c.4 10.9 10.2 19.6 23.5 20.1 32 1.3 63.1-12.1 95.4-6 .4.1.8-.3 3-1.4Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M123.6 54.3c-10-5.3-20.7-10.8-34-7.2C68.1 55.6 62.4 69.3 68.5 90c6.2 21 36.6 27.8 55.7 24.8 5.5-.8 11-2.3 16.6-3.8 13.8-3.6 27.6-7.2 42-1.8 13.1 5 23.4-.7 33-8 11-8.3 15.3-33 8.6-44.5-4.8-8.1-21.5-13-32.4-9a125 125 0 0 0-20.8 9.5c-14.3 8.6-27.5 7.1-42.1 0l-5.5-2.8ZM211 77.8c-1.5 5.4-3 11-8.1 14.4a62.1 62.1 0 0 0-3 1.4c-18.4-3.5-36.5-.6-54.6 2.3a208 208 0 0 1-40.8 3.7c-13.3-.5-23-9.2-23.5-20C80.5 67 86 61.2 98.8 62.7c8.8 1 17.4 3.4 25.5 7a65 65 0 0 0 54-1.1c6.6-3 13.4-3.7 20.2-4.5l4.4-.5c7.1-1 10.8 5 8.8 12l-.6 2.1Z" fill="#000"/>`,
  variant26: (components, colors) => `<g fill-rule="evenodd" clip-rule="evenodd"><path d="M104.5 69.3c5.8 1.4 12 3 10 11.7-4 1.5-6.9-.3-9.8-2.1-3.5-2.1-7-4.2-12.2-1.2 1.5-8.5 5.9-10 11.2-8.6.3 0 .5 0 .8.2Zm93.3 5.8c3.4 3.2 1.2 7-1.4 10-1.3.5-2.5 1.1-3.6 1.7-3.5 1.9-6.4 3.4-10 1.6-3-5.4-2.7-10.4 3-13.7 3.8-2 8.6-2.6 12 .4Zm-24.2 13.2c1.2-7.3-1.2-11.4-9.3-10.4-4.9.7-9.6 1.9-8.8 8.2.7 6.6 5 6.2 9.1 5.8l3.6-.2c1.5.1 3-1.1 5.4-3.4ZM126.3 106l1.5-.3c1.5-.2 3-.5 3.2-3-16.9-.8-30.7-8.7-44.4-20.5a40.8 40.8 0 0 0 39.7 23.8Zm.2-20c2.4 6.8 7.8 6.8 13.3 5 3.8-1.4 3.5-5.4 3.3-8.7-.4-5-3.8-6-8-6.3-6.1-.5-8.2 2.8-8.6 10Z" fill="#fff"/><path d="M186.9 60.6a76.9 76.9 0 0 1-41 4.6c-13.1-.8-24.3-4.5-35.4-9C99.3 52 83.6 58.4 76 69.5c-6.7 10-6 20 3.5 30 10.8 11.5 24.3 20.7 40 19.6 9-.7 18-1.6 27-2.6 20.7-2.1 41.3-4.3 62.4-3 17.5 1 26.1-15.5 21.2-32.7-5.7-19.4-22.6-27.3-43.3-20.1Zm-22.6 17.3c8-1 10.5 3 9.3 10.4-2.4 2.3-4 3.5-5.4 3.4-1 0-2.3 0-3.6.2-4 .4-8.4.8-9.1-5.8-.8-6.3 4-7.5 8.8-8.2Zm-38 28 1.5-.3c1.5-.2 3-.5 3.2-3-16.9-.8-30.7-8.7-44.4-20.5a40.8 40.8 0 0 0 39.7 23.8Zm71.5-30.8c3.4 3.2 1.2 7-1.4 10-1.3.5-2.5 1.1-3.6 1.7-3.5 1.9-6.4 3.4-10 1.6-3-5.4-2.7-10.4 3-13.7 3.8-2 8.6-2.6 12 .4Zm-71.3 10.7c2.4 7 7.8 7 13.3 5 3.8-1.3 3.5-5.3 3.3-8.6-.4-5-3.8-6-8-6.3-6.1-.5-8.2 2.8-8.6 10Zm-22-16.5c5.8 1.4 12 3 10 11.7-4 1.5-6.9-.3-9.8-2.1-3.5-2.1-7-4.2-12.2-1.2 1.5-8.5 5.9-10 11.2-8.6.3 0 .5 0 .8.2Z" fill="#000"/></g>`,
  variant25: (components, colors) => `<path d="M104.4 64.4c-14.7 4.9-15.7 8.4-8.6 22a59 59 0 0 0 17 18.4c29.7 23.5 71.7 13.1 91.8-12.8 6.2-8 6.6-19.1 1-27.6-5.4-8.1-13.8-3.4-20.8-.7-4.5 1.8-9.1 1.5-13.7 2-21.7 2.6-43-5-66.7-1.3Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M83.3 85.7c10 24.5 30.3 35.6 54.6 43.5a87.6 87.6 0 0 0 75.5-28c9.3-9.9 11.5-33.9 4-44.3-6.7-9.2-17.8-10.9-34-4.4a48 48 0 0 1-24.8 3.3l-6.2-1c-16.8-2.2-33.5-4.6-50.7-1.5-17.4 3.2-25.1 15.9-18.4 32.4Zm12.5.6c-7.1-13.5-6-17 8.6-22 12.5-1.9 24.4-.7 36 .5 10.3 1 20.4 2.1 30.7 1 1.3-.3 2.7-.3 4.1-.4a30.3 30.3 0 0 0 11.9-2.6c6.5-2.7 13.7-5.7 18.6 1.6a23.7 23.7 0 0 1-1.1 27.6c-20.1 26-62.1 36.3-91.8 12.8a59 59 0 0 1-17-18.5Z" fill="#000"/>`,
  variant24: (components, colors) => `<path d="M197.7 98.9c-6-3.3-11.2-6-16.2-8.9a25 25 0 0 0-24-2 158.4 158.4 0 0 1-49 12.9c-12.6.8-25.3-8.2-25.7-18.7-.2-3-.8-6.2 3-7.4 2.8-1 5.2-.8 8 1.7 15.6 14.3 17.8 14.5 36.2 4.6 7.1-3.7 14-7.5 22-9.8 16.9-4.9 31.4-2 44.3 10 4.6 4.2 9.9 6.4 16.2 2.5 2.9-1.8 6.8-2.9 9.2.5 3 4.2-.7 7-3.4 9.7-5.5 5.6-11.2 10.7-20.6 4.9Z" fill="#000"/>`,
  variant23: (components, colors) => `<path d="M182.3 95.7c-29.2 14-65.1 3-84.2-16-2.3-2.3-3.8-5.6-5.3-8.6-1-2.3-1.6-5 .7-7.1 2.2-2.1 4.7-1.8 7.1-.7 2.6 1.3 5.6 2.5 7.5 4.5 12.1 13 28 16.4 44.7 19C162 88 169 82.3 177 80.2c5.3-1.4 11-9 15-.7 3.3 6.8-1.3 12.9-9.7 16ZM66.6 57.4C71 45.2 80.3 40.6 90.8 37.9c5-1.3 10.8-1.7 13 4.3 2.4 7-3.2 10.9-8.3 12-7.3 1.4-12 4.6-15.4 11.2-2.2 4.3-5.7 9.7-11.7 7-7.2-3-3.8-9-1.8-15Z" fill="#000"/>`,
  variant22: (components, colors) => `<path d="M188.2 86.4c-26.7 11.3-52.6 12.5-78-.5-6.5-3.2-12-2.4-18.7.7-3-9.6-3.7-18 3-25.5 2-2.1 3.9-5 7.4-3.7 3.1 1 5 4 4.2 7-2 7 3.5 7.8 7.4 9.7 26.8 13.6 52.6 8.7 78.1-4.1 4-2 4-5 3.7-8.6-.3-3.7.8-7 5.3-7.2 4.5-.2 7.6 2.4 7.9 6.7.5 7.1 0 14.3 0 22.8a22 22 0 0 0-20.3 2.7Z" fill="#000"/>`,
  variant21: (components, colors) => `<path d="M175 75.5c8.2-5 11.5-.1 14.5 5.4-11.4 17-50 20.1-60.7 3.4 15-5.2 31.3-1.5 46.1-8.8Z" fill="#000"/>`,
  variant20: (components, colors) => `<path d="M101.4 93.5c-2.6-12.2-2.9-25.4-21.6-18.7-2.6.9-5-3.7-3.1-6.7 4.4-7 10.7-11.9 19.6-10.9 10.6 1.3 20.9 10.6 20 19.5-.7 8.1-2 17.4-14.9 16.8Z" fill="#000"/>`,
  variant19: (components, colors) => `<path d="M169.6 96c-10.4-12.4-20.6-23-37.9-20.7a4.8 4.8 0 0 1-5.6-4.2c-.5-2.8 1.1-4.7 3.2-6.5 7.8-6.8 22-6.8 34.6.3 11 6 18.7 19.7 16.9 29.4-1.7 8.6-5.8 6.7-11.2 1.7Z" fill="#000"/>`,
  variant18: (components, colors) => `<path d="M125.4 111.5c-9.6-13-11.7-29.2-24.6-39.4-7-5.7-14.7-8-22.8-10.6-3.7-1.1-9.3-.7-9.3-6.7-.1-6.7 6-6.6 10-7.7 12-3 22 4 30.6 9.7a60.3 60.3 0 0 1 27 46.7c.6 6.5 1.2 15.8-11 8Z" fill="#000"/>`,
  variant17: (components, colors) => `<path d="M73 47c3.7-9.7 10.6-11 13-2.3 8.5 28.2 30.5 40 55.4 49-5.2 10.2-15.5 11.2-28 5.3C91.3 88.5 80.6 69.5 73 47Z" fill="#000"/>`,
  variant16: (components, colors) => `<g fill-rule="evenodd" clip-rule="evenodd"><path d="m124.6 96.7 2.8 10.8c3.4 2.5 5 5.2 1.8 5.3-8 .4-28.1-18-31-26.6-2.4-6.6-2-12.3 5.6-13.1 2.5-.3 4-1.9 5.3-3.5 1.5-1.7 3-3.4 5.9-3-10.2 20.5-9.4 23 9.6 30Zm54.9-5.4c-4.2 20.3-13.8 27.6-35.3 27h-3c-2.8 0-4.7.2-6-2l.8-2c14.3 3.1 19.4-6.3 24.4-15.6l2.5-4.4a44 44 0 0 0 2-3.9c.7-1.7 1.5-3.4 2.6-5 2-2.8 4.7-5.2 8.5-3.8 4.6 1.8 4.3 6 3.5 9.7ZM135 95c1.3 8.7 6.2 6.1 10.2 2.7 2.6-2.3 4.5-5.4 6.4-8.4l1-1.6c1.7-2.8 3.7-6.6 0-8.9-3.5-2.3-6.8-1-9 3.4-1.4 3-3.6 6-6.2 9.4l-2.4 3.4Zm-4.7-23.1 3-2.8c3.5 5.4.9 9.5-2.2 14.3-1 1.4-1.8 2.8-2.6 4.3-6.8-8-2.4-12 1.8-15.8Z" fill="#fff"/><path d="M177.3 67.5c15.6 10.2 18 24 6.8 37.8a45 45 0 0 0-4 6 37 37 0 0 1-5.2 7.5 43.4 43.4 0 0 1-52 5.6l-4.7-3A83.8 83.8 0 0 1 93.1 100C81 83 82 78.4 96.7 63c4-4 8.5-6.9 13-9.8 2.8-1.7 5.6-3.5 8.2-5.5 10.4-8 25 2.1 27.9 18.1 10.2.5 20.4 1 31.5 1.7Zm-33.1 50.7c21.5.7 31-6.6 35.3-27 .8-3.7 1.2-7.8-3.5-9.6-3.8-1.4-6.6 1-8.5 3.8-1 1.6-1.9 3.3-2.7 5-.6 1.3-1.2 2.7-2 4l-2.4 4.3c-5 9.3-10 18.7-24.4 15.5l-.8 2.1c1.3 2.2 3.2 2 6 2h3Zm-19.6-21.5 2.8 10.8c3.4 2.5 5 5.2 1.8 5.3-8 .4-28.1-18-31-26.6-2.3-6.6-2-12.3 5.6-13.1 2.5-.3 4-1.9 5.3-3.5 1.6-1.7 3-3.4 5.9-3-10.2 20.5-9.4 23 9.6 30Zm10.5-1.7c1.3 8.7 6.2 6.1 10.2 2.7 2.6-2.3 4.5-5.4 6.4-8.4l1-1.6c1.7-2.8 3.7-6.6 0-8.9-3.5-2.3-6.8-1-9 3.4-1.4 3-3.6 6-6.2 9.4l-2.4 3.4Zm-4.7-23.1 3-2.8c3.5 5.4.9 9.5-2.2 14.3a65 65 0 0 0-2.6 4.3c-6.8-8-2.4-12 1.8-15.8Z" fill="#000"/></g>`,
  variant15: (components, colors) => `<path d="M83 85.8c-2.4 17.7 16.1 32.5 32.4 26-4.3-15.8-20.8-17.4-32.4-26Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M72.3 102.8c12.4 23.4 36 29.9 61.7 16.3 10.5-6.4 14.9-16.6 18.7-26.1a27.3 27.3 0 0 0-1.5-24.2C137.2 43 120 42.3 99.3 46.2c-22.5 4.3-37.8 36.4-27 56.6Zm43.1 9c-16.3 6.5-34.8-8.3-32.4-26 3.7 2.7 7.8 4.7 11.9 6.7 8.9 4.3 17.6 8.5 20.5 19.3Z" fill="#000"/><path d="M67 37c8.2 3.7 7.7 9.3 4.2 15-2.6 4.5-6.5 7.2-11.7 4-4.8-3-3.7-7.1-1-11 2.2-3 3-7.3 8.5-8Z" fill="#000"/>`,
  variant14: (components, colors) => `<path d="M169 101c4.8-14.2 4-16.2-9.8-18.7-10.2-1.8-19.3-6.3-29-9.4-11-3.5-18-13.8-29.5-16.5-6 29.8 33.7 56.5 68.2 44.6Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M97.6 96.6a76.7 76.7 0 0 0 67.5 21.2l6.4-2.5c4.8-1.9 9.2-3.5 13.2-5.8 5.2-3 9.3-9.2 4.8-13.8-10-10.3-5-16.2 4-22.2 4-2.6 6.4-6.2 4.3-10.7-2.7-6-8-3.8-12-2a50 50 0 0 1-15 3l-2.4.3c-24.8 2.8-44.9-9-64.8-20.5l-.6-.3c-11.8-7-19-4.6-20.5 9.2a50.7 50.7 0 0 0 15.1 44.1Zm61.6-14.3c13.9 2.5 14.6 4.5 9.7 18.8-34.5 11.8-74.2-15-68.2-44.7 6 1.5 11 5 15.8 8.6a49 49 0 0 0 13.7 8c3.3 1 6.5 2.2 9.7 3.4 6.3 2.4 12.5 4.7 19.3 6Z" fill="#000"/>`,
  variant13: (components, colors) => `<path d="M153.6 87c7.4-.8 15.8 2 22.6-5.6-18-2.4-34.8-5.5-54.2.3 10.7 7.3 20 7.4 31.6 5.4Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M148.3 98.9c3.5-.2 7-.5 10.5-.5l6.3-1.7c3.8-1.2 7.3-2.2 10.8-2.5 8.7-.7 15.7-3.7 15.9-13 .1-8.8-6.9-13-14.9-15-19-5-38-2.5-56.7 1.6-6.2 1.4-12 5.7-12.3 13.2-.3 7.4 5 11 11 14.1 9.3 5 19.2 4.4 29.4 3.8Zm11.3-12c-2 0-4 0-6 .2-11.7 2-20.9 1.9-31.6-5.4 17.9-5.4 33.6-3.2 50-.9l4.2.6c-5 5.6-11 5.6-16.6 5.5Z" fill="#000"/>`,
  variant12: (components, colors) => `<path d="M176 65c-3.3-2.8-6.4-5.1-11.4-2.8-7.9 3.6-16.1 6.5-24.3 9.8 8.5 11.3 17.4 21.9 23.8 34.4 4.2 8.3 11.8 14.4 22 10.5 9.4-3.5 9.3-12.6 8.4-20.7A42.6 42.6 0 0 0 176 65Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M209 98v-4.9c1-6.4-.6-11.9-2-16.6l-1.3-5.2c3-5.6 7-3.3 10.7-1.1 4 2.3 7.5 4.3 9.2-2.9 1.8-7.2-2-15.5-10.5-20.3-7.8 8.7-16.3 7.7-25.4 2.7C183.2 46 176 44 169 47.3c-11 5-22.8 6.5-34.6 8.1L123 57l-2.5.4c-11.3 2-22.5 3.9-32.7-4.6-3.4-2.8-7.4-1-10.4 1.9-3 3-4 6.6-2.1 10.4 1.6 3.2 4 4.7 8.1 4.8 23.3.2 42.8 8.8 57.4 27.2 3 3.7 5.5 7.6 8 11.5 1.7 2.5 3.3 5 5 7.3 14 19.7 40.7 23.2 52.3-.4C209 110 209 104.3 209 98Zm-44.4-35.8c5-2.3 8.1 0 11.4 2.9a42.6 42.6 0 0 1 18.5 31c.9 8.2 1 17.3-8.4 20.8-10.2 4-17.8-2.2-22-10.5A185.7 185.7 0 0 0 144.9 78l-4.6-6 7.3-2.9a281 281 0 0 0 17-7Z" fill="#000"/>`,
  variant11: (components, colors) => `<g fill-rule="evenodd" clip-rule="evenodd"><path d="M141.4 72.2c-23-2.7-47.2-5.5-66.3 14.6-4 3.5-6.5 8.5-6.8 13.8-18.2-4.6-32-31.2-23.7-46.7 6.6-12.4 19.8-14.6 32.5-16.3 29-4 56.6 5 78.7 20.1 13.2 9.1 23.7 8.7 36 8.2h2.6l.8-.1c7-.3 14-.6 18.3 7 4.6 8.4 4.2 16.7-1.5 24-6.1 7.8-12.6 16-25 18.1-4-22.2-16-39.5-38.4-41.9l-7.2-.8Zm-19.7 33.7c-1.5-1.7-3-3.4-4.7-5-3.5-4-7.1-7.7-9.9-12-3.9-6.3-8.2-5.4-12.8-2.7-7 4.2-14.3 9-12.9 18.6 1 6 5.4 5.6 9.5 5.3 1 0 2-.2 3-.1h17.2c18-.4 35.9-.7 53 7 2.1 1 4.5.4 6-1.3-1.3-18.7-28-35.8-46.5-29.6 0 2 .8 4.3 1.7 6.4 1.9 4.6 3.7 9.2-3.6 13.4Z" fill="#fff"/><path d="M29.1 56c2.9-21.8 32-32.2 54.7-32.5 31.5-.5 61 9.1 87.7 26.1 5 3.4 11 4.5 16.8 3 19.4-4.3 32.8.4 38.1 11.8 10.4 22-.5 43.8-11.6 53.2-20.5 17-43.8 16.5-67.3 9.4a81.2 81.2 0 0 0-34.7-3c-32.1 4-59.2-5.9-76.6-34a49.7 49.7 0 0 1-7-34Zm46 30.8c19.1-20 43.3-17.3 66.3-14.6l7.2.8c22.4 2.4 34.5 19.7 38.5 42 12.3-2.3 18.8-10.4 25-18.3 5.6-7.2 6-15.5 1.4-23.8-4.2-7.7-11.3-7.4-18.3-7.1h-.8l-2.5.1c-12.4.5-22.9 1-36-8.2A112.4 112.4 0 0 0 77 37.6c-12.7 1.7-25.9 3.9-32.5 16.3-8.2 15.5 5.5 42.1 23.7 46.7.3-5.3 2.7-10.3 6.8-13.8Zm46.6 19-4.7-5c-3.5-3.8-7.1-7.6-9.9-12-3.9-6.2-8.2-5.3-12.8-2.6-7 4.2-14.3 9-12.9 18.6 1 6 5.4 5.6 9.5 5.3 1 0 2-.2 3-.1h17.2c18-.4 35.9-.7 53 7 2.1 1 4.5.4 6-1.3-1.3-18.7-28-35.8-46.5-29.6 0 2 .8 4.3 1.7 6.4 1.9 4.6 3.7 9.2-3.6 13.4Z" fill="#000"/></g>`,
  variant10: (components, colors) => `<path d="M159.8 103c-3.2-2.8-6-6.4-9.7-8.1-18-8.5-31.4-21.7-44-36.9-14-16.7-28-34.4-49-43.4-8-3.5-16.3-7.8-24.7 0C22 24.1 9.6 33 12.4 49.1c2.5 14 11 24.6 22.6 33.8 26.5 21.1 58 26.5 90 30.7 11.8 1.6 25.3 1.5 34.8-10.6Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M104.8 38.9a85.7 85.7 0 0 0-24-23.6c-4.2-4.4-9.2-6.3-14-8-2-.8-4-1.5-5.8-2.4-22-10.3-48.1.7-57.4 23.3a50.7 50.7 0 0 0 16.1 58.2c20.7 17.7 45.5 30 72.1 35.7 22.7 5 45 7.8 67.9.5 8.8-2.8 16-7.1 17.1-16.5 1.1-8.2-3.5-14.4-10.8-18.7-1.5-.9-2.9-2-4.3-3.2-1.5-1.2-3-2.4-4.8-3.4-19.5-11.2-38.2-23-52-42Zm52 61.3 3 2.8c-9.5 12.1-23 12.2-34.9 10.6-31.8-4.2-63.4-9.6-90-30.7a55.9 55.9 0 0 1-22.5-33.8C9.9 34.8 19.5 26 29 17.7l3.4-3c8-7.4 15.7-4 23.3-.7l1.5.6c19.9 8.6 33.4 24.8 46.6 40.7L106 58A131.4 131.4 0 0 0 150.1 95c2.5 1.2 4.6 3.2 6.7 5.3Z" fill="#000"/>`,
  variant09: (components, colors) => `<path d="M79.1 76.2c7.7-15.2-6-20-13-28.8-12 28.2-9.2 55.9 6.1 65 1.2-11.6-.3-23.8 7-36.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M88.8 107v-9.7c1-2 1.5-4.2 1.9-6.2.7-3.4 1.3-6.5 4.3-8.8 4.5-.1 8.3 1.9 12.1 4 3.3 1.6 6.6 3.4 10.3 3.8h1c3 .5 6.3.9 7.8-3 1.6-4.1.2-7.7-3.8-9.5C103.6 69 91.2 53.7 78.9 38c-8.4-10.9-20.8-8.3-28.4 3.9-11.2 18-8.4 37.6-5.8 56l.1 1c2 13.6 9.3 27.7 24.9 33.3 11.4 4 18.4-.2 19-12.2l.1-13ZM72.2 53.5c6.5 5.8 12.6 11.3 7 22.7-5.5 9.4-6 18.7-6.4 27.7a152 152 0 0 1-.6 8.5c-15.3-9.1-18.2-36.8-6.1-65 1.8 2.2 4 4.2 6.1 6.1Z" fill="#000"/>`,
  variant08: (components, colors) => `<path d="M155.6 137.2c-8.8 0-16.5.5-24-.4-5.1-.6-10.4-3.4-9-10 1.4-5.5 6-6 11.3-5.2 6.6 1 13.4 1.2 20.2 1.5 4 .2 8 .8 9.2 5.2 1.5 5.3-2 7.7-7.7 8.9Z" fill="#000"/><path d="M179.7 92.3c8.6 7.2 17 7.6 26.6 1.3 10-6.6 12.9-15.7 13.3-28A685.6 685.6 0 0 1 67.5 55.3c5 6.8 12.4 3.6 13.8 11.8 3.5 19.1 12.4 23.6 30.6 17.1 5.6-2 9.2-2 12.7 3.8 11 18.5 24.8 21.2 42.1 8.8 3.5-2.4 6.4-5.7 13-4.6Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M206.9 53.5c-3.8.3-7.6.6-11.5.1-10.4 1-20.2-.1-29.8-1.3-5.3-.6-10.6-1.2-15.9-1.4-27-1.3-54.1-3.6-81.2-6l-1.9-.2c-5.2-.6-10.5-1.1-13 3.7-3 6.1 0 12.6 5.2 17a72 72 0 0 1 16.6 20c7 12.3 18.7 17 32.4 14.7 6-1 9.7.7 13.5 4.4a38.7 38.7 0 0 0 52.9 3.2c3.8-3 7.3-4.6 11.4-2.3 13.2 7.4 24.1.6 34.4-6 15.1-9.5 18.3-32.3 6.2-42.3-5.7-4.7-12.3-4.2-19.3-3.6Zm-.6 40.1c-9.7 6.3-18 5.9-26.6-1.3-5.6-1-8.6 1.3-11.5 3.5l-1.5 1.1c-17.3 12.4-31 9.7-42-8.8-3.6-5.8-7.2-5.8-12.8-3.8-18.2 6.5-27.1 2-30.6-17.1-.8-4.6-3.4-5.6-6.5-6.8-2.4-1-5.1-2-7.3-5 51.6 9.6 101.2 12 152 10.1-.3 12.4-3.1 21.5-13.2 28.1Z" fill="#000"/>`,
  variant07: (components, colors) => `<path d="M184 99.8a43 43 0 0 0 26.7-6.4c8.8-5.7 9.9-16.8 1.5-23.1-9.4-7.3-20-7-30-1.9-20.1 10.2-40 18.9-61.2 2.4-5-3.8-11.1-6.1-16.5-9.5a31.1 31.1 0 0 0-27-2.5C66.6 62.2 58 75.4 61.1 84.6c4 11.5 14.5 10.5 23.6 9.3 10.1-1.6 20.4-.7 30 2.7 22 7.7 44.3 7.4 69.1 3.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="m190.4 114.2 16-1.3c22.4-.3 37.1-30 22-49.3-14.2-18.4-37.7-21.3-56.8-5.5-11.4 9.5-26.3 11.5-34.6 2.8a67.3 67.3 0 0 0-33-18.1C74.9 35.3 50.6 49.4 47.3 82c-2 19.1 18.8 30 38.6 28.1l4.8-.5c5.3-.7 10.6-1.4 15.5.2 27.7 9 55.7 6.7 84.3 4.3Zm20.3-20.8a43 43 0 0 1-26.8 6.4c-24.8 4.2-47 4.5-69-3.2-9.7-3.4-20-4.3-30-2.7-9.2 1.2-19.7 2.2-23.7-9.3-3.2-9.2 5.5-22.4 16.2-25.8 9.3-3 18.4-2.8 27 2.5L111 65c3.5 1.8 7 3.6 10 6 21.2 16.4 41 7.7 61.2-2.5 10-5 20.6-5.4 30 1.9 8.4 6.3 7.3 17.4-1.5 23Z" fill="#000"/>`,
  variant06: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M88 70.6a153.5 153.5 0 0 0 115.3-.2c4.1-1.8 8.8-4 12.4 1.5 4.2 6.4.6 12.2-3.4 17.4A71.8 71.8 0 0 1 203 100c-3.8 3.4-9 7.4-13.6 3.4-8.8-7.6-14.7-5.6-22.7 1.7-11.3 10.2-21 4.5-27.6-7-21.8 14.3-21.8 14.3-32.7 1.8h-.9c-.6-.1-1.3-.1-1.6.2-14.7 12.7-17.9 11.3-24-8.6l-1-5c-1.4-6.7-2.7-13.5-12.1-14.9.4-4.5 3.2-7.5 6.3-10.2 3.1.4 5 2.4 7 4.5 2 2.2 4.1 4.4 7.7 4.8Zm11 14.3a22.3 22.3 0 0 0-13.5-6.3c-1.3 6 1.1 10.1 3.4 14.3l2.3 4.2c6-1.6 7.8-5.5 7.8-12.2Zm27.6 8.8c1.8 6-2.6 8.1-8 7.9-4.3-2.8-4.5-6-4.8-9.2 0-1 0-2-.3-3 6.2-1.9 11.4-1.2 13 4.3Zm36.8 4.4c1.7-7.5-2-6.8-5.6-6-1.4.2-2.8.4-3.8.2-2.4-.6-5.3.5-5.2 3.8.2 5.2 4.3 5.8 8.1 5.7 1.9 0 3.7-1.4 6.5-3.7Zm29-2.4c-3.8-4.7-5-8.8 1.5-12.1 4.6-1.3 8.7-2.3 8.5 2-.3 5.2-3.6 9.2-10 10Z" fill="#000"/>`,
  variant05: (components, colors) => `<path d="M99.3 109c-12.6 6.6-16.2-1.7-20-10.4-3.3-7.8-.8-18.1-13.5-21.8-6-1.7-.7-10.5 2.2-15.4 2.4-4.2 6.9-6.4 10.6-2.4 15.8 17.4 37.8 16.7 58 20C160 82.8 182 73.9 204 67.6c4.4-1.2 9.2-5.2 13-1 4 4.6 4.9 11.2 2 16.7a51.8 51.8 0 0 1-19.5 22.8c-4 2.4-8 4-11.6.1-6.4-6.7-11.1-5.7-18 .4-12 10.6-19.3 9.1-31.1-3.6-4-1.1-4.8 2.7-7 4.4-7.6 5.7-15.7 7.9-22.5-.3-4.8-5.7-6.7-2.7-9.9 1.9Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M130.4 84.6a46.5 46.5 0 0 1 28.5-7.8c6.2.5 10.7 3.5 11 9.9.3 7.4-5.7 7-10.8 7.1h-24c-5.5-.3-7.8-3-4.7-9.2Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M80.7 65.4c-1.1-4.6-2.8-8.8 2-10.8C86.7 53 90 55 93 58a76 76 0 0 0 34.4 21c27 6.7 51-.5 71.2-19.9 3.4-3.2 6.7-6.5 10.2-9.5 2.4-2 5.1-3.2 8-.7 3 2.7 1.5 5.4-.1 8-13.6 21.4-31.7 35.8-58.1 37-8 .3-16.1 1-24.1.8-22.4-.6-38-14.3-53.8-29.3ZM49.3 54.5c.4-15.5 8-25.4 19.7-33 4.7-3 9.4-4 14.5-2.7 3.3 1 6.5 2.7 7 6.6.7 4.3-2.4 5.6-6 6.8a30.5 30.5 0 0 0-21.4 22.9c-1 4.3-2 9-7 9.4-5.9.6-5.2-5.4-6.8-10ZM230.4 35c0-8.8 5.4-7.4 9.7-6 7.2 2.3 16 18.6 14.7 26.5-.4 2.5-.4 5.3-3.3 6.4-3.4 1.3-5.8-.4-7.5-3.1a710 710 0 0 1-13.6-23.9Z" fill="#000"/>`,
  variant02: (components, colors) => `<path d="M185.6 59.2c7.2 8.7 9.1 20 20.2 25 4.5 2 2.4 7.7-2.9 9.1a31 31 0 0 1-10.1.5c-22.4-1.6-44.7-3.4-67.2.5-7.7 1.3-16-.3-24-.7-4.3-.2-7.5-2.4-8-6.8s3.5-6.4 6.5-6.5c13.7-.4 21-10.2 28.8-19 6.8-8 15-9.4 24.8-9.5 11.1-.2 22.7-4 32 7.4ZM170.2 119.5c-10 1.2-19.5 3.4-28-6.2 9.4-4.8 17.9-4.2 26-4.8 3-.2 6.9 1.9 7.6 5.7.5 2.9-2.3 4.1-5.6 5.3ZM107.8 57.2c.3 4-5 6.8-8.2 4.4a5.4 5.4 0 0 1-2.2-4.4c0-3.9 3.8-5.1 7.2-5.7 1.3-.2 2.9 1.9 3.2 5.7Z" fill="#000"/>`,
  variant01: (components, colors) => `<path d="M185.6 59.2c7.2 8.7 9.1 20 20.2 25 4.5 2 2.4 7.7-2.9 9.1a31 31 0 0 1-10.1.5c-22.4-1.6-44.7-3.4-67.2.5-7.7 1.3-16-.3-24-.7-4.3-.2-7.5-2.4-8-6.8s3.5-6.4 6.5-6.5c13.7-.4 21-10.2 28.8-19 6.8-8 15-9.4 24.8-9.5 11.1-.2 22.7-4 32 7.4ZM170.2 119.5c-10 1.2-19.5 3.4-28-6.2 9.4-4.8 17.9-4.2 26-4.8 3-.2 6.9 1.9 7.6 5.7.5 2.9-2.3 4.1-5.6 5.3Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/beard.js
var beard2 = {
  variant12: (components, colors) => `<path d="M138.5 199.8c0-10 62.6 41.1 126.8 25 24.4-6.1 16.3-36.7 16.3-36.7l22.6-2.3s-3.3 28.5 5.3 32c36.5 14.4 81.5-48.4 84.9-33 5.5 25.1-19.6 60.3-28 74-12.3 19.6-35.4 40.6-51.2 43.4-82.2 14.9-176.7-72.5-176.7-102.4Z" fill="#000"/>`,
  variant11: (components, colors) => `<path d="M138.5 199.8c0-10 62.6 41.1 126.8 25 24.4-6.1 16.3-36.7 16.3-36.7l22.6-2.3s-3.3 28.5 5.3 32c36.5 14.4 81.5-48.4 84.9-33 5.5 25.1-19.6 60.3-28 74-12.3 19.6-35.4 40.6-51.2 43.4-82.2 14.9-176.7-72.5-176.7-102.4ZM219.4 134.6c-15.3 0-25-7-27.6-18.5-2.8-13.1 4.9-27.4 17.2-34 13-7 27.5-5.5 40-3.2 14.5 2.7 29.7 1.9 43.7 7a16 16 0 0 0 12.3-.2 39.3 39.3 0 0 1 17.6-2.7 296 296 0 0 0 42.8-.3c13.4-.9 22.2 7.5 26.1 22.6 2.5 9.3-3.8 23-13.3 28a33.6 33.6 0 0 1-34-.5c-6.8-3.7-12.9-6.4-21.4-2.9a20 20 0 0 1-19.6-2c-4.3-3.5-8.2-3.9-12.8-1.3-1.4.8-3.7 1.7-4.9 1-14.6-7-29.4-2.2-44.3-1.4-8.4.4-13 8-21.8 8.4Z" fill="#000"/>`,
  variant10: (components, colors) => `<path d="M219.4 134.6c-15.3 0-25-7-27.6-18.5-2.8-13.1 4.9-27.4 17.2-34 13-7 27.5-5.5 40-3.2 14.5 2.7 29.7 1.9 43.7 7a16 16 0 0 0 12.3-.2 39.3 39.3 0 0 1 17.6-2.7 296 296 0 0 0 42.8-.3c13.4-.9 22.2 7.5 26.1 22.6 2.5 9.3-3.8 23-13.3 28a33.6 33.6 0 0 1-34-.5c-6.8-3.7-12.9-6.4-21.4-2.9a20 20 0 0 1-19.6-2c-4.3-3.5-8.2-3.9-12.8-1.3-1.4.8-3.7 1.7-4.9 1-14.6-7-29.4-2.2-44.3-1.4-8.4.4-13 8-21.8 8.4Z" fill="#000"/>`,
  variant09: (components, colors) => `<path d="M406.9 115c-3.2 6.7-10.3 9-18.3 5.2-15.6-7.3-34-10.3-52.8-13.1-3.6-.7-7.4-1-11.2-1.2-26-.2-26-.2-27.2-15.5L296 94c-5.4 11.8-5.4 12.4-27.4 11.7-16.5-.6-30.7 3.1-45.4 6-10 1.9-19.6 4.2-30.3 4.9-5.4.3-11 .6-13.8-2-2.9-2.7-3.1-6.5.4-9 9.2-6.6 14.2-14.7 23.5-21.3a53 53 0 0 1 47-9.6c14.7 3 31 3 44 8.8 2.5 1 5.4.8 8.5.1 12.7-2.7 26-3.8 39.4-5.2 32.1-3.2 39.9 3.3 57.6 16 8.6 6 7.4 13 7.3 20.6Z" fill="#000"/>`,
  variant08: (components, colors) => `<g fill="#000"><path d="M303.2 282.3c-80.1 2-172.3-72.2-169.7-84.8 2.3-11.3 50.5 2 56.4 6.4a130 130 0 0 0 43.1 21.6c10.5 2.7 20-1.2 28.2-8.2 5.7-4.8 10.1-14 3.3-28.3-2.3-4.8-5.1-10-3-15.2 2.2-5.3 5.7-7.7 10.3-5 15.2 9.1 29.2 10.6 42.6 0 7-5.5 12.7 5.9 12.3 21.5-.5 19.5 2.8 23.2 13.4 20.7 11.4-2.8 22.7-24.6 32-35.4 108.1-126.5-4 54.2-4.8 56-11.3 27-45.5 45.5-64.1 50.7Z"/><path d="M329 101.5c15-19 23.4-19.3 40.8-1.4 5.8 6 12.6 9.8 17 18.4 1.9 3.8 5.4 7.2 3.7 12.4-1.8 5.4-4.7 9.3-9.5 8.2-5.1-1-10.2-2.7-15-4.8-9.4-4.5-18.6-10-28.4-12.5-9.8-2.5-13.1-10.4-8.7-20.3ZM267 101.5c-15-19-23.5-19.3-41-1.4-5.7 6-12.5 9.8-16.9 18.4-1.9 3.8-5.4 7.2-3.7 12.4 1.8 5.4 4.7 9.3 9.5 8.2 5.1-1 10.2-2.7 15-4.8 9.4-4.5 18.6-10 28.4-12.5 9.8-2.5 13.1-10.4 8.7-20.3Z"/></g>`,
  variant07: (components, colors) => `<path d="M232.7 76.6c13.8-9.2 26.5-6 38.8 1.8 5.1 3.2 10.2 8 9.4 15.5-.7 6.6-6.6 7.5-11.3 10-17.6 8.9-37 10-54.9 17.4a141 141 0 0 0-24.9 14.7c-4.1 2.9-8.1 4-12.3 2-4.7-2-3.6-7.5-3.8-12-.1-3.8.2-7.7-.1-11.5-1.6-20.6-1-21.6 17-23.6 2.2-.2 4.4-.5 5.5-3 8.8-17.8 22-16.2 36.6-11.3ZM410.3 110.5c2.5 10.3-2 14-8.8 13.4-24.5-2.4-49.3-3.5-72.8-13.8-6-2.7-14.3-4.7-13.7-13.4.8-10 8.1-16.3 16-20.2 4.3-2.2 8.8-3.7 13-6.1 11.9-7 19.3-6 28.8 5.7 2 2.6 3.4 4.7 7 4.2 12.3-1.8 20.4 4.8 24.7 18.5 1.2 4 3.6 7.3 5.8 11.7Z" fill="#000"/>`,
  variant06: (components, colors) => `<path d="M216.6 81.8c17.1 0 33.2-1.6 49.1 1.8 12 2.6 15 7.8 11.9 22.6-2.4 11.5-31.6 4.6-54 4.4-7.4-.1-30.4 2.6-36.2 7-4.5 3.4-9 6.1-14.8 5.7-.2-14.2 21-34.2 44-41.5ZM341.1 115.4c-9 .7-39.4 1.6-39.4-16.7 0-7.2 2-11.6 6.2-13.7 16.1-8 32.6-.5 52.4 4.6 10 2.6 12.4 8 19 15.7 4.5 5.3 2 9.8-5 10-10.7.4-21.3.1-33.2 0Z" fill="#000"/>`,
  variant05: (components, colors) => `<path d="M228.4 117.6c-21.6 3.1-40.3-2.1-61.6 3.7-4.3 1.2-9 0-11-2.7-2.3-3.4 3.5-5.5 6.2-7.8 16.7-14.3 34.5-27.4 59.2-26 10.4.6 20 3 30.7 3.1 3.6 0 7.4-.4 10.6.3 5.2 1.2 14.6-1 13.5 6.2-1 6.3-7.4 11-15 13-10.8 2.8-21 7.1-32.6 10.2ZM351.6 115.6c21.6 3.1 40.3-2.1 61.6 3.7 4.3 1.2 9 0 11-2.7 2.3-3.4-3.5-5.5-6.2-7.8-16.7-14.3-34.5-27.4-59.2-26-10.4.6-20 3-30.7 3.1-3.6 0-7.4-.4-10.6.3-5.2 1.2-14.6-1-13.5 6.2 1 6.3 7.4 11 15 13 10.8 2.8 21 7.1 32.6 10.2Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M272.7 104.6c-5.5 11.8-15.8 14-26 14.6-8.2.5-12.6-6.2-10.5-13.5a36 36 0 0 1 21.5-25c5.1-1.9 10.4-4.4 15.6-.2 5.7 4.6 4.4 10.6 3.3 16.4-.5 2.4-2.2 4.6-3.9 7.7ZM342.8 122.3c-14.3-3-21.2-13.2-27.3-23.9-5.8-10 3.2-13.6 9.7-16.8 7.4-3.7 21 5 25.3 16.5 3.6 9.2 6.5 19.2-7.7 24.2Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M247.6 145.3c-12 11.6-26 12-40 10-12.1-1.7-21-20-17-33 6-19.8 34.6-36.3 55.5-34.2 26.9 2.6 53.7 6.3 81 .7 25.1-5 49.3 9.3 54.3 30.2 5.3 22.1-2.2 30.4-24.7 28-11-1-21.6-5.2-30.4-11.9-25.1-19.1-56.5-9-78.7 10.2Z" fill="#000"/>`,
  variant02: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M387.7 121.5c13.4-17.5 50-64.5 50-64.5s14 50.4 11.2 79.3a252 252 0 0 0-1 18.5c-.6 26-.6 27-78.6 119-33.1 39-95.3 41-117.3 36.7-73-14.6-160.3-130-180-180.6C54 83.4 0 0 0 0l31.2 5s39.1 23.2 56 67.3c8.7 22.7 59.7 88.2 134 52.4 17.7-8.6 35-16.7 55.5-14.5h.1c7.3.8 13.3 1.4 16 8.7 30.8-24.4 46.8-5.3 62.3 13 3.4 4 6.7 8 10.1 11.5 9.6-3.2 14.2-10 18.8-16.6a111 111 0 0 1 3.7-5.3Zm-130.8 49c7.8 9 72.3 6.5 74.3-7.7 1.6-12-4.3-15.3-12.2-19.6a82.2 82.2 0 0 1-7.7-4.6c-18.3-12.8-78.7 4-54.4 32Z" fill="#000"/>`,
  variant01: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M253.6 88.3c-20.7-5.7-48.8-5.8-63.4.2C130 113.4 128 190 145.8 223.4c11.6 21.8 35.6 41.4 59.7 61 18.8 15.4 36.8 19.7 59.8 25l3.3.9c10.2 2.4 18.8 1.8 27.7 1.1 4.3-.3 8.7-.6 13.3-.6 17 .1 32.8-11.3 44.3-21.8 18.9-17.3 32.6-38.3 30.4-65.5-1.1-14 2-26.7 8.4-39.2 10.7-20.6 15.1-42 10.4-65.3a40.4 40.4 0 0 0-37.5-33.8C343.2 83.7 290 99 290 99l-36.4-10.7Zm63.8 129.8-27.2 3.9c-21.2 20.7-60.3 24.6-73.8 11.4-21.7-21.1-16.2-30.5-11.9-38 1.8-3 3.4-5.8 2.7-8.9 5.3 3.7 9.8 7.8 14.2 11.8 6.8 6.1 13.1 12 21.4 15.2 3.9-6.2.6-9.2-2.3-12l-.3-.3a122.9 122.9 0 0 1-19.8-27c-10-16-1.3-33.2 17.8-35.8 15.2-2 22.7-3.1 29.2-6.1 6.4-3 12-7.7 23-17 13 12.4 30 15.3 47.3 17.7 11.2 1.6 16.7 11.5 15.2 22.7a63 63 0 0 1-12 26.2c-2.8 4.3-5.7 8.6-7.9 13.3l-.8 1.5c-1 1.6-2.1 3.3-.6 5.4 6.2.2 10.1-4.5 14-9.2 5.4-6.4 10.9-12.9 22.3-7.1-13 58.8-50.5 32.3-50.5 32.3Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/nose.js
var nose3 = {
  variant20: (components, colors) => `<path d="M98.7 204.4c-29.8 25.1-65.6 24.4-87-.9-5-6-7.7-13-10.7-20-1.2-2.7-1.5-6.1 2.2-7.7 3.2-1.3 5.8 0 7.4 3 2.3 4 4.5 8.2 6.7 12.3 17 32.6 61.6 20 75.6.5 4-5.6 3-11.2-.4-16.7-8.4-13.8-17.7-27-24.8-41.5-7.9-15.9-15.4-32.4-11.5-51.2 1-4.9 1.8-9.9 6.6-12.4 3.5 2.1 3 5 2.8 7.3-3.2 31.8 13.6 56.2 30.8 79.9 14.5 19.9 15.8 28.6 2.3 47.4Z" fill="#000"/>`,
  variant19: (components, colors) => `<path d="M65.7 43.5c-4.3 23.6-7.3 45.8-.3 68.8A79.4 79.4 0 0 0 98 157.1c22.3 14.8 22.7 43 .4 57.5-24.6 16.2-50.8 14-77 7.5-11.8-3-17.9-14.2-21-25.4-2.7-9.6 6.5-25.2 16.6-31 3.1 3.8 2.4 7 .2 11.3-6.7 12.3 0 31.4 13.5 32.6 19.8 1.7 40.7 5.8 59.1-8 12.5-9.4 14-21.5 1.8-31.4-7.3-5.9-14.4-11.7-20.6-18.8-28-31.7-29.9-68.2-20-107 3.5-14.3 9.2-27 19-38C73 3 76-.9 80.5 2c5.9 3.9 1.2 8.4-1 12-5.6 9-10.6 18.3-13.8 29.5Z" fill="#000"/>`,
  variant18: (components, colors) => `<path d="M65.7 103.7c-.6 21.6 16.4 30.6 27.5 43.5 8.5 10 18.5 18.7 13.7 34.4a39.6 39.6 0 0 1-40.8 27.6 104 104 0 0 1-36.4-11A22.2 22.2 0 0 1 19 187.6c-1.7-3.8-5.4-7.8-.5-11.4 4.6-3.4 7 0 10 3.7 11 13.3 26 16.4 42.6 15.7A23.2 23.2 0 0 0 93 180.8c3.6-8.3-1.6-15.2-6.3-20.8-9.3-11-20-20.5-27.4-33.2-8.3-14.2-7.6-44.1 2.2-57.4 1.9-2.5 3.6-5 7.2-3.1 3.8 2 3.4 5.5 2.2 9a69.3 69.3 0 0 0-5.2 28.4Z" fill="#000"/>`,
  variant17: (components, colors) => `<path d="M41.2 197.6c-5.4-4.8-10.2-9.4-5.5-15.8 5-6.7 9.8.1 14.7 1.4 3.2.9 5.6 4.4 9.3 3.3 6.5-1.8 14-2.5 15-11.4.8-8.5-6-10.5-11.7-13.1-4.4-2-13 1-11.3-8 1.5-8.3 9.1-7.7 15.6-7.1a25 25 0 0 1 24 25c.5 16.2-8.4 28.5-23.3 30-8.7 1-18 2-26.8-4.3Z" fill="#000"/>`,
  variant16: (components, colors) => `<path d="m72.7 176.1.8 3.5c7.2 25.1-.3 33.5-27 30.2-5-.7-9.5-2.3-9.9-8-.5-5.9 4.6-6.1 8.8-7 4.6-.8 9-2 15.3-3.4a154 154 0 0 1-8.4-36.6c-2-15.8.7-30.4 5.8-45 2-5.7 5.6-10.6 12-7.9 5.6 2.4 3.2 8.1 1.4 12.4-8.6 20.4-7 40.7 1.2 61.8Z" fill="#000"/>`,
  variant15: (components, colors) => `<path d="M59.8 81.5c4.5-7.8 8-15.1 12.7-21.7 3-4.2 8-7.4 13-3.1 4.9 4 0 7.2-2 10.7a227.9 227.9 0 0 0-31.3 82.3c13-2 25-1.4 30.4 11 5.6 12.7-2.5 23.2-10.6 31.8-7.3 7.7-16.6 13.5-29 7.7C42.8 184 69.6 185 65.6 167c-2.6-2.6-4.5-1.7-6.6-1.2-19.7 4.3-22.8 2.4-20.3-18.2a214.6 214.6 0 0 1 21.1-66Z" fill="#000"/>`,
  variant14: (components, colors) => `<path d="M7.4 185c5.4-8.7 22.6-12.2 32.1-7.3 6.6 3.4 13 7.6 20 1.7 6.5-5.6 4.6-12.2 1.5-18.7-1.6-3.2-.8-5.7 2.2-7.5 3-1.9 5.5-1.1 8.2.8a20.1 20.1 0 0 1 8 21.5c-1.6 7.3-3.8 16-12.7 19-4 1.4-8.8 3.5-12.3 2.4-15.4-4.7-33.8 3.4-47-12Z" fill="#000"/>`,
  variant13: (components, colors) => `<path d="M99.8 182.6c-8.7 16.5-33.4 25.7-48.5 18.9-4.3-2-6.2-5.8-7-10-.5-2.7.9-5.3 3.3-6.5 4.6-2 5.8 2.3 8.6 4.8 7 6 13 .7 19-3.4 5.8-4 9.1-8.5 4.3-14.7-10.5-13.1-14.8-29.2-21.8-44-3.1-6.5-5-13.5-3.8-21 .5-3.3 1.9-5.5 5.6-5.6 2.8 0 5 .8 5.9 3.8 7.5 26.3 23.3 48.6 34.6 73.1.5 1 0 2.5-.2 4.6Z" fill="#000"/>`,
  variant12: (components, colors) => `<path d="M76.7 82.4a205.6 205.6 0 0 0 3.3 80.2c4.7 22.4-15.2 54.4-46.8 49.7-11-1.6-17.5-8.1-21.3-17.8-1.7-4.3-1.5-8.8 3.3-11 4-1.7 7.4-.2 9.4 4 4.8 10.1 13.4 9.4 21.9 6.9 9.6-2.9 16.4-9.6 17.1-19.9.7-10.1.2-20.3-1.6-30.4a159.3 159.3 0 0 1 8.8-89.5c2.2-5.7 5.4-10.9 11.9-8.3 7.5 3 1.8 8.8.7 13.1-1.7 7.4-4.2 14.7-6.7 23Z" fill="#000"/>`,
  variant11: (components, colors) => `<path d="M10.2 187.7c5-8.1 10.6-4.3 16.6-2.2 14.4 5 28.7 11 44 1.7 7.5-4.5 15.5-8.2 15.6-18.1 0-7.2-15-19.6-24.1-20.4-6.8-.6-13.7-.3-20.5-.5-4 0-8.2-.4-9.1-5-.9-4.5 2.5-7 6.2-8.7 21.8-10.6 68.2 8.4 62.8 40.3-1.6 9.3-14.4 25.4-23.7 27.4-17.3 3.7-34.7 4-51.9-.2-7.2-1.8-13-6-15.9-14.3Z" fill="#000"/>`,
  variant10: (components, colors) => `<path d="M69.4 96c-.6-14.1-4.3-27.2.4-40.1 1.2-3.3 1.2-8.6 6.7-8 5.5.8 4.5 5.6 4 9.2-4.6 30.7 7 58.6 15 87 2.7 9.3 6.6 18.2 6.1 28.4-.8 16.4-11.3 26.4-27.4 23.6a29.5 29.5 0 0 0-17.2 1.8c-14 5.6-26-5-39.6-5.3-4 0-6.6-7.3-7-12.7 0-2.5.4-5.2 3.5-6 2-.8 4.4.2 5.3 2.2 3.6 7 9.3 3.2 14.4 4.2 11.9 2 23 1.3 34.8.9 5.8-.3 11.7 3.3 17.2-1.7 5.8-5.2 4-11.3 2.2-17.6C81.7 140.3 72 119.7 69.4 96Z" fill="#000"/>`,
  variant09: (components, colors) => `<g fill="#000"><path d="M75.1 117.2c3.9 16.3 7.4 31.6 11.2 46.7 5 19.6 2.1 28.4-15.7 35.9-20 8.2-45.5 7-59.6-15.5-2.2-3.5-3.6-6.6-3-10.6.7-3.2 1.9-5.7 5.4-6.3 3.7-.6 5 1.5 6.4 4.6 9.4 19.7 23.7 25.2 43.7 17.1 10.1-4 13.3-11.8 10-21.6a292 292 0 0 1-13.5-67c-1.5-14.8-4.2-30.2 5.7-43.3h4l5.4 60Z"/><path d="M31.5 177.5c-5.7-8.1 0-10.7 5.5-12.3 4-1.2 8.2 1 7.9 5.6-.5 8-6.1 8.8-13.4 6.7Z"/></g>`,
  variant08: (components, colors) => `<path d="M74.2 188c5.5-3.8 9.7-9.4 11.8-15.9a23 23 0 0 0-4.4-22.8c-5.3-6-12.4-3.7-19-1.7-4.2 1.3-9.5 5.3-12.2-1.2-2.4-5.6 1.8-10 6-12.7a28 28 0 0 1 26.8-2.8c11.9 4.7 16.4 14.5 18.1 25.8 6.7 44.3-31 54.4-60.7 52.5-2.1-.2-4.2-1-6-2.2-3.3-2.2-8.6-3.8-7.1-9.1 1.6-6 6.7-5 11.6-4 12 2.3 23.5.2 35-5.8Z" fill="#000"/>`,
  variant07: (components, colors) => `<path d="M109.6 185c-9.9 23.2-31.7 22.6-50.5 27.2-5.4 1.5-11.1 1-16.2-1.5.1-8.5 5.5-10.3 12-10.1 10.5.2 19.9-4 29.3-7.7 8.5-3.3 12-8.2 6.4-17.6-9-15.2-17.7-30.6-21.7-48.3a87.5 87.5 0 0 1 1.8-46.4c1.3-4 1.9-9.1 8-7.3 5 1.5 4.3 5.9 3.3 9.6-9.2 33 5 60 22.2 86.1 3 4.8 6.1 9.1 5.4 16Z" fill="#000"/>`,
  variant06: (components, colors) => `<path d="M71.5 185c5-15.6-6-26.3-10.4-38.5-8.6-23.7-16.2-47.4-15-73 .2-4.6-.7-10.7 6-10.6 5.1.2 7.9 5.2 8 10 1.6 35.5 14.5 67.7 29 99.3 2.7 6 2.1 11.1-1.1 16.9-8.5 15.1-22.3 20-38.2 20.5-8.7.3-15-4.5-18.2-15.2 14-1.8 29.4 4.8 39.9-9.4Z" fill="#000"/>`,
  variant05: (components, colors) => `<path d="M68.7 106.5c6.5 23.1 15 44 30.2 62.1 6.2 7.4 3.6 18.1-3 24.6-13.8 13.4-29.3 24-50 15.6-5-2-9.2.5-13.7.9-9.5.8-16.6-1.5-16.6-14.3 13.2 2.4 25-7.3 38.9 1.2 6.2 3.9 17.9-.6 24.9-6 5.7-4.5 9.8-10.7 2.5-19.3-19-22.7-27-50.3-30-79.1a60 60 0 0 1 4.6-28.6C58.3 59 61.7 55 67.3 57c5.5 2 4.5 7.3 3 11-5.2 12.4-4 24.9-1.6 38.4Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M82 57.5c4.9-6 9.2-11.2 13.8-16.2 2.5-2.8 6-4 9-1.2 3.5 3 1.3 5.8-.8 8.8C96 60.4 86 70.1 80.5 83.4c-4 9.8-5.3 19-2.3 29.6 5.8 19.9 10.5 40 15.1 60.2 3.3 14.4-2.3 23.8-16 29-4 1.6-7.9 3.2-11.7 5-16.4 8-30.4 1.5-44.4-8.6 3.8-8 9.6-10.7 18.5-5.7 8.7 5 32.7.6 39.6-6.8 4.5-5 1.4-9.7 0-14.4-5.8-19.7-14-38.7-15.6-59.8a68.6 68.6 0 0 1 18.4-54.4Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M45.4 194.6c-5 .2-8.7-.4-12-2.9-2.8-2-3.2-4.8-2.6-7.9.5-3.3 3.2-3.8 5.8-3.6 14.1.7 28-.5 41.1-6.4 3.2-1.5 6-.2 7.7 2.6 1.7 3.1 2 6.3-.8 9.4-5 5.8-11.2 9-19 8.8H45.5Z" fill="#000"/>`,
  variant02: (components, colors) => `<path d="M27 199.5c-7.6-4.6-16.3-6-19.8-14.5-1.8-4.5-3.5-9-1.4-13.5 3-6.4 8.9-8.5 15-6 8.6 3.7 1.8 9 .5 13.6C45 199 75 190.2 95.3 176c7.1-5 4.4-10.5-1.6-14.1-11.2-6.7-21.4-15.5-36.4-13.7 2.5-12.3 10.3-12.6 17-11.2A67.4 67.4 0 0 1 108 154c10.4 10.2 9.5 23.6-1.5 33.3-16 14.2-35.7 17.2-55.9 16-7.4-.3-15.4.3-23.5-3.7Z" fill="#000"/>`,
  variant01: (components, colors) => `<path d="M53.4 96.7c.2-5.7.5-10.4.3-15-.2-7.3 3-10.2 10.5-8.5 2.8 10.7 2 22 1.1 32.7-1.8 19.6 7.7 32 23 41.6 19.6 12.3 25.6 32.7 13.4 48.6-19.8 25.4-56.3 21.8-75-4.1-2.2-3.2-1.4-7.5 0-11.2.9-2.3 1.9-5 5-5 3.8-.2 5.2 2.2 5.6 5.5 1.8 12.3 10.8 16.9 21.2 18.8 13 2.4 24.5-.5 32.3-12.4 7-10.7 5-20.9-6-26.9-25.4-13.7-35.9-34.6-31.4-64Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/eyes.js
var eyes3 = {
  variant05: (components, colors) => `<path d="M215.1 76.6c5-12 9-29.4 24.1-22.5 20.7 9.4 13.9 30.7 9.7 47.4-1.6 6.3-14.5 15.9-18.3 14.3-16.3-6.8-19.2-21.7-15.5-39.2ZM442 113.4c-8.6 7.5-17 7.6-22.2-1.5-9-16-8.6-32.8 3.3-47.2 2.5-3 13.8-3.6 16.3-1 14 15 14.6 31.8 2.6 49.7Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M407.4 122.5c13 .3 25.4 1.1 37.6 2.5 3 .4 5 3.3 5 6.7 0 3.3-1.7 5.6-4.7 7-11.2 4.8-22 8.2-33.7.2-6.5-4.5-9-8.7-4.2-16.4ZM247.6 117c7 0 7.8 3.8 7 8.5-2 10.2-20 22.4-30.4 20.5-5.9-1-10.5-4-10.7-10.5-.2-6.7 4.8-8.2 10.3-8.4 9-.3 15.8-5.2 23.8-10ZM215.1 76.6c5-12 9-29.4 24.1-22.5 20.7 9.4 13.9 30.7 9.7 47.4-1.6 6.3-14.5 15.9-18.3 14.3-16.3-6.8-19.2-21.7-15.5-39.2ZM442 113.4c-8.6 7.5-17 7.6-22.2-1.5-9-16-8.6-32.8 3.3-47.2 2.5-3 13.8-3.6 16.3-1 14 15 14.6 31.8 2.6 49.7Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M409.2 75.7c13.1.3 25.4 1 37.7 2.5 3 .3 4.9 3.3 5 6.6 0 3.4-1.8 5.7-4.8 7-11.1 4.9-22 8.3-33.7.2-6.5-4.4-8.9-8.6-4.2-16.3ZM254.7 78.4c6.2 3.3 5.2 7 2.1 10.8-6.5 8-28.2 10-36.4 3.5-4.7-3.8-7.3-8.6-4.4-14.4 3-6 8.2-5 13-2.5 8 4 16.4 3 25.7 2.6Z" fill="#000"/>`,
  variant02: (components, colors) => `<path d="M407.4 122.5c13 .3 25.4 1.1 37.6 2.5 3 .4 5 3.3 5 6.7 0 3.3-1.7 5.6-4.7 7-11.2 4.8-22 8.2-33.7.2-6.5-4.5-9-8.7-4.2-16.4ZM251.2 124c6.4 2.8 5.6 6.6 3 10.6-5.9 8.6-27.3 12.5-36 6.6-5-3.4-8-8-5.6-14 2.5-6.2 7.7-5.6 12.8-3.6 8.3 3.3 16.5 1.7 25.8.4ZM419.6 111c-4.2-9.5-9.9-15.2-19.8-15.7-6-.3-7-5.1-8.9-9.8 2-1.5 3.5-3.7 5.3-3.8 21.1-1.7 42.4-1.8 63.5-.1 6 .4 9.3 8 3.2 10.4-10 4-12.5 13.2-18.5 19.8-8.2 9-15.2 9.1-24.8-.8ZM229.6 81.1c12.2.7 23.1 1 34 2 3.6.3 8 1.8 8 6.7 0 5.6-4.6 5.2-8.3 5.1-6.3 0-9.7 2.7-12.5 8.6-3.4 7.4-6.9 15.3-18 14.8-10.5-.6-15.1-7.2-18.2-15.2-2-5.7-4.9-8.4-10.9-8.2-3.4.1-7.1-.2-7.5-4.9-.4-5 3-6 7-7.2a67.7 67.7 0 0 1 26.4-1.7Z" fill="#000"/>`,
  variant01: (components, colors) => `<path d="M419.6 111c-4.2-9.5-9.9-15.2-19.8-15.7-6-.3-7-5.1-8.9-9.8 2-1.5 3.5-3.7 5.3-3.8 21.1-1.7 42.4-1.8 63.5-.1 6 .4 9.3 8 3.2 10.4-10 4-12.5 13.2-18.5 19.8-8.2 9-15.2 9.1-24.8-.8ZM228.6 81.4c12.2.7 23.1 1 34 2 3.6.3 8 1.8 8 6.7 0 5.6-4.6 5.2-8.3 5.1-6.3 0-9.7 2.7-12.5 8.6-3.4 7.4-6.9 15.3-18 14.8-10.5-.5-15.1-7.2-18.1-15.2-2.2-5.7-5-8.4-11-8.2-3.4.1-7.1-.2-7.5-4.9-.4-5 3-6 7-7.2a67.9 67.9 0 0 1 26.4-1.7Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/glasses.js
var glasses3 = {
  variant11: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M372.1 25c48-35 106.4-15.5 124.2 37 11.5 33.7-3 78.3-44 93.1-41.7 15.1-78 1.6-98.3-36.3a72.8 72.8 0 0 1-7.6-28c-1-11.5-5.7-17.1-16.7-18.6-12.4-1.6-20.5 3.6-24.5 15.4-1.3 3.8-2 7.8-2.8 11.7-.8 4.7-1.7 9.4-3.5 14-21.2 53.8-89.3 64.8-129 22.7a81.8 81.8 0 0 1-16.8-32.6 44.2 44.2 0 0 0-30.5-30.9c-19.7-6.6-39.3-13.9-59-21-11-4.2-22-8.3-33.2-12.2-5.7-2-11.7-4.4-8.7-11.3 2.2-5 6-3.4 9.7-1.8 1.1.5 2.3 1 3.4 1.3a530.5 530.5 0 0 1 50.3 18c16.6 6.6 33 13.1 50.2 18a18 18 0 0 0 22.5-11.1 68.8 68.8 0 0 1 63-44.6c34.6-2 62.7 12.9 77 47.2 1 2 2 4 3.2 6l1.6 3a57 57 0 0 1 45.6.6 81.5 81.5 0 0 1 24-39.5ZM248.8 144.5c24.3-10 40-27.5 43-53.8 5.6-49.4-42-83.2-89.2-65.2a63.4 63.4 0 0 0-27.7 95.1c18.4 25.1 42.8 31.3 74 24ZM433.6 20.1c19.5 1.6 33.6 15.1 44.7 31 14.2 23.7 11.3 55.3-11 79-14.8 15.7-48 23.3-70.3 13a62.3 62.3 0 0 1-37.6-65.7c6-45.2 40-60.2 74.2-57.3Z" fill="#000"/>`,
  variant10: (components, colors) => `<path d="M266 18.1A80.2 80.2 0 0 1 301 62.8c15.8-3 30.7-5.8 46.4 2.2a97.5 97.5 0 0 1 19.8-34.7C382.8 14 418 2 443.5 10.5c26.2 8.8 44.9 26.2 52.7 51.2a75.5 75.5 0 0 1-11.3 67.8c-35.8 51-110.3 37.5-132.4-14-3.6-8.2-5.7-16.9-6.3-25.8-.6-10.5-5.3-15.8-15-17.3-11.9-1.8-21.2 1.8-25.4 13.9-3.3 9.1-3.2 19-7.4 28.2-13.3 29-37.9 47.4-71.8 47.1-28.5-.2-61.4-18-69-48.8-8.4-34-35.5-41.3-62.4-50.6-22.8-7.9-45.5-16-68.2-24-4.7-1.7-7.3-5.4-5.5-10 2.2-5.7 6.8-3.4 10.8-2C66.4 38.8 100.7 51 134.7 63.8c11.8 4.4 18.5-3.2 22.6-10.7 23.3-42.4 58.4-55.5 103-37.2 1.7.6 3.3 1.2 5.7 2.3Z" fill="#000"/>`,
  variant09: (components, colors) => `<path d="M266 18.1A80.2 80.2 0 0 1 301 62.8c15.8-3 30.7-5.8 46.4 2.2a97.5 97.5 0 0 1 19.8-34.7C382.8 14 418 2 443.5 10.5c26.2 8.8 44.9 26.2 52.7 51.2a75.5 75.5 0 0 1-11.3 67.8c-35.8 51-110.3 37.5-132.4-14-3.6-8.2-5.7-16.9-6.3-25.8-.6-10.5-5.3-15.8-15-17.3-11.9-1.8-21.2 1.8-25.4 13.9-3.3 9.1-3.2 19-7.4 28.2-13.3 29-37.9 47.4-71.8 47.1-28.5-.2-61.4-18-69-48.8-8.4-34-35.5-41.3-62.4-50.6-22.8-7.9-45.5-16-68.2-24-4.7-1.7-7.3-5.4-5.5-10 2.2-5.7 6.8-3.4 10.8-2C66.4 38.8 100.7 51 134.7 63.8c11.8 4.4 18.5-3.2 22.6-10.7 23.3-42.4 58.4-55.5 103-37.2 1.7.6 3.3 1.2 5.7 2.3Z" fill="#000"/><path d="M193 63.5c-1-.3 1 0-.2.4-6.6 2 50.7 52.8 55.8 48.5 3-2.5-49.5-46.3-55.7-49ZM213.3 39.7c-.9-.3 1 0-.1.4-6.7 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49ZM388.2 63.5c-.8-.3 1 0 0 .4-6.7 2 50.6 52.8 55.7 48.5 3-2.5-49.5-46.3-55.7-49ZM408.6 39.7c-.9-.3 1 0-.1.4-6.6 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49Z" fill="#fff"/>`,
  variant08: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="M450.2 34.8c4.7 1 9.2 1 13.6 1 4.8 0 9.4 0 14 1.2 13 3.5 17.8 12.3 20.8 24.2 5 20.2 6.2 40 .1 60.3-3.4 11.5-7 18.4-22 18.3-27.5-.1-55.1.5-82.7 1.3-34.7 1-42.8-13.4-47.7-46.1-2.3-15.6-7.1-21.7-21.3-21.3-11.5.4-18.6 8.3-18.4 22.8a59 59 0 0 1-15.2 38.3c-9 11.3-21.6 10-33.7 8.7l-7-.7c-12.8-.9-25.6-2.2-38.5-3.5l-29.9-2.9c-12.5-1-21.8-8-23-20.6-.4-4.6-1.6-9-2.7-13.3-1-3.8-2-7.7-2.6-11.6-.7-5.4-3.3-8.5-8-10.3L31 36a49.2 49.2 0 0 1-16.2-12.3l-1.3-1.3c13.7-2.7 24.6 1.8 34.7 6.7 31.3 15.2 64 26.6 97 37.1 7 2.2 9.4-2 11.7-6.7 1-1.9 1.6-3.8 2.3-5.7.9-2.5 1.8-5 3-7.2 10.4-17.4 24-22 47.3-18.8l14.4 2c15.7 2.5 31.5 4.9 47.6 5 24.3 0 30.2 4.6 37.5 28.3l2.7-.4c10.4-1.9 21-3.8 31.7 1.3 4.7 2.2 6.2-2.5 7.3-6.4 5.1-18.5 11-23 29.3-23l70.2.2Zm-260.4 2.5c-5.7 0-10.8.7-14 6.5a85.6 85.6 0 0 0-7 72.5c1.5 4.2 3.5 7.5 8.8 7.9 30.4 2.4 61 5 91.4 7.7 6.5.6 10.8-2 15.3-6.9 11-11.7 11.6-26.2 12-40.3l.4-6.7c1.5-26.3-.8-28.1-29.1-32.6-17.9-2.9-36-4.4-54.7-6l-23-2.1Zm171.7 78c-3.9-9.3-7.8-18.8-6-29.4 1.2-4.3 2-8.5 2.8-12.6 1.5-7.4 2.8-14.4 6.5-20.8 3.3-5.8 7.5-8.3 14.3-8.5 31.5-.9 62.8 1.6 94.2 4.3 6.5.6 10.7 3.5 12.2 9.3 5.5 20.6 9.7 41.3 2.1 62.6-2.1 6-4.6 9.2-11.4 9.2l-8.8-.1c-30.2-.3-60.3-.6-90.5 1.2-7.7.5-11.9-6.5-14.4-12.7l-1-2.4Z" fill="#000"/>`,
  variant07: (components, colors) => `<path d="M401.2 30c17.6.1 34.2-.2 50.6.5 9.6.4 19.2 2.3 28.7 3.8 3.4.6 6.2 2.3 7.5 6.1 8.7 25.6 12.5 51.2 1.5 77.2-5.7 13.7-14.6 21-30.8 21.2-26.3.3-52.7 2.5-79.1 2.2-17.3-.1-24.9-5.4-29.4-21.8C347 107 339.6 96 340 82.6c.3-7.3-6.8-8-12.2-8.6-9-1-15.7 2.5-19.6 10.8-2 4.4-1.8 9.2-1.8 13.9 0 14.5-6.9 26.2-15.8 36.6-10.8 12.7-25.9 8.5-39.6 7.5-22.8-1.6-45.6-4.5-68.4-6.4-12.7-1-23-7.7-23-20.4-.3-27.4-15.2-38.4-39.6-45.7-26.6-8-51.9-20.6-77.8-31-9.7-4-21-5.1-27.4-17.2 12.3-2.3 23.3 2 33.4 7a702 702 0 0 0 97 37.1c5.3 1.7 8.3-.4 10.4-4.5 2-4.2 3.2-8.8 5.3-12.9 9.5-18 24.6-24.3 47.4-21.2 22.2 3 44.4 6.4 67 7.4 25 1.2 30.1 7 32.3 28.6 10.5-.8 21-5 32-1.6 3.4 1 5.3-4 6.4-7 8-22.1 26.6-25 46.4-25.3 2.6 0 5.1 0 8.8.2Z" fill="#000"/>`,
  variant06: (components, colors) => `<path d="M401.2 30c17.6.1 34.2-.2 50.6.5 9.6.4 19.2 2.3 28.7 3.8 3.4.6 6.2 2.3 7.5 6.1 8.7 25.6 12.5 51.2 1.5 77.2-5.7 13.7-14.6 21-30.8 21.2-26.3.3-52.7 2.5-79.1 2.2-17.3-.1-24.9-5.4-29.4-21.8C347 107 339.6 96 340 82.6c.3-7.3-6.8-8-12.2-8.6-9-1-15.7 2.5-19.6 10.8-2 4.4-1.8 9.2-1.8 13.9 0 14.5-6.9 26.2-15.8 36.6-10.8 12.7-25.9 8.5-39.6 7.5-22.8-1.6-45.6-4.5-68.4-6.4-12.7-1-23-7.7-23-20.4-.3-27.4-15.2-38.4-39.6-45.7-26.6-8-51.9-20.6-77.8-31-9.7-4-21-5.1-27.4-17.2 12.3-2.3 23.3 2 33.4 7a702 702 0 0 0 97 37.1c5.3 1.7 8.3-.4 10.4-4.5 2-4.2 3.2-8.8 5.3-12.9 9.5-18 24.6-24.3 47.4-21.2 22.2 3 44.4 6.4 67 7.4 25 1.2 30.1 7 32.3 28.6 10.5-.8 21-5 32-1.6 3.4 1 5.3-4 6.4-7 8-22.1 26.6-25 46.4-25.3 2.6 0 5.1 0 8.8.2Z" fill="#000"/><path d="M193 63.5c-1-.3 1 0-.2.4-6.6 2 50.7 52.8 55.8 48.5 3-2.5-49.5-46.3-55.7-49ZM213.3 39.7c-.9-.3 1 0-.1.4-6.7 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49ZM388.2 63.5c-.8-.3 1 0 0 .4-6.7 2 50.6 52.8 55.7 48.5 3-2.5-49.5-46.3-55.7-49ZM408.6 39.7c-.9-.3 1 0-.1.4-6.6 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49Z" fill="#fff"/>`,
  variant05: (components, colors) => `<path d="M474.1 17C499.7 31.2 503.5 68 495 84.7c-8 15.4-19.5 28.5-32.9 39.9a104.9 104.9 0 0 1-38.8 22.8c-7 2-13 .1-18.1-3.3-18.1-12-33.2-27.5-47.5-43.7-3-3.6-5.3-7.7-6.6-12.3-4.3-14.2-14.9-19.2-28.3-13a50.9 50.9 0 0 0-22.3 18.4 150.8 150.8 0 0 1-53.6 49.7c-14.2 8.1-23.5 6.4-37-3.6-13-9.7-24.9-20.8-35.4-33-8.4-9.8-16.8-19.4-15.7-33.5.3-4.6-2.5-7-6.5-8.3a14 14 0 0 0-3.7-.7c-21.3-1-41.3-9-62.6-10.3-16-1-30.9-8.7-46.5-12.6-4.5-1.2-8.7-3.8-13.2-4.6-6.5-1.2-7.8-5.5-9-11.6A65.5 65.5 0 0 1 52 29c18.3 7.3 38 8.5 57 12.8 15.5 3.6 31.5 5 47.7 10.1 4.5-17.5 11.5-32.7 29.6-40 19.9-8 33.2 3.2 48 15 15.2-8.1 31.4-17.3 49.7-9.8 18.4 7.4 22.8 24.7 26.2 42.7 11.6.4 22.8-3.5 34-.7 3.9-7 4.4-14.3 6.3-21.2a37.2 37.2 0 0 1 57.7-21.8c9.8 9 19 9.6 31.5 2.9a38.5 38.5 0 0 1 34.3-2.2Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M474.1 17C499.7 31.2 503.5 68 495 84.7c-8 15.4-19.5 28.5-32.9 39.9a104.9 104.9 0 0 1-38.8 22.8c-7 2-13 .1-18.1-3.3-18.1-12-33.2-27.5-47.5-43.7-3-3.6-5.3-7.7-6.6-12.3-4.3-14.2-14.9-19.2-28.3-13a50.9 50.9 0 0 0-22.3 18.4 150.8 150.8 0 0 1-53.6 49.7c-14.2 8.1-23.5 6.4-37-3.6-13-9.7-24.9-20.8-35.4-33-8.4-9.8-16.8-19.4-15.7-33.5.3-4.6-2.5-7-6.5-8.3a14 14 0 0 0-3.7-.7c-21.3-1-41.3-9-62.6-10.3-16-1-30.9-8.7-46.5-12.6-4.5-1.2-8.7-3.8-13.2-4.6-6.5-1.2-7.8-5.5-9-11.6A65.5 65.5 0 0 1 52 29c18.3 7.3 38 8.5 57 12.8 15.5 3.6 31.5 5 47.7 10.1 4.5-17.5 11.5-32.7 29.6-40 19.9-8 33.2 3.2 48 15 15.2-8.1 31.4-17.3 49.7-9.8 18.4 7.4 22.8 24.7 26.2 42.7 11.6.4 22.8-3.5 34-.7 3.9-7 4.4-14.3 6.3-21.2a37.2 37.2 0 0 1 57.7-21.8c9.8 9 19 9.6 31.5 2.9a38.5 38.5 0 0 1 34.3-2.2Z" fill="#000"/><path d="M193 63.5c-1-.3 1 0-.2.4-6.6 2 50.7 52.8 55.8 48.5 3-2.5-49.5-46.3-55.7-49ZM213.3 39.7c-.9-.3 1 0-.1.4-6.7 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49ZM388.2 63.5c-.8-.3 1 0 0 .4-6.7 2 50.6 52.8 55.7 48.5 3-2.5-49.5-46.3-55.7-49ZM408.6 39.7c-.9-.3 1 0-.1.4-6.6 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49Z" fill="#fff"/>`,
  variant03: (components, colors) => `<g fill="#000"><path fill-rule="evenodd" clip-rule="evenodd" d="m326 14.3 154.5 1c4.7.2 9.4.6 14 1.3 7.1.9 10.4 4.2 12 12a181 181 0 0 1-6.3 90.4c-5.4 17.7-20 28.1-37.5 33.6-23 7.1-46.5 12.4-69.8 3.9-20.8-7.6-37.2-20-42.9-44-.7-3-1.6-5.9-2.5-8.8-2.5-8.3-5-16.5-3.2-25.7.7-4-3.1-5.9-6-7.4h-.1c-15-7.6-29.7-.2-32.4 16.5-3 18.3-9 35.8-19.4 50.8-16.5 23.9-41.6 29.4-69 26.1a97.2 97.2 0 0 1-56.2-26.6 58 58 0 0 1-20-48.8c.8-11.2-5.5-16.3-13.8-17.7-14.3-2.4-27.6-7.8-40.8-13.2-4.7-2-9.4-3.9-14.2-5.6-7.2-2.7-14.5-5-21.8-7.3a384.7 384.7 0 0 1-25-8.5c-3.8-1.4-7-2.6-6.4-8.5 5.7-2.6 11-1 16.4.8C39 29.8 42.8 31 46.8 31c-2.7-9-8.3-12.4-17.3-12.8A35.3 35.3 0 0 1 2 5C6.7.4 11 .7 15 1.8c21.4 5.8 43.2 9.1 65 12.4 18 2.7 36 5.4 53.8 9.6 10.3 2.3 21.4 2.4 31-6.5 6.3-5.6 15.5-5.5 24-5.3h3.1c25.3.3 50.5.9 76.2 1.4l32.3.7 25.6.2ZM150.5 80c3.3 41.7 26.7 63 62.7 71 23.6 5.2 52.3.1 66.8-26.8a203.8 203.8 0 0 0 17-47.6c4-15.2 14.3-20 35.7-18.3 14.3 1.2 20.9 7.9 22.8 22.5 1.4 11 3 22 5 32.8 2.5 13.7 19.5 30.3 33.3 33a117 117 0 0 0 64-4.6c12-4.3 22.9-10.4 28.7-23 10-22 13-45.3 12.7-69.2-.2-22-1.6-23.4-24.3-23.5h-42.2c-19.6 0-39.1 0-58.6-.2l-75-.8c-29-.4-58-.8-87.1-1-3.5 0-7.1-.3-10.7-.7-10.8-1-21.7-2-30.3 5.1-9 7.4-17.8 7.4-27.4 7.4h-3.4c-2.5 0-5-.5-7.5-1-4.2-.9-8.5-1.8-13.1-.1 1.3 14.8 4.7 27.7 21.9 31.2 6.3 1.2 9.7 4.8 9 13.8ZM74.5 26.6c8.9-1.2 17-2.2 20 10.5a195 195 0 0 0 4 11.4c-13-2.7-23.2-7.7-28.1-21.4l4.1-.5Z"/><path d="M287 44.8c-.8-6 3-7.4 7-7.4 19 0 38 0 57.1.5 4.4 0 8.5 2 11.1 5.5-6.9 8.1-53.6 9.4-75.3 1.4Z"/></g>`,
  variant02: (components, colors) => `<g fill="#000"><path fill-rule="evenodd" clip-rule="evenodd" d="m264.3 14.3 78.4-.5 125.6-.8 6.2-.2c7.2-.4 14.6-.7 21 2.4 10.1 5 10.7 15 11.3 24.4a172.3 172.3 0 0 1-8.8 79.6 50.5 50.5 0 0 1-32 30.5c-23.5 7.8-48 13.5-72 4.8a65.7 65.7 0 0 1-42.1-39c-1.2-3.2-2.7-6.4-4.1-9.5a58.9 58.9 0 0 1-7-23.5c-.2-4.7-5.7-8.1-11.7-8.1-7 0-10.7 4.5-13.6 9.9a56.8 56.8 0 0 0-4.6 14.3c-.8 3.6-1.7 7.3-3 10.8-14.2 37-38.8 55.3-78.1 54.5a100.6 100.6 0 0 1-66.7-27.4A61.5 61.5 0 0 1 142.2 87a311.6 311.6 0 0 0 0-12 399 399 0 0 1-59.6-20.4C64.2 47 45.8 39.8 26.6 35c-3.3-.8-5.5-2-6.8-4.9-4-8.3-9.6-15.5-16.6-24.5L.3 2.1l18.9 3.3C32 7.7 43.9 9.8 55.9 11.7c9.8 1.6 19.7 3.4 29.5 5.2 20.1 3.7 40.2 7.4 60.7 8.9 6.6.4 12.5.3 18.2-5.9 6.2-6.8 16.3-6.3 25-6l2.8.2c23.7.8 47.3 1 72.2.2ZM96.1 51.7c2.8 1.5 5.2 1.1 5.2-2.4 0-18.9-14.5-29-34.1-23.5 4 14 14.6 20.5 28.9 26Zm16 3.6c-2-1.5-3-4.2-5.6-11.3-3.5-6-5-10.6-3.7-18a38.7 38.7 0 0 1 11.4 21c1 3.5 2 7 3.6 10.2-2.7-.6-4.4-1-5.7-2Z"/><path d="M287 44.8c-.8-6 3-7.4 7-7.4 19 0 38 0 57.1.5 4.4 0 8.5 2 11.1 5.5-6.9 8.1-53.6 9.4-75.3 1.4Z"/></g>`,
  variant01: (components, colors) => `<path fill-rule="evenodd" clip-rule="evenodd" d="m264.3 14.3 78.4-.5 125.6-.8 6.2-.2c7.2-.4 14.6-.7 21 2.4 10.1 5 10.7 15 11.3 24.4a172.3 172.3 0 0 1-8.8 79.6 50.5 50.5 0 0 1-32 30.5c-23.5 7.8-48 13.5-72 4.8a65.7 65.7 0 0 1-42.1-39c-1.2-3.2-2.7-6.4-4.1-9.5a58.9 58.9 0 0 1-7-23.5c-.2-4.7-5.7-8.1-11.7-8.1-7 0-10.7 4.5-13.6 9.9a56.8 56.8 0 0 0-4.6 14.3c-.8 3.6-1.7 7.3-3 10.8-14.2 37-38.8 55.3-78.1 54.5a100.6 100.6 0 0 1-66.7-27.4A61.5 61.5 0 0 1 142.2 87a311.6 311.6 0 0 0 0-12 399 399 0 0 1-59.6-20.4C64.2 47 45.8 39.8 26.6 35c-3.3-.8-5.5-2-6.8-4.9-4-8.3-9.6-15.5-16.6-24.5L.3 2.1l18.9 3.3C32 7.7 43.9 9.8 55.9 11.7c9.8 1.6 19.7 3.4 29.5 5.2 20.1 3.7 40.2 7.4 60.7 8.9 6.6.4 12.5.3 18.2-5.9 6.2-6.8 16.3-6.3 25-6l2.8.2c23.7.8 47.3 1 72.2.2ZM96.1 51.7c2.8 1.5 5.2 1.1 5.2-2.4 0-18.9-14.5-29-34.1-23.5 4 14 14.6 20.5 28.9 26Zm16 3.6c-2-1.5-3-4.2-5.6-11.3-3.5-6-5-10.6-3.7-18a38.7 38.7 0 0 1 11.4 21c1 3.5 2 7 3.6 10.2-2.7-.6-4.4-1-5.7-2Z" fill="#000"/><path d="M287 44.8c-.8-6 3-7.4 7-7.4 19 0 38 0 57.1.5 4.4 0 8.5 2 11.1 5.5-6.9 8.1-53.6 9.4-75.3 1.4Z" fill="#000"/><path d="M193 63.5c-1-.3 1 0-.2.4-6.6 2 50.7 52.8 55.8 48.5 3-2.5-49.5-46.3-55.7-49ZM213.3 39.7c-.9-.3 1 0-.1.4-6.7 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49ZM388.2 63.5c-.8-.3 1 0 0 .4-6.7 2 50.6 52.8 55.7 48.5 3-2.5-49.5-46.3-55.7-49ZM408.6 39.7c-.9-.3 1 0-.1.4-6.6 2 50.7 52.8 55.7 48.5 3-2.5-49.5-46.3-55.6-49Z" fill="#fff"/>`
};

// node_modules/@dicebear/notionists/lib/components/brows.js
var brows = {
  variant13: (components, colors) => `<path d="M56.8 30.9c9.5-10.6 21.8-16.2 31.6-25C93 1.8 98 3 101.8 7.5c3.8 4.3 7.3 8.3 2.7 14.5a83 83 0 0 1-42.7 28.3C47.4 55 32 56.5 17 59.3c-4.5.9-10.2 3.3-11.5-3.6-1.2-6.6 3.2-10 9.5-11.2 14.2-2.8 28.4-5.2 41.8-13.6ZM289.9 29c11.3 2 18 11 27.8 14.2 3.8 1.2 8.4 4.7 6.6 9.5-2.1 5.8-8 4.3-12.2 3a450.2 450.2 0 0 1-39.2-14.5c-12.8-5.6-25.1-12.4-37.4-19-6-3.2-11.6-7.8-7.4-15.2 4.2-7.3 11-9.5 18.3-3.7C259.4 13.8 275 19.8 290 29Z" fill="#000"/>`,
  variant12: (components, colors) => `<path d="M81.4 35C60 29.6 52 33.2 40 52.6c-2.4 4-3.4 11.4-10.6 7-5.6-3.4-5.3-8.8-2.6-14.6a51.4 51.4 0 0 1 38-30.7 33.1 33.1 0 0 1 37.5 26.4c.9 5.3.1 10-4.8 13.6-11.2-1.3-8-14.2-16-19.1ZM246.2 32.8c14-6.2 27-12.4 41.2-1.9 5.1 3.7 9 8.8 11.3 14.7 2 5 2.3 10.7-2.7 13.8-5.7 3.5-8.1-2.1-11-5.6-10.4-12.8-18.4-13.7-32.4-4.6-4 2.6-6.8 8-13.5 7-5.7-9.6-.1-16.3 7-23.4Z" fill="#000"/>`,
  variant11: (components, colors) => `<g fill="#000"><path d="M102.1 42.8c-8.7-12.1-25.2-16-38.8-12.5-12 3.2-21.7 11-33.6 14.4-4 1.1-7.5 2.7-9.7-2.1-1.9-3.9-1.5-7.4 2.2-10.3C41 18 75.8 5.4 100.9 19.4a45.7 45.7 0 0 1 15 15c3.3 4.7 4.5 11.6 0 15.1-5.9 4.6-10-1.2-13.8-6.7ZM288 48.8c-9.7-6.5-18.9-7.3-28-.8-3.2 2.3-6.7 4.8-10 .8-3.3-4.1-2.4-8.6 1.3-12.6 5.6-6.1 13.2-7.1 20.8-8a33.7 33.7 0 0 1 36.7 30c.2 4.3 0 9.1-5.2 10.3-4.7 1-8.3-1.7-10.2-5.9-1.9-4.2-3.2-8.7-5.4-13.8ZM191.6 30c5.2-6.6 8-15 14.5-20.6 2.5-2.1 4.4-5.5 8.5-3.2 3.7 2.1 4 5.9 3 9-3.1 8.6-6.7 17.1-10.7 25.4-2 4-7 5.5-11 4.2-6.6-2-5-7.9-4.4-13.9v-1Z"/><path d="M191.7 29.8c-2 4.2-3.6 8.5-5.7 12.6-1.6 3.1-4.2 5.8-8 4.6-4.6-1.4-5-5.3-4-9.3 1.2-4.1 2.5-8 4-12 2-4.7 1.5-12.4 9.3-11.3 8.4 1.3 4.4 8.4 4.4 14.4v1Z"/></g>`,
  variant10: (components, colors) => `<path d="M104.9 38.7C82.4 47 60.2 43 38.3 43c-3 0-6.3-2.2-9.2-4-2.7-1.5-4.4-4-3-7.4 1.5-3.7 4-5 8-4.5 27.2 3.7 53.7.8 79.9-7 5-1.6 13.3-8 16.2 1.6 3 10.2-6.8 10.8-13.4 13l-12 3.9ZM260.5 33.1c-7.2 2.7-13.5 5.3-19.9 7.6-2.4.8-5.1.9-6.8-1.8-1.6-2.4-1-4.4.5-7 13.4-22 56.2-24.9 71-4.4 1.9 2.4 3.3 5 4.2 7.8 1.3 4.1 2.4 9.2-2.2 11.5-4.3 2.2-7.7-1.1-10.7-4.5-14-15.5-17-16.3-36-9.2Z" fill="#000"/>`,
  variant09: (components, colors) => `<path d="M57.5 41.8C51.3 41.3 46 41 41 41c-5.7-.2-8.5-3.4-9-8.8-.5-5.3 3-7 7.5-8.5 8.6-3 17.1-.5 25.2.7 15.4 2.1 31.5-.6 46.4 6.3 5 2.3 8.3 4.7 6.4 10.3-1.8 5.2-6.1 5.2-10.6 4.1-16-3.7-32.4.9-49.4-3.3ZM251.8 32c17.2.9 33.1-5 49.3-1.2 4 1 9 .7 8.8 7 0 6.2-4.7 7.4-9.5 8-19 2.2-38 4-56.9 6.4-5.7.7-11 .1-12.6-5.6-1.7-5.7 4-7.8 8-10 3.5-2.1 7.8-3.1 12.9-4.7Z" fill="#000"/>`,
  variant08: (components, colors) => `<path d="M131.2 43.2c-5.6 16.8-6.6 15.4-23 11.6-26.2-6-52.7-19.2-80.3-4.3-2 1.1-5 1-7.6.8-3.6-.2-8.2 1.3-10.1-3.3-2.1-5 1.5-8.3 5.3-10.3C35.2 27.7 53 13.4 77.9 16c12.8 1.3 26-2.8 39.3-2.4 18.8.7 22.4 5.7 16 23.9l-2 5.8ZM298.7 21.8c9.6 6.6 12.5 16.8 18.3 25a7 7 0 0 1-.6 9.4c-2.4 2.7-5.4 2.8-8.1 1.2-19.1-11-38.9-6.4-58-1.2-10.2 2.7-14.6-.8-17.2-9.2-1.7-5.7-2.9-11.5-3.6-17.4-1.3-9.8 6.9-11.9 13-12.2 18.5-.9 37.4-4.5 56.2 4.4Z" fill="#000"/>`,
  variant07: (components, colors) => `<path d="M30.3 32.1C58 10 89.8 13.1 121 14.1c5.7 0 12.2 1.3 14.3 8.3 2.1 7.7-4.6 9.9-8.8 13.8a44.7 44.7 0 0 1-52.2 8.6 37.9 37.9 0 0 0-31.9 1.6c-2 1-3.8 1.9-5.8 2.6-6.3 2.5-14.3 6-18.6-.4-4.4-6.7 5.6-9 8.3-13.7.6-1 2-1.6 3.9-2.8ZM294.4 23.8c7.7 4.3 14.5 10 20 17 2.5 3 5 6.3 3 10.2-2.4 4.3-6.7 2.7-10.4 2.2-12.5-1.5-23.7-9.2-37-7.2-5 .8-9.9.7-15 2.5-13 4.7-31-6.4-33-19.8-1-5.4 1-8.5 6.8-10 22.2-5.7 44-9 65.6 5.1Z" fill="#000"/>`,
  variant06: (components, colors) => `<path d="M53.5 37.6a79.2 79.2 0 0 0 27.3-19.8c2.7-3 6.1-5.7 9.9-5 6.7 1.1 16.2-1 18.8 7.5 2.1 7-5.2 10.5-10.3 14.4-13.8 10.5-28.2 19-46.6 16.7-4.6-.5-9.7.2-11-6.2 1.6-5.5 7.3-4.9 11.9-7.6ZM251.4 15c8.5-1.7 12.6 4.1 17.1 8.2 8.1 7.4 14.7 16.4 26 19.8 3.3 1 5.7 4 4 8-1.5 3.5-4 5.7-8 4.6-14.3-3.8-29.2-5.9-40.6-16.8-10-9.6-10.2-14 1.5-23.7Z" fill="#000"/>`,
  variant05: (components, colors) => `<path d="M107.5 34.6c4.3 5.6 14.4 8.2 8.3 16.8-5.8 8.2-15.6 8.7-24.3 6.4C82 55.5 73 52 64.4 47.2c-12.1-7-23.1-6.2-34.8.2-6.6 3.6-16 9.8-20.4 1.9-5-9.2 7-11.4 12.8-15.4 18-12.8 38.8-14 60-12.2 9.6.8 16.7 7.7 25.5 13ZM231.2 44.2c15.9-7.4 30.7-14.8 48.2-12.7a47.6 47.6 0 0 1 30 15.2c2.9 3.1 5 7.5 1.4 11.4-3.6 3.7-8.6 4.5-12.5.4-10-10.7-20.3-8.4-30.7-1.4-9 6.1-19.6 5.5-29.4 6.4-10.7 1-13.4-6.6-7-19.3Z" fill="#000"/>`,
  variant04: (components, colors) => `<path d="M15 39C23.8 24.6 37 20.4 51.9 19c23.2-2.3 44 8.5 65.9 12.8 8 1.5 6.8 7.5 1.4 10.7-9.4 5.7-19.5 11-31.2 7-22.5-7.6-45.1-12-68.6-4.1-6.2 2-5-2-4.2-6.3ZM255 29c15-2.6 28.7-5.3 42.2 1.5 10.8 5.5 15 14 12.9 25.5-5 3.1-7.5-.4-10.6-2.5-11.6-7.9-23.9-10-37.3-4.6-9.3 3.7-19.2 2.4-29 2.4-4.7 0-8.4-1.8-8.7-7-.4-5.5.9-10.8 6.9-12 7.3-1.7 15-2.2 23.7-3.3Z" fill="#000"/>`,
  variant03: (components, colors) => `<path d="M47.1 22c23.6-.3 45.4-8.9 68.1-5.8 18.2 2.5 36.3 4 54.6.9 6.6-1.2 11.6 2 13 12 1.5-13.5 13.4-12.8 17.1-11.2 15.5 6.6 30.2 1 44.9-.5 20-2 48.5 10.6 58.3 28.4a52 52 0 0 0 4.4 6.1c2.8 3.7 7.3 7.2 3 12.1-4.1 4.6-9.2 1.7-13-.3C289 59 280.8 53.7 273 48a18 18 0 0 0-19-2.4 76.4 76.4 0 0 1-38.9 4.4c-14.4-1.5-29.5 3.4-43 2-21.5-2.5-43.2 3.4-64.2-3.5-8.4-2.8-16.7-6.9-25.1.2-.9.7-2.7 1.3-3.6.9-12.3-6-24.4 0-36.4.1-10.2 0-20.2 3-30.3 1.6-3.8-.5-9.2 2-11-3.6-2-6.2 4-8.2 7.5-10.3C17.4 32.2 26 26.7 36.7 26c3.2-.2 6.3-2.4 10.4-4Z" fill="#000"/>`,
  variant02: (components, colors) => `<path d="M98.9 41.8c6.6-.8 12-1.8 17.5-2.3 4.7-.5 8.2 1.8 10.3 6 1.9 4-1.5 6-3.4 8.8-14.9 21.7-37 16.6-56.8 13-14-2.6-30.4-5.1-37.1-22.7-3.5-9-2.8-12 7.1-13 5.7-.5 11 1.3 16.2 3 14.8 5.1 30.5 7.5 46.2 7.2ZM229.4 42.2c5.6-4 10.8-3 16.4-1.8 17.1 3.5 34.3 5.8 50.2-4.7 4.3-2.9 9.2-3.5 12.7.7 3.2 3.9.3 7.8-1.9 11.6-7 12.4-18.9 16.4-31.4 19.6-10 2.6-20.4 2-30.5 1.4-15.9-1-21.8-11-15.5-26.8Z" fill="#000"/>`,
  variant01: (components, colors) => `<path d="M295 29.6c2.6 7.3 5.5 13.5 7 20 1.2 4.9 1.7 10.4-5 12.6-7.6 2.6-8.6-3.4-10.6-7.8a120 120 0 0 1-5.5-14.2c-1.5-4.9-4.3-7-9.4-6.8-5 .1-8 3-9.3 7.2-1.7 5.3-3 10.7-4 16.1-1 4.5-4.2 4.8-7.8 4.6-3.6-.1-5.3-2-5.9-5.5-3.2-20.1 6.1-38.2 25.9-41.2 12.2-2 19 4.5 24.5 15ZM50.6 33C65.7 12.5 80 8.5 94.6 21.7c9.1 8.3 8.7 21.2 10.7 32.6.5 3-2 5.7-5.3 6.3-3.5.7-7-1.2-8.4-4.4-1.7-4-2.2-8.3-3.6-12.2-1.7-4.8-3.2-10-9.7-10.5-6.4-.5-10.6 3-13.2 8-3.6 7.2-4.8 20-15.7 14.7-10.4-5-1.9-14.7 1.2-23.2Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/gesture.js
var gesture = {
  wavePointLongArms: (components, colors) => `<path d="m14 1186.3 235.4 16.5s68.6-71.2 47.4-271.7c-3-29 27.8-209 29.3-222.7 4-36 21.3-104.9 40.1-131.2 85.3-119.3 74-138.5 79.3-166.4 5.7-29.4 15.4-80.4 21.3-100 2.7-9 22.5-72.8 4.8-75.8-84.4-14.2-65.4 148.2-97.5 133.2-49-23-59-87.3-59-87.3s-64.7-175.3-99-177.3c-14-.9 2.1 88.8 2.1 88.8s-72.3-95.6-89-95.7c-16.7 0 8 71.1 8 71.1s-34.8-30.2-48.7-20.8c-18.4 12.5 67 155.3 53.2 155.3-10.5 0-28.8-35.7-41.5-42.3-21.5-11.2-29.2-13.5-31.3 6.5-2.1 21.2 42.5 88.2 63 125.7 10.6 19.4 73.2 132 86.6 162.7 16.8 38.8-24.5 99.8-41.6 129.3-17 29.6-86.2 202.4-108.8 233.3-22.7 30.9-45.8 81.3-55.9 135.6-11.1 60.1 1.8 133.2 1.8 133.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M339.5 676.2c-1.3 7.3-2.7 14.6-4.3 21.8l4.8-28.2a6441 6441 0 0 0-12.6 71c-1.7 10-3.2 20.1-4.7 30.2-5.7 40-9 80.4-12.3 120.7a72 72 0 0 1-3 13.7c-1.8 6.3-3.5 12.6-2.7 18.6 1.4 10.8 1.8 21.6 2.2 32.5.6 15.8 1.2 31.7 5 47.3a70 70 0 0 1 1.2 21.5c-2.6 41.7-9 82.4-24.5 121.6-8.2 20.8-18 40-34.2 56.2l-11.7-.6c3.8-10.5 9.6-19.8 15.5-29 4-6.5 8-12.9 11.4-19.7 9.3-19 15.8-39.1 19.2-60l.1-.8c3.3-19.3 6.7-38.7 7-58.5.2-12.4-.3-24.4-8-36l-9.8 27.5c-21.8 61.5-43.4 122.5-89.7 172.5a60 60 0 0 1-17-1c33-33.6 55.6-73.2 71.3-115.8l5.6-14.8c13.2-35.3 26.5-70.8 33.2-108.3 1.7-9.7 4-19.2 6.3-28.8 3.3-14 6.6-28 8.2-42.3l3.8-32.4c6.6-58 13.2-116 24.1-173.5a422.7 422.7 0 0 1 45.9-127.2c9.4-17 20-33.1 30.7-49.3 7.8-11.8 15.5-23.5 22.7-35.5l5-7.4c5.4-7.6 10.8-15.2 10.4-25.5-1.6-41.2 9-80.4 19.4-119.6l4.8-17.8c4.1-16 8-32.2 7.7-49-.1-10.2-5.5-14-13.7-9.2a114.9 114.9 0 0 0-45.8 57.3 209.2 209.2 0 0 0-12.5 61c-1.3 15.7-12.8 21.7-27.4 16.3-17.6-6.4-27.6-20.8-37.5-35l-.8-1c-9.3-13.4-14.5-28.6-19.7-43.8-2-6-4-12-6.4-17.8-17-43.3-35.4-86-56.6-127.5l-1.5-2.8c-7-14-14.6-28.8-31.8-36.2l2 18c4.6 42.6 9 84.4 22.8 124.8l-6.5 2.7c-24.8-57.6-53.8-112.2-101.5-155a26 26 0 0 0-2.6 18.5c3.7 23 13.8 43.4 23.9 63.8 3.6 7.2 7.2 14.5 10.5 21.8 4.5 10 9.8 19.8 15 29.5 3.5 6.4 6.9 12.7 10.1 19l.3.6c2.4 4.8 5 10.1.7 15.3-4.3-.7-5.6-3.3-6.8-5.7l-.3-.5a467 467 0 0 0-35-59.4c-11.7-17.5-23.4-35.1-39.8-49l-1.9-1.6c-4.4-4-9-8-14.4-3.7-6.3 5-4.8 13.3-1.6 20 4.6 9.6 9.4 19 14.1 28.5 6.2 12.5 12.5 25 18.4 37.7l7 15c10 21.4 20 42.8 29.5 64.4 1.9 4.4 3.2 9-3.7 13.3-11.6-9-20.8-20.5-30-32-12.6-15.7-25.3-31.4-44-41-6.6 8.2-8.6 15.5-2.3 26 9.6 16 18.6 32.5 27.6 48.8 6 11 12 22 18.2 33 5.6 9.8 10.5 20 15.3 30.3 6.6 13.9 13.1 27.8 21.6 40.6A683 683 0 0 1 216.9 536c13.8 31.2 9 61-2.7 90a915.5 915.5 0 0 1-50.6 100.5 597.7 597.7 0 0 0-35 79.5l-4.3 11.4-1.6 4.2c-9.7 25-19.4 50-27.2 75.7l-5.7 18.4c-6.9 21.8-13.7 43.6-17.9 66a426 426 0 0 0-5.8 100.3l.6 13.1c1.6 34.1 3.1 68 21.5 98.3l-34.6-2c-41.8-86.5-20.3-170.4 11.8-253.8a104 104 0 0 0-24.8 43.8c-7 21.9-13.3 43.9-17.8 66.4a342 342 0 0 0-2 137c.4 1 .9 2.2.8 3.8-4 .6-8 .4-11.8-.7l-.6-1.3c-3.1-7.4-6-14-6.6-21.4-2.2-25.4-3.5-51-2-76.3 2.4-38.4 13.7-75 25.2-111.5.8-2.2 1.4-4.5 2-6.8 1.4-5.5 2.8-11 5.8-16 12.7-21.3 25-42.8 37.3-64.4 7.6-13.3 15.2-26.6 23-39.8 13.7-23.7 24-49.1 34.2-74.6a703 703 0 0 1 27.3-62c6.4-12.4 12.3-25.1 18.1-37.8a656.8 656.8 0 0 1 24.7-49.9c14.1-24.8 18.5-49.6 10.6-76.5-7-23.7-19.5-44.7-32-65.7-4.1-7-8.3-14-12.3-21.1-4.5-8-9.3-16-14-23.8-8-13.1-16-26.2-22.6-40.1-10.4-22-22.2-43.2-34-64.4l-18.3-33-.7-1.5c-6.4-11.8-12.9-24-10.5-38.2 3-18 13.5-22.4 29.4-13.7 6.6 3.6 12.3 8.5 18 13.4 4.3 3.7 8.5 7.3 13.2 10.5-4.1-4.9-6-10.7-8-16.4a71.9 71.9 0 0 0-4-10.5c-12-23.7-23.3-48-33.7-72.5a26.6 26.6 0 0 1 6.5-30.7c7.6-6.7 17.3-5 25.7 1.3 2.3 1.7 5 2.9 7.8 4l3.6 1.7a56.7 56.7 0 0 1-6.6-36.5l.2-1.9c.6-6.8 1.1-13.6 8.4-16.6 8-3.2 15.6-1.8 22.5 4.2 16.2 13.8 29 30.3 42 46.9l1.6 2c3 3.6 5.5 7.5 8 11.4 4.6 6.7 9.1 13.4 15.2 19.3a310.8 310.8 0 0 1-9-60.3l-.4-3.3c-.7-5.8-1.4-11.2 5-14.8 7-4 13.3-.6 19 3.4 16.5 11.5 26.7 28 35.6 45.5a940 940 0 0 1 36.2 82.4c3 7.7 6.3 15.4 9.6 23a488.4 488.4 0 0 1 19.6 51.4 108 108 0 0 0 37.9 55c9.5 7.3 17.6 4.2 19.4-6.6l1.5-9.1c3.9-23.5 7.7-46.7 19.7-68.7 10-18.2 21.1-33.3 38.4-43.9 15.4-9.3 31-5.5 34.6 8.3a56 56 0 0 1 2 20.2c-2.5 22-8.5 43-14.5 64.2-3.1 11-6.3 22.1-9 33.3l-3.3 12.9a110.6 110.6 0 0 0-5.9 42c1.5 11.8.8 23.9-2 35.5-5.3 20.5-16.7 37.7-28 55-6.8 10.2-13.7 20.6-19.2 31.6-7.3 14.8-16.2 29-25 43.1-3.9 6.3-7.8 12.5-11.5 18.8-15.1 25.1-20.2 52.4-25.4 79.7ZM47.3 1056c0 .9-.1 1.7-.3 2.4-4 30.7 1.2 58.5 7 86.4-4-20.7-3.8-41.5-3.6-62.4 0-10.8.1-21.6-.3-32.4-2.6 1.5-2.7 3.8-2.8 6Z" fill="#000"/><path d="M273.6 406.4c1.5 24.2 6 46.1 19 66.5 6.3-5.2 5.6-9.6 4.2-13.5-13.4-37.4-9.8-76.3-10.2-114.9 0-2 0-4.2.2-6.4.2-4 0-7.9-5.5-8.1-5.4-.2-6.3 4.2-6.5 7.8-1 14.4-2.2 29-1.4 43.3.4 8 .5 16.1.2 25.3ZM246 540.3c-4.7-3-9-4.8-11.7.1-2 3.4 1.3 5.8 3.5 8.5a92 92 0 0 0 26.7 24.6c8.1 4.7 16 4.5 24.3 1.2 3-1.2 4.7-3.5 4.5-6.9-.4-4-3.4-4.3-6.5-4.4-17.3-.6-29.4-10.2-40.9-23.1ZM228 397c-5.5-2.2-10.3-3.5-14.8.3 5.8 10.8 28.6 23.9 39.5 22.5-2.5-13.5-15.4-15.6-24.6-22.8Z" fill="#000"/><path d="m1722 1194-240.1 4.4s-20.1-26.7-36.5-144.5c-4-28.4 12.9-82.2 10-162.5-4.2-124-27.7-283.6-31.8-294.3a1230.2 1230.2 0 0 0-75-150.5c-28.6-45.6-38.6-124.5-25.4-189.5 1.3-6.6 6-25.5 21.5-29.9 16-4.5 31.5 11.7 39.4 9 8-2.6 23.3-18.4 34.6-22.9s23.1-6 19.2-35.7c-1.8-13.7-34-163.7 1.5-168.4 31.5-4.2 40.8 78.1 48.5 108.6 10.8 43.5 13.5 95.5 18 103s35 26.3 48.1 50.8c13.2 24.4 13.2 54.2 9 81.9-6.7 43.7-41.9 134.8-19.4 205.1 13.8 43.4 120.8 304.8 142 357.7 20.5 51.7 51.8 143.4 51.8 173.3 0 58.4-15.4 104.5-15.4 104.5Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1649.7 1194c20.2-29.3 23.7-63.4 27.2-97.6l1.5-13.5c3.6-31.7 3.7-63.7.4-95.4a493 493 0 0 0-13.6-67.5l-5.4-22c-4-17.3-9.3-34.2-14.5-51-3.2-10.2-6.4-20.4-9.3-30.6a693 693 0 0 0-33.2-90.6c-4.4-10-9.1-20-13.9-30a509.4 509.4 0 0 1-30.6-74.8c-3-10.2-6.5-20.4-10-30.5-9-26.4-18-52.8-18.5-81-.4-30.1 6.5-59.4 13.4-88.6l.8-3.2c8-33.8 16-67.6 14.3-102.9-1.5-33.9-21-56.1-46.3-74.5-16.7-12.2-36.6-18-56.5-22a70 70 0 0 0-55.4 13.6c-9.1 6.5-9.4 18.2-1.7 30 17.7-23.3 41.1-19.2 63.9-15.2l7.7 1.3c5.3.8 10.6 2.4 16 4a126 126 0 0 0 17.2 4.2c7.8 1.2 11.8 5.4 15.8 13.6-14.5 3.5-27.4.1-40-3.1l-5.2-1.4-4.3-1c-13-3.4-25.6-6.6-39.5-4-17.3 3.3-27.5 12.2-28.7 29.9-.8 13.6-.4 27.3 0 40.9.2 6 2 12.9 9.7 12.5 6-.2 6-4.8 6.2-9.2v-2.7c2.4-28.6 34.4-55 62.6-50.6 3.2.5 6.5.8 9.8 1.2 11 1.2 22.1 2.3 31.8 9.1l2 1.3c2.7 1.6 5.4 3.2 3.8 7-2 4.9-6 3.7-10.3 2.4l-.6-.1-2.4-.7c-16.2-4.8-32.4-9.6-49.8-3.8a45.4 45.4 0 0 0-31 38.5 37.6 37.6 0 0 0 14.9 34.9c13.3 10.3 20.7 7.7 26.2-8 .8-2.3.6-5 .5-7.7-.3-5.1-.5-10.2 6-12.8 4.8-1.9 8.5.5 12.2 3a21 21 0 0 0 7.7 3.5 27.7 27.7 0 0 1 16.9 11.2c-5.7 6.7-11.2 4.7-16.7 2.8a27 27 0 0 0-7.3-1.8c-3 1.8-4 4.9-5 8-.3 1.2-.7 2.5-1.3 3.7-13 28.2-32 23.8-50.7 8.1h-.1c-2-1.7-4-3.4-5-5.6-5.4-13.2-13.5-20.1-29.4-18.6-7 .6-12-8.2-13-16.7a308.4 308.4 0 0 1-3-45.4c-5-.7-10-.7-15-.8-9.6 0-19.2 0-27.9-5-2.1-1.2-4-3.1-4.4-7.6 7.4-4.9 15.9-4.5 24.5-4 8.7.4 17.6.8 25.7-4-1-2-2.2-3.9-3.4-5.7-4.2-6.8-8.4-13.5-6.7-22.2.7-3.5-2.8-4.6-5.9-5.4a88 88 0 0 1-12-4.5c-14.7-6.3-26-.9-28.6 15-7.2 44-9 88.1-.2 132 3.5 17.5 10.3 34 20 49a465 465 0 0 1 29.6 55.4l9.7 20c7.2 14.5 13.2 29.5 19.2 44.4l10 24.6c16.2 37.5 21.7 77.4 26.7 117.5a1415 1415 0 0 1 10.2 131.4l1 26.3c1.2 23.8 4.7 47.2 8.1 70.6a1859 1859 0 0 1 4 28c5 37.4 16 73.3 26.9 109.1l4.5 14.8a320.6 320.6 0 0 0 64.2 119.8c-5.5.8-11.2.8-16.8 0-49.5-61.6-68-134.2-86.4-205.5l-3-11.9-.3 1-.2.5c-1.8 4.8-4 10.8-5.1 17.7-5 29-2.2 57.7.7 86.4a217 217 0 0 0 15.8 62.3c3 7.2 6.7 14 10.4 20.7 5.2 9.5 10.4 19 13.6 29.6H1483a161.4 161.4 0 0 1-30.8-58.1c-12-35.5-15.7-72-17-108.8-.4-11.2 2.5-22 5.4-32.6a129.9 129.9 0 0 0 6-39.9c1.4-22.8 2.7-45.4-.2-68.5a499 499 0 0 1-2.8-58.8c-.2-10.2-.2-20.4-.7-30.6v-1.1c-1-23.9-2-51.4-5-76l-2.2-21.5c-3.1-32.4-5.6-58-25.5-114.1-6.3-17.7-15-34.4-23.5-51-7.3-14.1-14.6-28.2-20.5-43a252.5 252.5 0 0 0-28.5-51c-15.9-22.6-19.8-48.4-23.7-74.3-.6-4.2-1.2-8.5-2-12.7-4.2-26.2-.8-51.9 2.6-77.5 1.2-9.7 2.5-19.4 3.4-29.1 2-21.4 22.8-30.8 49.1-24 4.2 1.1 8.2 2.6 12.4 4l6 2.2a56 56 0 0 1 29.5-21.3c14.3-3.8 14-12.7 13.7-24v-1c-.7-21.5-3.3-42.8-6-64.1-3.4-28.5-7-57-5.7-85.9 1-20.4 13.6-33.3 31.6-31 13.1 1.5 18.4 12.1 23.1 21.7 9.5 19.2 12.9 40.1 16.3 61 1.4 8.5 2.7 16.9 4.5 25.2 2.6 12.3 4.4 24.7 6.2 37.2 2.6 18.2 5.2 36.4 10.5 54.1l.2 1c.8 2.6 1.6 5.2 1.5 7.7-.5 9.7 4.4 15.3 12 20.7 26.4 18.5 44.4 44 50.4 75.3 4 20.7-.5 41.7-4.9 62.5l-1.9 9c-2.8 14-6 28-9.3 41.8a660.6 660.6 0 0 0-16.2 85.5c-1.9 18.9 3.1 36.6 9 53.5l1.4 4.2c8.2 23.4 16.3 46.8 26 69.7 21.1 49 40.8 98.5 59.7 148.3 3.2 8.4 6 17.1 8.6 25.8 5 16 10.1 32.2 18.3 46.8 11.8 21 22.3 42.7 32.8 64.4 7 14.4 14 28.9 21.3 43.1 2.7 5.2 3.8 10.8 5 16.3l1.4 7c9.4 37 18.5 74.2 18.6 112.7 0 25.4-2.8 50.8-6.5 76-1 7.4-4.2 13.8-7.8 21l-.7 1.3c-3.9.9-7.9.8-11.8 0l1.6-6.5c4.3-16.8 8.4-33.1 9-50.1 1.2-38.3.4-76.6-8.1-114.1l-1.6-6.9c-6.5-29.1-13.1-58.4-31.2-84 2 16.9 6.8 32.8 11.6 48.6 3.3 10.8 6.5 21.5 8.9 32.5 9.4 43.9 9.5 87.3-1.6 131-3.3 13.3-9 25.4-14.7 37.5l-6 12.8h-34.6ZM1440.9 142.3c2.7 19.6 5.5 39.4 3.5 60a85.2 85.2 0 0 1 36 6.3c5.7 1.9 11.4 3.8 17.2 5 2.5-4.3.7-7.5-1.2-10.7-1-2-2.2-4-2.3-6.2-2.5-37.3-10.6-73.6-18.7-109.9l-5.3-24c-3.3-14.6-9-28.5-17-41.1-2.3-3.8-5-6.8-10-6.6-5.4.3-6.9 4.7-8.2 8.6a76.3 76.3 0 0 0-2.1 35.4l1.3 8.8c1.7 10.6 3.4 21.6 2.8 34.2.3 13.5 2.1 26.8 4 40.2ZM1685.5 1148l4.5-22c4.1-29 4.9-56.2 5.7-83.6v-1.5c7.7 37 1 72.2-10.2 107Z" fill="#000"/><path d="M1523.3 552.2c-6.5 13.3-23.7 19-35.7 13.1-3.3-1.6-6-3.4-5.7-7.4.5-4.9 4.3-4.8 7.6-4.3 11.2 1.5 21.7-8.5 33.8-1.4Z" fill="#000"/>`,
  waveOkLongArms: (components, colors) => `<path d="m14 1186.3 235.4 16.5s68.6-71.2 47.4-271.7c-3-29 27.8-209 29.3-222.7 4-36 21.3-104.9 40.1-131.2 85.3-119.3 74-138.5 79.3-166.4 5.7-29.4 15.4-80.4 21.3-100 2.7-9 22.5-72.8 4.8-75.8-84.4-14.2-65.4 148.2-97.5 133.2-49-23-59-87.3-59-87.3s-64.7-175.3-99-177.3c-14-.9 2.1 88.8 2.1 88.8s-72.3-95.6-89-95.7c-16.7 0 8 71.1 8 71.1s-34.8-30.2-48.7-20.8c-18.4 12.5 67 155.3 53.2 155.3-10.5 0-28.8-35.7-41.5-42.3-21.5-11.2-29.2-13.5-31.3 6.5-2.1 21.2 42.5 88.2 63 125.7 10.6 19.4 73.2 132 86.6 162.7 16.8 38.8-24.5 99.8-41.6 129.3-17 29.6-86.2 202.4-108.8 233.3-22.7 30.9-45.8 81.3-55.9 135.6-11.1 60.1 1.8 133.2 1.8 133.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M339.5 676.2c-1.3 7.3-2.7 14.6-4.3 21.8l4.8-28.2a6441 6441 0 0 0-12.6 71c-1.7 10-3.2 20.1-4.7 30.2-5.7 40-9 80.4-12.3 120.7a72 72 0 0 1-3 13.7c-1.8 6.3-3.5 12.6-2.7 18.6 1.4 10.8 1.8 21.6 2.2 32.5.6 15.8 1.2 31.7 5 47.3a70 70 0 0 1 1.2 21.5c-2.6 41.7-9 82.4-24.5 121.6-8.2 20.8-18 40-34.2 56.2l-11.7-.6c3.8-10.5 9.6-19.8 15.5-29 4-6.5 8-12.9 11.4-19.7 9.3-19 15.8-39.1 19.2-60l.1-.8c3.3-19.3 6.7-38.7 7-58.5.2-12.4-.3-24.4-8-36a3134 3134 0 0 0-9.8 27.5c-21.8 61.5-43.4 122.5-89.7 172.5a60 60 0 0 1-17-1c33-33.7 55.6-73.2 71.3-115.8l5.6-14.8c13.2-35.3 26.5-70.8 33.2-108.3 1.7-9.7 4-19.2 6.3-28.8 3.3-14 6.6-28 8.2-42.3l3.8-32.4c6.6-58 13.2-116 24.1-173.5a422.7 422.7 0 0 1 45.9-127.2c9.4-17 20-33.1 30.7-49.3 7.8-11.8 15.5-23.5 22.7-35.5l5-7.4c5.4-7.6 10.8-15.2 10.4-25.5-1.6-41.2 9-80.4 19.4-119.6l4.8-17.8c4.1-16 8-32.2 7.7-49-.1-10.2-5.5-14-13.7-9.2a114.9 114.9 0 0 0-45.8 57.3 209.2 209.2 0 0 0-12.5 61c-1.3 15.7-12.8 21.7-27.4 16.3-17.6-6.4-27.6-20.8-37.5-35l-.8-1c-9.3-13.4-14.5-28.6-19.7-43.8-2-6-4-12-6.4-17.8-17-43.3-35.4-86-56.6-127.5l-1.5-2.8c-7-14-14.6-28.8-31.8-36.2l2 18c4.6 42.6 9 84.4 22.8 124.8l-6.5 2.7c-24.8-57.6-53.8-112.2-101.5-155a26 26 0 0 0-2.6 18.5c3.7 23 13.8 43.4 23.9 63.8 3.6 7.2 7.2 14.5 10.5 21.8 4.5 10 9.8 19.8 15 29.5 3.5 6.4 6.9 12.7 10.1 19l.3.6c2.4 4.8 5 10.1.7 15.3-4.3-.7-5.6-3.3-6.8-5.7l-.3-.5a467 467 0 0 0-35-59.4c-11.7-17.5-23.4-35.1-39.8-49l-1.9-1.6c-4.4-4-9-8-14.4-3.7-6.3 5-4.8 13.3-1.6 20 4.6 9.6 9.4 19 14.1 28.5 6.2 12.5 12.5 25 18.4 37.7l7 15c10 21.4 20 42.8 29.5 64.4 1.9 4.4 3.2 9-3.7 13.3-11.6-9-20.8-20.5-30-32-12.6-15.7-25.3-31.4-44-41-6.6 8.1-8.6 15.5-2.3 26 9.6 16 18.6 32.5 27.6 48.8 6 11 12 22 18.2 33 5.6 9.8 10.5 20 15.3 30.3 6.6 13.9 13.1 27.8 21.6 40.6A683 683 0 0 1 216.9 536c13.8 31.2 9 61-2.7 90a915.5 915.5 0 0 1-50.6 100.5 597.7 597.7 0 0 0-35 79.5l-4.3 11.4-1.6 4.1c-9.7 25-19.4 50.1-27.2 75.8l-5.7 18.4c-6.9 21.8-13.7 43.6-17.9 66a426 426 0 0 0-5.8 100.3l.6 13.1c1.6 34.1 3.1 68 21.5 98.3l-34.6-2c-41.8-86.5-20.3-170.4 11.8-253.8a104 104 0 0 0-24.8 43.8c-7 21.9-13.3 43.9-17.8 66.4a342 342 0 0 0-2 137c.4 1 .9 2.2.8 3.8-4 .6-8 .4-11.8-.7l-.6-1.3c-3.1-7.4-6-14-6.6-21.4-2.2-25.4-3.5-51-2-76.3 2.4-38.4 13.7-75 25.2-111.5.8-2.2 1.4-4.5 2-6.8 1.4-5.5 2.8-11 5.8-16 12.7-21.3 25-42.8 37.3-64.4 7.6-13.3 15.2-26.6 23-39.8 13.7-23.7 24-49.1 34.2-74.6a703 703 0 0 1 27.3-62c6.4-12.4 12.3-25.1 18.1-37.8a656.8 656.8 0 0 1 24.7-49.9c14.1-24.8 18.5-49.6 10.6-76.5-7-23.7-19.5-44.7-32-65.7-4.1-7-8.3-14-12.3-21.1-4.5-8-9.3-16-14-23.8-8-13.1-16-26.2-22.6-40.1-10.4-22-22.2-43.2-34-64.4l-18.3-33-.7-1.5C68.5 288 62 276 64.4 261.7c3-18 13.5-22.4 29.4-13.7 6.6 3.6 12.3 8.5 18 13.4 4.3 3.7 8.5 7.3 13.2 10.5-4.1-4.9-6-10.7-8-16.4a71.9 71.9 0 0 0-4-10.5c-12-23.7-23.3-48-33.7-72.5a26.6 26.6 0 0 1 6.5-30.7c7.6-6.7 17.3-5 25.7 1.3 2.3 1.7 5 2.9 7.8 4l3.6 1.7a56.7 56.7 0 0 1-6.6-36.5l.2-1.9c.6-6.8 1.1-13.6 8.4-16.6 8-3.2 15.6-1.8 22.5 4.2 16.2 13.8 29 30.3 42 46.9l1.6 2c3 3.6 5.5 7.5 8 11.4 4.6 6.7 9.1 13.4 15.2 19.3-5.5-19.5-7.2-39-8.9-58.6l-.1-1.7-.4-3.3c-.7-5.8-1.4-11.2 5-14.8 7-4 13.3-.6 19 3.4 16.5 11.5 26.7 28 35.6 45.5a940 940 0 0 1 36.2 82.4c3 7.7 6.3 15.4 9.6 23a488.4 488.4 0 0 1 19.6 51.4 108 108 0 0 0 37.9 55c9.5 7.3 17.6 4.2 19.4-6.6l1.5-9.1c3.9-23.5 7.7-46.7 19.7-68.7 10-18.2 21.1-33.3 38.4-43.9 15.4-9.3 31-5.5 34.6 8.3a56 56 0 0 1 2 20.2c-2.5 22-8.5 43-14.5 64.2-3.1 11-6.3 22.1-9 33.3l-3.3 12.9a110.6 110.6 0 0 0-5.9 42c1.5 11.8.8 23.9-2 35.5-5.3 20.5-16.7 37.7-28 55-6.8 10.2-13.7 20.6-19.2 31.6-7.3 14.8-16.2 29-25 43.1-3.9 6.3-7.8 12.5-11.5 18.8-15.1 25.1-20.2 52.4-25.4 79.7ZM47.3 1056c0 .9-.1 1.7-.3 2.4-4 30.7 1.2 58.5 7 86.4-4-20.7-3.8-41.5-3.6-62.4 0-10.8.1-21.6-.3-32.4-2.6 1.5-2.7 3.8-2.8 6Z" fill="#000"/><path d="M273.6 406.4c1.5 24.2 6 46.1 19 66.5 6.3-5.2 5.6-9.6 4.2-13.5-13.4-37.4-9.8-76.3-10.2-114.9 0-2 0-4.2.2-6.4.2-4 0-7.9-5.5-8.1-5.4-.2-6.3 4.2-6.5 7.8-1 14.4-2.2 29-1.4 43.3.4 8 .5 16.1.2 25.3ZM246 540.3c-4.7-3-9-4.8-11.7.1-2 3.4 1.3 5.8 3.5 8.5a92 92 0 0 0 26.7 24.6c8.1 4.7 16 4.5 24.3 1.2 3-1.2 4.7-3.5 4.5-6.9-.4-4-3.4-4.3-6.5-4.4-17.3-.6-29.4-10.2-40.9-23.1ZM228 397c-5.5-2.2-10.3-3.5-14.8.3 5.8 10.8 28.6 23.9 39.5 22.5-2.5-13.5-15.4-15.6-24.6-22.8Z" fill="#000"/><path d="M1721.2 1194h-235s-39.6-69.5-42-145.1c-.9-24.9 11.2-81.4 6.6-222-3.2-99.7-19.3-218.5-32.2-248.4-9.8-22.6-44-67-79.1-87.4-43.4-25.3-59-78.3-58.2-99.2.8-21 10.3-47.6 26.3-47.6 15.9 0 19.7 29.3 26 58.9 23.5 109.3 84.3 42.8 76.4-15-4.6-32.6-24-66.3-45.4-70.9-22.2-4.8-40.7-2.6-45.7-10.5-5-8 1.5-31.8 18.7-37 17.1-5.3 37.2-16.3 67.7 7.6 30.5 23.8 28.1 25.8 29 6.6 1.7-33-40.7-105.3-48.3-128.2-7.7-22.9-.4-32 11-38.2 11.5-6.2 40.3 35.3 49.2 49.9 17.4 28.8 32.3 119.9 45.2 114.2 12.9-5.8 7.1-68 3.7-99.5-3.7-33.7-12.2-76.2 4.5-75.2s31.4 60.8 42.8 90.8c17 44.7 1 152.4 17.7 150.5 16.7-2 24.3-66.4 23.9-76.9-.5-10.5-1.1-55.9 12-61.8 22.1-9.8 32 53.4 33 73.5.8 21.3-10.1 62.8-18.2 83.3s-37.5 126.6-52.6 156.4c-19.2 37.8-1.2 75.3 14 105.8 15.3 30.5 93.1 259.2 113.9 291.3 20.7 32.2 40.8 83.9 47.7 138.7 7.5 60.7-12.6 135.5-12.6 135.5Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1411 584a257 257 0 0 1 19.1 77.4l13 135.4c.4 10.2.5 20.5.6 30.7.1 19.7.3 39.3 2.8 58.6 2.8 21.7 1.7 43 .5 64.2l-.7 15.6c-.4 9.7-3 19-5.5 28.3a111 111 0 0 0-5.5 33c1.3 36.9 5 73.3 17 108.8 7 21 15.6 40.8 30.9 58h11.7c-3.2-10.5-8.4-20-13.6-29.5-3.7-6.8-7.4-13.5-10.4-20.7a217 217 0 0 1-15.8-62.3c-2.9-28.7-5.6-57.4-.8-86.4.8-4.5 2.2-8.6 3.4-12.4 1-2.7 1.8-5.2 2.3-7.6l1.8 7.1c18.4 73.4 37 148 87.6 211a59 59 0 0 0 16.8 0c-18.3-23.4-36-46.6-46.7-73.5a606 606 0 0 1-28.1-84c-2.4-10-5-20-7.6-29.8-4.5-17-9-34-12.1-51.4a1042 1042 0 0 1-15.7-166.7c-.3-15-.5-30.2-2.7-45.2-5.2-37-10-73.9-14.8-110.8l-1.8-13c-3.4-26-10.9-51-28.3-70.6-23.1-26-47-51.5-73-74.6a137.7 137.7 0 0 1-42.6-69.2c-4.6-16.7 1.3-31 8-45.4 1.4-3.2 4-6 7.9-5.4 4 .6 8 2.8 8.1 7 .3 7.3 2.3 14.3 4.3 21.2 1.5 5.4 3 10.7 3.8 16.2 2.8 21.2 12 39.8 24.5 56.5 11 14.5 42 15.5 50.4 2.5 12.8-20 21.3-40.7 19.5-65.6-2.7-35.3-33.5-92-83.8-86.7l-.6.1c-3.5.4-7.7.8-9.7-3.1-2.3-4.4 0-9.4 2.6-11.8 1.9-1.7 3.5-3.5 5.2-5.4 3.4-3.7 6.8-7.4 11.6-9.7 18.6-8.8 44.7-2.5 62.7 15.4a121.1 121.1 0 0 1 33.4 60.3c.9 4 2.1 10.1 9 8 6.4-1.9 5.5-8.3 4.5-13.1-1-5.2-2.4-10.3-3.7-15.4-1.2-4.3-2.4-8.6-3.3-13l-6.7-32.3-7.3-35c-3.8-17.4-11-33.5-18.4-49.6-3.7-8.2-7.4-16.4-10.7-24.8-1.4-3.7-3.2-7.3-5-11-4.3-9-8.8-18-8.2-28.5.5-11 4.2-12.9 13.2-7.2a68.9 68.9 0 0 1 23.3 26.7c16.4 30.1 31.6 61.3 40.4 94.3 1.8 7 4.4 13.7 7 20.5 6.1 16.1 12.3 32.4 8.6 50.7-.9 4.6-.8 11.3 6.5 11.7 7.3.4 8-5.4 8.6-10.6l.1-1c1.5-11.7 2-23.3 2.6-35 .6-13.8 1.3-27.6 3.4-41.3 1.8-11.7 1.3-23.7-.6-35.7-1.5-9.3-2.2-18.8-3-28.2-1-13-1.9-26-5-38.9-1.8-7.8-1.4-16 1-23.7a243 243 0 0 1 29.4 60.1c10.3 30.3 13 62.3 14.7 94.3 1.3 23.8 3.7 47.5 6 71.3l1 11.3c.6 5.7 1.2 12 7.4 15 4.7-.5 6.7-3.7 8.4-7.2 18.6-38.8 32.3-78.7 29.2-122.6a33.2 33.2 0 0 1 8-23.3c4 2.3 5.1 5.7 6 8.9.8 3.7 1.7 7.3 2.7 11 3.4 13.6 6.8 27.3 9.2 41 1.5 9 1.3 18-.5 26.8a1343.8 1343.8 0 0 1-64.7 203.6c-6.7 17-9 34.2-11.3 51.7l-.4 2.7a59.6 59.6 0 0 0 4.5 30l12.6 31.5c13.4 33.9 26.8 67.7 43.2 100.3 12.3 24.6 20.6 51 28.8 77l4.6 15 1.4 4c8.1 25.5 16.3 51.3 22.7 77.5l4.4 17.7c5.6 22.5 11.2 45 14 68 4.2 32.9 3.8 66 0 99.2l-1.4 13.8c-3.5 34.1-7 68-27.2 97.4h34.6l6-13a205 205 0 0 0 14.7-37.3c11-43.8 11-87.2 1.6-131-2.4-11-5.6-21.8-8.9-32.5a280.3 280.3 0 0 1-11.6-48.6c18.1 25.6 24.7 55 31.3 84.2l1.5 6.6c8.5 37.5 9.3 75.8 8 114-.5 17-4.6 33.3-8.8 50l-1.7 6.7c3.9.8 8 .9 11.8 0l.7-1.4c3.5-7.1 6.7-13.5 7.8-20.8 3.8-25.3 6.5-50.7 6.5-76.1 0-38.4-9.2-75.7-18.6-112.8l-1.5-6.9c-1-5.5-2.2-11-4.8-16.2-11.3-21.8-22.2-43.8-33-65.7l-21-42c-12.3-24.5-21-50.5-29.8-76.6a703.1 703.1 0 0 0-23.6-63.4c-9-20-17-40.4-25.2-60.9l-11.9-29.3c-1.3-3.3-2.7-6.5-4.2-9.8-6.1-14.2-12.3-28.4-12.4-44.5-.2-27.5 9.8-52.2 19.7-76.8 3.9-9.6 7.8-19.1 11-28.8 2.7-8 5.7-16 8.7-23.9a376.2 376.2 0 0 0 14.1-42c1.7-6.5 3.7-13 5.7-19.4 2.6-8.5 5.2-17 7-25.8 1.3-6 2.8-12 4.3-17.9 5.6-22.3 11.1-44.5 3.9-68.3-2-6.4-3-13-4.2-19.7-1.5-8.9-3-17.7-6.4-26-4.2-10-10-20.9-22.1-20-11.8 1-15 12.7-17.2 22.7-1.2 5.3-1.7 10.6-2.3 16l-.8 8-1.8 16.7c-2.1 21.2-4.2 42.7-15.2 63.3l-1.6-11.3c-1.2-7.6-2.3-14.7-2.4-21.8a389 389 0 0 0-9.9-93.7c-8.3-32.4-22-62.1-38.2-91-4.2-7.3-11.6-8.1-19.2-6.4-7.8 1.8-8.9 8-9.1 14.9-.7 23 .5 46 6.3 68.5 6.7 26 4.7 52-.1 79.5-4-4.6-4.6-9.6-5-14.3-.4-3-.7-5.9-1.8-8.6-5.5-12.9-10.6-26-15.6-39l-11.2-28c-8.4-20.6-20.2-39.2-36.2-54.6-7.7-7.4-17.6-12.4-28-7.2-11 5.6-14.7 16.5-12.6 28.4a114 114 0 0 0 8 28.1l7.4 15.9c7.5 15.8 15 31.7 21.4 48a215.3 215.3 0 0 1 13.4 52c-3.8 1-5.5-.3-6.9-2-15.4-18.3-34.6-26-59-27-19.6-.8-44.7 19.3-50.5 36.6-4.1 12.4 7.3 28 20.2 27.9h1.2c11.9-.1 23.6-.2 34.4 6.8 26.5 17.2 35.3 43.3 37 72.9 1 17.6-1.8 34-17.9 44.9-7.5 5-17 8.1-23 .3a107.2 107.2 0 0 1-24.2-57c-2.4-13.2-4.9-26.4-11.6-38.4-4-7.1-9.2-10.7-17.2-11.1a29.4 29.4 0 0 0-30 24c-8.4 44.2 2.5 82.5 35 114.1 25 24.4 49.9 48.8 74.6 73.5 9.7 9.7 16.2 21.3 21.6 34.2Zm277.8 547 .6-3c5-30.2 6-58.5 6.1-88 8 37.6 1 72.7-9.4 107.5l.4-3a689.8 689.8 0 0 1 2.3-13.4Z" fill="#000"/>`,
  waveLongArms: (components, colors) => `<path d="m1724 1191.5-235.9 2.6s-64.3-75.3-31.2-274.1c4.8-28.8-15.4-210.2-16-224-1.9-36.3-15-106-32.4-133.5-78-124-65.6-142.6-69.3-170.7-3.9-29.7-10.5-81.2-15.3-101-2.2-9.2-18.2-74.1-.3-76 85.2-9.2 56.6 151.8 89.4 138.7 50.2-20 64-83.6 64-83.6s75.1-171.2 109.4-171.2c14 0-7.3 88.5-7.3 88.5s77.8-91.2 94.5-90.2c16.7 1-12.2 70.5-12.2 70.5s36.5-28.2 49.8-18c17.6 13.6-76 151.2-62.2 152 10.5.5 30.8-34 44-39.8 22-10 29.9-11.8 30.7 8.3 1 21.3-47.7 85.6-70.3 121.8-11.7 18.7-80.9 127.4-96 157.3-19.2 37.7 18.5 101 33.8 131.5 15.2 30.5 74.1 207.2 94.9 239.3 20.7 32.2 40.8 83.9 47.7 138.7 7.5 60.7-9.7 132.9-9.7 132.9Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1429.3 663a867 867 0 0 0 3 22l-3-27.6c-3.5-31.3-7-62.1 8.3 70.8 1.2 10.1 2 20.3 3 30.5 3.3 40.3 4.2 80.7 5 121.1.2 4.6 1.2 9.3 2.2 13.9a47.1 47.1 0 0 1 1.7 18.7c-2 10.7-3.1 21.5-4.2 32.3-1.5 15.8-3 31.6-7.8 47-2.2 7-2.4 14.1-2.4 21.4.1 41.7 4 82.8 17.2 122.8 7 21.2 15.6 41 30.9 58.2h11.7c-3.2-10.7-8.5-20.3-13.7-30-3.7-6.6-7.3-13.2-10.3-20.2-8.1-19.4-13.4-40-15.6-61v-.7c-2.2-19.5-4.4-39.2-3.6-59 .6-12.4 1.8-24.3 10-35.4 2.9 9.4 5.6 18.7 8.3 28 18.1 62.7 36.1 125 79.4 177.5 5.6.8 11.3.8 16.9 0a321.4 321.4 0 0 1-64.3-119.8l-4.7-15.1c-11-36-22.2-72.3-26.7-110-1.2-9.8-2.9-19.5-4.6-29.2-2.4-14.2-5-28.4-5.7-42.7l-1.8-32.4c-3.2-58.3-6.4-116.7-13.9-174.8-5.7-45-18.6-88.8-38.2-129.7-8.4-17.4-18.1-34.2-27.8-51-7-12.2-14-24.4-20.6-36.8-1.4-2.6-3-5.1-4.5-7.7-5-7.8-10-15.8-8.9-26 4-41.1-4.1-80.8-12.3-120.5l-3.7-18.1c-3.2-16.2-6-32.7-4.8-49.4.7-10.2 6.4-13.7 14.2-8.3a114.8 114.8 0 0 1 42.4 59.8c6.4 19.3 8.4 40.7 8.8 61.7.4 15.7 11.5 22.4 26.5 18 17.9-5.5 28.7-19.2 39.5-32.8l.8-1c10-12.8 16.2-27.7 22.3-42.6 2.4-5.8 4.7-11.6 7.4-17.3a1384.4 1384.4 0 0 1 65.6-126.7c8-13.6 16.3-27.9 34-34.2l-3 17.7c-7.2 42.3-14.1 83.8-30.2 123.3l6.3 3c28.1-55.9 60.3-108.7 110.5-148.6a26 26 0 0 1 1.5 18.6c-5 22.7-16.3 42.5-27.6 62.3-4 7-8 14-11.8 21.2-5.1 9.7-11 19.1-16.8 28.5a707 707 0 0 0-11.2 18.4l-.3.6c-2.6 4.6-5.7 9.8-1.5 15.1 4.2-.4 5.7-2.9 7-5.2l.4-.5a469 469 0 0 1 30.7-46.9l7.8-10.3c12.7-16.8 25.4-33.7 42.6-46.6l2-1.5c4.6-3.6 9.5-7.4 14.6-2.8 6 5.4 4 13.5.3 20-5.1 9.3-10.4 18.5-15.7 27.7-7 12-14 24.2-20.6 36.5l-7.8 14.3a2535.2 2535.2 0 0 0-33.3 62.9c-2.2 4.2-3.7 8.7 2.9 13.4a186 186 0 0 0 32-30.2c13.4-14.8 26.9-29.8 46.1-38.3 6.1 8.5 7.7 16 .8 26.2a1436.3 1436.3 0 0 0-30.4 47c-6.6 10.7-13.3 21.3-20.2 31.8-6.2 9.5-11.6 19.5-17 29.4-7.4 13.5-14.8 27-24 39.3a682.4 682.4 0 0 0-59.4 97.2c-15.5 30.3-12.6 60.4-2.5 90 12 35.4 28 69.5 44.5 103.3a598.8 598.8 0 0 1 30.2 81.4 3786.8 3786.8 0 0 0 5 16c8.2 25.4 16.4 51 22.7 77.2l4.6 18.7a557.3 557.3 0 0 1 13.9 67c4.1 33.3 3.7 66.8 0 100.4l-1.5 13c-3.6 34-7.1 67.7-27.2 96.9h34.6c46.8-83.9 30.3-168.9 3.2-254a103.9 103.9 0 0 1 22.2 45.1 625.3 625.3 0 0 1 13.8 67.3 342 342 0 0 1-6.1 137c-.5 1-1 2.1-1 3.7 3.9.9 8 .9 11.8 0l.7-1.3a70.5 70.5 0 0 0 7.8-21c3.8-25.2 6.5-50.6 6.5-76 0-38.4-9.2-75.7-18.5-112.8-.6-2.2-1-4.6-1.5-6.9-1.1-5.5-2.2-11-5-16.2-11.3-22-22.4-44.3-33.4-66.5l-20.5-41.2a572.8 572.8 0 0 1-29.8-76.5 705.2 705.2 0 0 0-23.6-63.5 873.1 873.1 0 0 1-15.8-38.8c-6.8-17.3-13.6-34.6-21.7-51.2-12.6-25.6-15.6-50.6-6-77 8.3-23.3 22-43.5 35.7-63.7 4.6-6.8 9.2-13.5 13.6-20.4 5-7.7 10.2-15.3 15.5-23a430.3 430.3 0 0 0 24.8-38.6c11.7-21.3 24.8-41.8 37.8-62.2a1737.1 1737.1 0 0 0 21-33.3c7-11.5 14.2-23.2 12.7-37.6-1.9-18-12.2-23.2-28.5-15.5-6.9 3.3-12.8 7.8-18.8 12.4-4.5 3.4-9 6.8-13.8 9.7a45.6 45.6 0 0 0 8.9-16c1.4-3.4 2.7-7 4.6-10.1a1100 1100 0 0 0 38-70.4 26.6 26.6 0 0 0-4.7-31c-7.2-7.2-16.9-6.1-25.7-.3a38.7 38.7 0 0 1-8 3.6l-3.7 1.5a56.7 56.7 0 0 0 8.7-38c-.2-6.8-.4-13.6-7.5-17a20.7 20.7 0 0 0-22.7 2.8 318.2 318.2 0 0 0-44.7 44.3l-1.7 1.8c-3 3.5-5.9 7.2-8.7 11-4.9 6.4-9.8 13-16.2 18.3 6.6-19 9.4-38.5 12.3-57.9a101.8 101.8 0 0 1 .8-5c1-5.7 2.1-11-4.1-15-6.8-4.4-13.2-1.4-19.2 2.2-17.1 10.5-28.3 26.5-38.2 43.3a939.6 939.6 0 0 0-41 80.1c-3.5 7.6-7.3 15-11 22.5a486 486 0 0 0-22.5 50.1 108 108 0 0 1-41.1 52.6c-10 6.8-17.8 3.3-19-7.6l-1-9.3c-2.5-23.6-4.9-47-15.7-69.7-8.8-18.7-19-34.5-35.7-46-14.7-10.3-30.5-7.4-35 6.2a55.8 55.8 0 0 0-3 20c1 22.1 5.8 43.5 10.5 65a751 751 0 0 1 7 33.8c.7 4.3 1.6 8.7 2.6 13 2.9 13.8 5.8 27.5 3.3 42.3a100.1 100.1 0 0 0 0 35.5c4 20.8 14.4 38.7 24.7 56.5 6.2 10.7 12.4 21.4 17.2 32.8a522.4 522.4 0 0 0 22.5 44.5l10.4 19.4c13.5 26 17 53.5 20.5 81.1Zm269.3 396.4.1 2.4c2.2 30.8-4.6 58.3-12 85.7 5.1-20.3 6.2-41.1 7.3-62 .5-10.8 1-21.5 2.2-32.3 2.5 1.6 2.4 4 2.4 6.2Z" fill="#000"/><path d="M1511.1 397.6c-2.9 24-8.6 45.7-22.8 65.2-6-5.5-5.1-9.9-3.5-13.7 15.6-36.6 14.3-75.6 17-114l.2-6.4c0-4.1.4-8 6-7.9 5.4.1 6 4.6 6 8.2 0 14.4.5 29-1.2 43.3-.9 8-1.4 16-1.7 25.3ZM1530.8 532.9c4.8-2.8 9.2-4.3 11.6.8 1.8 3.5-1.7 5.7-4 8.3a91.9 91.9 0 0 1-28.1 23 26.3 26.3 0 0 1-24.3-.3c-3-1.4-4.5-3.8-4-7.2.5-4 3.6-4.1 6.6-4 17.3.5 30-8.5 42.2-20.6ZM1557.1 391c5.7-2 10.6-3 14.8 1-6.3 10.5-29.9 22.2-40.7 20.2 3.3-13.3 16.3-14.6 26-21.3Z" fill="#000"/><path d="m14 1186.3 235.4 16.5s68.6-71.2 47.4-271.7c-3-29 27.8-209 29.3-222.7 4-36 21.3-104.9 40.1-131.2 85.3-119.3 74-138.5 79.3-166.4 5.7-29.4 15.4-80.4 21.3-100 2.7-9 22.5-72.8 4.8-75.8-84.4-14.2-65.4 148.2-97.5 133.2-49-23-59-87.3-59-87.3s-64.7-175.3-99-177.3c-14-.9 2.1 88.8 2.1 88.8s-72.3-95.6-89-95.7c-16.7 0 8 71.1 8 71.1s-34.8-30.2-48.7-20.8c-18.4 12.5 67 155.3 53.2 155.3-10.5 0-28.8-35.7-41.5-42.3-21.5-11.2-29.2-13.5-31.3 6.5-2.1 21.2 42.5 88.2 63 125.7 10.6 19.4 73.2 132 86.6 162.7 16.8 38.8-24.5 99.8-41.6 129.3-17 29.6-86.2 202.4-108.8 233.3-22.7 30.9-45.8 81.3-55.9 135.6-11.1 60.1 1.8 133.2 1.8 133.2Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M339.5 676.2c-1.3 7.3-2.7 14.6-4.3 21.8l4.8-28.2a6441 6441 0 0 0-12.6 71c-1.7 10-3.2 20.1-4.7 30.2-5.7 40-9 80.4-12.3 120.7a72 72 0 0 1-3 13.7c-1.8 6.3-3.5 12.6-2.7 18.6 1.4 10.8 1.8 21.6 2.2 32.5.6 15.8 1.2 31.7 5 47.3a70 70 0 0 1 1.2 21.5c-2.6 41.7-9 82.4-24.5 121.6-8.2 20.8-18 40-34.2 56.2l-11.7-.6c3.8-10.5 9.6-19.8 15.5-29 4-6.5 8-12.9 11.4-19.7 9.3-19 15.8-39.1 19.2-60l.1-.8c3.3-19.3 6.7-38.7 7-58.5.2-12.4-.3-24.4-8-36a3134 3134 0 0 0-9.8 27.5c-21.8 61.5-43.4 122.5-89.7 172.5a60 60 0 0 1-17-1c33-33.7 55.6-73.2 71.3-115.8l5.6-14.8c13.2-35.3 26.5-70.8 33.2-108.3 1.7-9.7 4-19.2 6.3-28.8 3.3-14 6.6-28 8.2-42.3l3.8-32.4c6.6-58 13.2-116 24.1-173.5a422.7 422.7 0 0 1 45.9-127.2c9.4-17 20-33.1 30.7-49.3 7.8-11.8 15.5-23.5 22.7-35.5l5-7.4c5.4-7.6 10.8-15.2 10.4-25.5-1.6-41.2 9-80.4 19.4-119.6l4.8-17.8c4.1-16 8-32.2 7.7-49-.1-10.2-5.5-14-13.7-9.2a114.9 114.9 0 0 0-45.8 57.3 209.2 209.2 0 0 0-12.5 61c-1.3 15.7-12.8 21.7-27.4 16.3-17.6-6.4-27.6-20.8-37.5-35l-.8-1c-9.3-13.4-14.5-28.6-19.7-43.8-2-6-4-12-6.4-17.8-17-43.3-35.4-86-56.6-127.5l-1.5-2.8c-7-14-14.6-28.8-31.8-36.2l2 18c4.6 42.6 9 84.4 22.8 124.8l-6.5 2.7c-24.8-57.6-53.8-112.2-101.5-155a26 26 0 0 0-2.6 18.5c3.7 23 13.8 43.4 23.9 63.8 3.6 7.2 7.2 14.5 10.5 21.8 4.5 10 9.8 19.8 15 29.5 3.5 6.4 6.9 12.7 10.1 19l.3.6c2.4 4.8 5 10.1.7 15.3-4.3-.7-5.6-3.3-6.8-5.7l-.3-.5a467 467 0 0 0-35-59.4c-11.7-17.5-23.4-35.1-39.8-49l-1.9-1.6c-4.4-4-9-8-14.4-3.7-6.3 5-4.8 13.3-1.6 20 4.6 9.6 9.4 19 14.1 28.5 6.2 12.5 12.5 25 18.4 37.7l7 15c10 21.4 20 42.8 29.5 64.4 1.9 4.4 3.2 9-3.7 13.3-11.6-9-20.8-20.5-30-32-12.6-15.7-25.3-31.4-44-41-6.6 8.1-8.6 15.5-2.3 26 9.6 16 18.6 32.5 27.6 48.8 6 11 12 22 18.2 33 5.6 9.8 10.5 20 15.3 30.3 6.6 13.9 13.1 27.8 21.6 40.6A683 683 0 0 1 216.9 536c13.8 31.2 9 61-2.7 90a915.5 915.5 0 0 1-50.6 100.5 597.7 597.7 0 0 0-35 79.5l-4.3 11.4-1.6 4.1c-9.7 25-19.4 50.1-27.2 75.8l-5.7 18.4c-6.9 21.8-13.7 43.6-17.9 66a426 426 0 0 0-5.8 100.3l.6 13.1c1.6 34.1 3.1 68 21.5 98.3l-34.6-2c-41.8-86.5-20.3-170.4 11.8-253.8a104 104 0 0 0-24.8 43.8c-7 21.9-13.3 43.9-17.8 66.4a342 342 0 0 0-2 137c.4 1 .9 2.2.8 3.8-4 .6-8 .4-11.8-.7l-.6-1.3c-3.1-7.4-6-14-6.6-21.4-2.2-25.4-3.5-51-2-76.3 2.4-38.4 13.7-75 25.2-111.5.8-2.2 1.4-4.5 2-6.8 1.4-5.5 2.8-11 5.8-16 12.7-21.3 25-42.8 37.3-64.4 7.6-13.3 15.2-26.6 23-39.8 13.7-23.7 24-49.1 34.2-74.6a703 703 0 0 1 27.3-62c6.4-12.4 12.3-25.1 18.1-37.8a656.8 656.8 0 0 1 24.7-49.9c14.1-24.8 18.5-49.6 10.6-76.5-7-23.7-19.5-44.7-32-65.7-4.1-7-8.3-14-12.3-21.1-4.5-8-9.3-16-14-23.8-8-13.1-16-26.2-22.6-40.1-10.4-22-22.2-43.2-34-64.4l-18.3-33-.7-1.5C68.5 288 62 276 64.4 261.7c3-18 13.5-22.4 29.4-13.7 6.6 3.6 12.3 8.5 18 13.4 4.3 3.7 8.5 7.3 13.2 10.5-4.1-4.9-6-10.7-8-16.4a71.9 71.9 0 0 0-4-10.5c-12-23.7-23.3-48-33.7-72.5a26.6 26.6 0 0 1 6.5-30.7c7.6-6.7 17.3-5 25.7 1.3 2.3 1.7 5 2.9 7.8 4l3.6 1.7a56.7 56.7 0 0 1-6.6-36.5l.2-1.9c.6-6.8 1.1-13.6 8.4-16.6 8-3.2 15.6-1.8 22.5 4.2 16.2 13.8 29 30.3 42 46.9l1.6 2c3 3.6 5.5 7.5 8 11.4 4.6 6.7 9.1 13.4 15.2 19.3-5.5-19.5-7.2-39-8.9-58.6l-.1-1.7-.4-3.3c-.7-5.8-1.4-11.2 5-14.8 7-4 13.3-.6 19 3.4 16.5 11.5 26.7 28 35.6 45.5a940 940 0 0 1 36.2 82.4c3 7.7 6.3 15.4 9.6 23a488.4 488.4 0 0 1 19.6 51.4 108 108 0 0 0 37.9 55c9.5 7.3 17.6 4.2 19.4-6.6l1.5-9.1c3.9-23.5 7.7-46.7 19.7-68.7 10-18.2 21.1-33.3 38.4-43.9 15.4-9.3 31-5.5 34.6 8.3a56 56 0 0 1 2 20.2c-2.5 22-8.5 43-14.5 64.2-3.1 11-6.3 22.1-9 33.3l-3.3 12.9a110.6 110.6 0 0 0-5.9 42c1.5 11.8.8 23.9-2 35.5-5.3 20.5-16.7 37.7-28 55-6.8 10.2-13.7 20.6-19.2 31.6-7.3 14.8-16.2 29-25 43.1-3.9 6.3-7.8 12.5-11.5 18.8-15.1 25.1-20.2 52.4-25.4 79.7ZM47.3 1056c0 .9-.1 1.7-.3 2.4-4 30.7 1.2 58.5 7 86.4-4-20.7-3.8-41.5-3.6-62.4 0-10.8.1-21.6-.3-32.4-2.6 1.5-2.7 3.8-2.8 6Z" fill="#000"/><path d="M273.6 406.4c1.5 24.2 6 46.1 19 66.5 6.3-5.2 5.6-9.6 4.2-13.5-13.4-37.4-9.8-76.3-10.2-114.9 0-2 0-4.2.2-6.4.2-4 0-7.9-5.5-8.1-5.4-.2-6.3 4.2-6.5 7.8-1 14.4-2.2 29-1.4 43.3.4 8 .5 16.1.2 25.3ZM246 540.3c-4.7-3-9-4.8-11.7.1-2 3.4 1.3 5.8 3.5 8.5a92 92 0 0 0 26.7 24.6c8.1 4.7 16 4.5 24.3 1.2 3-1.2 4.7-3.5 4.5-6.9-.4-4-3.4-4.3-6.5-4.4-17.3-.6-29.4-10.2-40.9-23.1ZM228 397c-5.5-2.2-10.3-3.5-14.8.3 5.8 10.8 28.6 23.9 39.5 22.5-2.5-13.5-15.4-15.6-24.6-22.8Z" fill="#000"/>`,
  waveLongArm: (components, colors) => `<path d="m1724 1191.5-235.9 2.6s-64.3-75.3-31.2-274.1c4.8-28.8-15.4-210.2-16-224-1.9-36.3-15-106-32.4-133.5-78-124-65.6-142.6-69.3-170.7-3.9-29.7-10.5-81.2-15.3-101-2.2-9.2-18.2-74.1-.3-76 85.2-9.2 56.6 151.8 89.4 138.7 50.2-20 64-83.6 64-83.6s75.1-171.2 109.4-171.2c14 0-7.3 88.5-7.3 88.5s77.8-91.2 94.5-90.2c16.7 1-12.2 70.5-12.2 70.5s36.5-28.2 49.8-18c17.6 13.6-76 151.2-62.2 152 10.5.5 30.8-34 44-39.8 22-10 29.9-11.8 30.7 8.3 1 21.3-47.7 85.6-70.3 121.8-11.7 18.7-80.9 127.4-96 157.3-19.2 37.7 18.5 101 33.8 131.5 15.2 30.5 74.1 207.2 94.9 239.3 20.7 32.2 40.8 83.9 47.7 138.7 7.5 60.7-9.7 132.9-9.7 132.9Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1429.3 663a867 867 0 0 0 3 22l-3-27.6c-3.5-31.3-7-62.1 8.3 70.8 1.2 10.1 2 20.3 3 30.5 3.3 40.3 4.2 80.7 5 121.1.2 4.6 1.2 9.3 2.2 13.9a47.1 47.1 0 0 1 1.7 18.7c-2 10.7-3.1 21.5-4.2 32.3-1.5 15.8-3 31.6-7.8 47-2.2 7-2.4 14.1-2.4 21.4.1 41.7 4 82.8 17.2 122.8 7 21.2 15.6 41 30.9 58.2h11.7c-3.2-10.7-8.5-20.3-13.7-30-3.7-6.6-7.3-13.2-10.3-20.2-8.1-19.4-13.4-40-15.6-61v-.7c-2.2-19.5-4.4-39.2-3.6-59 .6-12.4 1.8-24.3 10-35.4 2.9 9.4 5.6 18.7 8.3 28 18.1 62.7 36.1 125 79.4 177.5 5.6.8 11.3.8 16.9 0a321.4 321.4 0 0 1-64.3-119.8l-4.7-15.1c-11-36-22.2-72.3-26.7-110-1.2-9.8-2.9-19.5-4.6-29.2-2.4-14.2-5-28.4-5.7-42.7l-1.8-32.4c-3.2-58.3-6.4-116.7-13.9-174.8-5.7-45-18.6-88.8-38.2-129.7-8.4-17.4-18.1-34.2-27.8-51-7-12.2-14-24.4-20.6-36.8-1.4-2.6-3-5.1-4.5-7.7-5-7.8-10-15.8-8.9-26 4-41.1-4.1-80.8-12.3-120.5l-3.7-18.1c-3.2-16.2-6-32.7-4.8-49.4.7-10.2 6.4-13.7 14.2-8.3a114.8 114.8 0 0 1 42.4 59.8c6.4 19.3 8.4 40.7 8.8 61.7.4 15.7 11.5 22.4 26.5 18 17.9-5.5 28.7-19.2 39.5-32.8l.8-1c10-12.8 16.2-27.7 22.3-42.6 2.4-5.8 4.7-11.6 7.4-17.3a1384.4 1384.4 0 0 1 65.6-126.7c8-13.6 16.3-27.9 34-34.2l-3 17.7c-7.2 42.3-14.1 83.8-30.2 123.3l6.3 3c28.1-55.9 60.3-108.7 110.5-148.6a26 26 0 0 1 1.5 18.6c-5 22.7-16.3 42.5-27.6 62.3-4 7-8 14-11.8 21.2-5.1 9.7-11 19.1-16.8 28.5a707 707 0 0 0-11.2 18.4l-.3.6c-2.6 4.6-5.7 9.8-1.5 15.1 4.2-.4 5.7-2.9 7-5.2l.4-.5a469 469 0 0 1 30.7-46.9l7.8-10.3c12.7-16.8 25.4-33.7 42.6-46.6l2-1.5c4.6-3.6 9.5-7.4 14.6-2.8 6 5.4 4 13.5.3 20-5.1 9.3-10.4 18.5-15.7 27.7-7 12-14 24.2-20.6 36.5l-7.8 14.3a2535.2 2535.2 0 0 0-33.3 62.9c-2.2 4.2-3.7 8.7 2.9 13.4a186 186 0 0 0 32-30.2c13.4-14.8 26.9-29.8 46.1-38.3 6.1 8.5 7.7 16 .8 26.2a1436.3 1436.3 0 0 0-30.4 47c-6.6 10.7-13.3 21.3-20.2 31.8-6.2 9.5-11.6 19.5-17 29.4-7.4 13.5-14.8 27-24 39.3a682.4 682.4 0 0 0-59.4 97.2c-15.5 30.3-12.6 60.4-2.5 90 12 35.4 28 69.5 44.5 103.3a598.8 598.8 0 0 1 30.2 81.4 3786.8 3786.8 0 0 0 5 16c8.2 25.4 16.4 51 22.7 77.2l4.6 18.7a557.3 557.3 0 0 1 13.9 67c4.1 33.3 3.7 66.8 0 100.4l-1.5 13c-3.6 34-7.1 67.7-27.2 96.9h34.6c46.8-83.9 30.3-168.9 3.2-254a103.9 103.9 0 0 1 22.2 45.1 625.3 625.3 0 0 1 13.8 67.3 342 342 0 0 1-6.1 137c-.5 1-1 2.1-1 3.7 3.9.9 8 .9 11.8 0l.7-1.3a70.5 70.5 0 0 0 7.8-21c3.8-25.2 6.5-50.6 6.5-76 0-38.4-9.2-75.7-18.5-112.8-.6-2.2-1-4.6-1.5-6.9-1.1-5.5-2.2-11-5-16.2-11.3-22-22.4-44.3-33.4-66.5l-20.5-41.2a572.8 572.8 0 0 1-29.8-76.5 705.2 705.2 0 0 0-23.6-63.5 873.1 873.1 0 0 1-15.8-38.8c-6.8-17.3-13.6-34.6-21.7-51.2-12.6-25.6-15.6-50.6-6-77 8.3-23.3 22-43.5 35.7-63.7 4.6-6.8 9.2-13.5 13.6-20.4 5-7.7 10.2-15.3 15.5-23a430.3 430.3 0 0 0 24.8-38.6c11.7-21.3 24.8-41.8 37.8-62.2a1737.1 1737.1 0 0 0 21-33.3c7-11.5 14.2-23.2 12.7-37.6-1.9-18-12.2-23.2-28.5-15.5-6.9 3.3-12.8 7.8-18.8 12.4-4.5 3.4-9 6.8-13.8 9.7a45.6 45.6 0 0 0 8.9-16c1.4-3.4 2.7-7 4.6-10.1a1100 1100 0 0 0 38-70.4 26.6 26.6 0 0 0-4.7-31c-7.2-7.2-16.9-6.1-25.7-.3a38.7 38.7 0 0 1-8 3.6l-3.7 1.5a56.7 56.7 0 0 0 8.7-38c-.2-6.8-.4-13.6-7.5-17a20.7 20.7 0 0 0-22.7 2.8 318.2 318.2 0 0 0-44.7 44.3l-1.7 1.8c-3 3.5-5.9 7.2-8.7 11-4.9 6.4-9.8 13-16.2 18.3 6.6-19 9.4-38.5 12.3-57.9a101.8 101.8 0 0 1 .8-5c1-5.7 2.1-11-4.1-15-6.8-4.4-13.2-1.4-19.2 2.2-17.1 10.5-28.3 26.5-38.2 43.3a939.6 939.6 0 0 0-41 80.1c-3.5 7.6-7.3 15-11 22.5a486 486 0 0 0-22.5 50.1 108 108 0 0 1-41.1 52.6c-10 6.8-17.8 3.3-19-7.6l-1-9.3c-2.5-23.6-4.9-47-15.7-69.7-8.8-18.7-19-34.5-35.7-46-14.7-10.3-30.5-7.4-35 6.2a55.8 55.8 0 0 0-3 20c1 22.1 5.8 43.5 10.5 65a751 751 0 0 1 7 33.8c.7 4.3 1.6 8.7 2.6 13 2.9 13.8 5.8 27.5 3.3 42.3a100.1 100.1 0 0 0 0 35.5c4 20.8 14.4 38.7 24.7 56.5 6.2 10.7 12.4 21.4 17.2 32.8a522.4 522.4 0 0 0 22.5 44.5l10.4 19.4c13.5 26 17 53.5 20.5 81.1Zm269.3 396.4.1 2.4c2.2 30.8-4.6 58.3-12 85.7 5.1-20.3 6.2-41.1 7.3-62 .5-10.8 1-21.5 2.2-32.3 2.5 1.6 2.4 4 2.4 6.2Z" fill="#000"/><path d="M1511.1 397.6c-2.9 24-8.6 45.7-22.8 65.2-6-5.5-5.1-9.9-3.5-13.7 15.6-36.6 14.3-75.6 17-114l.2-6.4c0-4.1.4-8 6-7.9 5.4.1 6 4.6 6 8.2 0 14.4.5 29-1.2 43.3-.9 8-1.4 16-1.7 25.3ZM1530.8 532.9c4.8-2.8 9.2-4.3 11.6.8 1.8 3.5-1.7 5.7-4 8.3a91.9 91.9 0 0 1-28.1 23 26.3 26.3 0 0 1-24.3-.3c-3-1.4-4.5-3.8-4-7.2.5-4 3.6-4.1 6.6-4 17.3.5 30-8.5 42.2-20.6ZM1557.1 391c5.7-2 10.6-3 14.8 1-6.3 10.5-29.9 22.2-40.7 20.2 3.3-13.3 16.3-14.6 26-21.3Z" fill="#000"/>`,
  pointLongArm: (components, colors) => `<path d="m1722 1194-240.1 4.4s-20.1-26.7-36.5-144.5c-4-28.4 12.9-82.2 10-162.5-4.2-124-27.7-283.6-31.8-294.3a1230.2 1230.2 0 0 0-75-150.5c-28.6-45.6-38.6-124.5-25.4-189.5 1.3-6.6 6-25.5 21.5-29.9 16-4.5 31.5 11.7 39.4 9 8-2.6 23.3-18.4 34.6-22.9s23.1-6 19.2-35.7c-1.8-13.7-34-163.7 1.5-168.4 31.5-4.2 40.8 78.1 48.5 108.6 10.8 43.5 13.5 95.5 18 103s35 26.3 48.1 50.8c13.2 24.4 13.2 54.2 9 81.9-6.7 43.7-41.9 134.8-19.4 205.1 13.8 43.4 120.8 304.8 142 357.7 20.5 51.7 51.8 143.4 51.8 173.3 0 58.4-15.4 104.5-15.4 104.5Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1649.7 1194c20.2-29.3 23.7-63.4 27.2-97.6l1.5-13.5c3.6-31.7 3.7-63.7.4-95.4a493 493 0 0 0-13.6-67.5l-5.4-22c-4-17.3-9.3-34.2-14.5-51-3.2-10.2-6.4-20.4-9.3-30.6a693 693 0 0 0-33.2-90.6c-4.4-10-9.1-20-13.9-30a509.4 509.4 0 0 1-30.6-74.8c-3-10.2-6.5-20.4-10-30.5-9-26.4-18-52.8-18.5-81-.4-30.1 6.5-59.4 13.4-88.6l.8-3.2c8-33.8 16-67.6 14.3-102.9-1.5-33.9-21-56.1-46.3-74.5-16.7-12.2-36.6-18-56.5-22a70 70 0 0 0-55.4 13.6c-9.1 6.5-9.4 18.2-1.7 30 17.7-23.3 41.1-19.2 63.9-15.2l7.7 1.3c5.3.8 10.6 2.4 16 4 5.7 1.7 11.4 3.4 17.2 4.2 7.8 1.2 11.8 5.4 15.7 13.6-14.4 3.5-27.3.1-39.9-3.1a439.6 439.6 0 0 0-9.5-2.5c-13-3.3-25.6-6.5-39.5-3.9-17.3 3.3-27.5 12.2-28.7 29.9-.8 13.6-.4 27.3 0 40.9.2 6 2 12.9 9.7 12.5 6-.2 6-4.8 6.2-9.2v-2.7c2.4-28.6 34.4-55 62.6-50.6 3.2.5 6.5.8 9.8 1.2 11 1.2 22.1 2.3 31.8 9.1l2 1.3c2.7 1.6 5.4 3.2 3.8 7-2 4.9-6 3.7-10.3 2.4l-.6-.1-2.4-.7c-16.2-4.8-32.4-9.6-49.8-3.8a45.4 45.4 0 0 0-31 38.5 37.6 37.6 0 0 0 14.9 34.9c13.3 10.3 20.7 7.7 26.2-8 .8-2.3.6-5 .5-7.7-.3-5.1-.5-10.2 6-12.8 4.8-1.9 8.5.5 12.2 3 2.5 1.5 5 3 7.7 3.5a27.7 27.7 0 0 1 16.9 11.2c-5.7 6.7-11.2 4.7-16.7 2.8a27 27 0 0 0-7.3-1.8c-3 1.8-4 4.9-5 8-.3 1.2-.7 2.5-1.3 3.7-13 28.2-32 23.8-50.7 8.1h-.2c-1.8-1.7-4-3.4-4.9-5.6-5.5-13.2-13.5-20.1-29.4-18.6-7 .6-12-8.2-13-16.7a309.8 309.8 0 0 1-3-45.4c-5-.7-10-.7-15-.8-9.7 0-19.2 0-27.9-5-2.1-1.2-4-3.1-4.4-7.6 7.4-4.9 15.9-4.5 24.5-4 8.7.4 17.6.8 25.7-4-1-2-2.2-3.9-3.4-5.7-4.2-6.8-8.4-13.5-6.7-22.2.7-3.5-2.8-4.6-5.9-5.4-4-1.2-8-2.7-12-4.5-14.7-6.3-26-.9-28.6 15-7.2 44-9 88.1-.2 132 3.5 17.5 10.3 34 20 49a465 465 0 0 1 29.6 55.4l9.7 20c7.2 14.5 13.2 29.5 19.2 44.4l10 24.6c16.2 37.5 21.7 77.4 26.7 117.5 4.1 33.8 7.3 67.5 9 101.5l1.2 30 1 26.2c1.2 23.8 4.7 47.2 8.1 70.6 1.4 9.3 2.8 18.6 4 28 5 37.4 16 73.3 26.9 109.1l4.5 14.8a320.4 320.4 0 0 0 64.2 119.8c-5.5.8-11.2.8-16.8 0-49.5-61.6-68-134.2-86.4-205.5l-3-11.9-.3 1-.2.5c-1.8 4.8-4 10.8-5.1 17.7-5 29-2.2 57.7.7 86.4 2.2 21.5 7.5 42.5 15.8 62.3 3 7.2 6.7 14 10.4 20.7 5.2 9.5 10.4 19 13.6 29.6H1483a161.4 161.4 0 0 1-30.8-58.1c-12-35.5-15.7-72-17-108.8-.4-11.2 2.5-22 5.4-32.6a130.5 130.5 0 0 0 6-39.9c1.4-22.8 2.7-45.4-.2-68.5-2.5-19.4-2.7-39-2.8-58.8-.2-10.2-.2-20.4-.7-30.6v-1.1c-1-23.9-2.1-51.4-5-76l-2.2-21.5c-3.1-32.4-5.6-58-25.5-114.1-6.3-17.7-15-34.4-23.5-51-7.3-14.1-14.6-28.2-20.5-43a252.5 252.5 0 0 0-28.5-51c-15.9-22.6-19.8-48.4-23.7-74.3-.6-4.2-1.2-8.5-2-12.7-4.2-26.2-.8-51.9 2.6-77.5 1.2-9.7 2.5-19.4 3.4-29.1 2-21.4 22.8-30.8 49.1-24 4.2 1.1 8.2 2.6 12.4 4l6 2.2a56 56 0 0 1 29.5-21.3c14.3-3.8 14-12.7 13.7-24v-1c-.7-21.5-3.3-42.8-6-64.1-3.4-28.5-7-57-5.7-85.9 1-20.4 13.6-33.3 31.6-31 13.1 1.5 18.4 12.1 23.1 21.7 9.5 19.2 12.9 40.1 16.3 61a539 539 0 0 0 4.5 25.2c2.6 12.3 4.4 24.7 6.2 37.2 2.6 18.2 5.2 36.4 10.5 54.1l.2 1c.8 2.6 1.6 5.2 1.5 7.7-.6 9.7 4.4 15.3 12 20.7 26.4 18.5 44.4 44 50.4 75.3 4 20.7-.5 41.7-4.9 62.5l-1.9 9c-2.8 14-6 28-9.3 41.8a658.9 658.9 0 0 0-16.2 85.5c-1.9 18.9 3.1 36.6 9 53.5l1.4 4.2c8.2 23.4 16.3 46.8 26 69.7 21.1 49 40.8 98.5 59.7 148.3 3.2 8.4 6 17.1 8.6 25.8 5 16 10.1 32.2 18.3 46.8 11.8 21 22.3 42.7 32.8 64.4 7 14.4 14 28.9 21.3 43.1 2.7 5.2 3.8 10.8 5 16.3l1.4 7c9.4 37 18.5 74.2 18.6 112.7 0 25.4-2.8 50.8-6.5 76-1 7.4-4.2 13.8-7.8 21l-.7 1.3c-3.9.9-7.9.8-11.8 0l1.6-6.5c4.3-16.8 8.4-33.1 9-50.1 1.2-38.3.4-76.6-8.1-114.1l-1.6-6.9c-6.5-29.1-13.1-58.4-31.2-84 2 16.9 6.8 32.8 11.6 48.6a406 406 0 0 1 8.9 32.5c9.4 43.9 9.5 87.3-1.6 131-3.3 13.3-9 25.4-14.7 37.5l-6 12.8h-34.6Zm-205.2-991.7a259 259 0 0 0-3.6-60c-1.9-13.5-3.7-26.8-4-40.3.6-12.6-1.1-23.6-2.8-34.2l-1.3-8.8a76.3 76.3 0 0 1 2-35.4c1.4-4 2.9-8.3 8.3-8.6 5-.2 7.7 2.8 10 6.6 8 12.6 13.7 26.5 17 41 9.5 44.4 19.3 99 23.4 124.9l4.1 26s-33.1-13.2-53.1-11.2Zm241 945.7 4.5-22c4.1-29 4.9-56.2 5.7-83.6v-1.5c7.7 37 1 72.2-10.2 107Z" fill="#000"/><path d="M1523.3 552.2c-6.5 13.3-23.7 19-35.7 13.1-3.3-1.6-6-3.4-5.7-7.4.5-4.9 4.3-4.8 7.6-4.3 11.2 1.5 21.7-8.5 33.8-1.4Z" fill="#000"/>`,
  okLongArm: (components, colors) => `<path d="M1721.2 1194h-235s-39.6-69.5-42-145.1c-.9-24.9 11.2-81.4 6.6-222-3.2-99.7-19.3-218.5-32.2-248.4-9.8-22.6-44-67-79.1-87.4-43.4-25.3-59-78.3-58.2-99.2.8-21 10.3-47.6 26.3-47.6 15.9 0 19.7 29.3 26 58.9 23.5 109.3 84.3 42.8 76.4-15-4.6-32.6-24-66.3-45.4-70.9-22.2-4.8-40.7-2.6-45.7-10.5-5-8 1.5-31.8 18.7-37 17.1-5.3 37.2-16.3 67.7 7.6 30.5 23.8 28.1 25.8 29 6.6 1.7-33-40.7-105.3-48.3-128.2-7.7-22.9-.4-32 11-38.2 11.5-6.2 40.3 35.3 49.2 49.9 17.4 28.8 32.3 119.9 45.2 114.2 12.9-5.8 7.1-68 3.7-99.5-3.7-33.7-12.2-76.2 4.5-75.2s31.4 60.8 42.8 90.8c17 44.7 1 152.4 17.7 150.5 16.7-2 24.3-66.4 23.9-76.9-.5-10.5-1.1-55.9 12-61.8 22.1-9.8 32 53.4 33 73.5.8 21.3-10.1 62.8-18.2 83.3s-37.5 126.6-52.6 156.4c-19.2 37.8-1.2 75.3 14 105.8 15.3 30.5 93.1 259.2 113.9 291.3 20.7 32.2 40.8 83.9 47.7 138.7 7.5 60.7-12.6 135.5-12.6 135.5Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1411 584a257 257 0 0 1 19.1 77.4l13 135.4c.4 10.2.5 20.5.6 30.7.1 19.7.3 39.3 2.8 58.6 2.8 21.7 1.7 43 .5 64.2l-.7 15.6c-.4 9.7-3 19-5.5 28.3a111 111 0 0 0-5.5 33c1.3 36.9 5 73.3 17 108.8 7 21 15.6 40.8 30.9 58h11.7c-3.2-10.5-8.4-20-13.6-29.5-3.7-6.8-7.4-13.5-10.4-20.7a217 217 0 0 1-15.8-62.3c-2.9-28.7-5.6-57.4-.8-86.4.8-4.5 2.2-8.6 3.4-12.4 1-2.7 1.8-5.2 2.3-7.6l1.8 7.1c18.4 73.4 37 148 87.6 211a59 59 0 0 0 16.8 0c-18.3-23.4-36-46.6-46.7-73.5a606 606 0 0 1-28.1-84c-2.4-10-5-20-7.6-29.8-4.5-17-9-34-12.1-51.4a1042 1042 0 0 1-15.7-166.7c-.3-15-.5-30.2-2.7-45.2-5.2-37-10-73.9-14.8-110.8l-1.8-13c-3.4-26-10.9-51-28.3-70.6-23.1-26-47-51.5-73-74.6a137.7 137.7 0 0 1-42.6-69.2c-4.6-16.7 1.3-31 8-45.4 1.4-3.2 4-6 7.9-5.4 4 .6 8 2.8 8.1 7 .3 7.3 2.3 14.3 4.3 21.2 1.5 5.4 3 10.7 3.8 16.2 2.8 21.2 12 39.8 24.5 56.5 11 14.5 42 15.5 50.4 2.5 12.8-20 21.3-40.7 19.5-65.6-2.7-35.3-33.5-92-83.8-86.7l-.6.1c-3.5.4-7.7.8-9.7-3.1-2.3-4.4 0-9.4 2.6-11.8 1.9-1.7 3.5-3.5 5.2-5.4 3.4-3.7 6.8-7.4 11.6-9.7 18.6-8.8 44.7-2.5 62.7 15.4a121.1 121.1 0 0 1 33.4 60.3c.9 4 2.1 10.1 9 8 6.4-1.9 5.5-8.3 4.5-13.1-1-5.2-2.4-10.3-3.7-15.4-1.2-4.3-2.4-8.6-3.3-13l-6.7-32.3-7.3-35c-3.8-17.4-11-33.5-18.4-49.6-3.7-8.2-7.4-16.4-10.7-24.8-1.4-3.7-3.2-7.3-5-11-4.3-9-8.8-18-8.2-28.5.5-11 4.2-12.9 13.2-7.2a68.9 68.9 0 0 1 23.3 26.7c16.4 30.1 31.6 61.3 40.4 94.3 1.8 7 4.4 13.7 7 20.5 6.1 16.1 12.3 32.4 8.6 50.7-.9 4.6-.8 11.3 6.5 11.7 7.3.4 8-5.4 8.6-10.6l.1-1c1.5-11.7 2-23.3 2.6-35 .6-13.8 1.3-27.6 3.4-41.3 1.8-11.7 1.3-23.7-.6-35.7-1.5-9.3-2.2-18.8-3-28.2-1-13-1.9-26-5-38.9-1.8-7.8-1.4-16 1-23.7a243 243 0 0 1 29.4 60.1c10.3 30.3 13 62.3 14.7 94.3 1.3 23.8 3.7 47.5 6 71.3l1 11.3c.6 5.7 1.2 12 7.4 15 4.7-.5 6.7-3.7 8.4-7.2 18.6-38.8 32.3-78.7 29.2-122.6a33.2 33.2 0 0 1 8-23.3c4 2.3 5.1 5.7 6 8.9.8 3.7 1.7 7.3 2.7 11 3.4 13.6 6.8 27.3 9.2 41 1.5 9 1.3 18-.5 26.8a1343.8 1343.8 0 0 1-64.7 203.6c-6.7 17-9 34.2-11.3 51.7l-.4 2.7a59.6 59.6 0 0 0 4.5 30l12.6 31.5c13.4 33.9 26.8 67.7 43.2 100.3 12.3 24.6 20.6 51 28.8 77l4.6 15 1.4 4c8.1 25.5 16.3 51.3 22.7 77.5l4.4 17.7c5.6 22.5 11.2 45 14 68 4.2 32.9 3.8 66 0 99.2l-1.4 13.8c-3.5 34.1-7 68-27.2 97.4h34.6l6-13a205 205 0 0 0 14.7-37.3c11-43.8 11-87.2 1.6-131-2.4-11-5.6-21.8-8.9-32.5a280.3 280.3 0 0 1-11.6-48.6c18.1 25.6 24.7 55 31.3 84.2l1.5 6.6c8.5 37.5 9.3 75.8 8 114-.5 17-4.6 33.3-8.8 50l-1.7 6.7c3.9.8 8 .9 11.8 0l.7-1.4c3.5-7.1 6.7-13.5 7.8-20.8 3.8-25.3 6.5-50.7 6.5-76.1 0-38.4-9.2-75.7-18.6-112.8l-1.5-6.9c-1-5.5-2.2-11-4.8-16.2-11.3-21.8-22.2-43.8-33-65.7l-21-42c-12.3-24.5-21-50.5-29.8-76.6a703.1 703.1 0 0 0-23.6-63.4c-9-20-17-40.4-25.2-60.9l-11.9-29.3c-1.3-3.3-2.7-6.5-4.2-9.8-6.1-14.2-12.3-28.4-12.4-44.5-.2-27.5 9.8-52.2 19.7-76.8 3.9-9.6 7.8-19.1 11-28.8 2.7-8 5.7-16 8.7-23.9a376.2 376.2 0 0 0 14.1-42c1.7-6.5 3.7-13 5.7-19.4 2.6-8.5 5.2-17 7-25.8 1.3-6 2.8-12 4.3-17.9 5.6-22.3 11.1-44.5 3.9-68.3-2-6.4-3-13-4.2-19.7-1.5-8.9-3-17.7-6.4-26-4.2-10-10-20.9-22.1-20-11.8 1-15 12.7-17.2 22.7-1.2 5.3-1.7 10.6-2.3 16l-.8 8-1.8 16.7c-2.1 21.2-4.2 42.7-15.2 63.3l-1.6-11.3c-1.2-7.6-2.3-14.7-2.4-21.8a389 389 0 0 0-9.9-93.7c-8.3-32.4-22-62.1-38.2-91-4.2-7.3-11.6-8.1-19.2-6.4-7.8 1.8-8.9 8-9.1 14.9-.7 23 .5 46 6.3 68.5 6.7 26 4.7 52-.1 79.5-4-4.6-4.6-9.6-5-14.3-.4-3-.7-5.9-1.8-8.6-5.5-12.9-10.6-26-15.6-39l-11.2-28c-8.4-20.6-20.2-39.2-36.2-54.6-7.7-7.4-17.6-12.4-28-7.2-11 5.6-14.7 16.5-12.6 28.4a114 114 0 0 0 8 28.1l7.4 15.9c7.5 15.8 15 31.7 21.4 48a215.3 215.3 0 0 1 13.4 52c-3.8 1-5.5-.3-6.9-2-15.4-18.3-34.6-26-59-27-19.6-.8-44.7 19.3-50.5 36.6-4.1 12.4 7.3 28 20.2 27.9h1.2c11.9-.1 23.6-.2 34.4 6.8 26.5 17.2 35.3 43.3 37 72.9 1 17.6-1.8 34-17.9 44.9-7.5 5-17 8.1-23 .3a107.2 107.2 0 0 1-24.2-57c-2.4-13.2-4.9-26.4-11.6-38.4-4-7.1-9.2-10.7-17.2-11.1a29.4 29.4 0 0 0-30 24c-8.4 44.2 2.5 82.5 35 114.1 25 24.4 49.9 48.8 74.6 73.5 9.7 9.7 16.2 21.3 21.6 34.2Zm277.8 547 .6-3c5-30.2 6-58.5 6.1-88 8 37.6 1 72.7-9.4 107.5l.4-3a689.8 689.8 0 0 1 2.3-13.4Z" fill="#000"/>`,
  point: (components, colors) => `<path d="m1369.5 1191.9-128.5 2s7-41.4 11.6-56c9.8-31.4-14.4-32.9-18.4-54-4-21.3 2.4-25.6 4.4-37.3 2-11.8-7.8-10.6-14.4-17.2-6.6-6.7-2.4-8 .8-19.3s-21-5.7-33.7-24c-12.7-18.2-7.6-36-7.6-36s-14.4-2.4-12-17.2c2.4-14.8 8-34 26-43.7 18-9.6 118.8-22 118.8-22s-8-87.1-8.7-105.7c-.6-18.5 6-66.4 21.9-68.6 15.8-2.3 24.2 56.2 28.6 82.6 4.4 26.5 33.6 111 36.8 136.6 3.2 25.6-5.2 102.9-6 116-.8 13.3-17.6 44.9-24 64.1-6.4 19.2 4.4 99.7 4.4 99.7Z" fill="#fff"/><path d="M1237.4 1194c-1-17.5 5-34 7.8-51.2 2.1-13.5 2.7-24.2-7.5-36.2a45 45 0 0 1-5.4-51.6c3.8-7.4 2.8-11.7-4.5-15.3-18.4-9.2-19.8-14.8-8.9-33.4-28.1-6.6-38.4-19-39.8-47.3-.1-2.5.2-6-1.2-7.3-23.7-20.8-3.2-37.3 5.8-54.2 6.7-12.5 18.8-17.5 33.3-20 26.5-4.4 52.6-10.3 79.7-9.4 7 .2 9.5-3.4 10.7-10 2.8-16.1.4-32.4-1-48.3-1.9-22.8-5.3-50.3-3-73.5 1.6-14.6 24-50 27.8-50.1 8.7-.3 13.2 3.3 14 12.6.5 6.3 7.2 47.4 10.1 59 9 35.6 24.3 70 36.5 118.3 28.8 113.4-1.4 160.2-17.9 218.8-9.9 35 5.8 99.2 5.8 99.2s-12.2 0-19.3-1c-2.6-26-4.4-50.9-5.7-75.8-.8-14.7-1.5-29.2 6.7-43 8.4-14.2 16.7-29 19.5-45.5 6-33.5 10.1-67.3 8.2-101.6-.4-8.5-2.8-16.4-4.7-24.6-3.3-14.5-10-27.7-14.8-41.4-6.3-17.5-4.4-36.3-11.5-53.3-2.8-6.7-3.8-13.8-5.2-20.9-6-29.2-13.1-58.2-20-88.2a24.1 24.1 0 0 0-12.7 20c-1 15.8-4.7 31.3-3.3 47.1 2.4 29 2.9 58.2 7 87.1.7 6 2.2 10.8 7.6 13.8 3.6 2 6.1 5 4.7 9.4-1.6 5-6 4.1-9.6 3.1-4-1-7.5.1-11.3.1-24 .2-47 6.7-70.8 9-25.3 2.3-49.7 9-59 38-1.1 3.5-4.9 7.2-1.2 10.2 3.2 2.7 6.6 5.8 12.5 3.5 38-14.5 77.8-16.5 117.9-15.5 5.5.3 11 1.7 16 4.2 3.3 1.7 6 3.6 4.8 7.7-1 3.5-4.2 3.7-7.4 3.3-24.8-2.7-49.1 1.9-73.6 4.4-16.4 1.6-33 2.4-48.5 9-6.3 2.8-11.5 6-12.5 13.1-1 7.3 1.8 13.2 7.5 18 4.7 4 10 4.1 15.7 4.1h112.5c5.1 0 10.2.4 15.3 1 2.5.2 5 1.7 5.2 4.7.4 2.8-1.3 4.7-3.4 6.4-3 2.2-6.4 2.1-9.8 2.5-22.9 2.7-45.9 1.6-68.9 1.6-15.5 0-29 4.4-40 17.5 15 7.5 28.9 15.6 43.5 21.5 14.8 5.9 32.6-3 48.2 7-17 15.3-39.6 15.2-73 .5-2 18.2-8.4 36 8.4 51 6 5.3 8 12.3 8.3 20.5.9 24.6-7.3 47.7-11.3 71.5h-14.3Z" fill="#000"/>`,
  ok: (components, colors) => `<path d="M1372.2 1194h-130s14.1-33.2.2-56.2c-22.2-36.3-61.3-59.2-93.3-84-23-17.9-47-63-44-111.8 1.6-25.8 4.5-46.5 17.8-48s24.8 8.5 28.5 35.5c3.7 27 10.8 78.1 47 78.1 20 0 40.2-30.4 36.1-59.6-4-29.2-22.9-65.8-38.4-74.7-15.5-8.8-43.9-.5-58.4-1-14.6-.7-17.3-11-8.1-30 14.2-29.6 63.5-34 82.4-24.8 18.8 9.3 35 36.6 42 32.2 7.1-4.5-25.4-102.4-32.4-114.2-7-11.8-26.2-60.9-7.4-66.4 18.9-5.6 46.5 41 54.7 58.6 8.1 17.8 41.4 96.1 41.4 96.1s18.3-45.7 4-102.3c-3.8-15.3-13.3-60.6 1.9-60.6 15.1 0 38 56.9 41.7 68.7 3.7 11.8 11.8 80 14.4 107 2.6 27 7.8 62 7.8 62s24-52.5 27.6-68.7c6.3-28.4-6-70.4 13.2-73 34.5-4.6 32.3 94.9 22.1 130.2-8 27.8-34 124.8-51.5 153.9-14.5 24-19.7 70.7-18.7 96.7s-.6 56.4-.6 56.4Z" fill="#fff"/><path d="M1237.4 1194c-1-2.9-2-6.2-1-8.7 11-28.7-1.1-49.2-21-69.1-15.5-15.5-33.2-27.9-50.3-41-23.3-18-46-37.5-53.8-65.7-10.5-37.5-22.4-76.7 2.3-114.3 8.6-13.2 21-14 30.8-1.4 12.2 15.8 13.8 35.5 18.2 54 4.2 17.3 12.6 32.4 20.8 47.6 3.5 6.4 9.2 8.5 17.3 4.7 16.4-7.5 24.8-18 25.2-37.2.5-24.2-3-46.2-17-66.5-11.8-17.3-20-21-40.2-17.4-16 2.8-32.5 8.3-46.6-6.8-5.3-5.6-6.3-10.3-4.2-17 14.6-46.1 86.1-62.9 119.5-28 4 4.1 9 7.5 13 10.8-6.2-28.3-11.7-58-27-84.7-9.6-16.7-16-34.8-22.5-52.8-3.2-8.8-3.8-18.6 1.9-27 9.8-15 24.5-14.8 39.5-.3a160.1 160.1 0 0 1 37 59c8.4 21.7 19.2 42.5 25.4 65.1 1.5 5.7 4.1 11.2 4.8 17.3 2.4-19.1 6-38.3 3.2-57.6-3.3-21.8-6-43.8-7.8-65.8-1.3-14.4 3.6-69 32-23.7 12.3 21 22.5 43.2 30.4 66.3 8.7 26.4 13.6 114.5 13.6 158 0 24.6 26-127.2 26.3-128.3 2.5-6.9 6.9-11.8 14.3-13 7.3-1.2 11 3.2 15.6 8.5 13.4 15.3 11 58.9 12.5 76.6 6.2 72.7-32.3 150.2-60.3 228.2-21.5 60.1-6.5 129.6-7 130.2-3.5 4-10.5 0-17.1-1.1a826.6 826.6 0 0 1-1.3-76.7c.7-18.2 4-36.7 11.4-53.4 11.5-26 20.5-53 30.5-79.4a840.5 840.5 0 0 0 33-119.8c7.6-35-6.6-64.9-12.3-97.6-5.9 2.6-7 6-7.2 9.3-.7 12-3 23.6-3.6 35.6-1.8 36.9-9.5 72.3-31.8 103-1.9 2.7-2 7.1-6.8 6-4.5-1-5.6-5-5.6-9 0-31.5-8.9-62.3-8-93.8 1.2-37-7.5-71.7-21.7-105.3a160.3 160.3 0 0 0-21.4-39c-1.1 8.1-1.5 16.3-1.2 24.5.3 3.8.9 7.6 1.8 11.3 11.3 55.5 5.4 111-.5 166.4-.4 4.3-1 10.7-7.2 10.5-7.5-.1-6.6-7-6-11.7 2.6-20.1-4.3-38.6-10.3-56.9a775.8 775.8 0 0 0-36.5-90.9c-7.5-15.8-15.8-31-28.8-43-3.7-3.6-8.2-7.5-13.5-4-4.8 3-5.1 8.8-3.7 14 2.3 8 4.3 16.3 8 24a949.3 949.3 0 0 1 23 52.4c16.3 40.9 19.2 85.1 31 127.2 2 7 .6 13.5-8.2 16-4-4.7-6.6-10.1-6.4-15.4.2-10-4.6-17.8-9.3-25.8-11-18.9-25.2-34.9-44.6-45.8-22-12.3-52-3.5-73 22-2.5 3-7 6-4.8 11 2.3 5.2 7.1 7 12.5 7.3 9.4.5 18.8-.2 27.8-3.4 10-3.6 19-1.4 27.9 3.9 39.7 23.3 58.3 95.4 28 135.9-13.4 17.8-41.3 14.9-53 2-19.4-21.4-25.8-47.8-30.1-75.1-1.6-10.4-3.3-20.7-13.2-28-8.7 10-14 20.1-13.4 33 .5 10.6-.3 21.3.2 32 2 35 14.7 64.9 43.6 86.5 15.6 11.7 31.8 22.7 46.5 35.3 14 12.2 30 22.9 40.2 38.8 13.5 21 7 44.6 7 67.2h-16.8Z" fill="#000"/>`,
  hand: (components, colors) => `<path d="M1367.7 1194s-7.5-80.2-7.5-94.8c0-14.7 18.4-35.4 25-61 6.5-25.5 15.4-93.1 12.8-113.2-2.7-20.2-18.3-58-18.3-58l-44.5-171.7s-13.4-11.2-19.5 6.1c-6 17.4-11 42.7-7.9 61.5a345 345 0 0 1 3.7 38.4c-8-.9-15.9-1.3-23.8-1.2-14.2 0-105.4 51.8-105.4 51.8l23.8 17.6s42-9.7 57.2-10.3c15.3-.6 42.7-3.7 53 4.2 10.4 8-60.3 17.7-60.3 17.7s-62 7.3-69.4 22.5c-7.3 15.3-23.8 29.9-14 37.2 9.7 7.3 14.6 22 14.6 22s-9.7 17 5.5 25.5a284.5 284.5 0 0 0 32.9 15.2s-13.1 10.7-3 20.7c10 10 20.6 15.3 16.4 30.5-4.3 15.2-10.4 27.4 0 40.8 10.3 13.4 19.5 20.1 14.6 42.6-4.9 22.6-16.2 56-16.2 56h130.3Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1358 1160.5c.6 11.2 1.2 22.4 2.3 33.6 5.5 0 9.9 0 14.3-1.1a459 459 0 0 1-1.8-51.9c0-15.5 0-31-1.4-46.3-.7-6.5 1.2-13 5.3-18 11-13 14.8-29 18.5-45l1-3.8c7.4-31.2 9.6-63 9.3-94.8-.2-15.4-1.4-32.3-7.7-45.9a223.4 223.4 0 0 1-14-44.6c-2-8.3-3.8-16.5-5.6-24.8-6.5-29.4-13-58.7-22.2-87.4-1.2-4-3-7.8-4.7-11.6-3-6.7-6-13.3-6.5-20.8-.3-4.9-.8-10-6.6-10.9l-1.7-.3c-5.5-1-11.4-2-16 3.7-14.7 18-24.5 37-18.6 61.8 3.4 14.2 4.2 28.9 2.1 43.4-19-4.8-35 1.6-50.6 7.9-4.8 2-9.5 3.8-14.3 5.4a195.4 195.4 0 0 0-59.2 33.8c-5.2 4-9.2 8-7.8 14.7 1.2 6.4 5.7 10.3 12 11.8 20 4.8 39.8 2.7 59-2.8 18.8-5.4 37.1-4.5 55.7-.4-18.7-.4-36.8 2.8-54.9 6.2-7.5 1.3-15 2.7-22.6 3.8a56.7 56.7 0 0 0-45.8 33.5l-2.2 4.4c-6.3 12-13.3 25.4 3.8 37.1 1.6 1.1 1.8 4.7 2 7.5v.9c1.4 25 14.4 40.3 39.7 46.8-11 17.6-9.2 24.3 9 33.3 7.3 3.6 8.2 8 4.4 15.3a45.3 45.3 0 0 0 5.5 51.6c10.1 12 9.6 22.7 7.5 36.2-.9 5.8-2.2 11.4-3.5 17-2.6 11.3-5.2 22.5-4.3 34.3 5.5 0 9.9 0 14.6-1 1-5 2.3-9.8 3.5-14.5 2.8-11 5.5-21.8 6.5-32.6l.6-6.6c1.5-13.6 3-27.7-9.2-39.2-11.3-10.6-13.2-34.4-4.9-48.7 27.6 14.7 56.6 14.5 70.4-3.7-33.2.2-64.4-5-90.3-27.6a52.2 52.2 0 0 1 38.7-15.6h6.3a513.4 513.4 0 0 0 63.2-1.5c6-.4 13-.7 12.5-8.7-.5-7-6.8-6.4-12.2-6l-3.7.2c-40.5-.3-81-.5-121.6 0-11.8.2-15.8-6.8-17.9-15.9-2.4-10 2.6-16.5 12.1-19.2l5.8-1.7c9.4-2.8 18.7-5.6 28.8-6.2a458 458 0 0 0 31-3 252 252 0 0 1 56.7-2.7c3.2.3 6.3 0 7.3-3.5 1.3-4-1.3-6.3-5-7.5l-3-1.2c-2.6-1-5.2-2-7.8-2.3a204.8 204.8 0 0 0-54.8.5c-7.3 1.3-14.6 2-22 2.8-17.5 1.9-35 3.7-51 13.3-4.9 3-10.5 1.4-10.6-6 0-10.3 20.1-37.3 30.7-39.9a485.9 485.9 0 0 1 117.7-16.3c2.7 0 5.4 0 6.4-3.4 1-3.2-.2-5.7-2.7-7.9-20.6-18.6-44-29-72.2-22-5.8 1.4-11.8 2.6-17.7 3.7a207 207 0 0 0-28.3 6.7 40 40 0 0 1-24.2-.4c24.6-21.4 53.7-32.1 82.8-42.8l14.3-5.3a9 9 0 0 1 8.3.6c18.3 9.5 35.3 21 52.2 32.6l16.5 11.1c3.3 2.2 4.1 5.6 4.6 8.8.8 6 3.3 11 5.8 16.3l2.7 6a108 108 0 0 1 10.3 37.7c1.2 22 2.4 44.3-1.5 66.2-1 5.5-1.8 11-2.6 16.5-3.2 21.6-6.5 43.3-19.4 62.6-11.1 16.4-12.2 35.2-10 54.9 1.5 12.8 2.2 25.8 2.9 38.8ZM1316.9 773c-3.8-25.5-7.5-51 12.3-74.3 7 9.1 9.1 20.2 11.3 31l1.6 7.6c1.9 8.1 3.6 16.4 5.4 24.6 4.2 20 8.4 39.9 14.4 59.4l.2.8c.9 2.6 1.7 5.3-1.4 9.2a310.3 310.3 0 0 1-40.4-28.6c-.3-.3-.5-.7-.5-1.1-.1-9.5-1.5-19-3-28.6Z" fill="#000"/>`,
  handPhone: (components, colors) => `<path d="M1344.8 1191.5c0-22.8-13.6-101.4-6.4-126.7 7.3-25.5 39.4-68.3 35.4-142-2.6-48.4-15.4-82.8-48.3-106-19.6-14-50-36-72.2-26.1l-68.9 30.3-26.6 24.5s46.2 9.8 66 0c33.1-16.4 74.2 7.5 74.2 7.5s-102.8.8-127.4 29.8c-12.3 14.6-16 39-10.8 49.5 5.2 10.4 10.3 31.4 15.9 37 17.1 17.2 41 6.2 26.6 29.3-9.4 15 37.5 17.1 14 45.4-13.7 16.6 12.4 33 16.2 44.2 8.4 24.8-17.8 103.3-17.8 103.3h130.1Z" fill="#fff"/><path d="M1335 813.4c1.7-25.4 21.1-264.5 3.4-266.6-17.7-2-177.3 9.5-183.9 7.8-6.5-1.7-10 206.2-8.3 242 1.6 35.8 2.2 83.8 2.2 83.8l17.3 6.2s58.1-23 74.3-23c16.2 0 53.7-8.9 53.7-8.9l41.3-41.3Z" fill="#fff"/><path fill-rule="evenodd" clip-rule="evenodd" d="M1334.7 1194c2.6-18.7.7-37.5-1.2-56.1-.8-8-1.6-16-2-24l-.2-2.1v-1.4c-1.6-27-3.1-52.9 13.7-77.3 8.7-12.7 10.7-28.2 12.7-43.4a317 317 0 0 1 2-14.3c7.8-43.3 6.5-86.3-13.6-127.2-4.9-10-13.3-15.4-21.7-20.8-2.9-1.9-5.7-3.7-8.4-5.7-5.2-3.9-11-7-16.8-10.1-5-2.7-10.1-5.5-14.8-8.7-10.2-7-20-7-31-2.6-5.5 2.3-11.1 4.4-16.7 6.6-18.5 7-37 14.1-53.3 26.3l-2.5 1.7c-2.6 1.7-5.2 3.4-6.6 6.6 17.5 4 34-.8 50-5.5 29.9-8.6 57-6 81.4 14.4 4 3.4 6 6.8 4.1 11.6a831 831 0 0 0-111.5 15.9c-13.3 3-33.5 25-34.2 38.6-.5 9.6 7 9 12.4 6.6 29-12.6 59.8-14.2 90.6-15.9l13-.7c6-.4 11.8 1 17.6 2.5l4.9 1.2c4 .8 8.5 2.2 8.9 8.5-5 4.3-11.1 3.7-17 3l-5.7-.4a328 328 0 0 0-45.8 3.9c-11.7 1.5-23.4 3-35.2 3.6-8 .4-16.3 3.8-24 7.1-5.8 2.5-11.3 6.7-9.4 14.7 2.7 11 9.5 18.4 21 19.3 12.6 1 25.7 2 38.2.2a318 318 0 0 1 64.8-.5l18 1h2c3.2-.2 6.8-.3 7 4.4.2 6-5.5 6.2-9.3 6.3l-4.8.2a917 917 0 0 1-55.1 1c-18.1-.4-34.2 3-48.9 18.7 8.5 2.7 16 7 23.4 11.3 13.6 8 26.7 15.6 44.2 12.1.6 0 1.2-.2 1.9-.4 5.7-1.2 14.4-3.2 15.1 5.2.6 7.4-6.8 7.7-12.6 7.8a50 50 0 0 0-3.5.2c-16 1.6-32.1 1.5-46.7-7-11.1 18-9.3 32.7 5 47.5 8.3 8.7 9.8 20 7.7 31-5.1 27.4-11.2 54.5-17.4 82.5l-.4 1.8c-4.8.7-9.8 1-14.8.9 1.7-9.1 3.6-18.2 5.5-27.2 4.4-21.6 8.8-43.2 10.7-65.2.5-6.3-1.7-11-5.7-16.1-12.6-16-17.5-33.9-8-53.4 3.3-6.8 3.5-11.7-4.7-15.3-17.3-7.6-18.7-13.5-6.8-31.5-15.5-1.2-29.3-8.7-33.1-21.7-1.8-6.2-4.4-12.2-7-18.2-5.2-11.7-10.3-23.4-9.5-36.8 0-.7.2-1.6.4-2.4.3-1.7.6-3.3 0-3.8-12.3-9.8-11.7-23-11.2-35.7.2-3.6.4-7.2.2-10.6-1.8-43.3-1.4-86.6.2-129.9.7-20 .8-40.2 1-60.3 0-20.2.2-40.3 1-60.4V604c.5-14.8 1-29.6 1-44.3-.2-9.6 4.5-13.6 12.8-13.7 25-.2 49.7-1.5 74.6-2.8 33.4-1.8 66.7-3.5 100.2-2.7 14.7.4 16.3 3.5 17 18.4 1.3 23 1.3 45.7.7 68.6l-.3 9.4c-.5 20.2-1.1 40.4-2 60.6-1.9 40.3-1.7 80.7-1.3 121 .1 7.6 4.5 13 9 18.6 2.6 3.1 5.2 6.3 7 9.9 16.3 32.8 19.7 67.4 15.9 102.8l-1 10c-2.2 21-4.4 42-10 62.8a90 90 0 0 1-10.6 22.6l-4.5 8c-4 7.4-6.1 15.7-6.2 24.2-.7 25.2 1.5 50.3 3.6 75.4l1.2 14.7c.6 6.2.3 12.5 0 19.4l-.1 6c-4.6 1.2-9 1.2-14.5 1.2Zm-15.8-399.6c3.3-3 5.7-6.7 5.8-11 .2-12.4 1.8-24.6 3.4-36.9a333 333 0 0 0 3.4-37.3 4407 4407 0 0 1 2.3-80.5l1.4-43.2v-.8c.7-21.5.8-26.6-28-27.2-20.7-.3-41.4.5-62 1.4-22.2 1-44.3 2-66.5 1.3-1.4 0-3 .3-4.4.7l-3 .6c-9.8 1.2-14 6.7-14 16.4l.2 12.9c.3 14.8.5 29.6-.4 44.4-2.7 42.4-3.8 84.8-4 127.2a158 158 0 0 0 9 51.2c2.2 6.5 7.3 11.2 13.5 6 13.8-11.6 30-17.8 46.2-24 5.5-2 11-4.2 16.3-6.5 19-8 38.3-11.6 56.4 1.7a24 24 0 0 0 24.4 3.6Zm-91.8 56.3c6.2-1.5 12.4-3 18.7-4.2 2.8.3 5.5-.1 8-.5 4.7-.6 9-1.2 13.3 2.2-6.5 5.4-13.9 5.7-21.2 6-3.4.1-6.8.3-10 1l-17.6 3a196 196 0 0 0-43 10.4c-4.3 1.8-8.6 3.1-13.3.3-4.6-2.8-4.7-6.7-3.6-11 1-4 3.6-5.5 7.7-4.1 21 6.8 41 1.8 61-3Z" fill="#000"/><path d="M1382.3 427.6c-10.3 8-14.3 20-22.6 28.4-3.6 3.7-7.7 8.2-13.2 5-5.9-3.6-4.7-10.5-2-15a72.6 72.6 0 0 1 23.6-25.6c6.2-3.8 13.6-4.8 14.2 7.2ZM1262.8 411.4c-1.2-6.4-3.7-13 3.7-15 6.8-1.7 12 3.7 12.9 9.7 1.5 11.9 5.5 23 8.7 34.4 1 3.3 2.3 7.8-3 9.6-4.9 1.6-7.8-2-9.2-5-4.7-10.7-8.6-21.8-13-33.7ZM1448.7 597.7c3.8 6.5 13.7 12 6.3 18.7-6.8 6.1-12.5-3-18-6.8-5-3.6-9.5-8.3-14.5-12-5.6-4-6.9-9-3-14 3.8-4.7 9.2-3.8 13.5 0 5.2 4.3 10 8.9 15.7 14ZM1432 547.3c-6.6-.8-12-3.4-11-10 .8-6 6.5-7.1 12-7.1 11.4 0 23-.4 31 10.5-8.3 14.6-20.5 6.9-32 6.6ZM1300.9 623.8c-11-6.1-15.7-18.8-10.8-28 2.8-5.6 9-8.5 15.1-7.2 6.4 1.5 12.4 5.4 13.7 13.4 1.8 11-4.9 19.7-18 21.8Z" fill="#000"/>`
};

// node_modules/@dicebear/notionists/lib/components/bodyIcon.js
var bodyIcon = {
  electric: (components, colors) => `<path d="M204.9 175.7s150.1 43.7 172 42.1c9.5-.6 13.6-7 11.8-16.2a28 28 0 0 0-5.5-12c-2.9-4-186-225.6-203.5-184.5a16 16 0 0 0 .5 12.5c4.3 8 10.8 14.4 16.3 21.3 21.4 24.8 41.6 50.6 63.1 75.3 12.7 14.9 30.5 34.2 37.9 47.7-5.4-.5-15.1-3.5-21.1-4.9-13.5-3.4-27-7-40.5-10.3a313.1 313.1 0 0 0-60.2-9.7c-9.2-.1-20.4-.4-27 7.1-5.2 6.5-6 15.8-2.8 23.3 4 8.3 10.7 15 16.6 22a855 855 0 0 0 29.6 30.9c18.8 18.5 37.3 37.2 56.2 55.5 22 21 43.5 42.3 65 63.7 15.9 15.5 32 30.7 47.9 46.2 4.8 4.7 9.6 9.4 14.8 13.7l5.3 4.2c1.2.8 2.4 1.7 3.9 1.8 2.5-.4 3.3-3.5 3.6-5.7.9-5.8-2.8-10.7-5.6-15.3C358.6 345.7 205 175.7 205 175.7Z" fill="#fff"/>`,
  saturn: (components, colors) => `<ellipse cx="258.1" cy="202.6" rx="100.1" ry="98.5" stroke="#fff" stroke-width="15"/><path d="M175.5 146.8a428 428 0 0 1-7.7-8.2 186.2 186.2 0 0 1-21.8-27.9c-1.8-3.1-2.9-5.5-3.4-7.2 1.8.1 4.3.6 7.8 1.7 8 2.6 18.8 7.7 32 15.1 3.7 2 7.5 4.3 11.5 6.7 4.2-3.4 8.7-6.6 13.4-9.3-6.1-3.8-12-7.3-17.5-10.4A200.1 200.1 0 0 0 155 91c-4.7-1.5-9.1-2.5-13-2.5-3.8 0-8.7.8-12 5-3.3 4-3 9-2.2 12.7 1 3.8 2.8 8 5.3 12.1a200 200 0 0 0 23.6 30.4c3.4 3.7 7 7.6 11 11.6a98 98 0 0 1 7.8-13.5Zm-33.2-45.2Zm-1.5 2h-.1ZM329.3 271.8c-3.7 3.6-7.6 7-11.9 10.1a519 519 0 0 0 26.4 16 200 200 0 0 0 34.8 16.3c4.6 1.5 9 2.5 13 2.5 3.8 0 8.7-.8 12-5 3.2-4 3-9 2.1-12.7-.9-3.8-2.8-8-5.3-12.1a200 200 0 0 0-23.6-30.4 529 529 0 0 0-23.3-24 97 97 0 0 1-6.3 15c6.9 6.7 13 13.1 18.5 19.1a186.2 186.2 0 0 1 21.8 27.9 35 35 0 0 1 3.4 7.2 35 35 0 0 1-7.8-1.7c-7.9-2.6-18.8-7.7-32-15.1-6.7-3.8-14-8.2-21.8-13.1Zm62 31.8Zm1.5-2Z" fill-rule="evenodd" clip-rule="evenodd" fill="#fff"/><path d="M250 223.7c-72.4-57.7-123.5-114-114.2-125.6Z" fill="#fff"/><path d="M250 223.7c-72.4-57.7-123.5-114-114.2-125.6" stroke="#fff" stroke-width="15"/><path d="M397.7 307.1c-9.3 11.7-75.5-25.7-147.8-83.4Z" fill="#fff"/><path d="M397.7 307.1c-9.3 11.7-75.5-25.7-147.8-83.4" stroke="#fff" stroke-width="15"/>`,
  galaxy: (components, colors) => `<g fill="#fff"><path d="m302.9 264.7-.5.1h.5Z"/><path d="M410.3 250c-3-10-7.3-19.7-13-28.5a217.4 217.4 0 0 0-24.8-32.8 410 410 0 0 0-64.7-54.4 371.2 371.2 0 0 0-53.1-30A199.3 199.3 0 0 0 188 83.5c-12-.9-24.3-.1-36.2 2.3 11 1 22 2.8 32.7 5.4 14.8 4 33.2 11.6 49.3 18.1 20.5 9 40.7 18.8 59.8 30.5 29.6 19 53.5 38 76.8 62.8 12.4 14.3 20.5 25 28.4 40.5 3.7 8 6.4 16.6 8 25.3.8 6.1.7 5 .8 8.6v1.4l-.4 2.8v.1a44.4 44.4 0 0 1-19.2 27.3c-26.3 17-53 25.7-84.3 24.3-20.5-.8-41.7-6-58.8-10.7a385.2 385.2 0 0 1-61.8-22.6c-17-8-33.5-17.2-48.2-29-16.7-13.3-31.1-24.6-45-42.6-9.2-11.8-14.4-19.2-19.9-33l-.8-2.5c-1.6-5.4-1-2.5-1.7-8.3.2-3.5-.8-8 2.4-13.3a63 63 0 0 1 33.3-24c7.4-2.3 21.7-4.6 32.5-4.7 8-.1 16 1.2 23.9 2.4 15.7 2.8 28.7 6.9 44.7 13.5 14.7 6 29 12.8 42.9 20.4 29.1 16.6 63 42.2 70.4 67.4l.4 1.6v.2c.3 1.2.5 2.5.6 3.7v.3a114.5 114.5 0 0 0-.2 1.7l-.3 1.3c-1.5 4-7 7.6-15.3 10.1h-.3l-.3.2h.1a86 86 0 0 1-16.3 1.6c-9.5.1-18.9-1.6-28-3.8a126.6 126.6 0 0 1-38.1-15.5 189 189 0 0 1-26.9-18.4c-5.9-5-11.6-10.3-16.3-16.6-2-3-2.9-4.1-3.9-7.7a39.8 39.8 0 0 1 .2-.8l.2-.3v-.2l1.2-1.3.3-.4.3-.2c2.8-1.9 5.9-3.3 9-4.3 4-1.1 8.2-1.7 12.3-1.7a100.8 100.8 0 0 1 45.5 11.7 103 103 0 0 0-11.2-8.6c-12.8-8.2-29.1-15.6-44.6-14.2-12.4 1.7-19.9 6.7-20.1 20-.2 12.2 8.1 22.3 16.5 30.3 6.3 6 13 11.6 20.3 16.6a213.5 213.5 0 0 0 34 19c7.7 3 15.6 5.5 23.7 7.2 9.6 2.2 19.5 3.6 29.3 3 6.7-.3 13.5-1.1 19.7-3.8 25-9.7 16.6-42 3.8-58.7a158.2 158.2 0 0 0-36.9-35.3 284 284 0 0 0-51.1-29.7c-14-6.3-28-12.5-42.8-16.8a209.3 209.3 0 0 0-39.5-7.7c-7.8-.4-15.6 0-23.2 1.1A76.8 76.8 0 0 0 77.2 147a49.5 49.5 0 0 0-13 15.9 49.1 49.1 0 0 0-3.4 24c1.6 18.5 11.9 35 22.9 49.6a187.5 187.5 0 0 0 30.9 32.4c11.3 9.5 22.6 19.1 35 27 25.6 16 53.7 27.7 82.4 36.6 28.4 8.3 57.8 16 87.6 14.2a144 144 0 0 0 75.9-29 55.6 55.6 0 0 0 19-35.6 90 90 0 0 0-4.2-32Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M528.4 299.2c2 3 4 6.1 4.8 9.6 1 4.7 1.3 11-3 14.2-2.5 1.4-5.6 1.7-8.5 2l-1.4.1c-5.3.4-10.6.5-15.9.4h-.4c-2.8 5.2-5.5 10.5-8 16 1.3-5.1 3-10.6 5-16.2a213 213 0 0 1-8-.5 142.3 142.3 0 0 0 3.3 8.2l-.5-.7-.6-1c-1.4-2.1-2.8-4.3-4-6.6a126.6 126.6 0 0 1-26-5c-5-1.5-10.6-3.3-12.2-8.7-1.3-5-.3-11 4.2-14a142 142 0 0 1 18.1-12.4c-.7-3-1.4-6.3-1.8-9.5-.7-7.3-1.7-22.4 9-22.2 4.4 1 7.9 4 11.2 6.8l1.6 1.3a150.9 150.9 0 0 1 8.8 8.5c3.8-1.7 7.7-3 11.6-4.2 3.1-.8 6.4-1.4 9.5-.4 3.8 2 4 7 3.5 10.8-.5 2.8-1.4 5.4-2.7 7.9l-3.5 7.1c2 2.6 3.8 5.3 5.6 8l.3.5Zm-8.8-20.8c-1.7.3-3.4.7-5 1.3l-.4.1-.5.2 3.6 4.2 2.4-5.8Zm-37.2-11.6 4 2c2.5 1.8 4.9 3.7 7 5.8a349 349 0 0 0-12.5 6.8 58.4 58.4 0 0 1-1-14.2l.8-.4h1.7Zm-3.3 30.2c-4.7 2.7-9.4 5.6-13.8 8.7 6 2 12.4 3.4 18.8 4.2a244.4 244.4 0 0 1-5-13Zm9 13.4-4.3-16v-.1l2.8-1.6c5.4-3 11-6 16.6-8.5a222 222 0 0 1 9.6 10.8l-6.6 16.5c-6 0-12.2-.4-18-1Zm29.3-9.7-5.8 10.8c4.3 0 8.6-.3 12.9-.8l-.9-1.4c-2-2.9-4-5.8-6.2-8.6Z"/><path d="M262.6 221.8c2 6.7 3.6 10.8-3.4 12.4-5.4 1.1-11 .5-16.4.4-.8 0-1.1 0-.2.3a45 45 0 0 0 9.6 3.6c12.6 3.2 17.6-6.8 10.4-16.7ZM412.8 353.9c-4.7 2.5-9.9 4.1-15 5.8a237 237 0 0 1-21.2 5.6 261 261 0 0 1-58.3 5c-22.6-1-45-4.8-66.8-11-18-5-45.7-11.8-72.3-22.3l-5.7-2.3a851 851 0 0 0 56.3 29.5 196.2 196.2 0 0 0 55.3 16.5c18.7 3.2 37.7 4.2 56.7 3 10.3-.6 20.8-1.6 30.9-4.3a134 134 0 0 0 39-17.4c8.7-6.3 15-15 21.4-23.6-6.6 5.7-12.6 11.2-20.3 15.5ZM391.5 147.3l-4.2-2.4 7.3 7a340.7 340.7 0 0 1 50.5 71.3c-8.6-31-23-61.4-53.6-76ZM18.6 152c5.3-8.4 19-25 29-31.4A100 100 0 0 1 75.5 106a95.2 95.2 0 0 1 21.2-2.5 69.2 69.2 0 0 0-23.6-2.9A78.2 78.2 0 0 0 44 111c-13.7 8-24 20.7-32 34.1a89.6 89.6 0 0 0-11 45c.8 19.6 8 38.5 18.3 55a300 300 0 0 0 38 44.2l15.1 14.5A518 518 0 0 1 27.1 242c-14.5-23.5-21.2-43.7-18.5-62.6a64 64 0 0 1 10-27.5Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M134.7 341.1c-1.8-3-3.7-6-5.8-8.9l-.6-.7-.5-.6 1.4-2.6c1.3-2.1 2.5-4.3 3.3-6.7.8-3.5.8-8.2-2.3-10.6a7 7 0 0 0-4.4 0 43.7 43.7 0 0 0-11.4 4.2A264.7 264.7 0 0 0 91.6 294c-1-.9-2.1-1.8-3.4-2.4-3.5-1.4-5 3.2-5.3 5.8a64.1 64.1 0 0 0 2.5 20.5c1 4.3 2.3 8.6 3.7 12.8l-4 2.8-.7.5-9.8 7c-3 2.3-6.4 4.9-7 8.9-.7 3.5-.5 8.3 2.9 10.4 3.6 1.2 7.5 1.5 11.4 1.8l2.4.2c5.3.4 10.6.4 16 .1 2.3 6.7 4.7 13.4 7.3 20 .2.9.7 1.7 1.3 2.4-.7-1.2-1-2.6-1.2-4l-.4-1.9-1.5-6.5-2.2-10.2c2 0 4.1-.2 6.2-.4-1.2 4.6-2.1 9.4-2.7 14.1 1.4-4.9 3.1-9.7 5.1-14.3a464.7 464.7 0 0 0 10.6-1.2l7.8-1c1.2-.2 2.4-.6 3.6-1a7 7 0 0 0 2.4-3c2-4.7.8-10-2-14.2Zm-44-32.9c4.8 4 9.3 8 13.6 12.4l-9.4 6c-1.7-6.7-3.2-13-4.2-18.4Zm2.5 34.4-8.4 5.7c3.5.2 7 .3 10.5.2l-2.1-6Zm7.3 5.8-2.3-9.2 4.7-3c3.1-2 6.8-4.2 10.5-6.2 1.6 1.8 3.4 3.7 5 5.7a230.1 230.1 0 0 0-4.3 11.6c-4.5.5-9 .9-13.6 1Zm19.8-3.5-1 1.9 7.2-1c-1-1.5-2.5-3.3-4-5.2l-.5 1-1.7 3.3ZM380.5 75.7c-1.2-2-3-3.5-5.2-4.4l-8-3.8c.3-14 .3-27.9-.3-41.8-.3-2-1.1-5.4-3.7-4.6a17.3 17.3 0 0 0-3.6 5 341 341 0 0 1-19.6 29.4 646.9 646.9 0 0 0-43.3-16.7c-1.8-.6-3.6-1.2-5.3-.4-4.3 3.3-3.8 10.2-1.7 14.6a64 64 0 0 0 9.8 12.5l.2.2c5.4 5.8 11.2 11.1 17 16.4l1.6 1.4 1 1a5872 5872 0 0 1-15 9.4 27 27 0 0 0-5.7 4 6 6 0 0 0 0 6.6 3 3 0 0 0 2.6.8c1.5 0 3-.3 4.6-.5 5.1-.9 10.2-2 15.3-3.1l5-1.2 9-2a3942 3942 0 0 0 12.6 11.1c4.2 3.7 10.2 9 14.2 5.6 3.4-3.3 3.8-8.2 4.1-12.7l.2-2.3.5-8.6 6.2-1.2c.5 0 1-.2 1.4-.3 1.4-.3 2.8-.6 4-1.3 4-2.9 4-9 2-13Zm-20-12.7v1.4l-9.3-4.1 5.6-6a57 57 0 0 0-8.4 4.8 242.4 242.4 0 0 1-4-1.7l-1.4-.6c6.5-6.2 12.5-12.8 18-19.8-.3 7.4-.4 16.6-.5 26Zm-55-7A1166.6 1166.6 0 0 0 337 85a225.8 225.8 0 0 1 23.2-6v-.5c-5.7-2.6-11.5-5-17.3-7.5l-3.5-1.5a55 55 0 0 1-5.6 3 94 94 0 0 1 3.5-3.9l-5-2.1a54 54 0 0 0-.7.6l.4-.5.1-.2c-8.8-3.6-17.6-7.2-26.6-10.5Zm5 38.4c3.3-3 6.5-6.2 9.6-9.4l4.5 4.1a556 556 0 0 0-14 5.3Zm38.5 1 1.8 1.7 1 .9c1.5 1.2 3.7 3.2 6.7 4.4h.5c.3-2.6.6-5.7.7-9.3L349 95.4Z"/></g>`
};

// node_modules/@dicebear/notionists/lib/utils/pickComponent.js
function pickComponent3({ prng, group, values = [] }) {
  const componentCollection = components_exports3;
  const key = prng.pick(values);
  if (key && componentCollection[group][key]) {
    return {
      name: key,
      value: componentCollection[group][key]
    };
  } else {
    return void 0;
  }
}

// node_modules/@dicebear/notionists/lib/utils/getComponents.js
function getComponents3({ prng, options: options2 }) {
  const baseComponent = pickComponent3({
    prng,
    group: "base",
    values: options2.base
  });
  const bodyComponent = pickComponent3({
    prng,
    group: "body",
    values: options2.body
  });
  const hairComponent = pickComponent3({
    prng,
    group: "hair",
    values: options2.hair
  });
  const lipsComponent = pickComponent3({
    prng,
    group: "lips",
    values: options2.lips
  });
  const beardComponent = pickComponent3({
    prng,
    group: "beard",
    values: options2.beard
  });
  const noseComponent = pickComponent3({
    prng,
    group: "nose",
    values: options2.nose
  });
  const eyesComponent = pickComponent3({
    prng,
    group: "eyes",
    values: options2.eyes
  });
  const glassesComponent = pickComponent3({
    prng,
    group: "glasses",
    values: options2.glasses
  });
  const browsComponent = pickComponent3({
    prng,
    group: "brows",
    values: options2.brows
  });
  const gestureComponent = pickComponent3({
    prng,
    group: "gesture",
    values: options2.gesture
  });
  const bodyIconComponent = pickComponent3({
    prng,
    group: "bodyIcon",
    values: options2.bodyIcon
  });
  return {
    base: baseComponent,
    body: bodyComponent,
    hair: hairComponent,
    lips: lipsComponent,
    beard: prng.bool(options2.beardProbability) ? beardComponent : void 0,
    nose: noseComponent,
    eyes: eyesComponent,
    glasses: prng.bool(options2.glassesProbability) ? glassesComponent : void 0,
    brows: browsComponent,
    gesture: prng.bool(options2.gestureProbability) ? gestureComponent : void 0,
    bodyIcon: prng.bool(options2.bodyIconProbability) ? bodyIconComponent : void 0
  };
}

// node_modules/@dicebear/notionists/lib/utils/getColors.js
function getColors3({ prng, options: options2 }) {
  return {};
}

// node_modules/@dicebear/notionists/lib/schema.js
var schema4 = {
  $schema: "http://json-schema.org/draft-07/schema#",
  properties: {
    base: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant01"]
      },
      default: ["variant01"]
    },
    beard: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    beardProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 10
    },
    body: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant25",
          "variant24",
          "variant23",
          "variant22",
          "variant21",
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant25",
        "variant24",
        "variant23",
        "variant22",
        "variant21",
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    bodyIcon: {
      type: "array",
      items: {
        type: "string",
        enum: ["electric", "saturn", "galaxy"]
      },
      default: ["electric", "saturn", "galaxy"]
    },
    bodyIconProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 75
    },
    brows: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    eyes: {
      type: "array",
      items: {
        type: "string",
        enum: ["variant05", "variant04", "variant03", "variant02", "variant01"]
      },
      default: [
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    gesture: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "wavePointLongArms",
          "waveOkLongArms",
          "waveLongArms",
          "waveLongArm",
          "pointLongArm",
          "okLongArm",
          "point",
          "ok",
          "hand",
          "handPhone"
        ]
      },
      default: [
        "wavePointLongArms",
        "waveOkLongArms",
        "waveLongArms",
        "waveLongArm",
        "pointLongArm",
        "okLongArm",
        "point",
        "ok",
        "hand",
        "handPhone"
      ]
    },
    gestureProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 10
    },
    glasses: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    glassesProbability: {
      type: "integer",
      minimum: 0,
      maximum: 100,
      default: 20
    },
    hair: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant63",
          "variant62",
          "variant61",
          "variant60",
          "variant59",
          "variant58",
          "variant57",
          "variant56",
          "variant55",
          "variant54",
          "variant53",
          "variant52",
          "variant51",
          "variant50",
          "variant49",
          "variant48",
          "variant47",
          "variant46",
          "variant45",
          "variant44",
          "variant43",
          "variant42",
          "variant41",
          "variant40",
          "variant39",
          "variant38",
          "variant37",
          "variant36",
          "variant35",
          "variant34",
          "variant33",
          "variant32",
          "variant31",
          "variant30",
          "variant29",
          "variant28",
          "variant27",
          "variant26",
          "variant25",
          "variant24",
          "variant23",
          "variant22",
          "variant21",
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01",
          "hat"
        ]
      },
      default: [
        "variant63",
        "variant62",
        "variant61",
        "variant60",
        "variant59",
        "variant58",
        "variant57",
        "variant56",
        "variant55",
        "variant54",
        "variant53",
        "variant52",
        "variant51",
        "variant50",
        "variant49",
        "variant48",
        "variant47",
        "variant46",
        "variant45",
        "variant44",
        "variant43",
        "variant42",
        "variant41",
        "variant40",
        "variant39",
        "variant38",
        "variant37",
        "variant36",
        "variant35",
        "variant34",
        "variant33",
        "variant32",
        "variant31",
        "variant30",
        "variant29",
        "variant28",
        "variant27",
        "variant26",
        "variant25",
        "variant24",
        "variant23",
        "variant22",
        "variant21",
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01",
        "hat"
      ]
    },
    lips: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant30",
          "variant29",
          "variant28",
          "variant27",
          "variant26",
          "variant25",
          "variant24",
          "variant23",
          "variant22",
          "variant21",
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant30",
        "variant29",
        "variant28",
        "variant27",
        "variant26",
        "variant25",
        "variant24",
        "variant23",
        "variant22",
        "variant21",
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    },
    nose: {
      type: "array",
      items: {
        type: "string",
        enum: [
          "variant20",
          "variant19",
          "variant18",
          "variant17",
          "variant16",
          "variant15",
          "variant14",
          "variant13",
          "variant12",
          "variant11",
          "variant10",
          "variant09",
          "variant08",
          "variant07",
          "variant06",
          "variant05",
          "variant04",
          "variant03",
          "variant02",
          "variant01"
        ]
      },
      default: [
        "variant20",
        "variant19",
        "variant18",
        "variant17",
        "variant16",
        "variant15",
        "variant14",
        "variant13",
        "variant12",
        "variant11",
        "variant10",
        "variant09",
        "variant08",
        "variant07",
        "variant06",
        "variant05",
        "variant04",
        "variant03",
        "variant02",
        "variant01"
      ]
    }
  }
};

// node_modules/@dicebear/notionists/lib/index.js
var meta3 = {
  title: "Notionists",
  creator: "Zoish",
  source: "https://heyzoish.gumroad.com/l/notionists",
  homepage: "https://bio.link/heyzoish",
  license: {
    name: "CC0 1.0",
    url: "https://creativecommons.org/publicdomain/zero/1.0/"
  }
};
var create4 = ({ prng, options: options2 }) => {
  var _a, _b, _c, _d, _e, _f, _g, _h, _j, _k, _l, _m, _o, _p, _q, _r, _s, _t, _u, _v;
  const components = getComponents3({ prng, options: options2 });
  const colors = getColors3({ prng, options: options2 });
  return {
    attributes: {
      viewBox: "0 0 1744 1744",
      fill: "none",
      "shape-rendering": "auto"
    },
    body: `<g transform="translate(531 487)">${(_b = (_a = components.base) === null || _a === void 0 ? void 0 : _a.value(components, colors)) !== null && _b !== void 0 ? _b : ""}</g><g transform="translate(178 1057)">${(_d = (_c = components.body) === null || _c === void 0 ? void 0 : _c.value(components, colors)) !== null && _d !== void 0 ? _d : ""}</g><g transform="translate(266 207)">${(_f = (_e = components.hair) === null || _e === void 0 ? void 0 : _e.value(components, colors)) !== null && _f !== void 0 ? _f : ""}</g><g transform="translate(791 871)">${(_h = (_g = components.lips) === null || _g === void 0 ? void 0 : _g.value(components, colors)) !== null && _h !== void 0 ? _h : ""}</g><g transform="translate(653 805)">${(_k = (_j = components.beard) === null || _j === void 0 ? void 0 : _j.value(components, colors)) !== null && _k !== void 0 ? _k : ""}</g><g transform="translate(901 668)">${(_m = (_l = components.nose) === null || _l === void 0 ? void 0 : _l.value(components, colors)) !== null && _m !== void 0 ? _m : ""}</g><g transform="translate(610 680)">${(_p = (_o = components.eyes) === null || _o === void 0 ? void 0 : _o.value(components, colors)) !== null && _p !== void 0 ? _p : ""}</g><g transform="translate(610 680)">${(_r = (_q = components.glasses) === null || _q === void 0 ? void 0 : _q.value(components, colors)) !== null && _r !== void 0 ? _r : ""}</g><g transform="translate(774 657)">${(_t = (_s = components.brows) === null || _s === void 0 ? void 0 : _s.value(components, colors)) !== null && _t !== void 0 ? _t : ""}</g><g transform="translate(0 559)">${(_v = (_u = components.gesture) === null || _u === void 0 ? void 0 : _u.value(components, colors)) !== null && _v !== void 0 ? _v : ""}</g>`,
    extra: () => ({
      ...Object.entries(components).reduce((acc, [key, value]) => {
        acc[key] = value === null || value === void 0 ? void 0 : value.name;
        return acc;
      }, {}),
      ...Object.entries(colors).reduce((acc, [key, value]) => {
        acc[`${key}Color`] = value;
        return acc;
      }, {})
    })
  };
};

// src/avatar/styles.ts
var SKIN = ["f9c9b6", "edb98a", "d08b5b", "c98e63", "ac6651", "8d5524", "77311d"];
var HAIR = ["000000", "2c1b18", "4a312c", "77311d", "ac6651", "f4d150", "9287ff", "fc909f", "6bd9e9", "ffffff"];
var BRIGHT = ["ffffff", "000000", "f4d150", "fc909f", "9287ff", "6bd9e9", "f29a5c", "7f7bde", "2f8a5b", "e0ddff"];
var avatarStyles = {
  micah: {
    id: "micah",
    label: "Pop",
    module: lib_exports2,
    parts: [
      { key: "hair", label: "Hair" },
      { key: "eyes", label: "Eyes" },
      { key: "eyebrows", label: "Brows" },
      { key: "mouth", label: "Mouth" },
      { key: "nose", label: "Nose" },
      { key: "ears", label: "Ears" },
      { key: "shirt", label: "Shirt" },
      { key: "glasses", label: "Glasses", optional: true },
      { key: "earrings", label: "Earrings", optional: true },
      { key: "facialHair", label: "Beard", optional: true }
    ],
    colors: [
      { key: "baseColor", label: "Skin", palette: SKIN },
      { key: "hairColor", label: "Hair", palette: HAIR },
      { key: "shirtColor", label: "Shirt", palette: BRIGHT },
      { key: "glassesColor", label: "Glasses", palette: BRIGHT },
      { key: "earringColor", label: "Earrings", palette: BRIGHT }
    ]
  },
  lorelei: {
    id: "lorelei",
    label: "Sketch",
    module: lib_exports,
    parts: [
      { key: "hair", label: "Hair" },
      { key: "eyes", label: "Eyes" },
      { key: "eyebrows", label: "Brows" },
      { key: "mouth", label: "Mouth" },
      { key: "nose", label: "Nose" },
      { key: "head", label: "Face" },
      { key: "glasses", label: "Glasses", optional: true },
      { key: "earrings", label: "Earrings", optional: true },
      { key: "beard", label: "Beard", optional: true },
      { key: "freckles", label: "Freckles", optional: true },
      { key: "hairAccessories", label: "Flowers", optional: true }
    ],
    colors: [
      { key: "skinColor", label: "Skin", palette: SKIN },
      { key: "hairColor", label: "Hair", palette: HAIR },
      { key: "glassesColor", label: "Glasses", palette: BRIGHT }
    ]
  },
  notionists: {
    id: "notionists",
    label: "Doodle",
    module: lib_exports3,
    parts: [
      { key: "hair", label: "Hair" },
      { key: "eyes", label: "Eyes" },
      { key: "brows", label: "Brows" },
      { key: "lips", label: "Mouth" },
      { key: "nose", label: "Nose" },
      { key: "body", label: "Outfit" },
      { key: "glasses", label: "Glasses", optional: true },
      { key: "beard", label: "Beard", optional: true },
      { key: "gesture", label: "Pose", optional: true },
      { key: "bodyIcon", label: "Badge", optional: true }
    ],
    colors: []
  }
};

// src/avatar/render.ts
function options(config) {
  const style = avatarStyles[config.style];
  const opts = { seed: config.seed, backgroundColor: [config.bg] };
  for (const part of style.parts) {
    const value = config.parts[part.key];
    if (!value) continue;
    if (value === "none") opts[`${part.key}Probability`] = 0;
    else {
      opts[part.key] = [value];
      if (part.optional) opts[`${part.key}Probability`] = 100;
    }
  }
  for (const [key, hex] of Object.entries(config.colors)) opts[key] = [hex];
  return opts;
}
var cache = /* @__PURE__ */ new Map();
function build(config) {
  const key = JSON.stringify(config);
  const hit = cache.get(key);
  if (hit) return hit;
  const avatar = createAvatar(avatarStyles[config.style].module, options(config));
  const { extra } = avatar.toJson();
  const svg = avatar.toString().replace(/<metadata[\s\S]*?<\/metadata>/, "").replace(/<mask id="viewboxMask">[\s\S]*?<\/mask>/, "").replace(' mask="url(#viewboxMask)"', "");
  const resolved = {};
  for (const [k, v] of Object.entries(extra ?? {})) if (typeof v === "string") resolved[k] = v.replace("#", "");
  const entry = { svg, resolved };
  if (cache.size > 400) cache.clear();
  cache.set(key, entry);
  return entry;
}
var avatarSvg = (config) => build(config).svg;
var avatarPresets = [
  { style: "micah", seed: "arjun", bg: "c9c6f5", parts: { hair: "fonze", mouth: "laughing", eyes: "smiling", glasses: "none", facialHair: "none", earrings: "none" }, colors: { baseColor: "ac6651", hairColor: "000000", shirtColor: "f4d150" } },
  { style: "micah", seed: "diya", bg: "f8b98c", parts: { hair: "full", mouth: "smile", eyes: "eyes", glasses: "none", facialHair: "none", earrings: "stud" }, colors: { baseColor: "c98e63", hairColor: "2c1b18", shirtColor: "9287ff", earringColor: "f4d150" } },
  { style: "lorelei", seed: "meera", bg: "fdf0c7", parts: { hair: "variant41", mouth: "happy01", glasses: "none", beard: "none", freckles: "none", hairAccessories: "none", earrings: "none" }, colors: { skinColor: "d08b5b", hairColor: "2c1b18" } },
  { style: "lorelei", seed: "ananya", bg: "bfe3cf", parts: { hair: "variant35", mouth: "happy03", glasses: "none", beard: "none", freckles: "none", hairAccessories: "none" }, colors: { skinColor: "ac6651", hairColor: "000000" } },
  { style: "micah", seed: "kavya", bg: "e0ddff", parts: { hair: "pixie", mouth: "laughing", eyes: "smiling", glasses: "none", facialHair: "none", earrings: "hoop" }, colors: { baseColor: "77311d", hairColor: "2c1b18", shirtColor: "fc909f", earringColor: "f4d150" } },
  { style: "lorelei", seed: "priya", bg: "c9c6f5", parts: { hair: "variant13", mouth: "happy02", glasses: "variant01", beard: "none", freckles: "none", hairAccessories: "none", earrings: "none" }, colors: { skinColor: "edb98a", hairColor: "4a312c" } },
  { style: "lorelei", seed: "rohan", bg: "f8b98c", parts: { hair: "variant03", mouth: "happy01", glasses: "none", beard: "none", earrings: "none", freckles: "none", hairAccessories: "none" }, colors: { skinColor: "c98e63", hairColor: "000000" } },
  { style: "notionists", seed: "isha", bg: "f7c94e", parts: { hair: "variant02", gesture: "none", beard: "none", glasses: "none" }, colors: {} },
  { style: "notionists", seed: "kabir", bg: "bfe3cf", parts: { gesture: "none", beard: "none" }, colors: {} }
];

// src/utils/byte-art.ts
var BYTE_PNG = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAOIAAAEYCAMAAAB2sNouAAABBVBMVEVMaXF4U/r8+v3h1/v8/PsdFS8gGDL8+vv7+/weFjB3Uvr7+/37+vr9+vri2fv9/P0VE0ceFjD///8iGjQVDiZ6VfwZEir6+PoQCCE3L0g7M01/WP/+/fx2Uff49vfd1PgmHTrv6P4gGDMuJkAhGTPq4/3l3fwhGjT08foiGjUiGzWkhfokHDctJUEmHzkzLEgnHzsgGDJwSfopIj1jXHMlHThJQlu3n/2sp7bU0dycl6hybIGOiJpVTWiAeo9POJtdQblyT+aYePmulPnIxNFoSc99Wffs6+7h4OS6t8CHZfs7KnBDMIQqH0wyJF3Bq/3Nvfu7s9GYhNOAb7RsXJqkjuYfFzF+47/oAAAAVnRSTlMA/v7+/v7+/v79/v7+/v7+A/r+/v7+/v7+/v7+/v7+/v7+5/7U/v6//quU/n8eUxBA8/4u/mj+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/v7+/rwWXQQAAAAJcEhZcwAACxIAAAsSAdLdfvwAACAASURBVHja1V0HQxpZ147KFGAQZIBBpSn22KPGnmKLpmd3+f8/5Xuec+69M9iz677v+81uFJUy557eX736F69KpWIfrb3Z3F1dWVlenNNrcXl5ZWV1ffPNWuX2c///XOaWN96sr64szs1OeANenlx8ID8OJmbnFld2NzeyL/n/BN/a5ury3MTA9wlMPj+BK5/X73rhB/zF9/OzgPNN5f8PlHKbG5uri7MCXAqMjyvv+zG+5vnQ8/Bd/uoN/MHE3Mr6xv8HKA18KwTPt3gjQDEh8xruAngCs8AtT8SPs8sK5f84gJXNlTnAx7uW+499r1HD1fD8Xr8/OcVrcrLfi/XXXl6g9+U8Bnl/dmWz8r+LSt7W2irhyxN7gjmA0cj3p07+/POPX7/++uvs7K1cZ2d//fr1xx9/7uz1fYEeT1U2Hfjx4u7a/yaQvKXN5S3BH2lTwMt/3QNsf7299/r+/fvbt3/9+uPPk6+E0zdQAtytlbX/PXLFoVfWF2OhN5KdB/AmT/78ZbAGtJ29fv36I64b/McLP+KXZ4T07dmvP076IFpLsr7/PwekADhHAEmdMXDi7xnwBLaPNzeX9ZFCu10o4Et7e7tdGBkZKRQuLwEuICWYf/2x87UBKA0qBwTyf4daBYN6+oDQq8WAT6E7A3SXgIXXSPaq4xppE+Z2+/LmBnACzDPBJbUKhKw3mN2t/I8AiZvYXORNiYBpNCYB3/e3BjxCAXgUKsHcyG1QRwhmXaEELvc8Apn3qEbm1v8XqBXHvLESQ8ZAq8eD2mDvjzNBIMAbRh2BGSlYWPVB+kchW4AJKH+d+LW8kutgsLLxX4cRn787G4uOAIX2dn4Z+HDHQou3QBQsCogCfT0Fkdhsb7dvPp59/04g/Vh5cnb9v0us+PA3woSA0Kv1//wLWuDt648kz5FhCO1P+AO/CP3KlSKaUAtnApW/TgYNsfDA3v9VREIarG6RRnHktVgAPHt9M4K7L5AB65Ci9Syq6tPZS+VNO0WmYhaovPwIIPegKcWGHcy9+a/BWHm1tmhotOGdUL+DQgsFR451IzZHANrN9HT7w4eLi4v3el1cfPjQrgugBQEzg0ui8uPbt3/0a76w5GBr979DrPjQ9VkowrwHM2bvFzH48VIBzNwx0XX54eL9u8/fvvZ6vmcNcS/u9b5++/Lu/UWbcI4YKAsjKqMKBPJsx2sIjCDWyn8BkfjMFSgKekfN3h9vFUBLbSJYBEntCwDXy9NU9cR5ct4F3Q78Nv76+d37D3hqXbnT6lAC+f3X16aaO4PFtf84jCRSn7YoHAah0deX7UI9lR+Ej+B9FeDyDq583gCaN+AO4HA0et/eEZsjbXdIOCYA+fpsp5anvfNfYMjKq00QaR73XusTha9vqOEdsRG+91++eg0DncAz4U9kr7zzJMWP9L5+AZT1QlYGF9o3b//oNWJKncHs5n8Uxsqr3S2yITQFUAg9aAVjXQm0fvHlKxiOCECkRmMZGt9Q31+iOBrhUNSKX9L4+u4CqHQginp5/WuqJirS31r/D8JYebUqBmnc8P8EgK8vCxkrZXr6w7tvHlxA33iAjFswgINQ1NwiQm/Ly4uLCFhtMarja+DDEHKjFn++uJweMeclVLt98/Gkxr+DCP5jMIqg4W3FtalfVIRWi9dFgl586TXU9yNhErqJ2cXl1V0EFDcyb7Kx9mZ9F7G5LWKU2BQfOt/wvr1vT48UUnXa3r7Z4fuBL/5TMALC5YEow9rJGSC83M5i8OKzTwFBCSHYm11cXX+zcW9wVX9EEHJxdiCOtEFl4+v7kem2EcvUkts37xr0JCe8if8IPxoIIRYbf1JTgAuNohcAvcYgFjGPaBNjamsOsNvB4Mxv1tYlnJUC+e295Um1BKbf5+XUBlv/AbkKv2JRcNjw/qAgLSjLAMD69Icv4gcZhMxJnOnJOLf5swTtGPORiFaj8fmDsqRqScKYFxhn/3X9SAhBMDBo4j+AQqiHEaPqpy/f9YQFxfPXONpzw/j6tI1dDYwoJv13oNaCgbEOGBsicwZzG/86FolDQNj7RSItWGOtPv3+K3gwz5BoHM8xhPabZmXFhLdiHpGoo28X0233CQ5Gf/nfxiL4EDis9QHhTVsMEeHCD59hdWpkKV5+NBBayV73BClXxHXJCyu8q9ed/mhPi8yBflz5d0l1mSYNIPyLBhvsLSFSoLBXUyHq+4ubD4Wz76Xa4V/yh7VlcjNhzNfAkW1jMSmM/BD/X1QdlVcrAmGDEOJ8C+LXFqYvvzQaYoDkfQm2VB5OVGkWTq7dXWiTyu2UVEUjQYhOUU/Wvl5Mt53dO/2lEcNU8v49sQqrTWVp76/vr0eESRhBm/7wzaBwsLW6cS+AFacBkYVT+w2aEGQ9O7e8urk2DCUDlrtbikiYT++t9qDY/sajhNvxr0G4LuTj9X59f10oWB8dRNoQCPOD5XsDn/IraL65LboVXj5riYvFCutgmHvxaG0ZCkQ+rfZu2sU+6h++NkTk/DvsiI+dBRIBzK/vH9sutgYG8USQerP3BgQFvl3m4TzPZALUn8pbC5ZZjHhu5U2WhRn02pJP8we1L9b9gIF/wUOZ+LfYsaIqv/bH94/bhYIVNF9qngYfFu9DoSaqZiEJjffEWHksEXN9QIZTfT+hgjgT95rz9SW1z9MmClkQkSPe48a/ImqgLvB5fwJCi8Tpy881X+XMfZGHCtX5nIFP8lR09Ju85KvNSPnmCYvrmeg3jIxlC+OXaWvMtac/N0SqvjypghGJQ1jeSqUCooHQg1l1T7BTxMYcjbKYWMs3ms1Gb+rk6PT48HD/8PD49OhkqgeIGy7xphonhREumzBkTBg14FEQduSzX9ogJyNSijem3r6WRITYpYSQ8mMwd9dwtImcCUmmxY1mY3Ln+PrTUrmauTqfzg93Jhs1Y/iJ3fAmi8jdCUaHBMZ224o3QeOLS9XKK3oXvuf/OnM4rF9+gzsOIeIvbtwHIfMcE7Hmcby94/MrApVLOp0O//FKcvzV0vnpXq0peTdiEgHFDCLXIXRol9fe1dsmKAT2F1JdfVE0ikak3fbHWdshcfqzBhy85XsgtHkOAFhrTp6edwAdYEqiKAqiIMDXEh8luABn5/yor2k3SstMsA0HtcUY48BvvLd2DkgVEu6FfQ4hUyCxufP2UiEs0NRQCAd3BQ1RaPMcjcbePvAXdRJAVioF+IL/BE5e+JYknaBa/XQ82aT2IYyZII0oY0kn+BewpyQ0ZEj1hSWOuPmNr2c324pFGow1usXyQZW7aQAyoQ8eqp1cJ9WgkwQKE0ATBPJ/AisYxX9JUq5eHfeaklocigwDRgkCDRpfXcxcpCoQ+XJ2HD9FvPxfUIgAkGicfl/LCx+u3EOkjLBS/HrNqf2wGiUKmgXH/C/UKmAG8g2o/HQEW5eSZyJO2duYjaI6rK668Aihv/xyaNyY8/JeXNs5I4SS2J2+iD1COFiu3BdhNaGd3vFSlexnaFLgKxnyFAAjh0g8SDrl6vlUM1ZEpkJaNDKLdMiOTHhZifNy5rjKmjzcCwg1w4rtb0Zy35E0KgQFhTufwIKKqygqGYgMTBA2JQNuJMDyN0lSXTqtqd85FP1Wu8rrfRjRqNX0h573oty4MUeFUfvjJkWiiJr79CFVmRBpLT6sVg2JGhhEhvKfiJtQHkaGiI0kSqLqfk+IFblTC6OxjuF2fDaBOUoCWgUvhEaEhQXCPStqVKQN/Pxg9s1dCFdVzjSnDqpWyAjWnAgl9hRaS7ylyNAyH3aqB4h+x4LHNQfjJu073AQ1h0RricaX8jhgDm95lCwXlkihmHoI4sPiX78L4UosyrC5c1Xt4I5LBlMpLyppum8Oi8R1iOeHnerVSc3QagojTg5Oh5GqhhshA7fWXsz89sWCMnw4TbttMBGv3IPDWArDaqfVMDH8Z+jRwRWkUAsKiUP5YymMRGN2yp2dmtJqaqRpVGwA57EtEU2gEfWfL2LigA8Eif4HJ2mgL1gyctefAR/SNUDI5RCaomTtGMOKgYWYPGfAisyfLVfqoySIjojHOD1F0tKAibveh3rGjMNNVF4mQSM6ydimYj8NvHsktjFE4DAdVtVQC+X+QwNKkMGeIc+SMeacYFXLIAnCnabgMd5NSVU9nS/GjoNuHLxQqIoehu/FH6aN3SbSFCAOdu9A+GZLqotq+2BDd+nNlwIrS1Mpk8FjEEVZgo6ScmdP+NHfcj7TBmxIRn0uLIw0caCYXxCJGthvi2Ux4FtX7ugWIdPmMXRFqGJSkBg4WA0KQ/kWhha3gUG1OQsqz6R6NQn3niZAJcMFgDlFo1iqL6A3RCfmYQJL7oK2qXjdg621O0hc9kVbnJJKLQsqJNZYs4oicurQPLAyVc0ckG+YVM9jT8wcJ1Aqc1I7EYMb1ZeDw+H/Y4Gjvj5OTp21tjqktCFX70C4S2EKbSEmW2Q1RIYMI2vopGQ59Ef7CEYAvnSq+yTVvMtF4V5EXFOoFkxgTKTuP6XURThR0Il1W2cgkUyQz8ZdnoVuiRtTV+XE3rhluSAVnUGUZT6L1jC4dQxEbad61KQJ5afcxvoJ6kZrjDOwc5eefrdmQXILn+ttFzRtSFphWI4xaG9CSecUNUGQETcZ0IIMKMM4VJvO/KlF9g2EHWkIx+sOjRqLt84xjptHsPvPQKSNj/esu5AbzW9HHC4fIZ9ORjyudoIM+sw/lTilYchSIrZupPm5pPozJKkyuJXqvooYy41v4hvXjaE6+GeUKoJaKGMoNOTxXG2SYmNjDdccCDqu7YWJWmLungMnM431HWU1Rqovh5WM/iWpQjsOUjyJywPuJN9Yt5Hxv38gU42wabwzah+OsOqiRcVf5Q3LEeZmZ2e3tlC3gOKZ82qSJU99WErvPsjwp6VfawxkrVlRoCDVAylYSdG4MSsq7F1Kqbyd3X8CosQzREqL6Va/0Io0YY43q3M0QLSORmpwmkfVJIyypBhkMWRN79RWjTLSNOMma/BKNAcMOTjeKTeS40GplyMZI877J86/xE7VSVPrVN5SOJHp3NhUQ8HOiqGVG324wBk2M3xowEhSpRjc0hK5rASWh6HBavUTIASIi5kIC2lTKVUSxyCe2Y1/RKdeXsmCmr/elugeWGN90Ru4Uhlz9UTWZNkq9ZKG+GzoKVFqm0bB0LPCKEc0Nn2Ig56NH2/MDvLKOhA4hZEPPZGpfzswrmRBa8KUGFJjiKu/DBtVojPaE6TpCSCxlbE0k4yyD6IhzyoJkhSuKLgDr37LieI48GjCqKVBAcAcbux91hxHuw7Z8I8MHBwZ5Cnp1GiMzzQnBnNzjK95LAVHFH9v5+j09Ghn56R/LCoxzCj41J7R2MwtBrwtmNKfrPcBxQHXkabG+uZaxSon3+99mFZmVAPn7zIj9L6Rpy5/yZgQBFxeCotqzd7J4cFVZNITuatONbRmqJGiIh7FRg0zvj5t0NuYS9nW+Vry5ETMOH6otzW3jDoQOXan/WHgyKFX/l4Tq4nt5S+mtRqtXX9XY5JXO75qzb3DTwQtMgmKpJULUskYpErP/C5KDbkgGNb7t6jUGAv6itbVpGeKzcAX6P1bJIhiNOOWLj98Zdh1683fbWKlfdr4hrLumxvUiYLwawOtIY19xIA71VbCKL7xJQzeQqWx0IExLHSCMNWKt2ybMAwc5lMfOhFKpUzRksj8lkSNYeC0C6g3l/RGPs9uXSlFq/xeoc8aQwmoRnvHYvUPbURLGtIKjGBffNxBiPS2lFA6DJ2HkV7hEI6cARNmIlVD7pVIVA1ykFIlt6yln8op3tcPjJK9+9zLs+pXez23mGZ+NibliRKI0fptgPX13Tu4woLD5t4Bok9BMOQ5BMb/TfV9EOZC85dQ8BrcsU5JkSQDXHwcCk3kQkFoKEAm1U95ldh5ZGElPszAOKIQ7z8jJYTghpQNTEhZKNLMz0Sk1PesigOap8xmAYnHpLXUOcMlXGIMWAApBcOuQ8bndTedhoPlQPi7MLW8CYw+jd/CMKXgUJAfRufX+/uHRyc9JJnlBghi/t1nbQU0Vcr5vEkzLz/LYKVxtrIlNpnWbktJsM9DZFMszDRottCQWBjdssNgXoZOdYROegRDyiKIjJx1UawwMvATyNCeD98gVIld/rR/1G9CvA7YeI20ep491vFAe3iBTm3VlZaOZzAhAJRmUFYfNPiPtijbZ5kvPNJMTDkb63WPebuCC9ylscLCXNaDcsQdmq/lUJk1zEUWRiN4DFqLkmdNqJyu9tmBw7EAPHCcPsqze98+4/qKQmZPEnJ5lgFWnkAh+0sIIGAb9L59YwuJR04QdDYmr3Bb1jWPrOukesLY4KHlOvk5536dWKw7Dg6VbB3FGvxFhmT5rxiWCSb+xhxkcthvennTBIEa63cXH9jsUi98eP+lJwmfiftySbciw8sswiaAvc8UpOhfa3+4YD27RFL82slSK8MxyltJ6G5ySIRadzGHe0+UwXL61JxhNV6jhkwzLw6jUfy9SEhp7BVD/WUnql4daeoKdMpKeYTNpMdsZBoCtqdlgI/CqN0XE1K6/O6DHI/2sE2PvP/WGAhzN3eS0DCZC2orTQWKQaO5SW+h4E0lZhCamxdsi/C0qLLQmndRig8d0Sp/6rt0cpK6Is94ny+1j84UV9dZMZrPGxgf9i2kKguO/nsckE3r8/UsGoZ0xVv3auIWRmHWuAzDYVMzyPhTRjQ5pFmMGaiNxhDJElnIFF4yNFCpPKkHUkwkdeWLev7W3s62ZwFI3uNwSOtuToJFkih1vUwLs02fFoC8ICHABhavKbSi3rJdFBoJKmeeM2pTFKXgN0lTbPI8w2t4k7LFb2hEqpKlih05htHQIDEq0lH+tAcXS6L/GuEo2CYfeJDMXt8TBM1CCOuodzHNYlPXolWwpcswl1gCxABGlAtTw9PYIlb6KOGGkSHYDBUGo2FoXmNhAabKFsF8FFqk4crpCbrfleXrKGJze4w/5vNNVnK6OseCydBTfcSb95YcMtiLNNu3D9MpcILEtoOxNwAb+LWpTln5w5o4kQXR3lJKyHySYdQhYs7QY+aybxU68giMhBV1GRaLlK3VqylGPCASJdeS7XxkdPWBKnkJNqN8qPblsq413ymYaQn6BQ0dj8FEYUdRZkpiKc3K70MjJFRPZKxWo2as22HgClWPqjCyzBkagg4Uh0YE8UfQar9By4vebGG4u1NCvfclkJlXok3Kgrp2BrghECXHPqDdizBNKICkJpcamIEV+hZP+oMxFAyzBhZL5o6ViBWAFLmBRZ4xJqKgyIMQVHaq19IOGXs2bjxipQYiTFKVczefI/mZWGpbbkGYpfZ2+xs8Kp9StRMWy9bOCtJQb5jqD96O3KCx1xznhgbXaqcpRwoxj4YOyDCw52eYPkPM+NepnjZpcTW+jbiOQtO2gnwOwx1303KM08QG74U7l5PL0xeNAU3h+KAa5ayKVwKLwtR2tha1YCdnsJAoEp2OtxpzNLTKs8xXFIXh+PJRaxdZkjU+iDy5A9VBU8TVxgmtCRovROIMhrISJo3IAKVtBr4PyIIm3+i/MccWprgoizwMjWKXm6JVGcJnNtzm4sGBi+ZYrZizsCZhqww7jY9Hy+7AlKWVVFNEJiDVmHVj36aN3jCEqqQa38oEgBEZrWj0TFA4Zd/MdAyjfCCV6YHU+ldVmNCiBBUHUdlIPVFiCUIeVwjniHaxctLcr3UkwsDdcFFfkuhLVD9Yqy2SP1vHTB4TZokHgB0bF9Pm7gp6w1KyIk7SkOJYFCQanGeFcMqOhWyNnec394HGTMDM8d6owI3KxL3J/tTpQVWwYkjMepNOZlq7ZXQUEB6c7k1O7h2dVxU8y3eZ5wcKohwOkqwNUzneLhjYbEeHiWmvZAoioRHhJtkUc6bHfiQlU9PDzAS0x9LUE4DorJTQOA1lva9cdNyDFwdPLj7thAkdeSNAoOgDR3fypQxagGsWVQ/9Zg2qrukdXVWTXFa6jFKUWm1iICwCxhMYclrEkcpIg8aY6frZtVslC1/b9ZFsw2w9g8lsDzMElpSHfKpGzuUx510uqtTo7DTzPQm5eM2TTi6y9rQRM0HkbANI0VHcbg51KE3PhNabU5+qiQVHNb61IiIlVTkehnUYAsgIHCv/bcnK7nBpkstMurkKZuzHrektfLlEcA6NNa5mtpyyCHp4eCwpGdCMHICid5A3NjaCkY4lp/6tVGVkX0r9GbXoNSdF7Sqeg5zRlJF1IPU48TGSYx3UJMPrKM7YcV4+K3A06v0tNYWAqcuR7e1ttrE7EAvOnn/foC/DrL6768Bo6VE5XagsBly9Ae+aVnsyOhpkjDKnNayyB0LEsMaR5AWPJ7nQUb+xy1NDwhBwMdFUOcNx7WGLc2Tkknk5zyTJTc2Td2FAJPamCyMYPYOJLtvOsHHIbBckeOk1KFOjrG1pbgNigJ1DJGZEzmrwPaFDU01uU6xBObKKHxXF/YacygBB9gYiNCSRYuZ9DbWmlp2CeN1kYZeUImQA1KLnbOoRBbWaujBQAMDC6+5StdVKFt5ebtfdnBbzvyRLIHFq55Sp1qKMnN5vndQ0kuXXdvav4aQT347WojQOZQzSSPAuL2EF5P75cb8Rw0JMXAzOMXHRnIlYCEWIbWSmtDDutj0G3ZbPm+ogLRIY4sTCTbfVQrl2UqxWZ15v1535ZzKpPCHIVGVG41VY+4Qqucl5BZhr1zhG4Kx6XOt5zB6HoY0dOoc/MrSnRnWeXu7eFV5ygNlwsBBHxSFOvSlaO3qQRSu99moE8cswiK7WYUJTj5IKpl3jmvMLN/OtYtLCha6KVu5suz5s59CWHxDEIznoKMp46wTxhJxIL+AEAeUOcksNTR+HLsAYSvYtUhKgEj9sxhp06rGKFTY25qiIxHHcF9z9JOatmH70WN9wG0QRiqhFFO3PuH5ar0OlsFAttqrds9dnPyQm/LEwDGO7/iFONWNqs+hVPRcu5N9hHECQ4hfCtvYWo9D5FYExb3J7NTIvqsl3JJWehBjMBBoZFUspcmC6SIdECmiLH4JiBqbe4haI76W2RLz/dSn0vDDzHurT29+rSWvp9Tavm241qS5c3nY92l+BxnxjcimXCblZJB6rQw5z8FMryUGxQ7TXro2CsVGLwPrIACJC1QKodJA3tF8u401qjb2ys+atlgjTXwRG3tR8UzN+y/VjXXDe1laxdA0aw8wxu9y+WQqjpY/bgtHCSLeVVFNSHTFoRDQOgkxoaQiJDJbu0UxnC9BeJ8pVwdNltAudCsKNiImMKi/bUzmsSboCEhhHUSaIh03PO6gKLRdTa9aaGOpeFYtKMoiNW5FqHQ4+oNpQ55/1hzHzpASxvl2Y/t5KWm+3TTv99k2StLrQkSNDzKitIJQigYkiGQBgaBquEhDDKu/3pAa2tM5t6j6oIxmYugwpqAW2w3Ku3KGaNKZFkPpmoYuZaFyuWJRP8wZawGb1m+JCap+lgu7VJm2KhuRJ64Xtj92lXNhaunF43wYao5kfN9uZUFVb25b9xrXBjc0pGR2urZiIm9M1hMjZ83yUxkVhNshtRYn8bq+mM2FjsG8O6pI8FovXHZnwSZhyg/jPJqxutIYqxiHHoWBqq1BAI3rfliNvv2XWN6yO1Z1tSs5Mgip4cyQD4juCyBtKwlTKRaLhyIpm/hIpDYj81IfpKY/NPZo4pA2/aq2bJExqUi8geO019qLEOSSRMwGEJ62cKhPEgW+KVO7I/VhKHSTbrdGB+vbb1mix2gpbP7atBgXUraiVG60GHw2MdohAXkG0FouhVWNTSRqS95sjRmo9n/LG0Jq5ZWtVQwZ/0hoCaY9cgu8Vwfj0SAVlJ6FUbZhYJkhU4iBFRqk8AXG6kHVxjZma1ygVG1m0KqNe+Ajx1lp4+xHjXdpOuGDy5dsZyNiFtrNwFIsDcksnGCK70OatpQCoD2exQ7Ueq3fp4uZh1iYPqweS6xUYm2wNUGOnAcwnqWETupePKrGGkl/teYzgOBAzUtXZN6/mCCI9xXr7ByD5cSlx07bzSwrUHQutTuvMkaqYN+BFEQjK/2WJLfFG9hyIwMlBuXxARiOIHRvEF04KNWnHAIaIRekRp1Q47rSWjuE35ilSExPMCJwNJbZ+QFOOxhzEDdzCQfxheijQKIJHCkzE2RAQxci7nK/m5kcwsrSeDipTt2P7Iw7sxy0QFYthmObcRhGvkaCRQsi5A3t7sdC0isfgVvqfxBZRuamPwX6afG3qBI2M5GYKbPXTwuGaATHiaa/S8WdlYy8FMUUjOxG0RFDKMWGgYsbTUtD6vn1pZwWlxA3XaqFVHbNdDMZINSAGllsYio8YF7NIBIx5NtDyAav+Q5MaNqkQS3gE0fIihQ77p5nzjQfnElcInClrQuOBlVhSsQp10/h6Wb8bbWLtuBaz0uE3IEKWfm/Ls+vZmZ40Abqt6oK0ZgJADcbCGbQS1QbQRN7s6bRI3q8MCRfxGrvGhjDjKipWOiBUmuB58aBZW+Dr60moVs1IilEjKM5LCREwpvxmEK4+Uq8PoTEFcePVlgFxBFgcrf4opCDW7ZRPKJSZcrXrgkCi+nHQzixLw2nQ8zJQxKDFXjFVqNbuSbbKBKvUuCkf9LSeR4ffE5OeAH1gbeA0Tl60MJtPo3BDodHNiAWx4EhQOgAERItF/Gq8lSTQDfXb18j2Gcy471ZraPk0b+JcRZ4z3kbLVqJaEH15DBv7XN2/0IRDM0pSVITvQLTA5ln7mYm+iTnLAB7stqgYqEfVmaKZNfj6XnOFI4VbhDoEIn5TeAtA5j9u37kKZwih5WTqhA4suZSaJS82lJQxxI1eHOidcnK/x1EhMMmrLtYYpJlTjYAr5kWIcoWBJ8sM8mIA2kxH+vwozPhtB3R50GSNSVWq/CWCo4Xs0jiuvAiJSldKvaiwmnS//7h1AXCxdAAAIABJREFULbTKxdQc0EgsDo8uUpixPyRPTdMrb5ExkP8Zld9LEi0kExLThMyoCfKb2mF5kefZZQ15ExsK0pCGCOAozQDQWqxpMVDTHwrDKYh0NazSoNsMENsfl6rFUHxh/NeSf3LB/R+7bLtIleYMYGcnoSuXsUYcxHhKb/mBAknvuaM60QT8Q5vNl9fsqxPtsYrQQOhJY5IYNYGCpuVzQVGCqqYEYGl/Ek3kfE2t8f7GDEO2VuZFbJI3tG44ioRYLHwcB1hlAIerlWulFyyCNPYvBm5e/dcwDVSIkCtfYQaBjGGUWjWJqkEtUqC6ipogyIRg6EUf5BvymoF5kSepQxFmWitgIlTWCjAYxb/q1SkUr2zoaLy7yUa3NXkjBtyKuIt19fcLI69/zM/gki/2WviBySF1ByHdFJNH7diMoosHIo5BV0PQZ7nL9xhsCqNsgMq58mBzeJRNnU5pidQTh7uslQJO74tShc43KRFaU9BzB3wxTjxuvLNF7NYM13pkaX2gp2EGJm9vX95cynXDS77Xt7ezs4TV6feMaa3MFUhwJQhVG4vcNzqA4sDWeCgzhpFTdpGk/5WBHYCehuKOjG1jYlmicEbFGDcaxBr+Swi9UwNrc0MKogTE0QDJ0mHfmOqcyFevDwey1BYaGpeMbDgFZSOWOGBggkzWtipTkFNmDByQeZY/mGiGSXinFjmt6eRqyhPUOwghzNS2sUenSmM0TEWbkipMHDhwbFXDq9kW5GCkZsO1yegUynUb71yIsZAZTzo0FtsFbtSVYk2Dob0gtOV+GqZoxlbgDFRw7EgKzlhdmUajiNIjiNThSnGocxJMBNMW7BQNI0ZWrLoYOTyTQzGpfJc95AUrHBFriTJC3sTet3rhdsrtlu2eCYnL2AImUTsuUmyzgND+ZZqpKnBEdKAUD/4wDzyxNZyBK37QyH1ZIj4Og8bNMM8QZAVhRjmOhjYHR80TFSXWwymesaY3RKDWhRU1PLUqMxQvTOdX4e5GgUxMRHOoDUdJzvYIQlvnNMpYsWcLR+mwSnlHYLP2NsGYyd4DRAThWIGBg9EaWIoy+47pWUThsEGs/0apWiXzb6xtDaFlUoybouO+1NuZgLexY2wlQyHNpWtei/w1tWRjauZfMRzNkWzEOI4NhKzQHTVmXra+1hV14F+LMax9Ohim/BVpmzCxRzBqI+EOuijM+uFi5yQJCqoYFYTTYcQNU4Qm3y/9qwxFOhymibp2Wo/i5kCjvIhvpsn+IPUcEBCTD0PJf/W05ve0fBWM2EnUtHFS0CXwRU6GjLWKWSRDGeQ1J0s2iMrkY9mq0NFilCIwDLMwwpZriL1P17fN9i4h+dk1O25g4LrJ0jyd84lvZRdlMOKASRt+8KiJWBdhL5RNuBN0t99j/w16cXrHYLTE4SRTW2V0KSDMyVif6vUUR4tz3tZpp2yjibBlEJtvMfWPEH01Z2peQleGpuVxoxoXwwmxMF5UhukXr+hsAjigzBEXsqnvwsjdNR8OiWxVLCfCKlb2w7RF7yLEzWgxl0P073QKfXFTp59EmEp7cVrcVnbxG6IFfwx4DtWlw5O+503ukMlHNUmOnHrx+9n3pVY5V2yNvf0+0wpdYWiQKg9kqZKFPRX076g4mJNIO1SlD2ko02+VZ0qmbmCgFApIbZG68ZZkWj9en338gZBrjqZtEmJ0zdKng08ov0ikylYrn3OJM9r1tXT/qtXRDoL8o2XEzsufDg6WqqyAKOpRhMXqDyQ6f7SQg5zBZpy3toQzUw+oUj2Z+YkAA6jga7tg6xlsT5yUhtE7Rw61PhTiMd21WU1JcSpZp70k49VErQWs4nmNOHpSnfnxYz4iQ7KYG/eKQGFZSmrCg/OlchINsRCgrx5cX0kiQ0QVRqiVLcqZPS9Wx7n0520uLLe+49FroNFAqW9QdD7ZwjyrG5CKg/6/PQ9HxptA3qYRkJFM8cPwkpZLsd3gzO2L/xfYlDS3D71G4Dy3hG0vZ0sa5E0SVyAFLB4NPAyIQcrCuAlljYSeNmqTB0wcjEaGaEftyZXBfkvmnTugE1xvR7PqwiVw8NzWwvw+Z0WxuXu7LoUz2eFUa9IVaEcfGoZMFWKKR4n005fbG5U8rVHdJCZ8fDnsRG8/4p7mW5r6TFNRVAq9XhMM3CqPuiyPJi964hmGwzVu5nBa3/nO31tRbp4Qvl5oJdbAzST8yIyt+W6XNgekyof6+8atdnmd7SBSdSST+DAlSYVhaSqRFcmBm7risEgyfU3AkpzCmuRcSlhy15KTa/R8KfKUvlOpgcxB1PfQT9LYy+XSunFrpVMStcbknZdaxRwi2K+F24fy/a4NICzPdxdE/8eDC8ga6ZbfzI7qlK78TCPfbW04ovPXamJ+iO1G2JgBA6slb1/rx7dm9KirRWPxBIGJD2rEE30Dx9VypxOUyy3h1oNJsI91KsKMaa4dGmUh049MAHb54MwKcadXU5+jvNAd/xnLQO53n2umQLxyq1RTZ3TUs0AWhnD4vtEQz4yGjQIgTcLCJSIRqt8pdX5UU6/JlPqbBnY/7tV2DtjsSIVe7Rz2Odyu4btQm3OViRfkVwyZdlpCph/HW2Ga0bIROWXGXHG82xW9QRvnngnjOsjF5/zjy6HY+VD1vBS5ciAFyVSL8PARhkxnIBx51K/PEifKk7T4kBmWWg/mSzN/dH2VVMtXB4dTujSLEecoZcNIK+BQXyvSFO8HwXRGWH+0kgwLpggvSrnYWLc7c8o5Nd5A2m5uT21g2bTSKgJ20+12GpK0gqb9peFpb59JZWhIs2hkDYgpVLG+0AoyIUTtKcGTERHueT2Kg5o3ube3NwX7R3aLgerRjOJKAIrqQhR5KkIeYy3I1dcfKU3LzhHO5N5Zvlos5pbGxroz+1ItI61wd/sYWOrnyyCyxucLLmFpjxQyTRocfO6bfPypKn3L7VUQ0cfvLZxji8DKUVsPJDDNRbhljgabZLkKdtogqI+WmR6THRxTldjAmjQdGRnJwEz3o7xzmRT78eNCK4wyJRGmM0tJPMnNjI2NzWOAjMeYyr2DTgRGdkDC+sxLp4402rQZmcOCk28N5qIGAw04sLCpaH3S0er49x9LKPCDvv/xvZsrByaSZNupQhdjvdqhqS3tllrQ5zV7+9U09xTAzg6EPKRYs5iDVSjQtpZ+vCWdGC6NXGlDYBzHYm5+bHxsvNuX+s18Zojc3WYi1gxh7Pq3L+91RRI2J2GBS6OWl2HRvq8Te+QWrA8HK7mlFnUA4y3tHjJFTuYBqhWhS/anatph5guAjR0TbbYtb0Xb2agJ8JYY4KDEnJiFaVW9foRoJDmNXDI+Pg487ulc4fshtFujzBIWMMpXts19+wrSbQwGEuCMG8j8JlbAB0UN/PJTBFW5ohhqtp7GdTYE1ruDO9HZ3+nrtOKmz4Jc8Xwj6z1YjysydRqs4CL0RRJOtmwny5E8b9ApIOzShhMqfahRsyIhx7wZA62rWeHfSG8mG8Lyzb5kX4qmeLFohYOJqYwanS1BqMgly4w/WSQ+Oe/16vrwGNf+AY30JDH0IKFg9/y0mUFI3MnbwOW0wrT0Aw5XuAAUAsQjZlS8uYen/FQ0ymHSg8ozJo1CwVDDHMmOyI6iE93FYjFT2B8Frn3R1TqHaVmfBE0TN60YwTMR+KNSzBqEoRt7QPFkDgkcbj6tmMmgp6kicaUgT0mm3RlmVO4b/ZXtc6cFgL1XtgVbg0wkXTTyX4s3VAwd8UWZ9H1RM9XEoYiPYlp0VLSkJc0JMMkZB+BU31F1jIMwcqVfQSDvJOQZuFCi9X2LLrUoAs81xZUXFMT5p0EUexxpr8mmjLo2F0BuDk7QyJ+YgG9iE3ymlSgMrS1qWm70tiLnCxjyCsK0clYkI06iGKa5fC2VEtpz1YqZSvmhx3ojiscylKII1CexCBtHppw3j4vXp3s9IxVQxt4/OT7gtFqxNiVWaHWftmlpnCGU3F8QuMrNTE+poak0IcG8VFb2ax6gqO4fI9AEvhjZRJ1Gis1RFa0jYuNdwonjSqiPL9ww48/ziOSXq9Gna04vxyDz/fMrsE/Sydx0Wk5aNBix0dGikaZF17fvchmmuNrGRKO0di6y1W1F1/YuecgozUE7AZMUI/eKolI3/CgKG2JxR7C4+giIu9KDytRoJ8qOMAf3WLlfTMSkiIbc0kypn7bWioc7anriXMw0MPXexaJWNBSVrUw1XJhtRA7TDsHUtZBocybYqHqmvKQQjo2Pz9DxfxxEjnaM/f4nBiBUIohoEMEXRJY7isXwXg3Fsh9Tk2GYNU0thbY3DtJFbBh9mukU1lckFrGEP3G974bUR8Nsq3haEh8k42PmGoerQRB3nwIxP3VVTJIseow80d/gT6NFbWMa0hWmJjZwjOLq1YNMi7g5+eJotnXREGGx6Oock0zVW5aY9WMZXEVrhzE45i2AoFSpGhhsPgKiaH5M5MvpZ4SZwkoNVYiwUTcxzfJnUuFAYjEjP01jrbHjsqNEXOGlfoxGWgWToYrsJLW59Yv9RVDMtq/CDe86EBd+ShnMI1PTFEQkL6+qQ17ZcKOCxt6TMAyyWX6n33MiArQKbNTInsB25SoVm27F0SgjaETdJNr1FiZJlsPFXkod5sC+Xl7VWnJUOt6dP5Q8xiPjtrTthhXPVVPWGqVICG25val5klMNMq1Bo+nRBmm02zRTWzjtdIbQxAwMsRejrGRRuIclS6ZVIlBPRKglhTA1bh4bRCkg0iU8ty1LgUh/0zUgWivLUa78vmgs1JRfgrQpygqJQOakOcFr30yeTAfYvpGOVBMIs63xadNumrOJhiAcG5PAxqNjqO0o+dr+UlTOybnnXDzWhkwSO+ckGvrgIIU4KJqscVp0pHJ11IR4nfLOtCUkYZLWR8sBJZlDSsfEjIbpdJGwNZMFsLtw3pNG6d1Hx0/IWs/m8fxSVVNNxXRQgt5GcqujMGOpuuBmZuBNZMuJlBFVCJqJDWnwP0mnUBjmK4bDU49uNVkpj+ecpFEQ5491UPWbx0B8M8F54M2jmfFsgME1moq+SlLbJnDjMzK5YptKDALnCpg8W5B2eKeVtBkmdKIrTPvAi6EdIpLmfdS+yYXzQxCKt0gQHx9CraPsG3vz4wtqEaoKUNNeHJtU62ZvK7IzB1zTkNTFuiIU4wiFWXs8Sh9nE6LF0CW8wqFAVDG0NrH8sbW0MAwhIjfMwT40e2J4vYvfO1/oLujbFdNeukwrpibZnd1WVLfQhDqCIUXj0keWW7XdexgxwVBgO9P6kdK6AVkjN1ErmBmGjwbqqZS2xJuPgyjNmihcB5XP58qZPEOQOn5uzkeQUYpmPEQgN1lURyK00jgdgRZmpKSzGUYtXVjvPrE0Gqalj6m5BxrN3ULhuDVt/KeGpZMZpUZnD8Ge8XlR8K4GBD8Ui+HQ/ARzp8b2L9pISmj0YWakS9EFrLKV0y50kUEVahtaOTtvwnGEUxz0DstL82O3iNQKm2cMaKwscqrWoPYT3Di+gK4u46SG6blG4VDePspkh4yS1HkEUTEMh1zZ0aITI7ZeJzJGjqpdYcTyzMLMUqQUVHQpqsiMXEEvTnIfgCTUSSklemo6s1Iqi4FmiMcFzmBKWSOKhoPtJgZlclQaZ8jk9J0XFIbhrehOahTot6JGARAOVTG5ML+ENvJWLgjTJCbAa7XCpfmFsfuu7syxnU9deXIpwUDK134y9Do2rjBm+ilVjWXmY2QqYoNU1ASpC6mCNuMNZnxAQ9/2jYu5xADQJZgz7EuRWCq+QFstzcwjN3M/hAsHfanXip+claqrJVDCt0O1iujrfNIqGtPK+IE676roEp12kojrRtEggG3eK2ZLbNKaxNHIhm+MFOWzckvjQ/dND3BhXq8FBi7uh0/NU9nTEj+9Q0RSVCz/auzPK4wLS+WysSeNP5WpI3YmDG1OEyu1eoWPjfoPzMsEu7lMfGOUQjhtT5y5R4rYSyAeewDG7vy+NEv4z5nobxwq5BC7Y91xiaLPL2lS1w7eyfrmGZskpCgIy2p9FLMV49HQ4AFn/dnQlJEqaM7ujg1B0R0C6REgu1QY8fNXT2qgEemZ+a7mCcbG55dauYzcSV1xK/WgT5D3hahbSFpBZiJYtl4qcpN8rD2RWAeN9mZrafwBCBzgD5PpvDQzTAyeN5jZrpHBapOZrmON+SXUjIeZKLtJLiqIkAaRFXUzSSuNqTkYg4yHr9oiyTRdIvOTzD8IQBbKB6WpbFZ99v4QSYqjjq93Pp/COAZtNdrK5WxBqLs9EXZL8+P2DrrjS7lymKnmyzomQXbSghi0mle6jwuffSFzKg7SRPzcmcUVqW3kKLGp7sIQL0BbLYUsRShLaXyZOTdK8oUhUYeU+1K5rDK1WMy6xSbQm2LTjFUp37GoH0blfVT6s+fJDsTnr/LTPUMs6T4ZJ3+MS2DE4BNCfGZmSa4ZSPIFYu/uZ0NCtYyJUEwbalOtaDIw9GZQSTb/GBRPAI+AzUFfR4bFvzM+vCKbzh2MGWtXxbiT5g8fOJg3l8sMIHQ+btF2kjBJj+cYc6w79vdIFRBO6laq+Hemh8PG0XUvKH0dXyA/EofjQ4A+fcYLEDxQqepqWhsgMP+LvZ6jPXb7Lbq/JW26M+eA0HtsDOPDBgDXOsBY3euKqMuAOP4sPhlXVI5qJjs0vrtJsFFdEL6ZhbF/dnVnfvZrUu3mL/7mIH+ujJIJMZA5P2HKjeul6PydaxyGJqix1TKimCVFEFMihBfuRcz4Y6RhPt4ceHds5tDX5eT+42NfH4KRKzI4QPtwZsEC+SyoMniW+x2fF4M6MbuXEhXCD0NBOT7+0HtnHnbnx4+495l+8O9DqDBKjQ4m9e90LSIf+UijMMaGnzXuyBiumV7jTyL+5/wzCLg7PvMTJe86zOnv7WLgOFgZcIyg4+T+/PyDJzskYuYNVOO/odiGybC7tO+dzsx37xziLSdkpns6kNEcsolm7u8sf6lobQObn4DIk/OZeash5Z81X4c+fun8qDtjOGX8MWzf92t9T5gq8aBJuuneosthnTS/P8VOKc/0yw/m1v4OpW6yLN62O8dHBLKbstq4g9bwfnd+Zr/fPDFEnd7WbwgovPfMMQeeg24WFh7yfkGi8/sYTSJTBTkjFSVTsqvxb2yWZHpD5iVB6gyavaOf8zNiq1nUuYucMT//cwcf25iiZTtu6O452MuKpgUUzrDlEoN0T34uzC90M7g0dsfY/Ez3cI/lXApgoz811ROt8dtYFO2P2g3f9tx7NR/7M+YluCCfbOQKflhAj+PPnZjDV2AuHs6M/76homUzBydN6bdhN+Lg5LA7Yz7NeMVQQfPdn0eTDcUgq5/8yakpwvh3loaiAmcCi9n5ctM2i7KxGmo3zsfYtekumKz42NOpBgr4pIEIk6bGZ7rKjhmKHb9LlMMSGvS3Pym9j2ZlTq3W3zk876bdovPd88OjKSxUj2UqHrmIN8hLvMXfWsWoKXEvlpf38w0z5IMLzWv+1M7x/s+Dgy60QPfg/Ofh6ckkS+bMwXJIMsyFhYy98Cw7BTx8hGI06a6e0Ok3Uok3eXJ0eojr+HTnZBJgN6RMlwWn3Ps0aUCcpFj9naXhsvNlIn2Dnt2FomvbWXfU6/OPk30sOUdtqYVPlxbFDe/ogNRqQXxQuo47FptfOJxsurv3JrROjUPopfRHdgTVGqaoi8tD4q2eQwLx8LvsqFsXLYRK6hzsr1MwhES4m6jRMPP0ZfQ9rCGsLyUJxSgIPB53mHxErI5bYfxTRKRe8fLswOx4kt0P5hLw8V3uY2tlbZUf1h+6x9XfcBh5kv3hE5rz+bl5M3rBj2PfNCnmzc4OrJ5aNtWetImmIC0WxNy5X7qMpzwIYTzQvaDynqvYBTGruyO4UMJUHcomCPxK8murVBHL2AfrYJyU/fbPtADMUlNDA5NTmKsEI7BSWV9G45EnVKKrECiHfLurwx/MreIDVnxzPxA7k6cHMzND6m081TfW4FuYWdjf8Wu6PELIQVCxsbvIhSB53UdmvmH7IrA4u7Je0aUYbEt03NT3nr2OqaLz/RyZTqZLydd2l2f1OCfSi2MmBhNzK5v6udgCYM4dBbq9nf3uvAQ+ulnICGpXlc04hXEjjh2uZGWkLJ55s7o4S6HD5Qiy+wQPZxdXNzfM4hbunMbH9xypkgY2n9xuU6mIrOGEV/tKDoyf2LTbCDc2V5fnZg3T6AfPYgHUm4p98Yas8zbEnFfBD1BMNNuGfRnlnpk/2D/d85rayqB7c3icm6YhTz5td2V5kbsBZ+ewhGhXwHuVbn2UDEx/ajKVqsuvnthTJBsH1zm42JvMMqJhY7uvam1zfXd1Bdfq6u76m7XMkic5H217FsZibWutt3d0+POcOJth6J7fxg9+7p+e9Dm+h+3q+mR5UWYVsRs0vIGrkt0s5O53iFR7mE40sbr+pvLqsWQ/tvagJRVkE/fN0cS3Vjjft5Yr/Z0crNgKA71pLsACWzYbvcm9kx0URp5yfdreVD+mRM7H5lni0Xg9Oc+slVLJfFzlzkczWMgmYb3TfixE4G8t7j7oPaIoZZabTidimRzkE8oeHao73lhl6LptFWHnRmzn1uRtv0Iedeaq4WTfDts0rEzWQT5+b3Jq0vu9xZ/Sl+hh8RyOzNMBuVxZE8896D8inYFVig1VsTLilMca/47xJ6wY80jdnIUJEbh+usbQtWrI8kYZfQiJI9KfdYi/tfab6QlgX+6WzS1cNQT9NXGvMSc0hvGMML37vQbbYeR8UVK29jsemG+E3GQf7gKZDA0QvpH8diMUPkahE3nJ9hfLF7CjfmsLr6mG8rTxAn4VFACmCkx496WooA2ptlHk/unq6tM1RZ0sqP4tJBo3Gh/Eq9/jKW1B9Mc00b1U0Yg0Hvhbcyvrcxw3IcYgv/R4Dpu/84GyHhU5mFpt8mj/4Grp6uAImLw35qgLsLGbh6NuWEh8cNpvik219TsxWEjj2BcAJ0UcI+Ygon9xbmvC9kXgLbGHbnlXVipCB2MqpTMz8vHvLBqGllqGavK9prdzvSQbt3Dz+3mjIe+mwH12JgadHFetsXD6StrvwJ0rv8MaYHcHIsS4Z/eYrr3ZXNdrc/PN2kam0sfLGwBxJr8Z1t7ghJBeLX+Evp2gI3voMDr4sBHfQ3wwS3oTvcY+20tLujMPjetXx9jYM/FYsfXtNyGd9pROAWTsSUfBvfsfde+v1oc6g19MqecvxSSEGLrEts+kY0u3kE+f8u6pE2PjG6vCq7KrzuwewNRQzATyn73dWNxM6ikFcHISIKZq7j49Y1bUT1os3lHDT6gMbohEHxcHnAZcz6mbxzDGbOLunlvWMcTeXqfsVkBy+TGaDpcQa3iiRedWgZnXt1icxOH4T5SkrQ8ERGeh5J+b65VCKA6s2CeA6XL5iKOOm3dlKs7f41QJFlOUeBq6EKoUdbCps/FoLfLQ26if6S7vqS3lmsz0+0MgPp9mQOQyActtqJYHMqrldvubpBShN/dlsWJgkSjci+nP8cRzKiH0WKkCsiA+HlHhS2Dx9VVlWJdo/bk0w5delTpRNLSFG33LU15vIs7GVmUBE8waTq0d2tkacW75/vNBlAHdPQsgTXgv/4SWQy3ThPO+J4es/ueE0Bp7HXR+uu2ppkmdMMbZZlscJWS9zBUoWezJv1wul7BbfcJ7loWjO3BTVhQQnzocqu4MiJP55zu2r5ahkzgKMWc3pxo4c+jNZgwoK0KosDkGolQqGR60SyOryTFn4S8+OzIJEIew+NThcKh36tZCpNIBf6aK2oXBVDthP4IdSlYKdDunzoXP7E/H3peY+68TETS6Z11ALXdOpySo8jybagPzZPO+40RanE/vKE9BFHYkiM+1ijdkfm3/aKmseBEGUzKUUQlgx430IFXrB24JNAyAEp8I2YSAwbMEgFSzZqWNGDdPYoQOuIsVUqT6/jNFqqzJgG1zmu54NmTI7eKfaAya5eKUvTHns5d4BIrrUmCfec2KD2/rGWhUq99zts3kJEB8yvvT8R5ZED3/2VbqcoP7TA91AqcASMTwu2iOWm/CbPDBWUjPIsk0Coy8EShLMmY35uyYZ0Sab0sbMW6eMhrEqfVjZ8Gp1lh9FtGsgkh89qgbLYeKcXP3pRLqgzhZVkaj68oQjpKya5LNblqVwyEXyDXy92xQe1DapCA+3hGaAdFPQXyuSGX8DajhCuHQiUglv3KkhhkVOkWXlC7GMsojXVWeghgFMkjSd8Lpce7P06S2rPg8EHf9YRD954pUUQMYhZvI7ni3ZN4sXYs4N43Drt9oFCtP7WLXP8t5hKl46nCiPoRT5fm2zZR+yT+txoWI4owFNxXnJwZPi1S1VgZomO3I3llndKo+EKnDTSTkawl917gMwpiyInxLxkaVb1woHz+JRnyol89KG/i3T0sOB+KUBZIi9RlKipjp1Q5FDTgOlJtuGUEic/InBiuyFUWmn0RZYzYq2c3KQtWHNGufFByrVqBO/Q6Im9wU3R/SGk9bqeqZNqawB0FZsJTukS8ZG0d2pohIp4snCweoU0RlKBatggxkG0Bj4iklnhGoFsRnmNRme2ff6n5zME82W0hSgpN3YGYqK6q6CIwFIJbZgZhKsm2CA2s7ASYHWpIuyVPLgX1RlaujnjTFRaDyNg2QAuKTJEc7PIvF/rNEKkWbbM8xix0Tgw/SaBiqGuEqCphKr9SL5YzAcjlAAAR/a6moKV9RjwC3APGIPWVPGtQmKalQTooWf9pQkZf1HCtqFm2u8mQwMz/RxIok4zDgzkO79Fh/IBGqq6sgcoEJvIrqsTqM+ryDPudEk8plsrffe/OU55eXtG1qvyGF9zSIdKN9EVLG12AK4IlYqprV9IZL2vDa2RFH0PKgmANBCSDGAiLTArKIp3XVkMUrJM8c5RH6ppN3RJV1AAASg0lEQVQyA1XYkvFUvEFNiKz5hmzYxHPivhxd0jMQ8tUxc9GbT4BIoxPyVMSiTLndK4uMjHQzF2bjl2WT3IQBMSYvwjM85/ISI2loqtd2wlYn0e1dT5liEjjw74D4jIgIbyBOQVSRuvsUFn3FokhRbMepyZoYStMcJweSGmWjjIobPpkkSd1wrRgOCOIJtgTBGcN13acPvf7Ep5q8dBrWMPLsGY0hEl02SFR5s/LEh0EHY1IsEFNC+BQ71/KTVy2jNjhJmFMDgTK8U7wos4o5M6sTkDQ5lchIXa7h9FEzdXi44zGP83g5BOKGiwYbWfvt6TSTzi41MbhJm3j3l+/N8g3LYQ6I73AoKVS8hyC3WGOUHNeyjo5zrCVkLNYFx/FjI8KOINgyLce4s9Cm1mAWovcId2j+WAPhVjKq/eYtPjMNkoYZJSJurNTKoz5Y3OhxCM8B+lDQHKy3LfJ/XwZZdrj4QmajY3D4BIejyM69Q5WoEuLh6k5mIXo9pCO21h/7PCaOV+V9erj6faE6ib8tP92IZjI9pNJ+Hy+Xwoat5dX1tYeB1Dw/tlfu7ex5nBIoCkSNMoqbE6zGo1qU/nC12DFwDtMgTzgCzYwtF4efWWrJ2y0+NrYCueXFWWahtCJH5jai9OhOyvdhyYEAFfJYyNZJmY2WtaCwYXG98jCMkipE6VFDV4seydoVBfG0ecLUBqOp5BSVhFzt1QEWiWC1cCS4mPcWUU2wuLL56hEIN1a2kCvQvChxHtv6Cy//jBQM8MESITNsWl4PSHmsku5dfwRGBJUn4q0tdj/3BDliB9AWw4pZxrg1gKBdmcKNpF3uZivRmYIKoabwVpTRKg9DuDnn84YaUsPFTDcKuZjhz0sH+vLa41UiLGOJ5YwJGxkfqbSGJM29Xg9e/eojtLqoybwt7m8/VNUPWdnCgEuIT1lBMzBTtWUETHMnwrhvLrFolcJSICI3ZpFH5REApTAXLO3X8pMnqMbb398/PDzd2euzgEHS/L3Z1ccq00EDq7M6uxBrmqd2Tg+vzw9wne8f77AeB9Gn3YdhrGyibmR1fT2vIBprFeTHTA7EbJrI06Rg7eRqv0lKzdHlkq0RvadTxGtzuL2af3R+lZnjFH06Pz7pYV4fiBb25mMTdt7MCXViOOPO4UH2PZDe3N9rEvjNh2F0YzNkwZxQKbVdE6bMEfPhNh4uDjTHavdPMB/0XDKM3IFIhzJ+yspA5KWHxWfILHOOE00hXJxb1fq0v9Nr9Fhb8KA0lhJ76CM4foe0MfgedhhUp5Ordo7wBo/OdpFE3tqWrGjp0K2KGGvy/COGfzM1cSJxJqgDPebfWp2Ag/+5KnjiqVEHfHcPu6AhjkVic2807XbcKrLpB0eeLCR9IETJtC0jjLX+Yafawkvor0YalaAO70TlE6RfnvaP55gMh7xER16nyhAF6hTwzt7E5qtsQRCrFMG7mLR7Jdn+aKf2jFEHiPPJJjCZ9V3SMEHJrXapVtHRRBjn7ofwzaxIAViJsl+7xP/pmJc0vEKM5J8TbmAQD3P/hbw/Ya+er5UwQ6EYysWYha7kyan9TyjZ2JMFjU/FbBcbE9jFVBby7CQadC+ZrWBovcVqwim+z70zvUyUGBUUrQ4SRLpCpGQCMUoJ0RJe/rTz+IbWQmMP931w2JdwIRXJLRlQYXXkFofFoIWo1p/qc1br08FTJhWae05AlBKFU0MHObphGN9Ldlx85M7gAJRsUlPzg52kpW9YZmbiyXichFT8HqycyR54LU+Fek+VmBhh67tAOUwGn4M0J57RTUaVCix8Oji/vr4+/3QVUpxK0tZmDBihjO9Nwdl5Zdey8E7DKSXijhOpr/CO0EDXnzin+unk5oa4AFojhupR6JE39xl/+otVrUyW4uTljaeYAIUsINQpKv5mbdCf3Dva/0QgSy6Lh70Tzfz9uWK6+xiL3ilyHzpf0YJj1OH8VNQ4xqzMZqEqDZ03TxaZbizGvqlaird2Xz1owosE3lxEJmrAztzdylMQVlZpXdBK7In5BoWPNod9rJK2MRWudGk8kPFfm6U+O6WtQUFTCspQ28n1Tp9zZ/2eXGrUPWKrupvZZZHsgPb7mweqYDK4fLO7vAw7/6l2ORFR0Nps32iK2SZKHCX/k9ABIL5SmekFrp6buEfeaDuPquySVMIg5Fe93kOXBL0NfU8cWR4/+IPFN0/eDYqBV5ZXdtdePSO/dPfR/U9cQVUbCgS00nQHNaYYN1oTM7q2RwOiXIYKwChtdh3cJVTRqXldOQaiblFpf4LzzTfA7s3JvR2tXJ30WME12Np9Esb7anIfMxmefGJlWQqX4p39g6WoRPG3hOLAkx56EeJeg5GjVk7czmsZAn1vRdpAF96x37+Fw7jGfPgeBePJ4blILsrUq+sjr+k/Zqv+3n3/xrVMg6h5IhP5xWjjSO1q+OlwiutPG4wGlSJ1O/38vXKfOV5o7DJyS0EZ69av0ZPUi5uTx59aFFmqagnpwYlMG19/9YK3/5z0ZQ9OYu247CqXIC/UOl06hOXHrXRVGq2tzpTnPxDCYXQx34PhlfCFWPkH0dU7viJ8CcUPzAGIIJiC5dNG79lFVS8FIcsee43D6tJSR7SaaAkJ+UDsf8KU0ji/c04NF1Et3itQNaIRN3ZkAnX5fIfI30PMukPQqCPh8JQUmZL+81ZfVf5TeKyI1u5hN4bxnXDoUhuIIsKAEYV97pWoNfZOD4/3uIvg3lJIkzyFM75/cH2853lQVn0a9KUyVWRJEkwlY+Z0ONt1a+3VfwbIiqo0YJHl+seH19wphEUgBLOUg30C/wASJv7KIneUuXO2+v1ERkLlSPkGW81kjrdkRLEFQAmUoB3IxOQdOEdsanosYvWSAG6w50Y2c2lDWn4K3iyKkUmycmfHTS7Kab/7KmX9X78yLrr66r4GhDyJ05dFaF/e4Siw4hW2bUnoAU7D/tFUTIVLJcnOFsQCl9cr/y4mKzYQMaGfqKEo3EK8dyxlr+VAanplTWD9w/t3X7DuALt07pEVGgmtvbv48u3r12/vLurcKsTlGij3SugOX+/02K2oVo7rCxj4iFj9i4hUAFmgzzAZg0gST6K2bjTjneuEm90xBQp/xAY9bnLAporp9lcvvmdHyRs6Nj3s7riUZ8puKCk1hCBGzfaeJys3tItQAl+MeYkRurz2r8HISEss4TJYkb1vn7/wwq4G/Mg27lpt7zoiDmOzQU4XcsheozvOteaWvM9mA0tbd+fQAjyHIX6MnbEwUNEU/fXbl3fv3v35Bw2dPjeOE8itf0tFIg4xK+HZZnPy6JqN0ws/vp99vPxw8e4bjxyNmbWTHT4ghAW3Y3z6gibc7XQx8wNx/v1N260k51nAuOnvox8Vdhy2enx9d/Hh5uzHwsyoDC9HNMjn2kM4Qbv/CoxSPU7Ps3GyvyRLfSOu8+10z26224CyQUpqUCxgfVxmjbru274VF1eNwV166dJ1EPVnsDGijfD00Rj45eKy/hGL7DDYSqJWoUSDYizImfi94Ta/1WUicY/rkCYbjRquL8MdzJ9dFm4usRyGRjhuMd1WZbFTu0upi7rymQCajat4cIkNURRjiDm++3AzfYOVfVhIldjqRDBp9ZyLTyaeCg3+TSplJBIR5Sv2C4hLL25vKUlyABJr1OsXn32ueeZ2wPoQFrkEeSjxS2EDTcHd5NknjtTb35oeVswAwOn69sf5VpBotIPBEslXyIKc+NHw6t+XNOQduneZwIXdi5xg/TR2F0/fXHz5/PmCC8nrQ9vwLr/mhy0coVOP29lur3dsf6EK+QA5u32WtJLIthpoWRRruUq05mJZ4f7CF0sCGFbvRPZENehpSnOwYnvkErL/Zno6RYp5JCsth0xxLZtpfLZSaSTdD4x9QViPNHI58rZlqtUiW2ziELkjdu/LsqPWKsiuN1Mpl6mrk5+SVveSN1kfuYVC/CS7rIdLqEWeeiDpFMZ0A2IdWzALb20yTerbSlrZphVuraup2gMO2j+BcVGyV50kracLbD22Kc4FjMO7mo0IqVNtyO5Vxz1SNgPz/EL2yd65sOZx+3UrsPX6WppYclviYUBd1/L+y0pVbUvkJuJOlCIuUgfKlGOVktb37cvbICrQWKDayHpUVmV82G6bNZ2FkazyuBy5WWrZcn1XABzY00SA4IhFeS/pQGpVhWRGpEquZMrkSrYiUD48ab0uXN5egltXuvtWy2rGitkvv93WrbKZJY+yqny6jtVgrrJ0uJXGlprG8fNHML56ZvusrJPWJGVEX65UsmRqTjlqzV9mVm86Qq3ruuah3ARHIkMrtguFwt191peFs5apqjDlo2n9vtIs8qMwCn9//MvjdMo8sqlWLVlKdccs/ivCaG+364WhtYZGp0//2RgqUJEZHtjLejkyDKKS9cjlfMvVzzL6WHLFtEKwJa10ht54YTo1/VdGT5WsWNUPVScdaCy4bapGOI7UC9sjP64bXOK1MTQRufHzbBuL4zMAKoz1bUFiKrQVkWl7RSCFUY0nK+Ve/eZ8n1iqHV0ZtkGeieubK2mdbRMqe9O838L29sfu0s84n2oNVpQgo98/SL5fbm+3MwtXBcJ6YYw1mAhqOPPCym+tNg1KCLLvIY/wgswoxZ+o+TM9OJFRyCpySs70oHIs1C2hGvjgKWDi2UEfVY02/cLyLhzZFIZQjH//2N7eLgyxbuFjkGRLnKNUiruLMtV/Oe0vZZgsH09MYCxS+1T6PpQ91A4JolznoyVQQLddIHxLHJJ1MJlPM0zS7IR8NCeSzc+MfX990+aTjVatt7HCOe1Oi5w0ixy5RFKv91stuc8ppmftTpBkj1WKV4woEAGLet4q2Iv3uz1y8/HsB0b1EAxOyJpiT3IKovT36OBXzhPpAsxLeR3wX5dVo4FruzDnaKq/I9OEcd2If2uQw9NuFKTNKHO5mszVlLztGFTLg63HYfVH4ebm4+u3gG5pyYxUkyFqBNF6xdoQiuGr+kcMdsPQRsD54+3rjzc3IzeiMGyfgTUW3XYjzLAsdZZmznv+bw5yeCoJi3rOmXGMt03CEgdl4uJXPJSxmXhY4k9BsIRBexyAy/G3buggRklO1SZugdgEFt24Ts72kfG5mICzgBLonPkQ8zH2K/ldjw47Qb2XC5BLK6Tf+DkzZqexz9hZvumlg17sWMluNzvAB8TYnayBnx2ING6aJ/NuIqkdmEeky+Q1+YyZu5+Atzdvyknh+ZfTGovov8pzqr8bqHRrhGR3LDvVN71zM4sJ40ChxvIpLzI33zyZsU8Yzw4GfGrEoT6N3D2R33rzciDmG/H5fPZWMvdlBzSmU9/SJ5hxfzPHspfcgShNK/2DpW63O/SmBubhXwyhetx81hhJPz/xUiAyKe8BxHGSyTB48nhsfOz+n5T4FjDnk5WKGb0ou+W8qX1Oy+t2x28BNX7rkIaAt0eopP9SIMKiRGT+YOH2vbjDvX3y5lZkPtjM+PkpR3XEabOX9HJykFpj7/CAc6nGs1Ms3cDO9DPGxseGYcX4RpC+P3gxXpRcZ+NwaX5heKamPe6xIRSacdvjMq2RA7TyKLuMOY5kMTssUKpza83eyen+gUylWhjPjOnOUubQWDWdHgrC2GHg8uXiN4ucDeVh4NmMGQWW7oDIXtTy40YazncPfh4enbD6Ih/r2LpsmneZLrZUECP82t/DlEcdvzWjmzPG7/0EtRNmzHTNOP+S1g2ndaDhsza5c4qBk92FdNjl0EWZzkGU+4enRydoJJYRU1JiDAAHQ5FP1MlIaQ+DpgSzVssD0KPjw/2f5wdg34V59xnpA+D5gG/OMZccUDkx2HxBG5UwcuAZkif9KR0Fdnx8aK/jYxRXHB3tnJzInCszQEsShjojMj+YWBy+HeZ/fEkfaI09S4k5fquR50DLvRN+BPKXx3pJ8cbOyR7PjQkcrX96UZd419fJmum9NNNpYNmrYcaixbaYaYLT0mKZ9XcrM8Wiu1jA1DGaZvqWzNpq3PPWhN/zdBqkjuxaecEgIxM2g8w0xvihy8/AJpMMUc00t2xmDN6TbN5dnmPJnczR1PKuCVMFf++7m7Fc5tjWXziOurE7xwKszIis+y+kfAcDnTC1NbuIIqw3Gw/V+6iOfLOOCYhbSqw8kvyjb5+XsVyDrbtk8RL578qm3otv5kBi+BlvyTzmI5ag+RMyOmtld33zzcbD8/+G/1LhBEQdvrgV+2YEl31bO0NORkBiAOQiCt7XKv9Gzr/i7oXTGJflWpRLHsp8xl2dnHX/vMFHap7c4401GcK1u7sqIx+XzWXGP/LY1irPLwMz1/8B/n/BFji/+1QAAAAASUVORK5CYII=";

// src/data/courses.ts
var courses = [
  {
    id: "linux-basics",
    badge: { name: "Terminal Titan", art: "terminal" },
    title: "Linux Terminal",
    kicker: "STAGE 1 \xB7 HANDS-ON LAB",
    description: "From your first command to writing scripts. The skills every engineer and every cloud server relies on.",
    category: "linux",
    difficulty: "Beginner",
    tone: "charcoal",
    art: "terminal",
    outcomes: [
      "Move around any computer without a mouse",
      "Create, copy, move and delete files safely",
      "Search files and logs with grep and find",
      "Chain commands with pipes like a pro",
      'Read permissions and fix "Permission denied"',
      "Check processes, disk and memory on a server",
      "Connect to remote machines with ssh",
      "Write and schedule your first script"
    ],
    modules: [
      {
        id: "lx-1",
        badge: { name: "Shell Explorer", art: "ruby" },
        title: "Hello, shell",
        lessons: [
          { id: "lx-1-1", title: "What are Linux and the shell?", minutes: 6, kind: "read" },
          { id: "lx-1-2", title: "Your first commands", minutes: 10, kind: "lab" },
          { id: "lx-1-3", title: "Reading the prompt", minutes: 6, kind: "read" },
          { id: "lx-1-4", title: "Getting unstuck: Tab, history and help", minutes: 7, kind: "read" }
        ]
      },
      {
        id: "lx-2",
        badge: { name: "File Forger", art: "chalice" },
        title: "Making things",
        lessons: [
          { id: "lx-2-1", title: "Creating files with touch", minutes: 9, kind: "lab" },
          { id: "lx-2-2", title: "Listing with ls", minutes: 7, kind: "quiz" },
          { id: "lx-2-3", title: "Build a project folder", minutes: 10, kind: "lab" },
          { id: "lx-2-4", title: "Writing and reading files", minutes: 8, kind: "read" }
        ]
      },
      {
        id: "lx-3",
        badge: { name: "Pathfinder", art: "planet" },
        title: "Moving around",
        lessons: [
          { id: "lx-3-1", title: "cd and paths", minutes: 7, kind: "read" },
          { id: "lx-3-2", title: "Absolute vs relative", minutes: 7, kind: "read" },
          { id: "lx-3-3", title: "Deep dive: nested folders", minutes: 10, kind: "lab" },
          { id: "lx-3-4", title: "The Linux folder map", minutes: 7, kind: "read" }
        ]
      },
      {
        id: "lx-4",
        badge: { name: "Tidy Operator", art: "crate" },
        title: "Copy, move, delete",
        lessons: [
          { id: "lx-4-1", title: "Hidden files with ls -a", minutes: 6, kind: "read" },
          { id: "lx-4-2", title: "cp and mv", minutes: 8, kind: "read" },
          { id: "lx-4-3", title: "rm without regret", minutes: 7, kind: "read" },
          { id: "lx-4-4", title: "Wildcards: many files at once", minutes: 7, kind: "read" }
        ]
      },
      {
        id: "lx-5",
        badge: { name: "Log Detective", art: "orb" },
        title: "Finding things",
        lessons: [
          { id: "lx-5-1", title: "grep: search inside files", minutes: 8, kind: "read" },
          { id: "lx-5-2", title: "find: search for files", minutes: 8, kind: "read" },
          { id: "lx-5-3", title: "head, tail and big logs", minutes: 7, kind: "read" },
          { id: "lx-5-4", title: "Finding things quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "lx-6",
        badge: { name: "Pipe Master", art: "loop" },
        title: "Pipes and power",
        lessons: [
          { id: "lx-6-1", title: "The pipe |", minutes: 8, kind: "read" },
          { id: "lx-6-2", title: "Redirects > and >>", minutes: 7, kind: "read" },
          { id: "lx-6-4", title: "sort, uniq, wc and cut", minutes: 8, kind: "read" },
          { id: "lx-6-3", title: "Pipes quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "lx-7",
        badge: { name: "Gatekeeper", art: "crest" },
        title: "Who can do what",
        lessons: [
          { id: "lx-7-1", title: "Users and permissions", minutes: 8, kind: "read" },
          { id: "lx-7-2", title: "chmod and running scripts", minutes: 8, kind: "read" },
          { id: "lx-7-3", title: "Permissions quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "lx-8",
        badge: { name: "Process Wrangler", art: "chip" },
        title: "Processes and the system",
        lessons: [
          { id: "lx-8-1", title: "What is running? ps and top", minutes: 8, kind: "read" },
          { id: "lx-8-2", title: "Stopping and backgrounding", minutes: 8, kind: "read" },
          { id: "lx-8-3", title: "Disk, memory and uptime", minutes: 8, kind: "read" },
          { id: "lx-8-4", title: "System quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "lx-9",
        badge: { name: "Net Navigator", art: "signal" },
        title: "Software and the network",
        lessons: [
          { id: "lx-9-1", title: "Installing software with apt", minutes: 8, kind: "read" },
          { id: "lx-9-2", title: "ping and curl", minutes: 8, kind: "read" },
          { id: "lx-9-3", title: "Remote machines with ssh", minutes: 8, kind: "read" },
          { id: "lx-9-4", title: "Network quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "lx-10",
        badge: { name: "Automator", art: "bubble" },
        title: "Scripts and automation",
        lessons: [
          { id: "lx-10-1", title: "Variables and the environment", minutes: 8, kind: "read" },
          { id: "lx-10-2", title: "Your first script", minutes: 10, kind: "lab" },
          { id: "lx-10-3", title: "Decisions and loops", minutes: 9, kind: "read" },
          { id: "lx-10-4", title: "Cron: run things on a schedule", minutes: 7, kind: "read" },
          { id: "lx-10-5", title: "Final quiz", minutes: 6, kind: "quiz" }
        ]
      }
    ]
  },
  {
    id: "servers",
    badge: { name: "Server Starter", art: "mug" },
    title: "Servers & the Web",
    kicker: "STAGE 2",
    description: "What really happens when you open a website, and how to run one yourself.",
    category: "servers",
    difficulty: "Intermediate",
    tone: "lilac",
    art: "computer",
    outcomes: [
      "Explain clients, servers, ports and DNS",
      "Follow a web request from tap to page",
      "Read HTTP status codes like a doctor",
      "Log in to and run a web server",
      "Lock a server down with HTTPS and firewalls",
      "Keep secrets out of your code"
    ],
    modules: [
      {
        id: "srv-1",
        badge: { name: "Packet Pilot", art: "signal" },
        title: "How the web works",
        lessons: [
          { id: "srv-1-1", title: "Clients and servers", minutes: 7, kind: "read" },
          { id: "srv-1-2", title: "IP, ports and DNS", minutes: 8, kind: "read" },
          { id: "srv-1-4", title: "What happens when you open a website", minutes: 8, kind: "read" },
          { id: "srv-1-3", title: "HTTP and status codes", minutes: 8, kind: "quiz" }
        ]
      },
      {
        id: "srv-2",
        badge: { name: "Host Hero", art: "screen" },
        title: "Run your own server",
        lessons: [
          { id: "srv-2-1", title: "SSH: a terminal far away", minutes: 7, kind: "read" },
          { id: "srv-2-2", title: "Serving a web page", minutes: 8, kind: "read" },
          { id: "srv-2-3", title: "Logs and processes", minutes: 8, kind: "read" }
        ]
      },
      {
        id: "srv-3",
        badge: { name: "Gate Keeper", art: "crest" },
        title: "Safe and well set up",
        lessons: [
          { id: "srv-3-1", title: "HTTPS and certificates", minutes: 7, kind: "read" },
          { id: "srv-3-2", title: "Firewalls and ports", minutes: 7, kind: "read" },
          { id: "srv-3-3", title: "Secrets and settings", minutes: 7, kind: "read" },
          { id: "srv-3-4", title: "Servers quiz", minutes: 6, kind: "quiz" }
        ]
      }
    ]
  },
  {
    id: "on-call",
    badge: { name: "On-Call Hero", art: "keys" },
    title: "On-Call: Keep It Running",
    kicker: "STAGE 3 \xB7 INCIDENTS",
    description: "The site is down at 2 AM. Read the signals, find the root cause, fix it fast.",
    category: "ops",
    difficulty: "Intermediate",
    tone: "green",
    art: "keyboard",
    outcomes: [
      "Tell logs, metrics and alerts apart",
      "Watch the four golden signals",
      "Debug the five most common outages",
      "Roll back a bad release fast",
      "Talk clearly during an incident",
      "Write a calm, blameless postmortem"
    ],
    modules: [
      {
        id: "oc-1",
        badge: { name: "Signal Reader", art: "chart" },
        title: "Reading the signals",
        lessons: [
          { id: "oc-1-1", title: "Logs, metrics and alerts", minutes: 7, kind: "read" },
          { id: "oc-1-2", title: "How to debug calmly", minutes: 7, kind: "read" },
          { id: "oc-1-3", title: "The four golden signals", minutes: 7, kind: "read" }
        ]
      },
      {
        id: "oc-2",
        badge: { name: "Firefighter", art: "brush" },
        title: "Classic incidents",
        lessons: [
          { id: "oc-2-1", title: "The 502: server down", minutes: 8, kind: "read" },
          { id: "oc-2-2", title: "Slow page: the missing index", minutes: 8, kind: "read" },
          { id: "oc-2-3", title: "Disk full and out of memory", minutes: 8, kind: "read" },
          { id: "oc-2-5", title: "Bad deploy: roll it back", minutes: 7, kind: "read" },
          { id: "oc-2-4", title: "Incident quiz", minutes: 6, kind: "quiz" }
        ]
      },
      {
        id: "oc-3",
        badge: { name: "Calm Captain", art: "bug" },
        title: "Working as a team",
        lessons: [
          { id: "oc-3-1", title: "Severity and updates", minutes: 7, kind: "read" },
          { id: "oc-3-2", title: "Blameless postmortems", minutes: 8, kind: "read" },
          { id: "oc-3-3", title: "On-call quiz", minutes: 6, kind: "quiz" }
        ]
      }
    ]
  },
  {
    id: "system-design",
    badge: { name: "Architect", art: "trophy" },
    title: "System Design",
    kicker: "STAGE 4 \xB7 PRO",
    description: "Design systems for millions of users. Caches, queues, databases and the trade-offs between them.",
    category: "design",
    difficulty: "Advanced",
    tone: "violet",
    art: "docs",
    outcomes: [
      "Scale a service from 1 to 1 million users",
      "Know when to add a cache, queue or replica",
      "Pick a database for the job",
      "Protect a system from sudden crowds",
      "Stop double bookings and double charges",
      "Do quick back-of-envelope estimates"
    ],
    modules: [
      {
        id: "sd-1",
        badge: { name: "Scale Seeker", art: "palette" },
        title: "Thinking in systems",
        lessons: [
          { id: "sd-1-1", title: "Latency, throughput and cost", minutes: 8, kind: "read" },
          { id: "sd-1-2", title: "Caching: the fastest fix", minutes: 8, kind: "read" },
          { id: "sd-1-3", title: "Queues: do it later", minutes: 8, kind: "read" },
          { id: "sd-1-4", title: "Replicas and sharding", minutes: 9, kind: "read" }
        ]
      },
      {
        id: "sd-2",
        badge: { name: "Block Builder", art: "chip" },
        title: "Building blocks",
        lessons: [
          { id: "sd-2-1", title: "Load balancers", minutes: 8, kind: "read" },
          { id: "sd-2-2", title: "SQL or NoSQL", minutes: 8, kind: "read" },
          { id: "sd-2-3", title: "Indexes: why queries are fast", minutes: 8, kind: "read" },
          { id: "sd-2-4", title: "CDNs: faster files", minutes: 7, kind: "read" }
        ]
      },
      {
        id: "sd-3",
        badge: { name: "Steady Hand", art: "crest" },
        title: "Staying correct and calm",
        lessons: [
          { id: "sd-3-1", title: "Rate limits and waiting rooms", minutes: 8, kind: "read" },
          { id: "sd-3-2", title: "Booking without double sales", minutes: 8, kind: "read" },
          { id: "sd-3-3", title: "Retries and idempotency", minutes: 8, kind: "read" },
          { id: "sd-3-4", title: "Consistency and CAP", minutes: 8, kind: "read" }
        ]
      },
      {
        id: "sd-4",
        badge: { name: "Architect", art: "planet" },
        title: "Putting it together",
        lessons: [
          { id: "sd-4-1", title: "Estimating scale", minutes: 8, kind: "read" },
          { id: "sd-4-2", title: "Design: a URL shortener", minutes: 9, kind: "read" },
          { id: "sd-4-3", title: "Design: Results Day", minutes: 9, kind: "read" },
          { id: "sd-4-4", title: "Design quiz", minutes: 6, kind: "quiz" }
        ]
      }
    ]
  },
  {
    id: "web-dev",
    badge: { name: "Web Maker", art: "globe" },
    title: "Build Your First Website",
    kicker: "WEB DEVELOPMENT",
    description: "Learn HTML and CSS on your phone, then publish a real website you can share.",
    category: "coding",
    difficulty: "Beginner",
    tone: "orange",
    art: "globe",
    outcomes: [
      "Write real HTML pages",
      "Add pictures, links and lists",
      "Style with CSS and the box model",
      "Build layouts with flexbox",
      "Add a little JavaScript",
      "Publish a site with its own link"
    ],
    modules: [
      {
        id: "wd-1",
        badge: { name: "Page Builder", art: "screen" },
        title: "Your first web pages",
        lessons: [
          { id: "wd-1-5", title: "What is a web page made of?", minutes: 8, kind: "read" },
          { id: "wd-1-1", title: "Hello page", minutes: 10, kind: "lab" },
          { id: "wd-1-6", title: "Pictures, links and lists", minutes: 8, kind: "read" },
          { id: "wd-1-2", title: "About-me page", minutes: 12, kind: "lab" }
        ]
      },
      {
        id: "wd-2",
        badge: { name: "Style Maker", art: "brush" },
        title: "Make it look good",
        lessons: [
          { id: "wd-2-1", title: "How CSS works", minutes: 8, kind: "read" },
          { id: "wd-1-3", title: "Make it pretty", minutes: 12, kind: "lab" },
          { id: "wd-2-2", title: "The box model", minutes: 8, kind: "read" },
          { id: "wd-2-3", title: "Flexbox layouts", minutes: 8, kind: "read" },
          { id: "wd-1-4", title: "Profile card", minutes: 14, kind: "lab" }
        ]
      },
      {
        id: "wd-3",
        badge: { name: "Launcher", art: "chalice" },
        title: "Go live",
        lessons: [
          { id: "wd-3-1", title: "A touch of JavaScript", minutes: 9, kind: "read" },
          { id: "wd-3-2", title: "Publish and share", minutes: 7, kind: "read" },
          { id: "wd-3-3", title: "Web quiz", minutes: 6, kind: "quiz" }
        ]
      }
    ]
  }
];

// src/data/curriculum.ts
var HOME = "/home/student";
var curriculumTasks = {
  "lx-2-3": {
    id: "task-project-folder",
    title: "Build a project folder",
    goal: "Create projects/site with an index.html inside",
    instructions: [
      "Open Terminal.",
      "Type  mkdir projects  (skip if it exists).",
      "Type  cd projects  then  mkdir site",
      "Type  cd site  then  touch index.html",
      "Type  ls  to see your file."
    ],
    hint: "Use cd to step inside each folder before creating the next thing.",
    check: { kind: "fileExists", path: `${HOME}/projects/site/index.html` },
    secret: "Also add a README.md in the projects folder."
  },
  "lx-3-3": {
    id: "task-nested-folders",
    title: "Nested folders",
    goal: "Create school/2026/maths, three levels deep",
    instructions: [
      "Open Terminal and type  cd ~",
      "Type  mkdir school  then  cd school",
      "Type  mkdir 2026  then  cd 2026",
      "Type  mkdir maths  then  pwd  to see the full path."
    ],
    hint: "If you get lost, cd ~ always takes you home.",
    check: { kind: "dirExists", path: `${HOME}/school/2026/maths` },
    secret: "From inside maths, get back home using only cd .. commands."
  }
};
var curriculumQuizMap = {
  "lx-6-3": "quiz-pipes",
  "srv-1-3": "quiz-http",
  "oc-2-4": "quiz-incidents"
};
var curriculumQuizzes = [
  {
    id: "quiz-pipes",
    title: "Pipes and redirects",
    lessonId: "lx-6-3",
    questions: [
      { id: "q1", prompt: "What does the | symbol do?", options: ["Deletes output", "Sends one command\u2019s output into the next", "Makes a folder", "Runs as admin"], answer: 1, explanation: "A pipe connects commands, left to right." },
      { id: "q2", prompt: "Which keeps the existing contents of notes.txt?", options: ["echo hi > notes.txt", "echo hi >> notes.txt", "rm notes.txt", "touch notes.txt"], answer: 1, explanation: ">> appends. A single > overwrites." },
      { id: "q3", prompt: "How do you count the files in a folder?", options: ["ls | wc -l", "count ls", "ls > wc", "grep files"], answer: 0, explanation: "ls lists one per line and wc -l counts lines." }
    ]
  },
  {
    id: "quiz-http",
    title: "HTTP and the web",
    lessonId: "srv-1-3",
    questions: [
      { id: "q1", prompt: "What does status 404 mean?", options: ["Server crashed", "Not found", "Success", "Too many requests"], answer: 1, explanation: "404: the server is fine but that page does not exist." },
      { id: "q2", prompt: "Which status means success?", options: ["200", "301", "500", "403"], answer: 0, explanation: "2xx codes mean it worked." },
      { id: "q3", prompt: "What does DNS do?", options: ["Encrypts traffic", "Turns names into IP addresses", "Stores files", "Blocks hackers"], answer: 1, explanation: "DNS is the internet\u2019s phone book." },
      { id: "q4", prompt: "Which port does HTTPS use?", options: ["22", "80", "443", "3306"], answer: 2, explanation: "443 is HTTPS, 80 is plain HTTP, 22 is SSH." }
    ]
  },
  {
    id: "quiz-incidents",
    title: "Incident check",
    lessonId: "oc-2-4",
    questions: [
      { id: "q1", prompt: "Users see 502 Bad Gateway. Most likely cause?", options: ["Wrong password", "The app behind the load balancer is down", "DNS is slow", "The page was deleted"], answer: 1, explanation: "502: the front door works, the app behind it does not." },
      { id: "q2", prompt: "One query takes 9 s. Best first fix?", options: ["Buy a bigger server", "Add the right index", "Restart everything", "Delete the table"], answer: 1, explanation: "Missing indexes are the classic cause of slow queries." },
      { id: "q3", prompt: "What should you check first in an outage?", options: ["What changed recently", "Your email", "The office Wi-Fi", "Nothing, wait"], answer: 0, explanation: "Most outages follow a change, often a deploy." },
      { id: "q4", prompt: "Which command shows free disk space?", options: ["df -h", "ls -a", "pwd", "git status"], answer: 0, explanation: "df -h shows disk usage in readable sizes." }
    ]
  }
];

// src/data/lesson-kit.ts
var exercise = ([prompt, options2, answer, explanation]) => ({ type: "exercise", prompt, options: options2, answer, explanation });
var isCommand = (text3) => /^[a-z][\w./*-]*(\s|=|$)/.test(text3);
function buildLesson(l) {
  const sections = [
    {
      heading: "The idea",
      ask: l.ask,
      blocks: [
        { type: "text", body: l.idea },
        ...l.like ? [{ type: "analogy", title: l.like[0], body: l.like[1] }] : [],
        ...l.x0 ? [exercise(l.x0)] : []
      ]
    }
  ];
  if (l.cmds || l.points || l.x) {
    sections.push({
      heading: "See it work",
      ask: "Can you show me?",
      blocks: [
        ...(l.cmds ?? []).map(
          ([command, explain]) => !l.code && isCommand(command) ? { type: "command", command, explain } : { type: "analogy", title: command, body: explain }
        ),
        ...l.points ? [{ type: "steps", title: "Key points", items: l.points }] : [],
        ...l.x ? [exercise(l.x)] : []
      ]
    });
  }
  sections.push({
    heading: "Remember",
    blocks: [
      { type: "tip", body: l.tip },
      ...l.secret ? [{ type: "analogy", title: "Secret mission", body: l.secret }] : []
    ]
  });
  return sections;
}
var buildAll = (lessons6) => Object.fromEntries(Object.entries(lessons6).map(([id, l]) => [id, buildLesson(l)]));

// src/data/design-lessons.ts
var lessons = {
  "sd-1-1": {
    ask: "What do engineers actually measure?",
    idea: "Three numbers run every design decision. Latency is how long one request takes. Throughput is how many requests the system handles per second. Cost is what it takes to run. Most design is trading one against another.",
    like: ["Like a road", "Latency is how long one car takes to cross. Throughput is how many cars cross per minute. A wider road raises throughput but costs more."],
    x0: ['"The site handles 5,000 requests per second." Which number is that?', ["Latency", "Throughput", "Cost", "Uptime"], 1, "Requests handled per second is throughput."],
    points: ["Latency: milliseconds for one request. Use p95, not the average.", "Throughput: requests per second.", "Cost: rupees per hour, and engineers' time.", "You rarely get all three at once."],
    x: ["A cache makes reads 10x faster but costs more. What trade-off is this?", ["Latency against cost", "Throughput against nothing", "Nothing, it is free", "Cost against latency of writes only"], 0, "You pay for a cache to reduce latency. That is the core trade."],
    tip: 'When someone says "make it faster", ask: faster for one user (latency) or for many at once (throughput)? The fixes differ.'
  },
  "sd-1-2": {
    ask: "What is a cache and when does it help?",
    idea: "A cache keeps a copy of an answer close by, so the next person gets it instantly instead of waiting for the database. It only helps when the same thing is asked for again.",
    like: ["Like a notebook of answers", "If students keep asking the same question, write the answer on the board. If every question is new, the board does nothing."],
    x0: ["When does a cache help most?", ["When the same data is read again and again", "When every request is unique", "When data changes every second", "Never"], 0, "A cache pays off only when answers are reused."],
    points: ["Cache on first read, or pre-load before the rush.", "Cached data can go stale. Set an expiry (TTL).", "Redis is a popular in-memory cache.", "A cache is not a database. It can lose data."],
    x: ["Each student opens their own result once. Does a cache on first read help?", ["Not much, nobody asks twice", "Always hugely", "Only for passwords", "Only at night"], 0, "The first read is still slow. Pre-loading before 10 AM is what would help."],
    tip: 'In the Results Day lab, try "cache on first read" and then "pre-load". Compare what changes.'
  },
  "sd-1-3": {
    ask: "What is a queue and why use one?",
    idea: 'A queue lets you accept work now and do it later. The user gets "got it" immediately, and workers process the jobs at a steady pace. It protects slow or fragile steps from sudden crowds.',
    like: ["Like a token counter", "You take a token, sit down, and your name is called later. The counter never gets crushed, and nobody is turned away."],
    x0: ["What is the main benefit of a queue?", ["Work is accepted now and done at a steady pace", "It makes code shorter", "It encrypts data", "It replaces a database"], 0, 'A queue smooths spikes by separating "accept" from "process".'],
    points: ["Use queues for emails, reports, image processing, payments.", "Workers read jobs and process them.", "If workers fall behind, the queue grows. Watch its length.", "Jobs should be safe to retry."],
    x: ["Sending 1 lakh emails during signup would slow the page. What is the fix?", ["Put email jobs in a queue and send in the background", "Send them all before showing the page", "Skip emails", "Use a bigger phone"], 0, "Queue the work so the user does not wait for it."],
    tip: "Ask of every slow step: does the user need this finished before they see a result? If not, queue it."
  },
  "sd-1-4": {
    ask: "What are replicas and sharding?",
    idea: "When one database is not enough, you can copy it (replicas) so many readers share the work, or split it (sharding) so each part holds some of the data. Replicas help reads. Sharding helps size and writes.",
    like: ["Like a library", "Replicas are extra copies of the popular book so more people can read at once. Sharding is splitting the library into branches by surname."],
    x0: ["Which helps when the database is too busy with READS?", ["Read replicas", "Sharding only", "A smaller font", "More comments"], 0, "Replicas are copies that serve reads, taking pressure off the main database."],
    points: ["Replica: a copy for reading. Writes still go to the main.", "Replicas may be a moment behind (replication lag).", "Shard: data split by a key, such as user id.", "Sharding is hard to undo. Try other things first."],
    x: ["An app is 95% reads and 5% writes. What is the first scaling step?", ["Add read replicas and a cache", "Shard immediately", "Rewrite in another language", "Remove the database"], 0, "Read-heavy workloads scale cheaply with replicas and caches before you shard."],
    tip: "Scale the simple way first: cache, then replicas, then sharding. Each step adds more complexity."
  },
  "sd-2-1": {
    ask: "What does a load balancer do?",
    idea: "A load balancer sits in front of several servers and shares requests between them. If one server fails, it stops sending traffic there. That gives you both more capacity and more reliability.",
    like: ["Like the person at a bank door", "They send each customer to the next free counter, and skip any counter that is closed."],
    x0: ["What happens when a server behind a load balancer fails?", ["Traffic goes to the healthy servers", "The whole site stops", "Requests are lost forever", "The balancer shuts down"], 0, "Health checks remove the failed server and the rest keep serving."],
    points: ["Round robin: take turns.", "Least connections: pick the least busy server.", "Health checks mark servers up or down.", "The balancer itself must not be a single point of failure."],
    x: ["You add a second server but sessions are stored in server memory. What breaks?", ["Users get logged out when they land on the other server", "Nothing", "The load balancer", "The DNS"], 0, "Keep session data in a shared store such as Redis so any server can serve any user."],
    tip: "Make servers stateless: nothing important lives only in one server's memory. Then you can add and remove them freely."
  },
  "sd-2-2": {
    ask: "SQL or NoSQL: which database should I pick?",
    idea: "SQL databases like PostgreSQL store tidy tables and keep strong guarantees, so they are great when data has relationships and money is involved. NoSQL databases like DynamoDB trade some of that for huge scale and flexible shapes.",
    x0: ["Which is a natural fit for bank transfers between accounts?", ["SQL with transactions", "A text file", "A cache only", "A spreadsheet in email"], 0, "Transfers need all-or-nothing guarantees, which SQL transactions provide."],
    points: ["SQL: tables, joins, transactions, a fixed schema.", "NoSQL: key lookups, flexible items, massive scale.", "Choose by how you will read the data, not by fashion.", "Many systems use both."],
    x: ["You look up a user profile by id millions of times a day, with no joins. What fits well?", ["A key-value store like DynamoDB", "A 12-table join", "A spreadsheet", "A queue"], 0, "Simple key lookups at huge scale are what key-value stores do best."],
    tip: "Start with PostgreSQL unless you have a clear reason not to. It handles more than most people expect."
  },
  "sd-2-3": {
    ask: "Why do indexes make queries fast?",
    idea: "An index is a sorted shortcut to rows. Without one, the database reads every row. With one, it jumps almost directly to the match, even in millions of rows.",
    x0: ["A table has 5 lakh rows and no index on reg_no. How does the database find one student?", ["It reads rows one by one", "It guesses", "It asks the user", "It uses magic"], 0, "Without an index it must scan every row."],
    points: ["Index the columns you search or join on.", "Indexes use storage and slow writes slightly.", "EXPLAIN shows if an index is used.", "Composite indexes follow the order of the columns."],
    x: ["Which query benefits from an index on email?", ["WHERE email = 'a@x.com'", "SELECT COUNT(*) FROM users", "WHERE LOWER(email) LIKE '%x'", "ORDER BY RANDOM()"], 0, "Exact matches on the indexed column can use the index. Leading wildcards and functions usually cannot."],
    tip: 'In the Results Day lab the "Index on register no." choice is this lesson. Try it with and without.'
  },
  "sd-2-4": {
    ask: "How do images and files load so fast on big sites?",
    idea: "A CDN keeps copies of static files, such as images, CSS and videos, in many cities. Your phone downloads from the nearest copy instead of from one faraway server, so pages load faster and your servers get less traffic.",
    x0: ["What does a CDN mostly serve?", ["Static files like images and scripts", "Passwords", "Database writes", "Emails"], 0, "CDNs cache content that does not change per user."],
    points: ["Closer copy means lower latency.", "Your own server handles far fewer requests.", "CloudFront is the AWS CDN.", "Set cache headers so files can be reused."],
    x: ["A user in Chennai loads your site hosted only in the US. What helps most?", ["A CDN with a copy near Chennai", "A bigger font", "More comments", "Fewer colours"], 0, "Distance adds delay. A nearby copy removes most of it."],
    tip: "Put every image and script behind a CDN. It is one of the cheapest speed-ups there is."
  },
  "sd-3-1": {
    ask: "How do I protect a system from too many requests?",
    idea: 'Three tools keep a system alive under a rush. Rate limiting says no to anyone asking too often. Load shedding says "busy, try again" instead of accepting work that cannot be done. A waiting room lets people in a few at a time.',
    like: ["Like a concert gate", "Letting everyone in at once causes a crush. Letting in a few at a time keeps everyone safe."],
    x0: ['Why is saying "busy, try again" better than accepting every request?', ["The server does not run out of memory and crash", "It is more polite", "It saves electricity", "It is faster to code"], 0, "Waiting requests use memory. Too many crash the server for everyone."],
    points: ["Rate limit per user or device.", "Shed load when the line is too long.", "A waiting room adds no capacity but prevents a crush.", "A human check stops bots taking all the slots."],
    x: ["Slots for a hospital booking open at 4 PM and bots grab them. What helps?", ["Rate limits per device and a human check", "A bigger logo", "More colours", "Delete the page"], 0, "Fairness needs limits per person and a check that the requester is human."],
    tip: "The Hospital Slots and Results Day labs both depend on this lesson."
  },
  "sd-3-2": {
    ask: "How do two people not book the same seat?",
    idea: "When two buyers click the last berth at the same moment, a careless system sells it twice. A transaction with a lock makes the system check and book in one safe step, so only one wins.",
    x0: ["Two people book the same berth at the same instant. What goes wrong without a lock?", ["It can be sold twice", "Nothing", "The page turns blue", "The price doubles"], 0, 'Both read "available" before either saves. Both then book it.'],
    points: ["Check and update in one transaction.", "Lock the row, or use a unique constraint.", 'The loser gets a clear "sorry, taken".', "Test with two people clicking at once."],
    x: ["Which technique stops a double booking?", ["A unique constraint on (train, berth)", "A bigger server", "A redder button", "A longer page"], 0, "The database itself refuses the second booking. It cannot be bypassed by timing."],
    tip: 'In the Tatkal lab, watch the "seats sold twice" counter. Your goal is zero.'
  },
  "sd-3-3": {
    ask: "What if a payment request is sent twice?",
    idea: "Networks fail, so apps retry. But retrying a payment can charge twice. The cure is idempotency: give each request a unique key, and if the same key arrives again, return the first result instead of doing it again.",
    like: ["Like a lift button", "Pressing it five times does not call five lifts. Once is enough, the rest are ignored."],
    x0: ["What does idempotent mean?", ["Doing it twice has the same result as once", "Very fast", "Encrypted", "Cached"], 0, "Repeating an idempotent operation is safe."],
    points: ["Send an idempotency key with each payment.", "Store the key and the result.", "Time out calls to slow banks, then check status.", "Never retry blindly."],
    x: ["The bank is slow and the student taps Pay again. What protects them?", ["An idempotency key so it is charged once", "Hiding the button forever", "Charging twice to be safe", "Nothing is needed"], 0, "The same key means the second tap returns the first result without a second charge."],
    tip: "Any action that moves money, sends a message or books a seat needs idempotency."
  },
  "sd-3-4": {
    ask: "What is consistency, and what is CAP?",
    idea: "When data is copied across machines, a network break forces a choice. CAP says you can keep it Consistent (everyone sees the same data) or Available (always answer), but during a partition not both. Banks lean to consistent. Social feeds lean to available.",
    x0: ["A social feed shows a like a few seconds late. Which was chosen?", ["Availability, with eventual consistency", "Strong consistency", "Neither", "Encryption"], 0, "The feed stays up and catches up shortly. That is eventual consistency."],
    points: ["Strong consistency: every read sees the latest write.", "Eventual consistency: reads catch up soon.", "Partitions (network splits) will happen.", "Pick per feature: payments strong, likes eventual."],
    x: ["Which feature needs STRONG consistency?", ["Account balance", "Like count", "Profile photo cache", "Trending list"], 0, "A wrong balance causes real harm. A late like does not."],
    tip: "Do not pick one rule for the whole app. Choose the right level feature by feature."
  },
  "sd-4-1": {
    ask: "How do I estimate the size of a system?",
    idea: "Before designing, do rough maths. Rough is fine: you want the order of magnitude. Users, requests per second, data size and storage tell you whether one server is enough or you need many.",
    x0: ["1 lakh students open results over 10 minutes (600 seconds). About how many requests per second?", ["About 170", "About 17", "About 17,000", "About 1.7 lakh"], 0, "100,000 divided by 600 is about 167 requests per second."],
    points: ["Requests per second = total requests / seconds.", "Peak is often 3 to 10 times the average.", "Storage = items \xD7 size \xD7 days kept.", "Round numbers. 86,400 seconds is about 1 lakh per day."],
    x: ["A photo is 2 MB and 1,000 are uploaded a day. About how much storage per month?", ["About 60 GB", "About 6 MB", "About 6 TB", "About 600 KB"], 0, "1,000 \xD7 2 MB = 2 GB a day. \xD7 30 is about 60 GB."],
    tip: "Write your numbers down before you choose any technology. The maths often decides for you."
  },
  "sd-4-2": {
    ask: "How would I design a URL shortener?",
    idea: "A short link service stores a short code and the long address, and redirects when someone opens the code. It is read-heavy: far more clicks than new links. That points to a cache and an index.",
    x0: ["A shortener gets 1,000 clicks for every new link. What kind of load is this?", ["Read-heavy", "Write-heavy", "Balanced", "None"], 0, "Lookups dominate, so optimise reads first."],
    points: ["Store: code \u2192 long URL, indexed by code.", "Generate codes that cannot collide.", "Cache hot codes in Redis.", "Redirect with HTTP 301 or 302.", "Add replicas if reads grow further."],
    x: ["Which design step fits read-heavy traffic best?", ["A cache in front of the database", "Sharding by letter", "Removing the index", "Writing to disk slower"], 0, "Most clicks repeat popular links, so a cache removes most database reads."],
    tip: "State the shape first: read-heavy or write-heavy. It chooses half of your design."
  },
  "sd-4-3": {
    ask: "How do all these pieces fit in one real design?",
    idea: "Take Results Day: a rush of lakhs at 10 AM. Limit the line so servers stay up, make logins cheap, index the lookup, and pre-load results into a cache before the rush. Each choice answers one specific failure.",
    x0: ["At 10 AM servers crash from memory. Which choice answers that first?", ["Turn extra requests away", "Add a cache", "Index the table", "Change the logo"], 0, "Keep the system alive first by limiting the line. Then make it fast."],
    points: ["Survive: shed load, add a waiting room.", "Go faster: index, cache, pre-load.", "Spread out: add servers behind a load balancer.", "Mind the budget: every part costs per hour."],
    x: ["After the site is stable, requests are still slow. What is next?", ["Find the slowest step and fix it", "Add random servers", "Disable logging", "Shut down"], 0, "Measure, find the slowest step, fix that. Do not guess."],
    tip: "Open the Results Day lab now. Every choice there is something you just learned."
  },
  "sd-4-4": { ask: "Ready for the design quiz?", idea: "Four questions that mix everything. Pass mark is 60%.", tip: "Think: what is the shape of the load, and what fails first?" }
};
var designLessons = buildAll(lessons);

// src/data/linux-lessons.ts
var lessons2 = {
  // ---------- 1 · Hello, shell ----------
  "lx-1-1": {
    x: ["What is the shell?", ["The window you type in", "The program that reads and runs your commands", "A kind of file", "The keyboard"], 1, "The terminal is the window. The shell inside it reads your commands and runs them."],
    ask: "What are Linux and the shell?",
    idea: "Linux is an operating system, like Windows or Android. It runs most of the internet: nearly every website, app server and cloud machine. The shell is the program where you control it by typing.",
    like: ["Like ordering by text", "Clicking is like pointing at a menu. Typing is like telling the waiter exactly what you want. It takes a minute to learn, then it is faster and you can repeat it any time."],
    points: ["Linux runs servers, phones, routers and the cloud.", "The terminal is the window. The shell is the program inside it.", "You type a command, press Enter, and it runs."],
    tip: "The most common shell is called bash. You will see that name a lot."
  },
  "lx-1-2": {
    x: ["Which command shows the folder you are in?", ["ls", "pwd", "mkdir", "cd"], 1, "pwd means print working directory: where you are right now."],
    ask: "Can I type my first commands?",
    idea: "Three commands tell you everything you need at the start: where you are, what is here, and how to make something new.",
    cmds: [
      ["pwd", 'Print where you are, like "you are here" on a map.'],
      ["ls", "List what is in this folder."],
      ["mkdir projects", "Make a new folder called projects."]
    ],
    points: ["Commands are lowercase.", "Put one space between the command and its name.", "Nothing happens until you press Enter."],
    tip: "Use the help command any time to see what is available in the practice terminal."
  },
  "lx-1-3": {
    x: ["In student@uptime:~$, what does ~ mean?", ["Your home folder", "The root folder", "An error", "The admin"], 0, "~ is a short way to write your home folder."],
    ask: "What is all that text before my cursor?",
    idea: 'The prompt tells you who you are, which computer you are on and which folder you are in. It is the shell saying "ready when you are".',
    cmds: [["student@uptime:~$", "user student, on the computer uptime, in the home folder (~). The $ means ready for a command."]],
    points: ["student is your user name.", "uptime is the computer name.", "~ is a short way to write your home folder."],
    tip: "If the prompt ends with # instead of $, you are the all-powerful admin. Be careful."
  },
  "lx-1-4": {
    x: ["You typed half a file name. What finishes it for you?", ["Tab", "Enter", "Ctrl+C", "Escape"], 0, "Tab autocompletes names. Press it twice to see all the options."],
    ask: "How do I get unstuck without leaving the terminal?",
    idea: "Good engineers do not memorise everything. They use three tricks: Tab to finish names, the up arrow to bring back old commands, and help pages when they forget.",
    like: ["Like autocomplete on your phone", "Type the first letters of a file name, press Tab, and the shell finishes it. It also prevents typos."],
    cmds: [
      ["Tab", "Finish a name. Press it twice to see every option."],
      ["\u2191 and \u2193", "Walk back through commands you already typed."],
      ["history", "Show a numbered list of your recent commands."],
      ["ls --help", "Most commands explain themselves with --help."],
      ["man ls", "Open the full manual. Press q to leave."],
      ["Ctrl+C", "Stop whatever is running right now."]
    ],
    tip: "Stuck in a screen you cannot leave? Try q, then Ctrl+C."
  },
  // ---------- 2 · Making things ----------
  "lx-2-1": {
    x: ["What does touch notes.txt do if notes.txt does not exist?", ["Deletes it", "Creates an empty file", "Opens an editor", "Shows an error"], 1, "touch creates a new, empty file."],
    ask: "How do I make a file?",
    idea: "touch creates a new, empty file. It is the quickest way to make a file from the terminal.",
    cmds: [
      ["touch notes.txt", "Make an empty file called notes.txt."],
      ["touch a.txt b.txt c.txt", "Make three files at once."],
      ["ls", "Check that they are there."]
    ],
    points: ["A file name can have letters, numbers, dots and dashes.", "Avoid spaces in names. Use notes-2026.txt.", "Running touch on a file that exists does no harm."],
    tip: "File names are case-sensitive. Notes.txt and notes.txt are two different files."
  },
  "lx-2-2": {
    ask: "What can ls show me?",
    idea: "ls lists what is inside a folder. Add a flag after it, such as -l, to get more detail.",
    cmds: [
      ["ls", "The names of files and folders."],
      ["ls -l", "The long list: permissions, owner, size and date."],
      ["ls -a", "Include hidden files, the ones that start with a dot."],
      ["ls -lh", "Long list with sizes you can read, like 4K or 2M."]
    ],
    points: ["Flags start with a dash and change what a command does.", "You can combine them: ls -la.", "Folders usually show with a / at the end."],
    tip: "When you are not sure where you are, run pwd then ls. It fixes most confusion."
  },
  "lx-2-3": {
    x: ["Which command makes the folders src and docs in one go?", ["mkdir src docs", "touch src docs", "cd src docs", "ls src docs"], 0, "mkdir accepts several names at once."],
    ask: "Can I build a real project folder?",
    idea: "Real projects have a tidy structure. You can build one with a few commands in under a minute.",
    cmds: [
      ["mkdir myapp", "Make the main folder."],
      ["cd myapp", "Step inside it."],
      ["mkdir src docs", "Make two folders with one command."],
      ["touch README.md", "Add the README, the first file everyone reads."]
    ],
    points: ["Name folders for what is inside them.", "Put code in src, notes in docs.", "Every project should have a README."],
    tip: "mkdir -p a/b/c creates a whole chain of folders in one go."
  },
  "lx-2-4": {
    x: ['You run echo "hi" > file.txt twice. What does file.txt contain?', ["hi twice", "hi once, the file was replaced", "Nothing", "An error"], 1, "A single > overwrites the file. Use >> to add to the end."],
    ask: "How do I put text in a file and read it back?",
    idea: "echo prints text. With > it writes that text into a file instead. cat then shows you the file.",
    cmds: [
      ['echo "Hello Linux"', "Print the words on screen."],
      ['echo "Hello Linux" > hello.txt', "Write them into hello.txt. This replaces what was there."],
      ['echo "Second line" >> hello.txt', "Add a line to the end without erasing the file."],
      ["cat hello.txt", "Show the whole file."]
    ],
    points: ["One > replaces the file.", "Two >> adds to the end.", "cat is short for concatenate, but you will use it to read."],
    tip: "Be careful with a single >. It overwrites without asking."
  },
  // ---------- 3 · Moving around ----------
  "lx-3-1": {
    x: ["You are in /home/student/projects. Which command goes up to /home/student?", ["cd ..", "cd ~~", "cd up", "cd /"], 0, "Two dots mean the folder above."],
    ask: "How do I move between folders?",
    idea: "cd means change directory. Directory is the Linux word for folder. It is how you walk around the computer.",
    cmds: [
      ["cd projects", "Go into the projects folder."],
      ["cd ..", 'Go up one level. The two dots mean "the folder above".'],
      ["cd ~", "Go straight home from anywhere."],
      ["cd -", "Jump back to where you just were."]
    ],
    tip: "Lost? cd ~ always takes you home."
  },
  "lx-3-2": {
    x: ["Which is an ABSOLUTE path?", ["/home/student/docs", "docs/notes", "../docs", "./notes"], 0, "Absolute paths start at the root, /. They work from anywhere."],
    ask: "What is the difference between absolute and relative paths?",
    idea: "A path is the address of a file. An absolute path starts at the very top, /, and works from anywhere. A relative path starts from where you are now.",
    like: ["Like giving directions", 'Absolute: "123 Main Street, Chennai". Relative: "two doors down on the left". The second only makes sense if you know where I am standing.'],
    cmds: [
      ["cd /home/student/projects", "Absolute: always lands in the same place."],
      ["cd projects", "Relative: depends on the folder you are in."],
      ["cd ../docs", "Relative: up one level, then into docs."]
    ],
    points: ["/ is the root, the top of everything.", ". means here and .. means one level up.", "~ is your home folder."],
    tip: "In scripts, absolute paths are safer. At the keyboard, relative paths are quicker."
  },
  "lx-3-3": {
    x: ["What does mkdir -p a/b/c do?", ["Creates a, b and c as a chain of folders", "Creates only c", "Prints a/b/c", "Deletes a/b/c"], 0, "-p creates every missing folder along the path."],
    ask: "Can I try a deeper folder tree?",
    idea: "Practise building and walking a nested path. You will use this every day.",
    cmds: [
      ["mkdir -p school/2026/maths", "Make all three folders at once."],
      ["cd school/2026/maths", "Walk down in one command."],
      ["pwd", "Confirm the full path."]
    ],
    tip: "From deep inside, cd ../../.. climbs three levels in one go.",
    secret: "From inside maths, get back home using only cd .. commands."
  },
  "lx-3-4": {
    x: ["Where would you look first for a program's logs?", ["/var/log", "/tmp", "/bin", "/home/student/Music"], 0, "/var/log is where Linux systems keep logs."],
    ask: "What are all those folders at the top of Linux?",
    idea: "Every Linux machine has the same map. Once you know it, any server feels familiar.",
    cmds: [
      ["/home", "Where users keep their own files. Yours is /home/student."],
      ["/etc", "Settings for the system and for programs."],
      ["/var/log", "Logs: what happened and when. The first place to look when something breaks."],
      ["/tmp", "A scratch area. Safe to use, may be cleared on restart."],
      ["/bin and /usr/bin", "The programs that run your commands."]
    ],
    points: ["Everything starts at /, the root.", "Settings live in /etc, logs in /var/log.", "Linux has no C: or D: drives. It is one tree."],
    tip: "Try ls /etc to peek at the settings of your own machine. Looking is safe."
  },
  // ---------- 4 · Copy, move, delete ----------
  "lx-4-1": {
    x: ["Why does ls not show .bashrc?", ["It is deleted", "Files starting with a dot are hidden", "It is empty", "ls only shows folders"], 1, "A leading dot hides a file. ls -a shows it."],
    ask: "Why can I not see some files?",
    idea: "Files whose names start with a dot are hidden. Programs use them for settings. ls hides them until you ask.",
    cmds: [
      ["ls -a", "Show hidden files too."],
      [".bashrc", "A hidden file of settings for your shell."]
    ],
    points: ["A leading dot means hidden.", "Hidden does not mean secret. Anyone can see it with -a.", "You will meet .gitignore and .env later."],
    tip: '. and .. also show up in ls -a. They mean "here" and "the folder above".'
  },
  "lx-4-2": {
    x: ["What does mv old.txt new.txt do?", ["Copies the file", "Renames it", "Deletes it", "Opens it"], 1, "Renaming is moving a file to a new name."],
    ask: "How do I copy and move files?",
    idea: "cp makes a copy. mv moves a file, and also renames it, because renaming is just moving to a new name.",
    cmds: [
      ["cp notes.txt backup.txt", "Copy notes.txt to a new file called backup.txt."],
      ["cp -r project project-old", "Copy a whole folder. -r means recursive: everything inside."],
      ["mv notes.txt docs/", "Move the file into the docs folder."],
      ["mv old.txt new.txt", "Rename old.txt to new.txt."]
    ],
    points: ["cp leaves the original. mv does not.", "Folders need -r with cp.", "The first name is the source, the second is the destination."],
    tip: "If the destination already exists, cp and mv will overwrite it. Check with ls first."
  },
  "lx-4-3": {
    x: ["Which is the safest way to delete a file?", ["rm -rf /", "rm -i file.txt", "rm *", "delete file.txt"], 1, "-i asks before deleting each file. Deleted files do not go to a bin."],
    ask: "How do I delete things without regret?",
    idea: "rm removes files for good. There is no recycle bin in the terminal, so slow down and look first.",
    cmds: [
      ["rm old.txt", "Delete one file."],
      ["rm -i old.txt", 'Ask "are you sure?" before deleting.'],
      ["rmdir empty-folder", "Delete a folder only if it is empty."],
      ["rm -r folder", "Delete a folder and everything in it. Handle with care."]
    ],
    points: ["Deleted means gone.", "Run ls first so you know what you are deleting.", "Never run rm -rf / or anything with a lonely /."],
    tip: "Not sure? Use rm -i. The extra second can save a whole afternoon."
  },
  "lx-4-4": {
    x: ["What does ls *.txt list?", ["Every file ending in .txt", "Only a file named *.txt", "Every file", "Only folders"], 0, "* matches any characters, so *.txt matches every name ending in .txt."],
    ask: "Can I act on many files at once?",
    idea: "Wildcards are shortcuts that match many names. The shell expands them before the command runs.",
    cmds: [
      ["ls *.txt", "* means anything. This lists every file ending in .txt."],
      ["ls report?.pdf", "? means exactly one character. Matches report1.pdf but not report10.pdf."],
      ["cp *.jpg photos/", "Copy every jpg into photos."],
      ["rm *.tmp", "Delete every .tmp file. Check with ls *.tmp first."]
    ],
    points: ["* matches any number of characters.", "? matches exactly one.", "Always preview with ls before a wildcard rm."],
    tip: "echo *.txt shows you what a wildcard will match, with no risk."
  },
  // ---------- 5 · Finding things ----------
  "lx-5-1": {
    x: ['Which finds lines containing "error" in app.log?', ["grep error app.log", "find error app.log", "cat error", "head app.log"], 0, "grep searches inside files and prints matching lines."],
    ask: "How do I search inside files?",
    idea: "grep reads text and shows only the lines that match your word. It is the fastest way to find one error in a huge log.",
    like: ["Like Ctrl+F for the terminal", "You give it a word and a file. It prints every line that has the word."],
    cmds: [
      ["grep error app.log", 'Show every line containing "error".'],
      ["grep -i error app.log", "Ignore capital letters."],
      ["grep -n error app.log", "Show line numbers too."],
      ['grep -r "TODO" .', "Search every file in this folder and below."],
      ["grep -v debug app.log", "Show lines that do NOT match."]
    ],
    tip: 'Put quotes around phrases with spaces: grep "not found" app.log'
  },
  "lx-5-2": {
    x: ["Which finds a file called notes.txt somewhere below this folder?", ['find . -name "notes.txt"', "grep notes.txt", "ls -z", "tail notes.txt"], 0, "find walks through folders looking for files by name, type, size or age."],
    ask: "How do I find a file when I forgot where it is?",
    idea: "find walks through folders and lists files that match your rules: name, type, size or age.",
    cmds: [
      ['find . -name "notes.txt"', "Look from here downwards for that exact name."],
      ['find . -name "*.log"', "Find every log file."],
      ["find . -type d", "Only folders. -type f is only files."],
      ["find . -size +10M", "Files bigger than 10 megabytes."],
      ["find . -mtime -1", "Changed in the last day."]
    ],
    points: ["The first thing after find is where to start. A dot means here.", "Put wildcard patterns in quotes.", "grep searches inside files. find searches for files."],
    tip: 'Not allowed somewhere? You will see "Permission denied" lines. They are noise, not a failure.'
  },
  "lx-5-3": {
    x: ["How do you watch a log as new lines arrive?", ["tail -f app.log", "head -f app.log", "cat app.log", "less app.log"], 0, "tail -f follows the end of the file. Ctrl+C stops it."],
    ask: "What if a file is huge?",
    idea: "Never open a giant log all at once. Look at the start, the end, or follow it live.",
    cmds: [
      ["head app.log", "First ten lines."],
      ["tail app.log", "Last ten lines. The newest news is at the bottom."],
      ["tail -n 50 app.log", "Last fifty lines."],
      ["tail -f app.log", "Keep watching. New lines appear as they are written. Ctrl+C to stop."],
      ["less app.log", "Scroll a long file page by page. Press q to quit."]
    ],
    tip: "During an outage, tail -f the error log while you reproduce the problem."
  },
  "lx-5-4": {
    ask: "Ready to test what I know about searching?",
    idea: "A quick quiz on grep, find, head and tail. Pass mark is 60%.",
    tip: "Read each question slowly. The answers are in the last three lessons."
  },
  // ---------- 6 · Pipes and power ----------
  "lx-6-1": {
    x: ["What does ls | wc -l tell you?", ["How many files are in the folder", "The size of the disk", "Your user name", "Nothing"], 0, "ls lists, the pipe passes the list on, and wc -l counts the lines."],
    ask: "What does the pipe do?",
    idea: "The pipe | sends the output of one command into the next. Small tools, chained, can answer big questions.",
    like: ["Like a kitchen line", "One person chops, the next cooks, the next plates. Each does one job. The pipe is the counter they pass things across."],
    cmds: [
      ["ls | wc -l", "Count the files in this folder."],
      ["cat app.log | grep error", "Read the log, keep only the errors."],
      ["ls -l | less", "Page through a long listing."]
    ],
    points: ["Read a pipe from left to right.", "Each command only does one small job.", "You can chain as many as you like."],
    tip: "Build pipes one step at a time. Run the first part, check it, then add the next."
  },
  "lx-6-2": {
    x: ["Which adds a line to the END of log.txt without erasing it?", ["echo hi >> log.txt", "echo hi > log.txt", "echo hi | log.txt", "echo hi < log.txt"], 0, ">> appends. A single > overwrites."],
    ask: "How do I save output to a file?",
    idea: "Redirects send what a command prints into a file instead of the screen.",
    cmds: [
      ["ls > files.txt", "Save the listing. This replaces files.txt."],
      ["date >> log.txt", "Add today's date to the end of log.txt."],
      ["grep error app.log > errors.txt", "Keep only the errors in their own file."],
      ["command 2> errors.txt", "Save only the error messages. 2 means the error stream."]
    ],
    tip: "> replaces. >> adds. If you only remember one thing, remember that."
  },
  "lx-6-4": {
    x: ["Why do you sort before uniq?", ["uniq only removes repeats that sit next to each other", "sort makes it faster", "uniq needs capital letters", "It is optional decoration"], 0, "uniq compares neighbouring lines, so sorting puts the repeats together first."],
    ask: "What tools help me shape text?",
    idea: "Four small commands do most of the work in a pipe: sort orders lines, uniq removes repeats, wc counts, and cut picks columns.",
    cmds: [
      ["sort names.txt", "Alphabetical order. sort -n sorts numbers properly."],
      ["sort names.txt | uniq", "Remove repeated lines. uniq only removes repeats that sit next to each other, so sort first."],
      ["uniq -c", "Count how many times each line appears."],
      ["wc -l notes.txt", "Count lines. -w counts words."],
      ["cut -d, -f2 marks.csv", "Take the second column of a comma separated file."]
    ],
    points: ["sort | uniq -c | sort -nr ranks things by how common they are.", "wc -l is the quickest counter.", "cut works on columns, grep on lines."],
    tip: "Top five most common errors: grep error app.log | sort | uniq -c | sort -nr | head -5"
  },
  "lx-6-3": { ask: "Time for the pipes quiz.", idea: "Three questions on pipes and redirects.", tip: "Read pipes from left to right." },
  // ---------- 7 · Who can do what ----------
  "lx-7-1": {
    x: ["In -rw-r--r--, who can write to the file?", ["Only the owner", "Everyone", "The group only", "Nobody"], 0, "The first rw- is the owner. The group and others only have r--."],
    ask: 'Why does it say "Permission denied"?',
    idea: "Every file has an owner and rules for who can read it, change it or run it. Linux checks these rules every single time.",
    cmds: [
      ["ls -l notes.txt", "Shows something like -rw-r--r-- 1 student student 12 notes.txt"],
      ["-rw-r--r--", "First dash: a file. Then owner rw-, group r--, others r--."],
      ["whoami", "Shows which user you are."],
      ["sudo command", "Run one command as the admin. Use it only when you know why."]
    ],
    points: ["r is read, w is write, x is execute.", "Three groups: the owner, the group, everyone else.", "A folder needs x to be entered."],
    tip: "Permission denied is not a bug. It is Linux protecting something. Find out why before using sudo."
  },
  "lx-7-2": {
    x: ["What does chmod +x deploy.sh do?", ["Lets the file be run as a program", "Deletes it", "Hides it", "Copies it"], 0, "The x permission means execute. A script needs it before ./deploy.sh works."],
    ask: "How do I change permissions or make a script run?",
    idea: "chmod changes the rules. The two ways to write it are letters (+x) and numbers (755).",
    cmds: [
      ["chmod +x deploy.sh", "Let everyone run the file."],
      ["./deploy.sh", 'Run it. The ./ says "the one in this folder".'],
      ["chmod 600 secrets.txt", "Only you can read and write."],
      ["chmod 755 deploy.sh", "Owner can do everything, others can read and run."]
    ],
    points: ["Each number is r=4 plus w=2 plus x=1.", "7 means rwx, 5 means r-x, 4 means r--.", "A file needs x before ./file will work."],
    tip: "Never use chmod 777. It lets anyone change the file.",
    secret: "Work out what chmod 640 means, digit by digit."
  },
  "lx-7-3": { ask: "Ready for the permissions quiz?", idea: "Four questions on owners, permissions and chmod.", tip: "Remember r=4, w=2, x=1." },
  // ---------- 8 · Processes and the system ----------
  "lx-8-1": {
    x: ["Which command shows a live, updating list of busy processes?", ["top", "ls", "pwd", "echo"], 0, "top refreshes every few seconds. Press q to leave."],
    ask: "What is running on my computer right now?",
    idea: "Every running program is a process, and each has a number called a PID. You can list them and see which ones are using the most.",
    like: ["Like the staff in a restaurant", "Each person has a badge number and a job. ps is the staff list. top is the manager watching who is busiest."],
    cmds: [
      ["ps aux", "List every process with its owner, PID and memory use."],
      ["ps aux | grep nginx", "Is nginx running?"],
      ["top", "A live view, updating every few seconds. Press q to leave."]
    ],
    points: ["A process is a running program.", "PID is its ID number.", "top shows who is using the CPU and memory."],
    tip: "When a server is slow, top is often the first command a professional types."
  },
  "lx-8-2": {
    x: ["What does a & at the end of a command do?", ["Runs it in the background", "Deletes it", "Runs it twice", "Runs it as admin"], 0, "The shell starts the command and gives you the prompt back at once."],
    ask: "How do I stop or hide a running program?",
    idea: "You can stop a program politely, force it, or run it in the background so you can keep typing.",
    cmds: [
      ["Ctrl+C", "Stop the program running in front of you."],
      ["sleep 100 &", "The & runs it in the background and gives you the prompt back."],
      ["jobs", "List what you have running in the background."],
      ["kill 1234", "Ask process 1234 to stop nicely."],
      ["kill -9 1234", "Force it to stop. Use when the polite way fails."]
    ],
    points: ["Try Ctrl+C first, then kill, then kill -9.", "Find the PID with ps aux | grep name.", "Only kill things you recognise."],
    tip: "kill -9 gives the program no chance to save its work. It is the last resort."
  },
  "lx-8-3": {
    x: ["Which command shows how full your disks are?", ["df -h", "free -h", "ps aux", "uptime"], 0, "df shows disk space. free shows memory."],
    ask: "How do I check disk space and memory?",
    idea: "Two common outages are a full disk and no memory left. These commands answer both in seconds.",
    cmds: [
      ["df -h", "How full each disk is. -h means human readable sizes."],
      ["du -sh *", "How big each item in this folder is."],
      ["free -h", "Used and free memory."],
      ["uptime", "How long the machine has been on and how busy it is."],
      ["uname -a", "Which Linux this is."]
    ],
    points: ["Use% near 100 on df -h is a problem.", "du finds what is eating the space.", "free shows memory, not disk."],
    tip: "Disk full? Find the culprit with du -sh /var/log/* | sort -h"
  },
  "lx-8-4": { ask: "Ready for the system quiz?", idea: "Four questions on processes, disk and memory.", tip: "Think of PIDs as badge numbers." },
  // ---------- 9 · Software and the network ----------
  "lx-9-1": {
    x: ["Which command installs software on Ubuntu?", ["sudo apt install htop", "install htop", "curl htop", "get htop"], 0, "apt is the package manager and installing needs admin rights."],
    ask: "How do I install software on Linux?",
    idea: "Instead of downloading installers from websites, Linux uses a package manager: a trusted app store you drive by typing. On Ubuntu and Debian it is called apt.",
    cmds: [
      ["sudo apt update", "Refresh the list of available software."],
      ["sudo apt install htop", "Install a program called htop."],
      ["apt search nginx", "Search for software."],
      ["sudo apt remove htop", "Uninstall it."]
    ],
    points: ["sudo means run as admin. Installing needs it.", "Always run apt update first.", "Packages come from repositories your system trusts."],
    tip: "Other families use other names: dnf on Fedora, pacman on Arch, but the idea is the same."
  },
  "lx-9-2": {
    x: ["What does curl -I https://example.com show?", ["Only the response headers and status", "The whole page", "Your IP", "Nothing"], 0, "-I asks for headers only, a quick way to check a status code."],
    ask: "How do I check if a website or server is reachable?",
    idea: 'Two commands cover most of what you need. ping asks "are you there?". curl asks a web server for a page, just like a browser.',
    cmds: [
      ["ping -c 3 google.com", "Send three tiny messages and time the reply."],
      ["curl https://example.com", "Download the page and print it."],
      ["curl -I https://example.com", "Show only the response headers, including the status code."],
      ["curl -o page.html https://example.com", "Save the page to a file."]
    ],
    points: ["200 means OK, 404 means not found, 500 means the server broke.", "ping tests the connection.", "curl tests the web service."],
    tip: "A website that does not load might be a DNS problem. ping the IP address to find out."
  },
  "lx-9-3": {
    x: ["After ssh student@server, where do your commands run?", ["On the remote server", "On your own computer", "Nowhere", "On both"], 0, "ssh gives you a shell on the remote machine."],
    ask: "How do I control another computer from mine?",
    idea: "ssh opens a terminal on a remote machine. It is how engineers manage servers all over the world. scp copies files across.",
    like: ["Like a remote control", "You sit here. The commands run there. What you see is that computer's terminal."],
    cmds: [
      ["ssh student@192.168.1.20", "Log in to a machine. The part before @ is the user."],
      ["exit", "Come back to your own computer."],
      ["scp report.pdf student@192.168.1.20:/tmp/", "Copy a file to the other machine."],
      ["ssh-keygen", "Make a key pair so you can log in without typing a password."]
    ],
    points: ["ssh gives you a shell on another machine.", "Keys are safer than passwords.", "Never share your private key, the file without .pub."],
    tip: "Always check the prompt. It tells you which machine you are about to run a command on."
  },
  "lx-9-4": { ask: "Ready for the network quiz?", idea: "Four questions on apt, curl and ssh.", tip: "Think of ssh as a remote control." },
  // ---------- 10 · Scripts and automation ----------
  "lx-10-1": {
    x: ["How do you read a variable named name?", ["$name", "name", "&name", "#name"], 0, 'Set it as name="Asha", read it as $name.'],
    ask: "What are variables and the environment?",
    idea: "A variable stores a value under a name so you can reuse it. Some variables belong to the system, like where to look for programs.",
    cmds: [
      ['name="Asha"', "Make a variable. No spaces around the equals sign."],
      ['echo "Hello, $name"', "Use it with a dollar sign."],
      ["echo $HOME", "A built-in variable with your home folder."],
      ["echo $PATH", "The folders the shell searches when you type a command."],
      ["export MODE=test", "Make a variable available to programs you start."]
    ],
    points: ["No spaces around = when you set a variable.", "$name reads it.", "PATH is why typing ls works from anywhere."],
    tip: "Programs read settings from environment variables, so you will meet them again in cloud work."
  },
  "lx-10-2": {
    x: ["What does #!/bin/bash on the first line do?", ["Tells the system which program should run the script", "Is a comment only", "Deletes the file", "Makes it faster"], 0, "The shebang names the interpreter for the script."],
    ask: "How do I write my first script?",
    idea: "A script is a text file full of commands. Run it, and the commands run one after the other. It is how you automate anything you do twice.",
    cmds: [
      ["touch hello.sh", "Make the file."],
      ["#!/bin/bash", "The first line of a script. It says which shell should run it."],
      ['echo "Hello from my script"', "Then add your commands, one per line."],
      ["chmod +x hello.sh", "Let the file run."],
      ["./hello.sh", "Run it."]
    ],
    points: ["The first line is called a shebang.", "The file needs x permission.", "Start small: three lines is a script."],
    tip: "In the practice terminal you can create the file. Try the rest in the Linux computer lab."
  },
  "lx-10-3": {
    x: ["What does the exit status 0 mean?", ["The command succeeded", "The command failed", "The command is running", "The file is empty"], 0, "0 means success. Any other number means something went wrong."],
    ask: "Can a script make decisions and repeat things?",
    idea: "if chooses between actions. for repeats an action. Together they turn a list of commands into a program.",
    cmds: [
      ['if [ -f notes.txt ]; then echo "found"; fi', 'Only say "found" if notes.txt exists.'],
      ['for f in *.txt; do echo "$f"; done', "Do something for every .txt file."],
      ['for i in 1 2 3; do echo "Round $i"; done', "Repeat three times."],
      ["$?", "The result of the last command. 0 means it worked."]
    ],
    points: ["Spaces inside [ ] matter.", "Every if ends with fi, every for with done.", "A command that succeeds returns 0."],
    tip: "Add set -e at the top of a script so it stops at the first error instead of carrying on."
  },
  "lx-10-4": {
    x: ["What does 0 2 * * * mean in cron?", ["Every day at 2:00 AM", "Every 2 minutes", "On the 2nd of the month", "Every 2 hours"], 0, "Minute 0, hour 2, every day, every month, every weekday."],
    ask: "How do I run something automatically?",
    idea: "cron runs commands on a schedule, like a backup every night. You write the schedule in a small table called a crontab.",
    cmds: [
      ["crontab -e", "Edit your schedule."],
      ["0 2 * * * /home/student/backup.sh", "Run backup.sh every day at 2:00 AM."],
      ["*/15 * * * * /home/student/check.sh", "Run every 15 minutes."],
      ["crontab -l", "See what is scheduled."]
    ],
    points: ["Five fields: minute, hour, day, month, weekday.", 'A star means "every".', "Always use full paths in cron jobs."],
    tip: "cron runs with very little environment. If a script works by hand but not in cron, check the PATH."
  },
  "lx-10-5": { ask: "Ready for the final quiz?", idea: "Four questions on variables, scripts and cron. Pass it to finish the course.", tip: "You have come a long way. Take your time." }
};
var linuxLessons = buildAll(lessons2);

// src/data/oncall-lessons.ts
var lessons3 = {
  "oc-1-1": {
    ask: "How do I know something is broken?",
    idea: "Three kinds of signals tell you how a system is doing. Metrics are numbers over time. Logs are written events. Alerts are a message that a number crossed a line. Learn which one answers which question.",
    like: ["Like a hospital", "Metrics are the heart monitor, logs are the doctor's notes, alerts are the alarm that wakes the nurse."],
    x0: ["You want to know how many errors happened each minute. What do you look at?", ["Metrics", "The README", "A screenshot", "The calendar"], 0, "Metrics are numbers over time, perfect for rates and trends."],
    points: ["Metrics: how much, how fast, how often.", "Logs: what exactly happened, and to whom.", "Alerts: tell a human when to look.", "Start with metrics to find WHEN, then logs to find WHY."],
    x: ['An alert says "error rate above 5%". What is your next step?', ["Restart everything", "Check the metrics graph, then the logs from that time", "Ignore it until morning", "Delete the logs"], 1, "Confirm with the metric, then use logs from that moment to find the cause."],
    tip: "A good alert says what is wrong, how bad, and where to look first. If it cannot, rewrite it."
  },
  "oc-1-2": {
    ask: "How do I debug without panicking?",
    idea: "Panic makes people change five things at once and lose the trail. Calm debugging is a loop: look, guess, test, repeat. Change one thing at a time.",
    x0: ["Why change only one thing at a time?", ["It is slower", "So you know which change fixed or broke it", "It looks professional", "Rules say so"], 1, "If you change five things, you will never know which one mattered."],
    points: ["1. What changed recently? Deploys cause most outages.", "2. Who is affected: everyone or some users?", "3. Write down your guess before you test it.", "4. Test the cheapest guess first.", "5. Fix, then watch the metrics to confirm."],
    x: ["Errors began at 2:05 PM. A deploy went out at 2:03 PM. What is the best first move?", ["Look at the deploy", "Blame the network", "Buy more servers", "Wait and see"], 0, "A change two minutes before the problem is the strongest clue. Check it first."],
    tip: "Say your hypothesis out loud or type it in the incident chat. It stops you going in circles."
  },
  "oc-1-3": {
    ask: "What should I measure on every service?",
    idea: "Four numbers describe almost any service. Latency is how long a request takes. Traffic is how many arrive. Errors is how many fail. Saturation is how full the system is. Together they are the four golden signals.",
    x0: ['"The server CPU is at 98%." Which signal is that?', ["Latency", "Traffic", "Errors", "Saturation"], 3, "CPU, memory and disk usage are saturation: how close the system is to its limit."],
    points: ["Latency: p95 matters more than the average.", "Traffic: requests per second.", "Errors: share of requests that fail.", "Saturation: CPU, memory, disk, connections."],
    x: ["Latency is fine but errors jumped to 20%. What is the situation?", ["Users get fast failures", "Everything is healthy", "Traffic is zero", "The disk is empty"], 0, "A service can answer quickly and still fail. Always watch errors beside latency."],
    tip: "Look at p95 or p99 latency, not the average. The average hides the slow users."
  },
  "oc-2-1": {
    ask: "What does a 502 mean and how do I fix it?",
    idea: "502 Bad Gateway means the front door, such as a load balancer or nginx, is working but the app behind it is not answering properly. The problem is almost always the app, not the front door.",
    x0: ["Users see 502. Which part is most likely down?", ["The app behind the load balancer", "Their Wi-Fi", "DNS", "The browser"], 0, "502 comes from a gateway that could not get a valid answer from the app behind it."],
    cmds: [
      ["sudo systemctl status myapp", "Is the app running?"],
      ["sudo journalctl -u myapp -n 50", "Why did it stop? Read the last 50 lines."],
      ["curl -I localhost:3000", "Does the app answer on its own port?"],
      ["sudo systemctl restart myapp", "Bring it back, once you know why it died."]
    ],
    points: ["Check the app process first.", "Then its logs, for a crash or out-of-memory kill.", "Restarting hides the cause. Note why it crashed."],
    x: ["You restart the app and the 502 disappears. What should you do next?", ["Close the incident, done", "Find out why it crashed so it does not repeat", "Restart it daily", "Delete the logs"], 1, "A restart is a fix for the moment. The cause is still there until you find it."],
    tip: "curl the app directly, skipping the front door. It tells you in one command which side is broken."
  },
  "oc-2-2": {
    code: true,
    ask: "Why is the page suddenly slow?",
    idea: "When one page crawls, the usual culprit is a database query that reads every row because it has no index. An index lets the database jump straight to the rows it needs, like the index of a book.",
    like: ["Like finding a name in a phone book", "Without an index you read every page. With one you flip straight to the letter."],
    x0: ["A query takes 9 seconds on a table with 5 lakh rows. What is the classic fix?", ["Add an index on the column you search by", "Buy a bigger phone", "Delete the table", "Restart the browser"], 0, "A missing index forces a full scan of every row. Indexing the searched column fixes it."],
    cmds: [
      ["EXPLAIN SELECT * FROM marks WHERE reg_no = 1234;", 'Ask the database how it will run the query. Look for "Seq Scan".'],
      ["CREATE INDEX idx_marks_reg ON marks(reg_no);", "Add the index."]
    ],
    points: ["Slow on one page usually means one slow query.", "EXPLAIN shows if it scans every row.", "Indexes speed up reads but slow down writes a little."],
    x: ["Why not index every column?", ["It uses space and slows down writes", "It is illegal", "Indexes break queries", "The database refuses"], 0, "Each index must be updated on every write and takes storage, so add them where reads need them."],
    tip: "Fix the slowest query first. One index often removes most of the load."
  },
  "oc-2-3": {
    ask: "What happens when the disk or memory fills up?",
    idea: "When the disk is full, programs cannot write: logs stop, databases fail, uploads break. When memory runs out, Linux kills a program to survive, which looks like a random crash. Both are easy to spot if you check.",
    x0: ["A service crashes at random and the log ends mid-line. What might have happened?", ["It ran out of memory and was killed", "The keyboard failed", "DNS expired", "A comment was deleted"], 0, "The kernel's out-of-memory killer ends a program without warning, so logs stop abruptly."],
    cmds: [
      ["df -h", "How full each disk is."],
      ["du -sh /var/log/*", "Which log folders are biggest."],
      ["free -h", "How much memory is used and free."],
      ['dmesg | grep -i "killed process"', "Did the kernel kill something for memory?"]
    ],
    points: ["Disk at 100% breaks writes everywhere.", "Rotate and compress logs so they do not grow forever.", "A memory leak shows as a slow climb on a graph."],
    x: ["df -h shows /var at 100%. What do you check?", ["What is eating space, with du -sh", "The monitor brightness", "The CPU temperature", "The browser cache"], 0, "du -sh finds the biggest folders. Often it is a log that was never rotated."],
    tip: "Alert at 80% disk, not 100%. At 100% you are already down."
  },
  "oc-2-5": {
    ask: "What if the problem started with my own deploy?",
    idea: "Most outages follow a change. When a new release breaks things, the fastest safe fix is to roll back to the last good version first, and find the bug afterwards.",
    x0: ["A deploy caused errors. What is the fastest safe move?", ["Roll back to the last good version", "Debug in production for an hour", "Add more servers", "Wait"], 0, "Rolling back restores service quickly. Investigate calmly afterwards."],
    points: ["Keep the previous version ready to redeploy.", "Roll out changes to a few users first (canary).", "Make rollbacks boring and practised.", "Feature flags let you switch a feature off without a deploy."],
    x: ["Why release to 5% of users first?", ["A bug only hurts a few people and you can stop", "It is cheaper", "It is faster", "Users prefer it"], 0, "A canary limits the damage and gives you real data before everyone is affected."],
    tip: "Never deploy on a Friday evening without a rollback plan. Your weekend will thank you."
  },
  "oc-2-4": { ask: "Ready for the incident quiz?", idea: "Four questions on classic outages. Pass mark is 60%.", tip: "Think what changed, then which signal moved." },
  "oc-3-1": {
    ask: "How do I talk to people during an incident?",
    idea: "During an outage, people want three things: to know it is being handled, what is affected, and when the next update comes. Calm, short updates on a schedule beat long, late ones.",
    x0: ["What should a good incident update include?", ["Who is affected, what you know, and when the next update is", "A joke", "Blame for the engineer", "A long essay"], 0, "Short and factual with a time for the next update keeps everyone calm."],
    points: ["Severity 1: the site is down for everyone. Wake people.", "Severity 2: a big feature is broken. Act now.", "Severity 3: a small issue. Fix in working hours.", "One person leads. Others investigate."],
    x: ["Checkout is broken for all customers. What severity is it?", ["Severity 1", "Severity 3", "No severity", "Cosmetic"], 0, "Customers cannot pay: that is the business stopped. It is the highest severity."],
    tip: "Name an incident lead at the start. Five people shouting is slower than one person deciding."
  },
  "oc-3-2": {
    ask: "What is a blameless postmortem?",
    idea: 'After an incident, the team writes down what happened and how to prevent it. A blameless postmortem asks "how did the system let this happen?", not "who messed up?". People who fear blame hide problems.',
    like: ["Like an air crash investigation", "The goal is never to punish the pilot. It is to find the gap in the process so it cannot happen again."],
    x0: ["In a blameless postmortem, what question do you ask?", ["Who did this?", "How did our system allow this?", "Who should be fired?", "Whose fault is it?"], 1, "Systems fail, not just people. Fixing the system fixes it for everyone."],
    points: ["Timeline: what happened, minute by minute.", "Impact: who was affected and for how long.", "Root cause: the deepest reason, not the first one.", "Actions: owners and dates, so it really improves."],
    x: ['Root cause: "an engineer ran the wrong command". What is a better root cause?', ["No confirmation or guard on dangerous commands", "The engineer was careless", "Mondays", "Bad luck"], 0, "Add a guard so any engineer cannot make that mistake. That prevents repeats."],
    tip: 'Ask "why?" five times. The first answer is rarely the real one.'
  },
  "oc-3-3": { ask: "Ready for the on-call quiz?", idea: "Four questions on signals, response and postmortems. Pass mark is 60%.", tip: "Calm, one change at a time, learn from it." }
};
var oncallLessons = buildAll(lessons3);

// src/data/servers-lessons.ts
var lessons4 = {
  "srv-1-1": {
    ask: "What is a server, really?",
    idea: "A server is just a computer that waits for requests and answers them. The device that asks, like your phone, is the client. Every app you use is a client talking to a server somewhere.",
    like: ["Like a restaurant", "You are the client. The kitchen is the server. You send a request (the order) and get a response (the food). The kitchen never leaves, it just waits for the next order."],
    x0: ["When you open Instagram on your phone, what is your phone?", ["The server", "The client", "The database", "The router"], 1, "Your phone asks for the data, so it is the client. Instagram's computers answer, so they are servers."],
    points: ["A client asks. A server answers.", "One server usually serves thousands of clients at once.", "A server is not special hardware. It is any computer running a program that listens."],
    x: ["A website goes down because the server is switched off. Who is affected?", ["Only the owner", "Every client that tries to reach it", "Only people on the same Wi-Fi", "Nobody, pages are saved on phones"], 1, "Clients cannot get an answer if the server is off, so everyone who visits sees the problem."],
    tip: "When something breaks, ask first: is it the client, the network, or the server? That one question narrows most problems."
  },
  "srv-1-2": {
    ask: "How does my phone find the right server?",
    idea: "Every computer on a network has an IP address, like a phone number. A port picks which program on that computer answers, like an extension. DNS is the phone book that turns names like google.com into IP addresses.",
    like: ["Like posting a letter", "The IP address is the building. The port is the flat number. DNS is looking up a friend's name to find their address."],
    x0: ["What does DNS do?", ["Encrypts your data", "Turns a name into an IP address", "Stores web pages", "Blocks hackers"], 1, "DNS is the internet's phone book. You type a name, it finds the number."],
    cmds: [
      ["nslookup google.com", "Ask DNS for the IP address of a name."],
      ["ping -c 3 8.8.8.8", "Check that a machine at an IP address replies."],
      ["80", "The usual port for plain websites (HTTP)."],
      ["443", "The usual port for secure websites (HTTPS)."],
      ["22", "The usual port for SSH, remote login."]
    ],
    points: ["IP address: which computer.", "Port: which program on it.", "DNS: name to number."],
    x: ["A website opens when you use its IP address but not its name. What is probably broken?", ["The server", "DNS", "The port", "Your battery"], 1, "The server works, since the IP works. The step that turns the name into an IP, DNS, is failing."],
    tip: "Ports below 1024 are well known. Remember 22, 80 and 443 and you can read most firewall rules."
  },
  "srv-1-4": {
    ask: "What actually happens when I open a website?",
    idea: "Seven small steps happen in about a second: your browser looks up the name, connects to the server, agrees on encryption, sends a request, the server builds a reply, sends it back, and your browser draws the page.",
    x0: ["What happens first when you type example.com?", ["The page loads", "DNS looks up the IP address", "The server builds the page", "The browser draws the page"], 1, "Nothing can connect until the browser knows which IP address to call."],
    points: ["1. DNS lookup: name to IP.", "2. Connect to the server on port 443.", "3. HTTPS handshake: agree a secret key.", "4. Send the request: GET /index.html.", "5. The server builds a response.", "6. Send it back with a status code.", "7. The browser draws the page."],
    x: ["A page is slow. Which step could the SERVER be slow at?", ["DNS lookup", "Building the response", "Drawing the page", "Typing the address"], 1, "Building the response (database queries, code) is the server's job. Drawing is the browser's."],
    tip: "Open your browser's developer tools, Network tab. You can see every one of these steps with its timing."
  },
  "srv-1-3": {
    ask: "What do HTTP status codes mean?",
    idea: "Every answer a server gives starts with a three-digit status code. The first digit tells you the story: 2 worked, 3 go somewhere else, 4 your request was wrong, 5 the server broke.",
    x0: ["A status code starts with 5. Who is at fault?", ["The client", "The server", "The user's Wi-Fi", "Nobody"], 1, "5xx means the server failed while handling a valid request."],
    cmds: [
      ["curl -I https://example.com", "Show only the status line and headers."],
      ["200", "OK. It worked."],
      ["301", "Moved permanently. Follow the new address."],
      ["404", "Not found. The server is fine, that page is not there."],
      ["500", "The server crashed while handling your request."],
      ["502", "A gateway got a bad answer from the app behind it."]
    ],
    points: ["2xx: success.", "3xx: redirect.", "4xx: the request was wrong.", "5xx: the server failed."],
    x: ["Users see 404 on a page that should exist. Where do you look first?", ["The server CPU", "The URL and the file it should serve", "The database disk", "The load balancer"], 1, "404 means the server is healthy and just cannot find that path. Check the address and the files."],
    tip: "Memorise the first digits, not every code. 4 is you, 5 is them."
  },
  "srv-2-1": {
    ask: "How do engineers control a computer far away?",
    idea: "SSH opens a secure terminal on another machine. Everything you type runs there. It is how nearly every cloud server is managed.",
    like: ["Like a remote control", "You hold it, the TV is elsewhere. SSH is the remote for a computer."],
    x0: ["After you run ssh student@server, where do your commands run?", ["On your own computer", "On the server", "On both", "Nowhere until you press Enter twice"], 1, "SSH gives you a shell on the remote machine, so commands run there."],
    cmds: [
      ["ssh student@192.168.1.20", "Log in as student on that machine."],
      ["ssh-keygen", "Make a key pair so you do not need a password."],
      ["scp notes.txt student@192.168.1.20:/tmp/", "Copy a file to the server."],
      ["exit", "Close the connection."]
    ],
    points: ["Keys are safer than passwords.", "The private key never leaves your computer.", "Check the prompt to see which machine you are on."],
    x: ["Which file should you NEVER share?", ["id_ed25519.pub", "id_ed25519 (the private key)", "known_hosts", "notes.txt"], 1, "The private key proves who you are. Anyone who has it can log in as you."],
    tip: "Before any dangerous command, glance at the prompt. Running rm on the wrong machine is a classic mistake."
  },
  "srv-2-2": {
    ask: "How do I put a web page on a server?",
    idea: "A web server program such as nginx listens on port 80 or 443, and serves files from a folder when browsers ask for them. Put an index.html in the right folder and you have a website.",
    x0: ["Which program listens for web requests and serves files?", ["A web server like nginx", "A text editor", "A compiler", "A spreadsheet"], 0, "A web server program waits on port 80 or 443 and answers requests."],
    cmds: [
      ["sudo apt install nginx", "Install the web server."],
      ["sudo systemctl start nginx", "Start it."],
      ["curl localhost", "Ask your own server for its page."],
      ["sudo nano /var/www/html/index.html", "Edit the page it serves."],
      ["sudo systemctl reload nginx", "Apply changes to the settings."]
    ],
    points: ["Files live in /var/www/html by default.", "Settings live in /etc/nginx.", "curl localhost is the quickest test."],
    x: ["You edited index.html but the old page still shows. What do you check first?", ["Whether you saved the right file in the folder nginx serves", "Your phone battery", "The DNS provider", "The keyboard layout"], 0, "Most often you edited a different file from the one the server serves."],
    tip: "Test in two steps: curl localhost on the server, then open the public address. That tells you if it is the server or the network."
  },
  "srv-2-3": {
    ask: "How do I find out why a server is misbehaving?",
    idea: "Servers write down what they do in log files, and each running program is a process. Logs tell you what happened. Processes tell you what is running now.",
    x0: ["Where do web server logs usually live?", ["/var/log", "/home/student", "/etc/passwd", "/tmp/notes"], 0, "/var/log is the standard home for logs on Linux."],
    cmds: [
      ["tail -f /var/log/nginx/error.log", "Watch errors arrive live."],
      ['grep " 500 " /var/log/nginx/access.log', "Find every 500 response."],
      ["ps aux | grep nginx", "Is nginx running?"],
      ["sudo systemctl status nginx", "Ask the system for its health report."],
      ['journalctl -u nginx --since "10 min ago"', "Read the last ten minutes of its logs."]
    ],
    points: ["Error log: what went wrong.", "Access log: who asked for what.", "Status shows if it crashed and when."],
    x: ["The site shows 502. Which log is most likely to explain it?", ["The web server error log", "Your browser history", "The calendar", "The /home folder"], 0, "The error log records why the web server could not reach the app behind it."],
    tip: "Reproduce the problem while you watch tail -f. The new log lines are almost always the answer."
  },
  "srv-3-1": {
    ask: "What is HTTPS and why does the padlock matter?",
    idea: "HTTPS is HTTP wrapped in encryption. A certificate proves the site is who it says it is, and the connection is scrambled so nobody in the middle can read it.",
    like: ["Like a sealed, signed letter", "Encryption is the sealed envelope. The certificate is the signature that proves who sent it."],
    x0: ["What does a certificate prove?", ["The site is fast", "The site really is who it claims to be", "The site has no bugs", "The site is free"], 1, "A trusted authority signs the certificate, so browsers know the server is genuine."],
    points: ["HTTPS uses port 443.", "Certificates expire, often after 90 days.", "Free certificates come from Let's Encrypt."],
    x: ['Users suddenly see a "Not secure" warning on your site. What is the likely cause?', ["The certificate expired", "The logo changed", "The server has too many files", "The CSS is slow"], 0, "Expired certificates are the most common cause. Renewals should be automatic."],
    tip: "Put certificate expiry on a calendar or a monitor. Many outages are just a forgotten renewal."
  },
  "srv-3-2": {
    ask: "How do I stop strangers from reaching my server?",
    idea: "A firewall lets only chosen ports in. On the cloud it is called a security group. The rule is simple: open only what the world needs, and nothing else.",
    x0: ["A web server needs which ports open to everyone?", ["80 and 443", "Every port", "22 only", "None"], 0, "Websites use 80 and 443. Everything else should stay closed."],
    points: ["Default: deny everything.", "Open 80 and 443 to everyone for a website.", "Open 22 (SSH) only to your own IP address.", "A database port should never face the internet."],
    x: ["Your database listens on port 5432. Who should be able to reach it?", ["Everyone", "Only your app servers", "Only search engines", "Nobody, even your app"], 1, "Only the app that needs it. An open database port is how data leaks happen."],
    tip: "Least privilege applies to networks too. If you cannot say why a port is open, close it."
  },
  "srv-3-3": {
    ask: "Where do passwords and settings go?",
    idea: "Programs read settings, like database addresses and secret keys, from environment variables or config files, never from the source code. That way the same code runs on your laptop and in production with different settings.",
    x0: ["Where should a database password be stored?", ["In the source code", "In an environment variable or secret store", "In the page HTML", "In the README"], 1, "Secrets stay out of code so they never end up on GitHub or in a screenshot."],
    cmds: [
      ["export DB_HOST=db.internal", "Set a variable for programs you start."],
      ["echo $DB_HOST", "Read it back."],
      ["printenv", "List every variable."]
    ],
    points: ["Never commit secrets to Git.", "Use different values for dev and production.", "On AWS, Secrets Manager keeps them safe."],
    x: ["A teammate pushed an API key to a public repo. What must you do?", ["Nothing, it is hidden", "Revoke the key and create a new one", "Delete the repo only", "Rename the key"], 1, "Once a key is public, assume it is stolen. Revoke it immediately and make a new one."],
    tip: 'Search your repo for "password" and "key" before every push. It takes ten seconds.'
  },
  "srv-3-4": { ask: "Ready for the servers quiz?", idea: "Four questions covering the whole course. Pass mark is 60%.", tip: "Think client, network, server. Most answers sit in one of those three." }
};
var serversLessons = buildAll(lessons4);

// src/data/web-lessons.ts
var lessons5 = {
  "wd-1-5": {
    code: true,
    ask: "What is a web page made of?",
    idea: "Every page is HTML: text wrapped in tags that tell the browser what each part is. A tag has an opening part and a closing part, and what sits between them is the content. CSS makes it look good and JavaScript makes it do things.",
    like: ["Like a house", "HTML is the walls and rooms. CSS is the paint and furniture. JavaScript is the electricity."],
    x0: ["Which language gives a page its structure?", ["HTML", "CSS", "JavaScript", "SQL"], 0, "HTML defines the parts of the page. CSS styles them and JavaScript adds behaviour."],
    cmds: [
      ["<h1>My name</h1>", "A big heading. h1 is biggest, h6 is smallest."],
      ["<p>Hello there!</p>", "A paragraph of text."],
      ['<a href="https://example.com">Visit</a>', "A link. The href is where it goes."],
      ['<img src="me.jpg" alt="My photo">', "A picture. alt describes it for screen readers."]
    ],
    points: ["Most tags open <p> and close </p>.", "Tags can sit inside other tags.", "Attributes, like href and alt, add detail."],
    x: ["Which tag makes the main heading?", ["<h1>", "<p>", "<a>", "<img>"], 0, "h1 is the biggest and most important heading on a page."],
    tip: "Indent tags that sit inside others. It makes mistakes easy to spot."
  },
  "wd-1-1": {
    ask: "Can I make my first page now?",
    idea: "Time to type real HTML. You will add a big heading with your name and a paragraph that says hello. The Web Lab shows the page live as you type.",
    x0: ["Which two tags will you use in this lab?", ["<h1> and <p>", "<div> and <span>", "<table> and <tr>", "<br> and <hr>"], 0, "A heading and a paragraph is all a first page needs."],
    points: ["<h1>Your name</h1> for the heading.", "<p>Hello, world!</p> for the paragraph.", "Check the Preview tab after each change."],
    x: ["What happens if you forget the closing </p>?", ["The browser guesses, and the page may break", "Nothing ever", "The page turns red", "The browser crashes"], 0, "Browsers try to repair it, but results are unreliable. Always close your tags."],
    tip: 'Tap "Open in Web Lab" at the end. Each step is checked for you.'
  },
  "wd-1-6": {
    code: true,
    ask: "How do I add pictures, links and lists?",
    idea: "Pages become useful with pictures, links and lists. Each has its own tag. Lists are two layers: a list tag holds items, and each item has its own tag.",
    x0: ["Which tag holds a bullet list?", ["<ul>", "<p>", "<h1>", "<a>"], 0, "ul is an unordered list. Each bullet is an <li> inside it."],
    cmds: [
      ["<ul><li>Cricket</li><li>Chess</li></ul>", "A bullet list with two items."],
      ["<ol><li>Wake</li><li>Code</li></ol>", "A numbered list."],
      ['<a href="about.html">About me</a>', "A link to another page of your site."],
      ['<img src="photo.jpg" alt="Me at the beach">', "A picture with good alt text."]
    ],
    points: ["alt text helps people who cannot see the image.", "Links need an href.", "Lists use <li> items inside <ul> or <ol>."],
    x: ["Why is alt text on an image important?", ["It describes the picture for screen readers and when it fails to load", "It makes it bigger", "It changes the colour", "It is optional decoration"], 0, "It makes your page accessible and helps if the image does not load."],
    tip: "Write alt text as if describing the picture to a friend on the phone."
  },
  "wd-1-2": {
    ask: "Can I build an about-me page?",
    idea: "Now combine what you learned: a picture with a description, a link, and a list of three things you like. This is a real page you could share.",
    x0: ["Which tag lists the three things you like?", ["<ul> with <li> items", "<h1>", "<img>", "<title>"], 0, "A bullet list is exactly right for three things."],
    points: ["<img> with alt text.", '<a href="..."> for one link.', "<ul> with three <li> items."],
    x: ["Where does the link address go?", ["In the href attribute", "Between the tags only", "In the alt text", "In the title"], 0, "href holds where the link goes. The text between the tags is what people click."],
    tip: "Use a link to something you really like. A page about you should feel like you.",
    secret: "Add a second link to your favourite YouTube channel or GitHub profile."
  },
  "wd-2-1": {
    code: true,
    ask: "How does CSS change how things look?",
    idea: "A CSS rule has a selector (which elements) and properties (what to change). Selectors can pick a tag, a class you invent, or one id. Properties are pairs like color: blue.",
    like: ["Like a style guide", 'A rule says "every heading is purple". You write it once and it applies everywhere.'],
    x0: ["In h1 { color: red; }, what is h1?", ["The selector", "The property", "The value", "A comment"], 0, "The selector says which elements the rule applies to."],
    cmds: [
      ["h1 { color: #6C67CF; }", "Make every h1 purple."],
      [".card { background-color: white; }", "A class selector starts with a dot."],
      ["p { font-size: 18px; }", "Make paragraphs larger."],
      ["body { font-family: sans-serif; }", "Change the font for the whole page."]
    ],
    points: ["Selector { property: value; }", "Classes are for groups, ids are for one thing.", "Later rules win over earlier ones."],
    x: ['Which selects an element with class "card"?', [".card", "#card", "card()", "<card>"], 0, "A dot means class. A hash means id."],
    tip: "Change one property at a time and watch the preview. That is how you learn what each one does."
  },
  "wd-1-3": {
    ask: "Can I make my page look good?",
    idea: "In style.css you will give the page a background colour, colour the heading, choose a font and add padding. Four small changes make a plain page look designed.",
    x0: ["Which property changes the space INSIDE an element?", ["padding", "margin", "border", "gap"], 0, "padding is the space between the content and the edge of the box."],
    points: ["background-color for the page.", "color for text.", "font-family for the typeface.", "padding for breathing room."],
    x: ["What does background-color change?", ["The colour behind the content", "The text colour", "The border width", "The font"], 0, "color is the text. background-color fills the area behind it."],
    tip: "Pick two colours and stick to them. Fewer colours look more professional."
  },
  "wd-2-2": {
    ask: "What is the box model?",
    idea: "Every element is a box with four layers: the content, padding around it, a border, and margin outside. Knowing which layer is which is the key to spacing a page.",
    like: ["Like a framed photo", "The photo is the content. The white mat is padding. The frame is the border. The gap to the next frame on the wall is margin."],
    x0: ["Which layer is the space OUTSIDE the border?", ["margin", "padding", "content", "font"], 0, "Margin pushes other elements away. Padding is inside."],
    points: ["content \u2192 padding \u2192 border \u2192 margin.", "padding grows the box inwards, margin pushes outwards.", "box-sizing: border-box keeps widths predictable.", "Colours: use hex codes like #6C67CF."],
    x: ["A box looks cramped against its own border. What do you increase?", ["padding", "margin", "font-size", "z-index"], 0, "Cramped content needs padding, which is inside space."],
    tip: "Put * { box-sizing: border-box; } at the top of every stylesheet. It prevents surprises."
  },
  "wd-2-3": {
    code: true,
    ask: "How do I put things side by side?",
    idea: "Flexbox arranges the children of a box in a row or column. Set display: flex on the parent and the children line up. gap adds space between them, and justify-content and align-items position them.",
    x0: ["What turns on flexbox?", ["display: flex on the parent", "float: left", "position: flex", "flex: none on the child only"], 0, "Flexbox is switched on at the parent. The children then become flex items."],
    cmds: [
      [".card { display: flex; }", "Children sit in a row."],
      [".card { gap: 16px; }", "Space between children."],
      [".card { justify-content: space-between; }", "Spread children along the row."],
      [".card { align-items: center; }", "Centre them vertically."],
      [".card { flex-direction: column; }", "Stack them top to bottom."]
    ],
    points: ["display: flex goes on the parent.", "gap, not margins, for even spacing.", "flex-direction picks row or column."],
    x: ["Which centres items vertically in a row?", ["align-items: center", "text-align: center", "margin: auto only", "float: center"], 0, "In a row, align-items works on the cross axis, which is vertical."],
    tip: "Flexbox for one direction, grid for two. You will meet grid later."
  },
  "wd-1-4": {
    ask: "Can I build a profile card?",
    idea: "This is the finishing project: style a card so its items sit in a row, then add padding and rounded corners. When it looks good, you will deploy it and get a link to share.",
    x0: ["Which two properties build the card?", ["display: flex and border-radius", "float and clear", "z-index and top", "color and position"], 0, "flex lays the items out, border-radius rounds the corners."],
    points: ["display: flex on .card.", "gap for space between items.", "padding for space inside.", "border-radius for rounded corners."],
    x: ["Which value gives a clearly rounded corner?", ["border-radius: 16px", "border-radius: 0", "padding: 16px", "gap: 16px"], 0, "border-radius controls how round the corners are."],
    tip: "Tap Deploy when you are happy. You get a real link and a QR code you can share."
  },
  "wd-3-1": {
    code: true,
    ask: "What does JavaScript add?",
    idea: "JavaScript makes a page react: a button that changes text, a counter, a form that checks itself. It runs in the browser and can change the HTML and CSS while the page is open.",
    like: ["Like the electricity", "HTML builds the room and CSS paints it. JavaScript is what makes the light switch work."],
    x0: ["Which language makes a button react to a tap?", ["JavaScript", "HTML", "CSS", "Markdown"], 0, "JavaScript handles behaviour and events."],
    cmds: [
      ['document.querySelector("h1")', "Find an element on the page."],
      ['button.addEventListener("click", greet)', "Run a function when the button is tapped."],
      ['title.textContent = "Hello!"', "Change the text of an element."],
      ['console.log("test")', "Print a message to the console for debugging."]
    ],
    points: ["Find an element, then listen for an event, then change something.", "The console shows errors in plain words.", "Keep scripts in script.js."],
    x: ["Which line changes the text of an element?", ['element.textContent = "Hi"', 'element.color = "Hi"', 'element.html("Hi")', "print(element)"], 0, "textContent sets the text inside an element."],
    tip: "When something breaks, open the console first. It usually names the exact line."
  },
  "wd-3-2": {
    ask: "How do I share my site with the world?",
    idea: "Publishing copies your files to a server that anyone can reach, and gives you a link. Your site then works on every phone, without your own phone being on.",
    x0: ["What makes a site reachable by other people?", ["Hosting it on a server with a public address", "Saving it on your phone", "Printing it", "Emailing the code"], 0, "A server keeps your files online all day with a link."],
    points: ["Deploy gives you a link and a QR code.", "Your site lives on its own web address, separate from the app.", "Redeploy to update it. The link stays the same.", "Never put private information on a public page."],
    x: ["Which belongs on a public page?", ["Your project and public profile", "Your phone number and address", "Your password", "Your OTPs"], 0, "Treat anything you publish as visible to everyone, forever."],
    tip: "Show the QR code to a friend. Watching your site open on their phone feels great."
  },
  "wd-3-3": { ask: "Ready for the web quiz?", idea: "Four questions on HTML, CSS and publishing. Pass mark is 60%.", tip: "Structure, style, behaviour." }
};
var webLessons = buildAll(lessons5);

// src/data/lessons.ts
var HOME2 = "/home/student";
var labTasks = {
  ...curriculumTasks,
  "lx-1-2": {
    id: "task-projects-dir",
    title: "Your first command",
    goal: "Create a folder named projects using mkdir",
    instructions: [
      "Open Terminal.",
      "Type  pwd  to see where you are.",
      "Type  mkdir projects  and press Run.",
      "Type  ls  to confirm it is there."
    ],
    hint: "Commands are lowercase. Leave one space between mkdir and the folder name.",
    check: { kind: "dirExists", path: `${HOME2}/projects` }
  },
  "lx-10-2": {
    id: "task-first-script",
    title: "Create your script file",
    goal: "Create a file named hello.sh in your home folder",
    instructions: [
      "Open Terminal.",
      "Type  touch hello.sh  and press Run.",
      "Type  ls  and look for hello.sh.",
      "In the Linux computer lab you can also add the lines and run it with ./hello.sh"
    ],
    hint: "Scripts usually end in .sh. Run  pwd  if you are not sure you are in your home folder.",
    check: { kind: "fileExists", path: `${HOME2}/hello.sh` }
  },
  "lx-2-1": {
    id: "task-notes-file",
    title: "Create an empty file",
    goal: "Create a file named notes.txt in your home folder",
    instructions: [
      "Open Terminal.",
      "Type  touch notes.txt  and press Run.",
      "Type  ls  and look for notes.txt."
    ],
    hint: "touch creates an empty file. Do not forget the .txt ending.",
    check: { kind: "fileExists", path: `${HOME2}/notes.txt` }
  }
};
var lessonQuizzes = {
  ...curriculumQuizMap,
  "lx-2-2": "quiz-linux-ls",
  "lx-5-4": "quiz-find",
  "lx-7-3": "quiz-permissions",
  "lx-8-4": "quiz-system",
  "lx-9-4": "quiz-network",
  "lx-10-5": "quiz-scripts",
  "srv-3-4": "quiz-servers",
  "oc-3-3": "quiz-oncall",
  "sd-4-4": "quiz-design",
  "wd-3-3": "quiz-web"
};

// src/data/course-quizzes.ts
var courseQuizzes = [
  {
    id: "quiz-servers",
    title: "Servers and the web",
    lessonId: "srv-3-4",
    questions: [
      { id: "q1", prompt: "Which port does HTTPS use?", options: ["22", "80", "443", "3306"], answer: 2, explanation: "443 is HTTPS. 80 is plain HTTP and 22 is SSH." },
      { id: "q2", prompt: "A site opens by IP address but not by name. What is probably broken?", options: ["The server", "DNS", "The CSS", "The database"], answer: 1, explanation: "The server answers, so the step turning the name into an IP, DNS, is failing." },
      { id: "q3", prompt: "Which should never be committed to a public repo?", options: ["The README", "An API key", "A logo", "A licence"], answer: 1, explanation: "Secrets go in environment variables or a secret store, never in code." },
      { id: "q4", prompt: "Which ports should a public website firewall allow for everyone?", options: ["All ports", "80 and 443", "Only 22", "5432"], answer: 1, explanation: "Open only what the world needs. A website needs 80 and 443." }
    ]
  },
  {
    id: "quiz-oncall",
    title: "On-call",
    lessonId: "oc-3-3",
    questions: [
      { id: "q1", prompt: "Errors begin right after a deploy. What is the fastest safe move?", options: ["Debug live for an hour", "Roll back to the last good version", "Add servers", "Wait"], answer: 1, explanation: "Roll back to restore service, then investigate calmly." },
      { id: "q2", prompt: "Which is NOT one of the four golden signals?", options: ["Latency", "Traffic", "Colour theme", "Saturation"], answer: 2, explanation: "The four are latency, traffic, errors and saturation." },
      { id: "q3", prompt: "In a blameless postmortem you ask\u2026", options: ["Who is at fault?", "How did the system let this happen?", "Who should be fired?", "Nothing"], answer: 1, explanation: "Fixing the system prevents it for everyone. Blame makes people hide problems." },
      { id: "q4", prompt: "Checkout is broken for every customer. Severity?", options: ["Lowest", "Highest", "None", "Cosmetic"], answer: 1, explanation: "Customers cannot pay, so it is the highest severity." }
    ]
  },
  {
    id: "quiz-design",
    title: "System design",
    lessonId: "sd-4-4",
    questions: [
      { id: "q1", prompt: "A system is 95% reads. What is the first scaling step?", options: ["Shard immediately", "Add a cache and read replicas", "Rewrite it", "Remove the database"], answer: 1, explanation: "Read-heavy loads scale cheaply with caches and replicas before sharding." },
      { id: "q2", prompt: "Two people book the last seat at once. What stops a double sale?", options: ["A bigger server", "A transaction with a lock or unique constraint", "A redder button", "A longer page"], answer: 1, explanation: "The check and the booking must happen in one safe step." },
      { id: "q3", prompt: "What makes a payment retry safe?", options: ["Idempotency keys", "Retrying faster", "Hiding the button", "Bigger timeouts only"], answer: 0, explanation: "The same key returns the first result instead of charging again." },
      { id: "q4", prompt: "A server runs out of memory when 1 lakh requests queue up. What helps first?", options: ["Turn extra requests away", "More colours", "A longer queue", "Nothing"], answer: 0, explanation: "Limit the line so the server stays alive. Then make it faster." }
    ]
  },
  {
    id: "quiz-web",
    title: "Web basics",
    lessonId: "wd-3-3",
    questions: [
      { id: "q1", prompt: "Which language gives a page its structure?", options: ["HTML", "CSS", "SQL", "Python"], answer: 0, explanation: "HTML is the structure. CSS is the style. JavaScript is the behaviour." },
      { id: "q2", prompt: "Which property adds space INSIDE a box?", options: ["margin", "padding", "gap", "border"], answer: 1, explanation: "padding is inside the border. margin is outside." },
      { id: "q3", prompt: "What turns on flexbox?", options: ["display: flex on the parent", "float: left", "position: flex", "flex on the body only"], answer: 0, explanation: "display: flex goes on the parent so its children line up." },
      { id: "q4", prompt: "Which is safe to put on a public page?", options: ["Your OTP", "Your project", "Your password", "Your Aadhaar number"], answer: 1, explanation: "Anything published is visible to everyone. Never share private details." }
    ]
  }
];

// src/data/linux-quizzes.ts
var linuxQuizzes = [
  {
    id: "quiz-find",
    title: "Finding things",
    lessonId: "lx-5-4",
    questions: [
      { id: "q1", prompt: 'Which command shows only the lines of app.log that contain "error"?', options: ["find error app.log", "grep error app.log", "cat error", "head error"], answer: 1, explanation: "grep searches inside files for matching lines." },
      { id: "q2", prompt: "You forgot where notes.txt is. What finds it?", options: ['find . -name "notes.txt"', "grep notes.txt", "ls -z", "tail notes.txt"], answer: 0, explanation: "find looks for files by name, starting from the folder you give it." },
      { id: "q3", prompt: "How do you watch a log as new lines are added?", options: ["head -f app.log", "cat app.log", "tail -f app.log", "less -r app.log"], answer: 2, explanation: "tail -f follows the end of the file. Press Ctrl+C to stop." },
      { id: "q4", prompt: "What does grep -v debug app.log do?", options: ["Shows lines with debug", "Shows lines WITHOUT debug", "Deletes debug lines", "Counts debug lines"], answer: 1, explanation: "-v inverts the match: it shows everything except matching lines." }
    ]
  },
  {
    id: "quiz-permissions",
    title: "Permissions",
    lessonId: "lx-7-3",
    questions: [
      { id: "q1", prompt: "In -rw-r--r--, who can WRITE to the file?", options: ["Everyone", "Only the owner", "The group only", "Nobody"], answer: 1, explanation: "The first rw- belongs to the owner. The group and others only have r--." },
      { id: "q2", prompt: 'You get "Permission denied" running ./deploy.sh. What is the likely fix?', options: ["rm deploy.sh", "chmod +x deploy.sh", "cd ..", "ls -l"], answer: 1, explanation: "A script needs execute (x) permission before it can run." },
      { id: "q3", prompt: "What does chmod 755 mean?", options: ["Everyone can do everything", "Owner rwx, others r-x", "Only the owner can read", "Nobody can run it"], answer: 1, explanation: "7 is rwx for the owner. 5 is r-x for the group and for others." },
      { id: "q4", prompt: "When should you use sudo?", options: ["Always, to avoid errors", "Only when you know why you need admin rights", "Never", "Only on weekends"], answer: 1, explanation: "sudo is powerful. Understand the error first, then use it for the one command that needs it." }
    ]
  },
  {
    id: "quiz-system",
    title: "Processes and the system",
    lessonId: "lx-8-4",
    questions: [
      { id: "q1", prompt: "What is a PID?", options: ["A file name", "The ID number of a running process", "A password", "A folder"], answer: 1, explanation: "Every running program gets a Process ID." },
      { id: "q2", prompt: 'A server says "No space left on device". Which command checks disk space?', options: ["free -h", "top", "df -h", "ps aux"], answer: 2, explanation: "df -h shows how full each disk is. free shows memory." },
      { id: "q3", prompt: "What is the polite way to stop process 4321?", options: ["kill -9 4321", "kill 4321", "rm 4321", "stop 4321"], answer: 1, explanation: "kill sends a polite request. kill -9 is the forceful last resort." },
      { id: "q4", prompt: "What does the & at the end of a command do?", options: ["Runs it in the background", "Deletes the output", "Runs it twice", "Makes it admin"], answer: 0, explanation: "The shell starts the command and gives you the prompt back right away." }
    ]
  },
  {
    id: "quiz-network",
    title: "Software and the network",
    lessonId: "lx-9-4",
    questions: [
      { id: "q1", prompt: "Which command installs software on Ubuntu?", options: ["sudo apt install htop", "install htop", "curl htop", "get htop"], answer: 0, explanation: "apt is the package manager. Installing needs sudo." },
      { id: "q2", prompt: "curl -I shows\u2026", options: ["The whole web page", "Only the response headers and status code", "Your IP address", "The page source in colour"], answer: 1, explanation: "-I asks for headers only. It is a quick way to check a status code." },
      { id: "q3", prompt: "What does ssh student@server do?", options: ["Copies a file", "Opens a terminal on another computer", "Restarts the server", "Installs a package"], answer: 1, explanation: "ssh logs you in to a remote machine." },
      { id: "q4", prompt: "What does an HTTP status of 500 usually mean?", options: ["Page not found", "Success", "The server had an error", "You are not allowed in"], answer: 2, explanation: "5xx means the server broke. 4xx means the request was wrong." }
    ]
  },
  {
    id: "quiz-scripts",
    title: "Scripts and automation",
    lessonId: "lx-10-5",
    questions: [
      { id: "q1", prompt: "What is the first line of a bash script called?", options: ["The header", "The shebang, #!/bin/bash", "The main", "The prompt"], answer: 1, explanation: "The shebang tells the system which program should run the file." },
      { id: "q2", prompt: "How do you read a variable called name?", options: ["name", "$name", "&name", "#name"], answer: 1, explanation: 'A dollar sign reads the value. Set it without one: name="Asha".' },
      { id: "q3", prompt: "In cron, what does 0 2 * * * mean?", options: ["Every 2 minutes", "Every day at 2:00 AM", "On the 2nd of the month", "Every 2 hours"], answer: 1, explanation: "Minute 0, hour 2, every day, every month, every weekday." },
      { id: "q4", prompt: "A command succeeded. What does $? hold?", options: ["1", "0", "true", "The command name"], answer: 1, explanation: "0 means success. Anything else means something went wrong." }
    ]
  }
];

// src/data/quizzes.ts
var quizzes = [
  {
    id: "quiz-linux-ls",
    title: "Listing files",
    lessonId: "lx-2-2",
    questions: [
      {
        id: "q1",
        prompt: "Which command lists the contents of a folder?",
        options: ["pwd", "ls", "cd", "touch"],
        answer: 1,
        explanation: 'ls is short for "list".'
      },
      {
        id: "q2",
        prompt: "Which command shows the folder you are in right now?",
        options: ["pwd", "mkdir", "clear", "ls"],
        answer: 0,
        explanation: "pwd prints your working directory."
      },
      {
        id: "q3",
        prompt: "What does  cd ..  do?",
        options: ["Deletes everything", "Goes up one folder", "Creates two folders", "Clears the screen"],
        answer: 1,
        explanation: ".. always means the parent folder, one level up."
      }
    ]
  },
  ...curriculumQuizzes,
  ...linuxQuizzes,
  ...courseQuizzes
];

// src/services/mock/courseService.ts
function findLessonContext(lessonId) {
  for (const course of courses) {
    let index = 0;
    for (const module of course.modules) {
      for (const summary of module.lessons) {
        if (summary.id === lessonId) return { course, module, summary, index };
        index += 1;
      }
    }
  }
  return null;
}
function flatLessons(course) {
  return course.modules.flatMap((m) => m.lessons);
}
function getCourseSync(id) {
  return courses.find((c) => c.id === id) ?? null;
}

// src/services/mock/progressService.ts
var LEVELS = [
  { name: "Beginner", min: 0 },
  { name: "Learner", min: 500 },
  { name: "Builder", min: 1200 },
  { name: "Pro", min: 2500 }
];
function levelFor(xp) {
  let index = 0;
  LEVELS.forEach((l, i) => {
    if (xp >= l.min) index = i;
  });
  const next = LEVELS[index + 1]?.min ?? null;
  return { name: LEVELS[index].name, index: index + 1, min: LEVELS[index].min, next };
}
var RANKS = [
  { name: "Bronze", min: 0, next: 600, color: "#C8693A" },
  { name: "Silver", min: 600, next: 1200, color: "#9C9CA4" },
  { name: "Gold", min: 1200, next: 2e3, color: "#E0A82E" },
  { name: "Platinum", min: 2e3, next: 3200, color: "#3FB5A8" },
  { name: "Diamond", min: 3200, next: null, color: "#7F5AF0" }
];
var allRanks = RANKS;
function rankFor(xp) {
  return [...RANKS].reverse().find((r) => xp >= r.min) ?? RANKS[0];
}
function moduleBadges(completed) {
  return courses.flatMap(
    (course) => course.modules.map((module) => ({
      course,
      module,
      earned: module.lessons.every((l) => completed.has(l.id))
    }))
  );
}
function courseBadges(completed) {
  return courses.map((course) => ({
    course,
    earned: flatLessons(course).every((l) => completed.has(l.id))
  }));
}

// src/utils/profile-card.ts
var CARD_SIZE = { width: 560, height: 316 };
var WORD = /^[A-Za-z0-9_-]{1,40}$/;
var HEX = /^[0-9a-fA-F]{6}$/;
var FONT = "Segoe UI, Helvetica, Arial, sans-serif";
var MAX_NAME = 20;
var isRecord = (v) => typeof v === "object" && v !== null && !Array.isArray(v);
var count = (v) => typeof v === "number" && Number.isFinite(v) ? Math.min(Math.max(Math.floor(v), 0), 9999999) : 0;
var strings = (v) => new Set(Array.isArray(v) ? v.filter((x) => typeof x === "string") : []);
function cleanName(v) {
  const text3 = typeof v === "string" ? v.replace(/[\u0000-\u001F\u007F\uD800-\uDFFF￾￿]/gu, "").trim() : "";
  const characters = Array.from(text3);
  if (!characters.length) return "Uptime student";
  return characters.length > MAX_NAME ? `${characters.slice(0, MAX_NAME - 1).join("")}\u2026` : text3;
}
function cleanAvatar(v) {
  const fallback = avatarPresets[0];
  if (!isRecord(v) || typeof v.style !== "string" || !Object.prototype.hasOwnProperty.call(avatarStyles, v.style)) return fallback;
  const style = avatarStyles[v.style];
  const pick = (source, keys, allowed) => {
    const out = {};
    for (const key of keys) {
      const value = isRecord(source) ? source[key] : void 0;
      if (typeof value === "string" && allowed.test(value)) out[key] = value;
    }
    return out;
  };
  return {
    style: style.id,
    seed: typeof v.seed === "string" && WORD.test(v.seed) ? v.seed : "uptime",
    bg: typeof v.bg === "string" && HEX.test(v.bg) ? v.bg : fallback.bg,
    parts: pick(v.parts, style.parts.map((p) => p.key), WORD),
    colors: pick(v.colors, style.colors.map((c) => c.key), HEX)
  };
}
function cardFromState(state) {
  const saved = isRecord(state) ? state : {};
  const profile = isRecord(saved.profile) ? saved.profile : {};
  const completed = strings(saved.completed);
  return {
    name: cleanName(profile.name),
    avatar: cleanAvatar(profile.avatar),
    xp: count(saved.xp),
    streak: count(saved.streak),
    // The same total the Profile screen shows.
    badges: Math.min(strings(saved.unlocked).size, 99) + moduleBadges(completed).filter((b) => b.earned).length + courseBadges(completed).filter((b) => b.earned).length,
    lessons: Math.min(completed.size, 999)
  };
}
var escape = (text3) => text3.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
var number = (n) => n.toLocaleString("en-IN");
function picture(config) {
  let svg;
  try {
    svg = avatarSvg(config);
  } catch {
    svg = avatarSvg(avatarPresets[0]);
  }
  return svg.replace("<svg ", '<svg x="28" y="56" width="96" height="96" ');
}
var text2 = (x, y, size, fill, value, extra = "") => `<text x="${x}" y="${y}" font-family="${FONT}" font-size="${size}" fill="${fill}"${extra}>${escape(value)}</text>`;
var icons = {
  xp: { color: "#F7C94E", draw: '<path d="M13 2 4 14h7l-1 8 9-12h-7z" fill="#F7C94E"/>' },
  badges: { color: "#A9A4EE", draw: '<path d="M12 2.5l2.9 6 6.6.9-4.8 4.6 1.2 6.5L12 17.4l-5.9 3.1 1.2-6.5L2.5 9.4l6.6-.9z" fill="#A9A4EE"/>' },
  streak: { color: "#F29A5C", draw: '<path d="M12 2c1 4.5 6 6.5 6 12.2a6 6 0 0 1-12 0c0-3 1.7-4.6 3-7 .9 1 1.5 2 1.6 3.6C11.5 8.5 12 5.5 12 2z" fill="#F29A5C"/>' },
  lessons: { color: "#7CC29C", draw: '<path d="M6.5 12.5l3.6 3.6 7.4-8" fill="none" stroke="#7CC29C" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/>' }
};
var icon = (key, cx, cy) => `<circle cx="${cx}" cy="${cy}" r="17" fill="${icons[key].color}" fill-opacity="0.16"/><g transform="translate(${cx - 12} ${cy - 12})">${icons[key].draw}</g>`;
function renderCard(data, note) {
  const rank = rankFor(data.xp);
  const level = levelFor(data.xp);
  const next = allRanks.find((r) => r.min === rank.next);
  const ratio = next ? Math.min(1, Math.max(0, (data.xp - rank.min) / (next.min - rank.min))) : 1;
  const toNext = next ? `${number(next.min - data.xp)} XP to ${next.name}` : "Top rank";
  const pill = 28 + rank.name.length * 9;
  const stats = [
    ["xp", "Total XP", number(data.xp)],
    ["badges", "Badges", number(data.badges)],
    ["streak", "Day streak", number(data.streak)],
    ["lessons", "Lessons done", number(data.lessons)]
  ];
  const tiles = stats.map(([key, label, value], i) => {
    const x = 24 + i * 130;
    return `<rect x="${x}" y="206" width="122" height="86" rx="18" fill="#FFFFFF" fill-opacity="0.07"/>` + icon(key, x + 61, 230) + text2(x + 61, 270, 20, "#FFFFFF", value, ' font-weight="bold" text-anchor="middle"') + text2(x + 61, 285, 11, "#B9B8C2", label, ' text-anchor="middle"');
  }).join("");
  return `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" width="${CARD_SIZE.width}" height="${CARD_SIZE.height}" viewBox="0 0 ${CARD_SIZE.width} ${CARD_SIZE.height}"><defs><linearGradient id="uc-bg" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="#34335F"/><stop offset="0.55" stop-color="#2A2A35"/><stop offset="1" stop-color="#1E1E22"/></linearGradient><clipPath id="uc-avatar"><circle cx="76" cy="104" r="48"/></clipPath><clipPath id="uc-card"><rect x="1" y="1" width="558" height="${CARD_SIZE.height - 2}" rx="28"/></clipPath></defs><rect x="1" y="1" width="558" height="${CARD_SIZE.height - 2}" rx="28" fill="url(#uc-bg)" stroke="${rank.color}" stroke-width="2"/><g clip-path="url(#uc-card)"><circle cx="520" cy="40" r="130" fill="#7F7BDE" fill-opacity="0.22"/><circle cx="20" cy="${CARD_SIZE.height}" r="110" fill="#F29A5C" fill-opacity="0.12"/></g>` + text2(24, 38, 20, "#F29A5C", "uptime", ' font-weight="bold"') + text2(536, 38, 11, "#B9B8C2", note, ' text-anchor="end"') + `<g clip-path="url(#uc-avatar)">${picture(data.avatar)}</g><circle cx="76" cy="104" r="50" fill="none" stroke="${rank.color}" stroke-width="4"/>` + text2(146, 92, 24, "#FFFFFF", data.name, ' font-weight="bold"') + text2(146, 114, 13, "#CFCDF7", `${level.name} \xB7 Level ${level.index}`) + `<rect x="146" y="124" width="${pill}" height="24" rx="12" fill="${rank.color}"/>` + text2(146 + pill / 2, 140, 12, "#1E1E22", rank.name.toUpperCase(), ' font-weight="bold" text-anchor="middle"') + `<image x="402" y="46" width="138" height="138" xlink:href="${BYTE_PNG}" preserveAspectRatio="xMidYMid meet"/><rect x="24" y="170" width="512" height="8" rx="4" fill="#FFFFFF" fill-opacity="0.12"/><rect x="24" y="170" width="${Math.max(8, Math.round(512 * ratio))}" height="8" rx="4" fill="${rank.color}"/>` + text2(24, 196, 11, "#B9B8C2", toNext) + tiles + `</svg>`;
}

// src/utils/certificate.ts
var QUIZ_PASS = 60;
var earned = (lesson, { completed, quizScores }) => completed.includes(lesson.id) && (lesson.kind !== "quiz" || (quizScores[lesson.id] ?? 0) >= QUIZ_PASS);
function certificateFor(kind, id, progress) {
  if (kind === "lesson") {
    const found = findLessonContext(id);
    if (!found || found.summary.kind !== "lab" || !earned(found.summary, progress)) return null;
    return { kind, id, title: found.summary.title, detail: `in the course ${found.course.title}`, courseId: found.course.id };
  }
  const course = getCourseSync(id);
  const lessons6 = course ? flatLessons(course) : [];
  if (!course || !lessons6.length || !lessons6.every((l) => earned(l, progress))) return null;
  return { kind, id, title: course.title, detail: `all ${lessons6.length} lessons`, courseId: course.id };
}
export {
  cardFromState,
  certificateFor,
  renderCard
};
/*! Bundled license information:

@dicebear/core/lib/index.js:
  (*!
   * DiceBear (@dicebear/core)
   *
   * Code licensed under MIT (https://github.com/dicebear/dicebear/blob/main/LICENSE)
   * Copyright (c) 2024 Florian Körner
   *)
*/
