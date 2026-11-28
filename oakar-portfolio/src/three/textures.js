import * as THREE from 'three'

const cache = new Map()

function createCanvas(size, height = size) {
  const canvas = document.createElement('canvas')
  canvas.width = size
  canvas.height = height
  return canvas
}

function makeTexture(key, size, draw, height = size) {
  if (cache.has(key)) return cache.get(key)
  const canvas = createCanvas(size, height)
  const context = canvas.getContext('2d')
  if (!context) return null
  draw(context, size, height)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.wrapS = THREE.RepeatWrapping
  texture.wrapT = THREE.RepeatWrapping
  texture.needsUpdate = true
  cache.set(key, texture)
  return texture
}

export function mulberry32(seed) {
  let a = seed
  return function random() {
    a |= 0
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function drawGrain(context, width, height, amount = 0.06, count = 4800, seed = 12) {
  const random = mulberry32(seed)
  for (let index = 0; index < count; index += 1) {
    const x = random() * width
    const y = random() * height
    const alpha = random() * amount
    const light = random() > 0.5
    context.fillStyle = light ? `rgba(255,255,255,${alpha})` : `rgba(0,0,0,${alpha})`
    context.fillRect(x, y, 1 + random() * 2, 1 + random() * 2)
  }
}

export function getWoodTexture() {
  return makeTexture(
    'wood',
    512,
    (context, size) => {
      context.fillStyle = '#5b3a22'
      context.fillRect(0, 0, size, size)
      const random = mulberry32(41)
      const plankHeight = 64
      for (let row = 0; row < size / plankHeight; row += 1) {
        const y = row * plankHeight
        const shade = 22 + Math.floor(random() * 23)
        context.fillStyle = `rgb(${66 + shade}, ${40 + shade * 0.65}, ${23 + shade * 0.35})`
        context.fillRect(0, y + 1, size, plankHeight - 2)
        context.strokeStyle = 'rgba(25,12,6,.48)'
        context.lineWidth = 3
        context.beginPath()
        context.moveTo(0, y + 1)
        context.lineTo(size, y + 1)
        context.stroke()
        context.strokeStyle = 'rgba(255,215,164,.08)'
        context.lineWidth = 1
        for (let line = 0; line < 12; line += 1) {
          const lineY = y + 8 + random() * (plankHeight - 16)
          context.beginPath()
          context.moveTo(0, lineY)
          for (let x = 0; x <= size; x += 16) {
            context.lineTo(x, lineY + Math.sin(x * 0.04 + line) * 2 + (random() - 0.5) * 1.4)
          }
          context.stroke()
        }
        // Occasional knots in the timber.
        if (random() > 0.54) {
          const x = 40 + random() * (size - 80)
          const knotY = y + 18 + random() * 28
          context.strokeStyle = 'rgba(38,19,9,.55)'
          context.lineWidth = 2
          for (let ring = 1; ring <= 3; ring += 1) {
            context.beginPath()
            context.ellipse(x, knotY, ring * 5, ring * 2.1, 0.15, 0, Math.PI * 2)
            context.stroke()
          }
        }
      }
      drawGrain(context, size, size, 0.055, 5200, 3)
    },
  )
}

export function getDarkWoodTexture() {
  return makeTexture(
    'wood-dark',
    512,
    (context, size) => {
      context.fillStyle = '#2c1a11'
      context.fillRect(0, 0, size, size)
      const random = mulberry32(91)
      for (let index = 0; index < 30; index += 1) {
        context.strokeStyle = `rgba(${20 + random() * 30}, ${12 + random() * 20}, ${8 + random() * 12}, .35)`
        context.lineWidth = 1 + random() * 2
        context.beginPath()
        const y = random() * size
        context.moveTo(0, y)
        for (let x = 0; x <= size; x += 32) {
          context.lineTo(x, y + Math.sin(x * 0.03 + index) * 5)
        }
        context.stroke()
      }
      drawGrain(context, size, size, 0.04, 3000, 8)
    },
  )
}

export function getRoofTexture() {
  return makeTexture(
    'roof',
    512,
    (context, size) => {
      context.fillStyle = '#241e18'
      context.fillRect(0, 0, size, size)
      const random = mulberry32(18)
      const tileW = 42
      const tileH = 34
      for (let row = -1; row < size / tileH + 1; row += 1) {
        for (let column = -1; column < size / tileW + 1; column += 1) {
          const offset = row % 2 ? tileW / 2 : 0
          const x = column * tileW + offset
          const y = row * tileH
          const shade = 46 + Math.floor(random() * 27)
          context.fillStyle = `rgb(${shade + 12}, ${shade + 4}, ${shade - 5})`
          context.beginPath()
          context.roundRect(x + 1, y + 2, tileW - 3, tileH - 5, 5)
          context.fill()
          context.strokeStyle = 'rgba(12,10,8,.5)'
          context.lineWidth = 2
          context.stroke()
          context.strokeStyle = 'rgba(235,210,175,.09)'
          context.beginPath()
          context.moveTo(x + 4, y + 5)
          context.lineTo(x + tileW - 7, y + 5)
          context.stroke()
        }
      }
      drawGrain(context, size, size, 0.08, 4600, 22)
    },
  )
}

export function getGrassTexture(kind = 'summer') {
  return makeTexture(
    `grass-${kind}`,
    512,
    (context, size) => {
      const palettes = {
        spring: ['#4f6b3f', '#728b53', '#8fa969', '#5e7c49'],
        summer: ['#3f5c2d', '#5d7c38', '#7d9c4a', '#4a682f'],
        autumn: ['#625b34', '#847b44', '#9c8950', '#6b6137'],
        winter: ['#a8b5b5', '#cbd9d8', '#e8f0ef', '#8d9c9e'],
      }
      const colors = palettes[kind] ?? palettes.summer
      context.fillStyle = colors[0]
      context.fillRect(0, 0, size, size)
      const random = mulberry32(seedForKind(kind))
      for (let index = 0; index < 14000; index += 1) {
        const x = random() * size
        const y = random() * size
        const pick = colors[1 + Math.floor(random() * 3)]
        context.fillStyle = pick
        context.globalAlpha = 0.18 + random() * 0.55
        context.fillRect(x, y, 1 + random() * 2.4, 1 + random() * 3.4)
      }
      context.globalAlpha = 1
      for (let index = 0; index < 760; index += 1) {
        const x = random() * size
        const y = random() * size
        const length = 3 + random() * 11
        context.strokeStyle = colors[1 + Math.floor(random() * 3)]
        context.globalAlpha = 0.22 + random() * 0.32
        context.lineWidth = 0.8 + random() * 0.8
        context.beginPath()
        context.moveTo(x, y + 2)
        context.quadraticCurveTo(x + (random() - 0.5) * 6, y - length * 0.55, x + (random() - 0.5) * 9, y - length)
        context.stroke()
      }
      context.globalAlpha = 1
      drawGrain(context, size, size, 0.04, 3200, 4)
    },
  )
}

function seedForKind(kind) {
  if (kind === 'spring') return 10
  if (kind === 'autumn') return 30
  if (kind === 'winter') return 40
  return 20
}

export function getRockTexture() {
  return makeTexture(
    'rock',
    512,
    (context, size) => {
      context.fillStyle = '#5b5244'
      context.fillRect(0, 0, size, size)
      const random = mulberry32(73)
      for (let index = 0; index < 500; index += 1) {
        const x = random() * size
        const y = random() * size
        const radius = 2 + random() * 28
        const shade = 40 + random() * 55
        context.fillStyle = `rgba(${shade + 13}, ${shade + 8}, ${shade - 2}, ${0.05 + random() * 0.12})`
        context.beginPath()
        context.ellipse(x, y, radius, radius * (0.25 + random() * 0.5), random() * Math.PI, 0, Math.PI * 2)
        context.fill()
      }
      context.strokeStyle = 'rgba(28,24,18,.35)'
      for (let index = 0; index < 16; index += 1) {
        context.lineWidth = 0.6 + random() * 1.4
        context.beginPath()
        let x = random() * size
        let y = random() * size
        context.moveTo(x, y)
        for (let step = 0; step < 6; step += 1) {
          x += (random() - 0.5) * 40
          y += random() * 28
          context.lineTo(x, y)
        }
        context.stroke()
      }
      drawGrain(context, size, size, 0.07, 8000, 14)
    },
  )
}

export function getSnowTexture() {
  return makeTexture(
    'snow',
    512,
    (context, size) => {
      context.fillStyle = '#e7eef0'
      context.fillRect(0, 0, size, size)
      const random = mulberry32(101)
      for (let index = 0; index < 1900; index += 1) {
        const x = random() * size
        const y = random() * size
        const alpha = 0.04 + random() * 0.12
        context.fillStyle = random() > 0.42 ? `rgba(255,255,255,${alpha})` : `rgba(160,185,197,${alpha})`
        context.beginPath()
        context.arc(x, y, 0.5 + random() * 2.4, 0, Math.PI * 2)
        context.fill()
      }
      drawGrain(context, size, size, 0.025, 2200, 19)
    },
  )
}

export function getCloudTexture() {
  return makeTexture(
    'cloud-puff',
    512,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      const random = mulberry32(52)
      const centerX = size * 0.5
      const baseY = size * 0.59

      const drawPuff = (x, y, radius, widthScale, heightScale, alpha) => {
        const gradient = context.createRadialGradient(0, 0, 0, 0, 0, radius)
        gradient.addColorStop(0, `rgba(255,255,255,${alpha})`)
        gradient.addColorStop(0.44, `rgba(255,255,255,${alpha * 0.68})`)
        gradient.addColorStop(0.76, `rgba(255,255,255,${alpha * 0.22})`)
        gradient.addColorStop(1, 'rgba(255,255,255,0)')
        context.save()
        context.translate(x, y)
        context.scale(widthScale, heightScale)
        context.fillStyle = gradient
        context.beginPath()
        context.arc(0, 0, radius, 0, Math.PI * 2)
        context.fill()
        context.restore()
      }

      // Wide, flat-bottomed cumulus masses.
      for (let index = 0; index < 13; index += 1) {
        const x = centerX + (random() - 0.5) * size * 0.63
        const y = baseY + (random() - 0.5) * size * 0.075
        const radius = size * (0.13 + random() * 0.15)
        drawPuff(x, y, radius, 1.5 + random() * 0.45, 0.48 + random() * 0.2, 0.4)
      }

      // Billowing crowns stacked above the base.
      for (let index = 0; index < 19; index += 1) {
        const x = centerX + (random() - 0.5) * size * 0.46
        const y = baseY - size * (0.04 + random() * 0.18)
        const radius = size * (0.075 + random() * 0.12)
        drawPuff(x, y, radius, 1.05 + random() * 0.35, 0.85 + random() * 0.25, 0.34)
      }

      // Small sunlit cauliflower tops.
      for (let index = 0; index < 9; index += 1) {
        const x = centerX + (random() - 0.5) * size * 0.34
        const y = baseY - size * (0.19 + random() * 0.08)
        const radius = size * (0.05 + random() * 0.07)
        drawPuff(x, y, radius, 0.9 + random() * 0.3, 0.85 + random() * 0.3, 0.42)
      }

      // Soft base shadow makes the cloud sit, rather than float as a blur.
      const base = context.createRadialGradient(centerX, baseY + 34, 18, centerX, baseY + 34, size * 0.34)
      base.addColorStop(0, 'rgba(210,216,230,.2)')
      base.addColorStop(0.6, 'rgba(210,216,230,.06)')
      base.addColorStop(1, 'rgba(210,216,230,0)')
      context.save()
      context.scale(1, 0.32)
      context.fillStyle = base
      context.beginPath()
      context.arc(centerX, (baseY + 34) / 0.32, size * 0.34, 0, Math.PI * 2)
      context.fill()
      context.restore()
    },
  )
}

export function getGlowTexture() {
  return makeTexture(
    'glow',
    256,
    (context, size) => {
      const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.12, 'rgba(255,255,255,.9)')
      gradient.addColorStop(0.36, 'rgba(255,255,255,.28)')
      gradient.addColorStop(0.68, 'rgba(255,255,255,.055)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, size, size)
    },
  )
}

export function getSunTexture() {
  return makeTexture(
    'sun',
    256,
    (context, size) => {
      const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.23, 'rgba(255,250,225,.95)')
      gradient.addColorStop(0.29, 'rgba(255,242,200,.35)')
      gradient.addColorStop(0.5, 'rgba(255,224,158,.08)')
      gradient.addColorStop(1, 'rgba(255,218,144,0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, size, size)
    },
  )
}

export function getSunDiskTexture() {
  return makeTexture(
    'sun-disk',
    256,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      const center = size / 2
      const gradient = context.createRadialGradient(center, center, 0, center, center, center)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.36, 'rgba(255,255,250,1)')
      gradient.addColorStop(0.43, 'rgba(255,249,224,.72)')
      gradient.addColorStop(0.54, 'rgba(255,236,193,.2)')
      gradient.addColorStop(1, 'rgba(255,230,176,0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, size, size)
    },
  )
}

