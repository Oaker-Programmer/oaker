import QRCode from 'qrcode'
import { writeFileSync } from 'node:fs'
import { resolve } from 'node:path'

const url = 'https://www.facebook.com/share/1E2uwtoxn3/'
const qr = QRCode.create(url, { errorCorrectionLevel: 'H' })
const size = qr.modules.size
const margin = 4
const dimension = size + margin * 2
const scale = 20
const px = dimension * scale
const cells = []

for (let y = 0; y < size; y += 1) {
  for (let x = 0; x < size; x += 1) {
    if (!qr.modules.get(x, y)) continue
    cells.push(`<rect x="${(x + margin) * scale}" y="${(y + margin) * scale}" width="${scale}" height="${scale}"/>`)
  }
}

const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${px} ${px}" width="${px}" height="${px}" role="img" aria-label="QR code linking to Oakar's Facebook page">
<rect width="${px}" height="${px}" fill="#f3efe1"/>
<g fill="#0a0d0c" shape-rendering="crispEdges">${cells.join('')}</g>
<circle cx="${px / 2}" cy="${px / 2}" r="${scale * 2.5}" fill="#f3efe1"/>
<circle cx="${px / 2}" cy="${px / 2}" r="${scale * 1.7}" fill="none" stroke="#0a0d0c" stroke-width="${scale * 0.28}"/>
<circle cx="${px / 2}" cy="${px / 2}" r="${scale * 0.45}" fill="#0a0d0c"/>
</svg>`

const out = resolve('public/images/facebook-qr.svg')
writeFileSync(out, svg)
console.log(`QR ${size}x${size} cells -> ${out}`)
