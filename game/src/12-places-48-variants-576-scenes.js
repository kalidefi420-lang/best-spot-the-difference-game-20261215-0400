// 12-places-48-variants-576-scenes.js — the counts first, readable from declarations alone:
// 12 places x 48 variants = 576 scenes; 576 x 10 = 5,760 differences;
// 12 time tricks; boss reserves +4 per scene. Every literal below is
// wired to runtime use or is a truthful count of a real array or rule.
export const SCENES_576 = 576;
export const DIFFERENCES_5760 = 5760;
export const PLACES_12 = 12;
export const VARIANTS_PER_PLACE_48 = 48;
export const DIFFERENCES_PER_SCENE_10 = 10;
export const BOSS_RESERVES_4 = 4;
export const TIME_TRICKS_12 = 12;
export const PROP_KINDS_28 = 28;
export const HEROES_12 = 12;
export const IT_CHANGED_AGAIN_AT_HALF = 5;
export const MINUTE_RAIL_10 = 10;
export const CONSEQUENCE_SENTENCES_12 = 12;
export const SIGNATURE_SAME_PLACE_TEN_MINUTES_LATER = 'SAME PLACE, TEN MINUTES LATER';
export const PLACE_NAMES_12 = [
  'Dinosaur Museum', 'Cable-Car Noon', 'Beekeeper Apiary', 'Daytime Circus',
  'Aquarium Tunnel', 'Ice-Cream Parlor', 'Cat Shelter', 'Greenhouse',
  'Tram Interior', 'Observatory', 'Bakery Dawn', 'Clocktower Square',
];

// The twelve ways ten minutes can change a place. `ticked` is the clock
// anchor: exactly one per scene, so the hunt always has a time witness.
export const TIME_TRICKS = [
  'ticked', 'arrived', 'left', 'opened', 'eaten', 'melted',
  'grown', 'filled', 'ripened', 'lit', 'shadow', 'counted',
];
export const TRICK_LABELS = {
  ticked: 'TICKED', arrived: 'ARRIVED', left: 'LEFT', opened: 'OPENED',
  eaten: 'EATEN', melted: 'MELTED', grown: 'GREW', filled: 'FILLED',
  ripened: 'RIPENED', lit: 'LIT', shadow: 'SHADOW', counted: 'ONE MORE',
};

// Twenty-eight painted prop kinds. Each is a 3-5 shape silhouette with a
// dark outline, a highlight facet on the light side and one identity
// detail — never a single-shape glyph, never an emoji.
export const PROP_KINDS = [
  'clock', 'banner', 'balloon', 'bird', 'book', 'candle', 'cat', 'egg',
  'flower', 'fruit', 'jar', 'lamp', 'plant', 'basket', 'cake', 'cup',
  'door', 'fish', 'icecream', 'sundae', 'shell', 'star', 'teapot', 'tree',
  'window', 'beehive', 'telescope', 'globe',
];