export function getMoonTexture() {
  return makeTexture(
    'moon',
    256,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      const random = mulberry32(88)
      const cx = size / 2
      const cy = size / 2
      const radius = size * 0.2
      const glow = context.createRadialGradient(cx, cy, radius, cx, cy, size / 2)
      glow.addColorStop(0, 'rgba(238,245,255,.3)')
      glow.addColorStop(0.45, 'rgba(196,218,255,.11)')
      glow.addColorStop(1, 'rgba(196,218,255,0)')
      context.fillStyle = glow
      context.fillRect(0, 0, size, size)
      const surface = context.createRadialGradient(cx - 15, cy - 15, 2, cx, cy, radius)
      surface.addColorStop(0, '#fffdf1')
      surface.addColorStop(0.7, '#e8e9d8')
      surface.addColorStop(1, '#c4c8bd')
      context.fillStyle = surface
      context.beginPath()
      context.arc(cx, cy, radius, 0, Math.PI * 2)
      context.fill()
      for (let index = 0; index < 18; index += 1) {
        const angle = random() * Math.PI * 2
        const distance = Math.sqrt(random()) * radius * 0.78
        const crater = 1 + random() * 7
        context.fillStyle = `rgba(123,139,137,${0.08 + random() * 0.18})`
        context.beginPath()
        context.arc(cx + Math.cos(angle) * distance, cy + Math.sin(angle) * distance, crater, 0, Math.PI * 2)
        context.fill()
      }
    },
  )
}

