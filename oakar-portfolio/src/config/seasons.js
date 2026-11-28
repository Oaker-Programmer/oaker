/**
 * DAILY SEASON SYSTEM
 * ------------------------------------------------------------------
 * One season is selected per local calendar day, using a deterministic
 * date seed, so refreshing the page keeps the same world all day.
 *
 * Preview any season with: ?season=winter
 */

export const SEASON_KEYS = ['spring', 'summer', 'autumn', 'winter']

export const seasons = {
  spring: {
    key: 'spring',
    name: 'Spring',
    nameZh: '春',
    description: 'Fresh growth, soft light, petals in the air.',
    accent: '#f2b6d6',
    grass: {
      base: '#617f50',
      light: '#8fa96f',
      dark: '#3e5839',
      tint: '#cde3b3',
    },
    foliage: ['#80a36d', '#9cbc7f', '#588b59'],
    blossom: '#f0b6d0',
    blossomAmount: 0.9,
    flowers: 1,
    snow: 0,
    particle: 'petals',
    particleColors: ['#ffd4e6', '#f7b5d2', '#fff0f5'],
    particleCount: 120,
    atmosphere: '#d4c3e7',
    atmosphereStrength: 0.1,
  },
  summer: {
    key: 'summer',
    name: 'Summer',
    nameZh: '夏',
    description: 'Lush greens, warm air, fireflies after dark.',
    accent: '#d8ff3e',
    grass: {
      base: '#4f723d',
      light: '#86a853',
      dark: '#314f2f',
      tint: '#b9dc8a',
    },
    foliage: ['#4e874b', '#6ca054', '#376b3d'],
    blossom: '#f6ebbb',
    blossomAmount: 0.2,
    flowers: 0.45,
    snow: 0,
    particle: 'fireflies',
    particleColors: ['#d8ff7a', '#bcff5a', '#f8ffd1'],
    particleCount: 42,
    atmosphere: '#b9de9e',
    atmosphereStrength: 0.06,
  },
  autumn: {
    key: 'autumn',
    name: 'Autumn',
    nameZh: '秋',
    description: 'Amber light, turning leaves, a slower breeze.',
    accent: '#f2a34f',
    grass: {
      base: '#6f6b3d',
      light: '#a69c58',
      dark: '#4f4b2f',
      tint: '#d9bf86',
    },
    foliage: ['#b96832', '#d5963f', '#8f432e'],
    blossom: '#e3a95e',
    blossomAmount: 0.3,
    flowers: 0.25,
    snow: 0,
    particle: 'leaves',
    particleColors: ['#d9823d', '#bd5433', '#efb45b', '#9f3929'],
    particleCount: 70,
    atmosphere: '#e0aa73',
    atmosphereStrength: 0.08,
  },
  winter: {
    key: 'winter',
    name: 'Winter',
    nameZh: '冬',
    description: 'Soft snowfall, pale light, a quieter world.',
    accent: '#c3e6ff',
    grass: {
      base: '#c2d2d4',
      light: '#eff7f8',
      dark: '#8fa4ad',
      tint: '#e7f5ff',
    },
    foliage: ['#c9d8dd', '#dce7e9', '#9cb1b8'],
    blossom: '#f6fbff',
    blossomAmount: 0,
    flowers: 0,
    snow: 1,
    particle: 'snow',
    particleColors: ['#ffffff', '#e8f6ff', '#d4ecff'],
    particleCount: 560,
    atmosphere: '#c0d8ef',
    atmosphereStrength: 0.13,
  },
}

function hashString(value) {
  let hash = 2166136261
  for (let index = 0; index < value.length; index += 1) {
    hash ^= value.charCodeAt(index)
    hash = Math.imul(hash, 16777619)
  }
  return hash >>> 0
}

export function getDailySeason(date = new Date(), override = null) {
  if (override && seasons[override]) return override
  const key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
  return SEASON_KEYS[hashString(key) % SEASON_KEYS.length]
}

export function getSeasonConfig(date = new Date(), override = null) {
  return seasons[getDailySeason(date, override)]
}
