/**
 * DAY / NIGHT SYSTEM
 * ------------------------------------------------------------------
 * The scene is driven by the visitor's local clock. Palettes are
 * interpolated continuously between keyframes, so the world never
 * snaps from one time of day to another.
 */

export const DAY_PHASES = [
  { key: 'night', start: 19, end: 5, label: 'NIGHT', labelZh: '夜', greeting: 'Good night' },
  { key: 'morning', start: 5, end: 10, label: 'MORNING', labelZh: '晨', greeting: 'Good morning' },
  { key: 'day', start: 10, end: 16, label: 'DAYLIGHT', labelZh: '日', greeting: 'Good afternoon' },
  { key: 'evening', start: 16, end: 19, label: 'GOLDEN HOUR', labelZh: '暮', greeting: 'Good evening' },
]

export const DAY_PALETTES = {
  night: {
    skyTop: '#040916',
    skyHorizon: '#111d33',
    skyBottom: '#1d3048',
    sunColor: '#dce8ff',
    sunGlow: '#91aaf5',
    moonColor: '#f6efd4',
    cloudLight: '#53637f',
    cloudShadow: '#121b2a',
    cloudHighlight: '#a6b5d6',
    cloudSeaSky: '#1a2638',
    ambientColor: '#385074',
    groundColor: '#0f1820',
    fogColor: '#0b1522',
    directIntensity: 0.58,
    ambientIntensity: 0.95,
    starAlpha: 1,
    bloom: 0.68,
    exposure: 1.12,
  },
  preDawn: {
    skyTop: '#091223',
    skyHorizon: '#5a4b5c',
    skyBottom: '#9c6a6e',
    sunColor: '#ffb98b',
    sunGlow: '#ff8a68',
    moonColor: '#f5e7d1',
    cloudLight: '#b297a5',
    cloudShadow: '#322d3e',
    cloudHighlight: '#ffc5a2',
    cloudSeaSky: '#5a5367',
    ambientColor: '#5e5879',
    groundColor: '#21272f',
    fogColor: '#4c4353',
    directIntensity: 0.8,
    ambientIntensity: 0.86,
    starAlpha: 0.28,
    bloom: 0.58,
    exposure: 1.06,
  },
  sunrise: {
    skyTop: '#28415d',
    skyHorizon: '#e9997d',
    skyBottom: '#ffd2a3',
    sunColor: '#ffd19c',
    sunGlow: '#ff9b62',
    moonColor: '#f6ead4',
    cloudLight: '#ffd9bc',
    cloudShadow: '#8a6572',
    cloudHighlight: '#fff0d0',
    cloudSeaSky: '#e8b39e',
    ambientColor: '#887d92',
    groundColor: '#546055',
    fogColor: '#c69786',
    directIntensity: 1.75,
    ambientIntensity: 1.02,
    starAlpha: 0,
    bloom: 0.46,
    exposure: 1.08,
  },
  morning: {
    skyTop: '#4a74a4',
    skyHorizon: '#efc4a2',
    skyBottom: '#fae3c6',
    sunColor: '#ffe5bb',
    sunGlow: '#ffc07e',
    moonColor: '#f8eed6',
    cloudLight: '#fff0df',
    cloudShadow: '#9d9296',
    cloudHighlight: '#fff7eb',
    cloudSeaSky: '#ead3c4',
    ambientColor: '#9eafba',
    groundColor: '#72826a',
    fogColor: '#d0b8a7',
    directIntensity: 2.0,
    ambientIntensity: 1.0,
    starAlpha: 0,
    bloom: 0.3,
    exposure: 1.04,
  },
  day: {
    skyTop: '#3c82bf',
    skyHorizon: '#b7d8e9',
    skyBottom: '#e4eef1',
    sunColor: '#fff7dc',
    sunGlow: '#fff0b5',
    moonColor: '#f6f1dd',
    cloudLight: '#fffdf6',
    cloudShadow: '#8199ad',
    cloudHighlight: '#ffffff',
    cloudSeaSky: '#c5dbe5',
    ambientColor: '#aac6da',
    groundColor: '#78936b',
    fogColor: '#c5dce6',
    directIntensity: 2.35,
    ambientIntensity: 1.05,
    starAlpha: 0,
    bloom: 0.18,
    exposure: 1.02,
  },
  golden: {
    skyTop: '#365778',
    skyHorizon: '#e6a381',
    skyBottom: '#f9d7b0',
    sunColor: '#ffe0a3',
    sunGlow: '#ffb56e',
    moonColor: '#f8eed6',
    cloudLight: '#ffe7cb',
    cloudShadow: '#8a7480',
    cloudHighlight: '#fff5e1',
    cloudSeaSky: '#d6b3aa',
    ambientColor: '#a49aa6',
    groundColor: '#6e7663',
    fogColor: '#c4a596',
    directIntensity: 2.1,
    ambientIntensity: 0.96,
    starAlpha: 0,
    bloom: 0.38,
    exposure: 1.04,
  },
  sunset: {
    skyTop: '#111a2d',
    skyHorizon: '#b46a6b',
    skyBottom: '#e4a373',
    sunColor: '#ffd6a4',
    sunGlow: '#ff8b62',
    moonColor: '#f4ead4',
    cloudLight: '#f3c6b1',
    cloudShadow: '#2b2e46',
    cloudHighlight: '#fff2dc',
    cloudSeaSky: '#b08784',
    ambientColor: '#7b748a',
    groundColor: '#454d45',
    fogColor: '#81666c',
    directIntensity: 1.5,
    ambientIntensity: 1.02,
    starAlpha: 0.03,
    bloom: 0.6,
    exposure: 1.04,
  },
  dusk: {
    skyTop: '#0b1322',
    skyHorizon: '#404358',
    skyBottom: '#795762',
    sunColor: '#eec9b4',
    sunGlow: '#c87a78',
    moonColor: '#f1e7d2',
    cloudLight: '#7b7288',
    cloudShadow: '#1b1c2c',
    cloudHighlight: '#c69b96',
    cloudSeaSky: '#4a4f60',
    ambientColor: '#4f5c7a',
    groundColor: '#252e30',
    fogColor: '#333045',
    directIntensity: 0.8,
    ambientIntensity: 0.9,
    starAlpha: 0.5,
    bloom: 0.64,
    exposure: 1.04,
  },
}