export function getStarTexture() {
  return makeTexture(
    'star',
    64,
    (context, size) => {
      const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
      gradient.addColorStop(0, 'rgba(255,255,255,1)')
      gradient.addColorStop(0.26, 'rgba(255,255,255,.8)')
      gradient.addColorStop(0.6, 'rgba(255,255,255,.12)')
      gradient.addColorStop(1, 'rgba(255,255,255,0)')
      context.fillStyle = gradient
      context.fillRect(0, 0, size, size)
    },
  )
}

export function getParticleTexture(kind = 'snow') {
  return makeTexture(
    `particle-${kind}`,
    64,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      const c = size / 2
      if (kind === 'petal') {
        context.save()
        context.translate(c, c)
        context.rotate(-0.5)
        const gradient = context.createLinearGradient(-15, -18, 16, 18)
        gradient.addColorStop(0, 'rgba(255,255,255,.96)')
        gradient.addColorStop(0.6, 'rgba(255,255,255,.78)')
        gradient.addColorStop(1, 'rgba(255,255,255,.2)')
        context.fillStyle = gradient
        context.beginPath()
        context.ellipse(0, 0, 12, 23, 0, 0, Math.PI * 2)
        context.fill()
        context.restore()
      } else if (kind === 'leaf') {
        context.save()
        context.translate(c, c)
        context.rotate(0.6)
        context.fillStyle = 'rgba(255,255,255,.9)'
        context.beginPath()
        context.moveTo(-17, 0)
        context.quadraticCurveTo(0, -23, 20, -2)
        context.quadraticCurveTo(2, 22, -17, 0)
        context.fill()
        context.strokeStyle = 'rgba(80,70,40,.36)'
        context.lineWidth = 1.3
        context.beginPath()
        context.moveTo(-14, 0)
        context.lineTo(15, -2)
        context.stroke()
        context.restore()
      } else {
        const gradient = context.createRadialGradient(c, c, 0, c, c, c)
        gradient.addColorStop(0, 'rgba(255,255,255,1)')
        gradient.addColorStop(0.3, 'rgba(255,255,255,.93)')
        gradient.addColorStop(0.7, 'rgba(255,255,255,.28)')
        gradient.addColorStop(1, 'rgba(255,255,255,0)')
        context.fillStyle = gradient
        context.fillRect(0, 0, size, size)
      }
    },
  )
}