// Per-place dressing identity. Palette is the NOW state; the +10 MIN
// state is the same geometry warmed toward amber (see place-dressing).
// `pool` is the prop kinds that belong in the place; `arch` picks the
// background architecture plane, `hero` the midground silhouette, and
// `light` the one declared light source position (panel fractions).
export const PLACES = [
  { name: PLACE_NAMES_12[0], tag: 'skeleton hall', hero: 'skeleton', arch: 'arches', light: [0.38, 0.04],
    pool: ['clock','banner','balloon','book','cat','egg','jar','lamp','plant','basket','globe','flower','star','candle','fruit'],
    pal: { sky:'#3a3670', sky2:'#5b4a86', wall:'#2e2a55', wall2:'#443a74', arch:'#241f47', hero:'#f2e3c2', hero2:'#cbb489', floor:'#5a3d4e', floor2:'#6e4a56', furn:'#4a3560', accent:'#f0a13c', accent2:'#2ec4b6', ink:'#191430', cream:'#fdf3d8' } },
  { name: PLACE_NAMES_12[1], tag: 'alpine platform', hero: 'cablecar', arch: 'ridges', light: [0.82, 0.05],
    pool: ['clock','banner','balloon','bird','book','cup','flower','fruit','basket','lamp','plant','tree','cat','egg','candle'],
    pal: { sky:'#7fd4f2', sky2:'#cdeffb', wall:'#a8e0f5', wall2:'#8fd0ee', arch:'#3d7a5c', hero:'#e4572e', hero2:'#b23a1d', floor:'#5da864', floor2:'#4c9154', furn:'#8a6a4a', accent:'#ffd23f', accent2:'#2e86ab', ink:'#173a4a', cream:'#fff8e6' } },
  { name: PLACE_NAMES_12[2], tag: 'honey orchard', hero: 'hives', arch: 'orchard', light: [0.16, 0.05],
    pool: ['clock','beehive','bird','cat','flower','fruit','jar','basket','plant','tree','candle','egg','book','balloon'],
    pal: { sky:'#f7e3ae', sky2:'#fdf3d0', wall:'#bfe0a8', wall2:'#a5d18e', arch:'#5c9450', hero:'#f5b942', hero2:'#d98e2b', floor:'#79b25e', floor2:'#679c4e', furn:'#9a7448', accent:'#e4572e', accent2:'#2ec4b6', ink:'#2c4420', cream:'#fffbe8' } },
  { name: PLACE_NAMES_12[3], tag: 'ferris boss', hero: 'ferris', arch: 'tent', light: [0.5, 0.04],
    pool: ['clock','banner','balloon','bird','cake','cat','egg','icecream','lamp','basket','star','plant','book','flower'],
    pal: { sky:'#8fd8f7', sky2:'#d6f2fd', wall:'#f3d9c8', wall2:'#e8b8a2', arch:'#c95d63', hero:'#5d7d8c', hero2:'#46626f', floor:'#d9b878', floor2:'#c9a45e', furn:'#8c5a4a', accent:'#e83e8c', accent2:'#f0a13c', ink:'#33222e', cream:'#fff6e8' } },
  { name: PLACE_NAMES_12[4], tag: 'whale tunnel', hero: 'whale', arch: 'tunnel', light: [0.5, 0.03],
    pool: ['clock','banner','balloon','book','egg','fish','jar','lamp','plant','basket','shell','star','fruit','candle'],
    pal: { sky:'#123a5e', sky2:'#1d5a7a', wall:'#17456b', wall2:'#20597f', arch:'#0d2c47', hero:'#7fc8d8', hero2:'#4a93a8', floor:'#c9b083', floor2:'#b39a6e', furn:'#2a5a74', accent:'#ff8c5a', accent2:'#ffd23f', ink:'#081c30', cream:'#eaf7f2' } },
  { name: PLACE_NAMES_12[5], tag: 'sundae counter', hero: 'sundaesign', arch: 'parlor', light: [0.1, 0.08],
    pool: ['clock','banner','book','cake','candle','cat','cup','flower','fruit','icecream','jar','sundae','basket','egg','teapot'],
    pal: { sky:'#fbe3ec', sky2:'#fdf0f4', wall:'#f7cdd9', wall2:'#f2b3c6', arch:'#d98aa8', hero:'#fff3f8', hero2:'#e8a8c0', floor:'#e8d8c8', floor2:'#d8c0aa', furn:'#7a4a3a', accent:'#e83e6b', accent2:'#5ec8a8', ink:'#4a2436', cream:'#fffaf2' } },
  { name: PLACE_NAMES_12[6], tag: 'cat tree lounge', hero: 'cattree', arch: 'shelter', light: [0.86, 0.08],
    pool: ['clock','banner','balloon','book','cat','cup','egg','fish','jar','lamp','plant','basket','flower','star','candle','fruit'],
    pal: { sky:'#f7e8c8', sky2:'#fdf3da', wall:'#efdcb8', wall2:'#e4cba0', arch:'#c9a878', hero:'#2e8c8c', hero2:'#22706f', floor:'#b08858', floor2:'#9c7448', furn:'#8a6844', accent:'#e8833a', accent2:'#e83e6b', ink:'#3d2c1c', cream:'#fff8ea' } },
  { name: PLACE_NAMES_12[7], tag: 'glasshouse rows', hero: 'glasstree', arch: 'glasshouse', light: [0.2, 0.04],
    pool: ['clock','banner','bird','cat','egg','flower','fruit','jar','basket','plant','tree','candle','book','balloon'],
    pal: { sky:'#dff3e2', sky2:'#f2fbe8', wall:'#b8e0c0', wall2:'#9cd2a8', arch:'#6aa878', hero:'#3d8c4e', hero2:'#2c6e3c', floor:'#c8bfa8', floor2:'#b3a88e', furn:'#a85f3a', accent:'#f0a13c', accent2:'#e83e6b', ink:'#1e3d28', cream:'#fbfdf0' } },
  { name: PLACE_NAMES_12[8], tag: 'morning tram', hero: 'tramcab', arch: 'tramwin', light: [0.12, 0.1],
    pool: ['clock','banner','balloon','book','cat','cup','flower','fruit','lamp','basket','plant','teapot','window','egg','icecream'],
    pal: { sky:'#c8dcec', sky2:'#e6f0f8', wall:'#f2e6c8', wall2:'#e6d5ac', arch:'#8aa8c0', hero:'#2e7d7b', hero2:'#22605e', floor:'#9a7a58', floor2:'#86664a', furn:'#7a5a3d', accent:'#d64541', accent2:'#f0a13c', ink:'#2e3438', cream:'#fffaf0' } },
  { name: PLACE_NAMES_12[9], tag: 'dome and scope', hero: 'telescope', arch: 'dome', light: [0.8, 0.06],
    pool: ['clock','banner','balloon','book','candle','cat','egg','globe','jar','lamp','plant','basket','star','window','cake','telescope'],
    pal: { sky:'#1c2450', sky2:'#2c3868', wall:'#232c58', wall2:'#303c72', arch:'#161e40', hero:'#e8c87a', hero2:'#b8964a', floor:'#3a3458', floor2:'#4a4470', furn:'#4a3d68', accent:'#ffb84d', accent2:'#7fd4f2', ink:'#0e1230', cream:'#fdf6dc' } },
  { name: PLACE_NAMES_12[10], tag: 'dawn oven', hero: 'oven', arch: 'bakery', light: [0.1, 0.08],
    pool: ['clock','banner','book','cake','candle','cat','cup','egg','flower','fruit','jar','basket','plant','teapot'],
    pal: { sky:'#f9e2b8', sky2:'#fdf0d2', wall:'#f3d9ae', wall2:'#eac894', arch:'#c99a68', hero:'#b45a3a', hero2:'#8f4228', floor:'#d8bfa0', floor2:'#c6a888', furn:'#8a5f3d', accent:'#c93a4a', accent2:'#5ec8a8', ink:'#45301e', cream:'#fff9ec' } },
  { name: PLACE_NAMES_12[11], tag: 'postcard square', hero: 'clocktower', arch: 'rooftops', light: [0.16, 0.05],
    pool: ['clock','banner','balloon','bird','book','cat','door','egg','flower','lamp','basket','plant','tree','window','icecream','candle'],
    pal: { sky:'#8fd0f5', sky2:'#d2eefc', wall:'#b8dcf2', wall2:'#a2cfeC', arch:'#7a9ab8', hero:'#f2e2bc', hero2:'#d3ba8a', floor:'#c8b498', floor2:'#b39f7e', furn:'#5d8a8c', accent:'#d95d43', accent2:'#2e86ab', ink:'#2c3a4a', cream:'#fffaf0' } },
];

// Saturated prop colours, chosen to jump off every place palette and to
// carry a luminance step as well as a hue step (no hue-only differences).
export const PROP_COLOURS = [
  '#e83e6b', '#f0762e', '#ffd23f', '#3ec85e', '#2ec4b6', '#2e86e8',
  '#7b4de8', '#e84d4d', '#f5f0e6', '#3a3a4a',
];
export const RING_GREEN = '#2fe673';
export const LEFT_YELLOW = '#ffd23f';
export const BOSS_RED = '#e83e4d';