const KEYFRAMES = [
  { hour: 0, palette: DAY_PALETTES.night },
  { hour: 4.4, palette: DAY_PALETTES.night },
  { hour: 5.2, palette: DAY_PALETTES.preDawn },
  { hour: 6.4, palette: DAY_PALETTES.sunrise },
  { hour: 8.2, palette: DAY_PALETTES.morning },
  { hour: 10.5, palette: DAY_PALETTES.day },
  { hour: 14.8, palette: DAY_PALETTES.day },
  { hour: 16.2, palette: DAY_PALETTES.golden },
  { hour: 17.6, palette: DAY_PALETTES.sunset },
  { hour: 19.0, palette: DAY_PALETTES.dusk },
  { hour: 20.4, palette: DAY_PALETTES.night },
  { hour: 24, palette: DAY_PALETTES.night },
]

function parseHex(hex) {
  const value = hex.replace('#', '')
  return [
    Number.parseInt(value.slice(0, 2), 16),
    Number.parseInt(value.slice(2, 4), 16),
    Number.parseInt(value.slice(4, 6), 16),
  ]
}

function lerp(a, b, t) {
  return a + (b - a) * t
}

function lerpHex(a, b, t) {
  const ca = parseHex(a)
  const cb = parseHex(b)
  return `#${ca
    .map((channel, index) =>
      Math.round(lerp(channel, cb[index], t))
        .toString(16)
        .padStart(2, '0'),
    )
    .join('')}`
}

export function getPaletteAtHour(hour) {
  const safeHour = Math.max(0, Math.min(23.999, hour))
  let from = KEYFRAMES[0]
  let to = KEYFRAMES[KEYFRAMES.length - 1]
  for (let index = 0; index < KEYFRAMES.length - 1; index += 1) {
    if (safeHour >= KEYFRAMES[index].hour && safeHour <= KEYFRAMES[index + 1].hour) {
      from = KEYFRAMES[index]
      to = KEYFRAMES[index + 1]
      break
    }
  }
  const span = to.hour - from.hour || 1
  const t = Math.max(0, Math.min(1, (safeHour - from.hour) / span))
  // Smoothstep keeps the change of light velvety rather than linear.
  const eased = t * t * (3 - 2 * t)
  const out = {}
  for (const key of Object.keys(from.palette)) {
    const value = from.palette[key]
    if (typeof value === 'string' && value.startsWith('#')) {
      out[key] = lerpHex(value, to.palette[key], eased)
    } else {
      out[key] = lerp(value, to.palette[key], eased)
    }
  }
  return out
}

export function getPhaseAtHour(hour) {
  if (hour >= 5 && hour < 10) return DAY_PHASES[1]
  if (hour >= 10 && hour < 16) return DAY_PHASES[2]
  if (hour >= 16 && hour < 19) return DAY_PHASES[3]
  return DAY_PHASES[0]
}

export function getClockState(now = new Date(), forcedHour = null) {
  const realHour = forcedHour ?? now.getHours() + now.getMinutes() / 60 + now.getSeconds() / 3600
  const phase = getPhaseAtHour(realHour)
  const palette = getPaletteAtHour(realHour)
  const formattedTime =
    forcedHour === null
      ? now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      : `${String(Math.floor(realHour)).padStart(2, '0')}:${String(
          Math.floor((realHour % 1) * 60),
        ).padStart(2, '0')}`
  return {
    hour: realHour,
    phase,
    palette,
    formattedTime,
    formattedHour: `${String(Math.floor(realHour)).padStart(2, '0')}:${String(
      Math.floor((realHour % 1) * 60),
    ).padStart(2, '0')}`,
  }
}