export function getSmokeTexture() {
  return makeTexture(
    'smoke',
    256,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      const random = mulberry32(66)
      for (let index = 0; index < 16; index += 1) {
        const x = size / 2 + (random() - 0.5) * 45
        const y = size / 2 + (random() - 0.5) * 45
        const radius = 30 + random() * 65
        const gradient = context.createRadialGradient(x, y, 0, x, y, radius)
        gradient.addColorStop(0, 'rgba(255,255,255,.12)')
        gradient.addColorStop(0.55, 'rgba(255,255,255,.055)')
        gradient.addColorStop(1, 'rgba(255,255,255,0)')
        context.fillStyle = gradient
        context.fillRect(0, 0, size, size)
      }
    },
  )
}

export function getLaptopScreenTexture() {
  if (cache.has('laptop')) return cache.get('laptop')
  const canvas = createCanvas(512, 320)
  const context = canvas.getContext('2d')
  if (!context) return null
  context.fillStyle = '#06130f'
  context.fillRect(0, 0, 512, 320)
  const gradient = context.createLinearGradient(0, 0, 512, 320)
  gradient.addColorStop(0, 'rgba(216,255,62,.15)')
  gradient.addColorStop(0.6, 'rgba(30,90,80,.15)')
  gradient.addColorStop(1, 'rgba(0,0,0,0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, 512, 320)
  context.fillStyle = '#d8ff3e'
  context.font = '600 132px "Microsoft YaHei", "Noto Sans SC", sans-serif'
  context.textAlign = 'center'
  context.fillText('译', 402, 185)
  context.globalAlpha = 0.5
  context.fillStyle = '#b8d8c1'
  context.font = '16px "Courier New", monospace'
  const lines = ['const meaning = carryAcross(words)', 'tone: warm  ·  context: preserved', '→ 语言，是相遇的桥。']
  lines.forEach((line, index) => {
    context.fillText(line, 165, 257 + index * 22)
  })
  context.globalAlpha = 0.8
  context.strokeStyle = 'rgba(216,255,62,.4)'
  context.lineWidth = 2
  context.strokeRect(18, 18, 476, 284)
  context.fillStyle = 'rgba(216,255,62,.75)'
  context.font = '12px Arial'
  context.textAlign = 'left'
  context.fillText('OAKAR / TRANSLATION DESK', 32, 44)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  texture.needsUpdate = true
  cache.set('laptop', texture)
  return texture
}

export function getLanternCharacterTexture() {
  return makeTexture(
    'lantern-character',
    128,
    (context, size) => {
      context.clearRect(0, 0, size, size)
      context.fillStyle = 'rgba(35,9,4,.7)'
      context.font = 'bold 76px "Microsoft YaHei", "Noto Sans SC", serif'
      context.textAlign = 'center'
      context.textBaseline = 'middle'
      context.fillText('福', size / 2, size / 2 + 5)
    },
  )
}

export function getSignTexture() {
  return makeTexture(
    'sign',
    256,
    (context, width, height) => {
      context.fillStyle = '#332217'
      context.fillRect(0, 0, width, height)
      context.strokeStyle = 'rgba(214,184,125,.28)'
      context.lineWidth = 3
      context.strokeRect(8, 8, width - 16, height - 16)
      context.fillStyle = '#d8ff3e'
      context.font = '600 34px Arial'
      context.textAlign = 'center'
      context.fillText('OAKAR', width / 2, 54)
      context.fillStyle = 'rgba(240,232,213,.5)'
      context.font = '15px Arial'
      context.fillText('TRANSLATION DESK', width / 2, 84)
    },
    128,
  )
}
