'use strict'
// Separa las capas del afiche oficial v09 para la portada animada.
// Uso: node scripts/portada-capas.cjs "/ruta/SIERRA-v09-maestro.svg"
// El maestro vive en LaCie: SIERRA CIERRE/Identidad y póster/poster-v09/Control.
// Cada capa sale recortada a su caja; capas.json guarda la posición en el afiche (0..1).
const fs = require('fs'), path = require('path'), crypto = require('crypto')
const sharp = require('sharp')
sharp.cache(false)
const src = process.argv[2]
const out = path.join(__dirname, '..', 'public', 'portada')
fs.mkdirSync(out, { recursive: true })
const s = fs.readFileSync(src, 'utf8')
const at = k => { const i = s.indexOf(k); if (i < 0) throw new Error('falta ' + k); return i }
const i = {
  paisaje: at('<image id="paisaje"'), ladislao: at('<g id="ladislao"'), rosalia: at('<g id="rosalia"'),
  margarita: at('<g id="margarita"'), escuela: at('<g id="escuela"'), arrieros: at('<g id="arrieros"'),
  luz: at('<defs><radialGradient id="luz"'), titulo: at('<g id="titulo-original"'), creditos: at('<g id="creditos"'),
}
const end = s.lastIndexOf('</svg>')
const luzEnd = s.lastIndexOf('</g>', i.titulo)
const head = vb => `<svg xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="${vb}">`
// [nombre, fragmento, viewBox, ancho de salida en px del afiche completo, opaca]
const capas = [
  ['fondo', s.slice(i.paisaje, i.ladislao), '0 0 1024 1536', 2048, true],
  ['ladislao', s.slice(i.ladislao, i.rosalia), '0 0 1024 1536', 1600],
  ['rosalia', s.slice(i.rosalia, i.margarita), '0 0 1024 1536', 1600],
  ['margarita', s.slice(i.margarita, i.escuela), '0 0 1024 1536', 1600],
  ['escuela', s.slice(i.escuela, i.arrieros), '0 0 1024 1536', 1600],
  ['arrieros', s.slice(i.arrieros, i.luz), '0 0 1024 1536', 1600],
  ['luz', s.slice(i.luz, luzEnd), '0 0 1024 1536', 512],
  ['titulo', s.slice(i.titulo, i.creditos), '0 0 3600 5400', 1600],
  ['creditos', s.slice(i.creditos, end), '0 0 3600 5400', 1600],
]
;(async () => {
  const meta = {}
  for (const [name, frag, vb, w, opaque] of capas) {
    const svg = Buffer.from(head(vb) + frag + '</svg>')
    const vw = +vb.split(' ')[2]
    const raw = await sharp(svg, { unlimited: true, density: 72 * w / vw, limitInputPixels: false }).png().toBuffer()
    const full = await sharp(raw).metadata()
    let img = sharp(raw), box = { left: 0, top: 0, width: full.width, height: full.height }
    if (!opaque) {
      const { info } = await sharp(raw).trim({ threshold: 0 }).toBuffer({ resolveWithObject: true })
      box = { left: -info.trimOffsetLeft, top: -info.trimOffsetTop, width: info.width, height: info.height }
      img = sharp(raw).extract(box)
    } else img = img.removeAlpha()
    const file = name + '.webp'
    await img.webp({ quality: opaque ? 80 : 82, alphaQuality: 90, effort: 6 }).toFile(path.join(out, file))
    const buf = fs.readFileSync(path.join(out, file))
    meta[name] = {
      src: '/portada/' + file,
      x: +(box.left / full.width).toFixed(5), y: +(box.top / full.height).toFixed(5),
      w: +(box.width / full.width).toFixed(5), h: +(box.height / full.height).toFixed(5),
      px: [box.width, box.height], bytes: buf.length,
      sha256: crypto.createHash('sha256').update(buf).digest('hex'),
    }
    console.log(name, meta[name].px.join('x'), Math.round(buf.length / 1024) + ' KB')
  }
  meta._procedencia = 'Capas del afiche oficial SIERRA v09 (18/12/2026), separadas del maestro SVG sin redibujar. Rostros, escuela y llegada: fotogramas de SIERRA. Fondo: placa compuesta del afiche (ver Procedencia.md de v09). Título, firma, créditos y logos: gráfica de la v08.'
  meta._maestro_sha256 = crypto.createHash('sha256').update(fs.readFileSync(src)).digest('hex')
  fs.writeFileSync(path.join(out, 'capas.json'), JSON.stringify(meta, null, 1))
})().catch(e => { console.error(e); process.exitCode = 1 })
