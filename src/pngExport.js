import { APP_NAME } from './brand.js'
import { crestInitials, markCrestBroken } from './crests.js'

const SITE = 'tablekings.vercel.app'
const DISPLAY = '"Barlow Condensed", "Arial Narrow", system-ui, sans-serif'
const BODY = '"Barlow", system-ui, sans-serif'
// One brand look for every shared image, taken from the logo.
const C = { bg: '#17181c', card: '#22242a', alt: '#1d1f24', line: '#34363f', ink: '#ffffff', soft: '#a9adb8', red: '#d81f2f', gold: '#ffc83d', silver: '#ffffff', bronze: '#8d909c', win: '#16a34a', loss: '#dc2626', draw: '#6b7280' }
const PAD = 48, HEAD = 270, FOOT = 96

const wait = (ms) => new Promise((done) => setTimeout(done, ms))
// A slow or missing picture must never stop the download.
const load = (src) => !src ? Promise.resolve(null) : Promise.race([wait(5000).then(() => null), new Promise((done) => {
  const i = new Image()
  i.crossOrigin = 'anonymous'
  i.onload = () => done(i)
  i.onerror = () => { markCrestBroken(src); done(null) }
  i.src = src
})])

async function loadFonts() {
  try {
    await Promise.race([wait(2500), Promise.all([
      document.fonts.load('800 52px "Barlow Condensed"'),
      document.fonts.load('700 24px "Barlow Condensed"'),
      document.fonts.load('600 24px "Barlow"'),
    ])])
  } catch { /* fallback fonts still draw */ }
}

function pen(W, H) {
  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  const box = (x, y, w, h, r, fill) => {
    r = Math.min(r, w / 2, h / 2)
    g.beginPath()
    g.moveTo(x + r, y)
    g.arcTo(x + w, y, x + w, y + h, r)
    g.arcTo(x + w, y + h, x, y + h, r)
    g.arcTo(x, y + h, x, y, r)
    g.arcTo(x, y, x + w, y, r)
    g.closePath()
    g.fillStyle = fill
    g.fill()
  }
  const text = (s, x, y, size, color = C.ink, { align = 'left', max, face = DISPLAY, weight = 800 } = {}) => {
    g.font = `${weight} ${size}px ${face}`
    g.fillStyle = color
    g.textAlign = align
    g.fillText(String(s ?? '-'), x, y, max)
  }
  const circle = (x, y, r, fill) => { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fillStyle = fill; g.fill() }
  const crest = (img, x, y, size, label) => {
    if (!img) {
      circle(x, y, size / 2, C.line)
      text(crestInitials(label), x, y + size * 0.14, Math.round(size * 0.4), C.ink, { align: 'center', max: size * 0.8 })
      return
    }
    const iw = img.naturalWidth || size, ih = img.naturalHeight || size
    const k = size / Math.max(iw, ih)
    g.drawImage(img, x - iw * k / 2, y - ih * k / 2, iw * k, ih * k)
  }
  // Position badge in the logo's colours: gold, white, grey.
  const rank = (n, x, y) => {
    const fill = [C.gold, C.silver, C.bronze][n - 1]
    if (fill) circle(x, y, 22, fill)
    text(n, x, y + 10, 28, fill ? C.bg : C.soft, { align: 'center' })
  }
  return { canvas, g, box, text, circle, crest, rank }
}

async function frame(p, W, H, title, subtitle) {
  const logo = await load('/logo-mark.svg')
  p.box(0, 0, W, H, 0, C.bg)
  p.box(0, 0, W, 10, 0, C.red)
  if (logo) p.g.drawImage(logo, PAD, 40, 104, 72)
  p.text('Table', PAD + 122, 90, 40, C.red)
  p.g.font = `800 40px ${DISPLAY}`
  p.text('Kings', PAD + 122 + p.g.measureText('Table').width, 90, 40)
  p.text(title, PAD, 196, 68, C.ink, { max: W - PAD * 2 })
  p.text(subtitle || APP_NAME, PAD, 238, 26, C.soft, { max: W - PAD * 2, face: BODY, weight: 600 })
  p.box(PAD, H - FOOT + 18, W - PAD * 2, 2, 0, C.line)
  p.text(SITE, PAD, H - 36, 26, C.soft, { face: BODY, weight: 600 })
  p.text(APP_NAME, W - PAD, H - 36, 30, C.gold, { align: 'right' })
}

/* ---------- show the finished picture, with Share and Save ---------- */

function openSheet() {
  const el = (tag, css, text) => {
    const n = document.createElement(tag)
    n.style.cssText = css
    if (text) n.textContent = text
    return n
  }
  const wrap = el('div', 'position:fixed;inset:0;z-index:100000;background:rgba(10,11,14,.94);display:flex;flex-direction:column;align-items:center;gap:12px;padding:16px;box-sizing:border-box')
  wrap.setAttribute('role', 'dialog')
  wrap.setAttribute('aria-label', 'Image preview')
  const stage = el('div', 'flex:1;min-height:0;width:100%;overflow:auto;text-align:center;color:#fff;font:600 16px Barlow,system-ui,sans-serif', 'Creating image…')
  const bar = el('div', 'display:flex;gap:10px;flex-wrap:wrap;justify-content:center')
  const style = 'padding:12px 22px;border:0;border-radius:999px;font:700 16px Barlow,system-ui,sans-serif;cursor:pointer;text-decoration:none;'
  let url = ''
  const close = el('button', style + 'background:#34363f;color:#fff', 'Close')
  close.type = 'button'
  close.onclick = () => { wrap.remove(); if (url) URL.revokeObjectURL(url) }
  bar.append(close)
  wrap.append(stage, bar)
  document.body.append(wrap)
  return {
    fail() { stage.textContent = 'Could not create the image. Please try again.' },
    show(blob, filename) {
      url = URL.createObjectURL(blob)
      const img = el('img', 'max-width:100%;height:auto;border-radius:12px')
      img.src = url
      img.alt = filename
      stage.textContent = ''
      stage.append(img, el('p', 'opacity:.75;font-size:14px', 'If Save does nothing, press and hold the picture.'))
      const save = el('a', style + 'background:#d81f2f;color:#fff', 'Save image')
      save.href = url
      save.download = filename
      bar.prepend(save)
      const file = typeof File === 'function' ? new File([blob], filename, { type: 'image/png' }) : null
      if (file && navigator.canShare?.({ files: [file] })) {
        const share = el('button', style + 'background:#ffc83d;color:#17181c', 'Share')
        share.type = 'button'
        share.onclick = () => navigator.share({ files: [file] }).catch(() => {})
        bar.prepend(share)
      }
    },
  }
}

async function deliver(filename, draw) {
  const sheet = openSheet()
  try {
    await loadFonts()
    const canvas = await draw()
    const blob = await new Promise((done) => canvas.toBlob(done, 'image/png'))
    if (!blob) throw new Error('empty image')
    sheet.show(blob, filename.toLowerCase().replace(/[^a-z0-9.-]+/g, '-'))
  } catch (err) {
    console.error('PNG export failed', err)
    sheet.fail()
  }
}

/* ---------- tables, stat cards, fixtures ---------- */

export function downloadStatPng({ filename, title, subtitle, columns = [], rows = [], cards, fixtureRows }) {
  return deliver(filename || 'tablekings.png', async () => {
    const items = fixtureRows || (cards?.length ? cards : rows)
    const urls = [...new Set(items.flatMap((x) => [x.crest, x.homeCrest, x.awayCrest]).filter(Boolean))]
    const images = new Map(await Promise.all(urls.map(async (u) => [u, await load(u)])))
    const table = !fixtureRows && !cards?.length
    const rankAt = columns.findIndex((n) => n === '#' || n === 'Rank')
    const nameAt = columns.findIndex((n) => n === 'Player' || n === 'Player / Club')

    // Every column gets the room its longest value needs, so nothing is squashed.
    let widths = [], W = 1080
    if (table) {
      const m = document.createElement('canvas').getContext('2d')
      widths = columns.map((name, i) => {
        if (i === rankAt) return 76
        if (rows.some((r) => Array.isArray(r.cells[i]))) return 176
        m.font = `700 24px ${DISPLAY}`
        let w = m.measureText(name).width
        m.font = `800 30px ${DISPLAY}`
        rows.forEach((r) => { w = Math.max(w, m.measureText(String(r.cells[i] ?? '-')).width + (i === nameAt ? 58 : 0)) })
        return Math.ceil(Math.min(w, i === nameAt ? 420 : 300)) + 30
      })
      const used = widths.reduce((a, b) => a + b, 0)
      const spare = 1080 - PAD * 2 - used
      if (spare > 0) widths[nameAt >= 0 ? nameAt : widths.length - 1] += spare
      W = Math.max(1080, used + PAD * 2)
    }

    const tall = fixtureRows?.some((r) => r.note)
    const step = fixtureRows ? (tall ? 168 : 132) : cards?.length ? 132 : 76
    const H = HEAD + (table ? 56 : 0) + Math.max(items.length, 1) * step + FOOT + 16
    const p = pen(W, H)
    await frame(p, W, H, title, subtitle)
    let y = HEAD

    if (table) {
      let x = PAD
      columns.forEach((name, i) => {
        const center = i !== nameAt
        p.text(String(name).toUpperCase(), center ? x + widths[i] / 2 : x + 14, y + 32, 22, C.soft, { align: center ? 'center' : 'left', max: widths[i] - 8, weight: 700 })
        x += widths[i]
      })
      y += 56
    }
    if (!items.length) p.text('Nothing to show yet', W / 2, y + 44, 30, C.soft, { align: 'center', face: BODY, weight: 600 })

    items.forEach((r, n) => {
      if (fixtureRows) {
        p.box(PAD, y, W - PAD * 2, tall ? 152 : 116, 22, C.card)
        p.crest(images.get(r.homeCrest), PAD + 84, y + 58, 72, r.homeName)
        p.crest(images.get(r.awayCrest), W - PAD - 84, y + 58, 72, r.awayName)
        p.text(r.homeName, PAD + 140, y + 70, 36, C.ink, { max: 270 })
        p.text(r.awayName, W - PAD - 140, y + 70, 36, C.ink, { align: 'right', max: 270 })
        const score = r.statusLabel || 'VS'
        p.box(W / 2 - 68, y + 26, 136, 66, 33, score === 'VS' ? C.line : C.red)
        p.text(score, W / 2, y + 72, 38, C.ink, { align: 'center', max: 116 })
        if (r.note) p.text(r.note, W / 2, y + 130, 22, C.soft, { align: 'center', max: W - PAD * 4, face: BODY, weight: 600 })
      } else if (cards?.length) {
        p.box(PAD, y, W - PAD * 2, 116, 22, C.card)
        p.crest(images.get(r.crest), PAD + 72, y + 58, 68, r.m || r.k)
        p.text(String(r.k).toUpperCase(), PAD + 128, y + 46, 24, C.soft, { max: 600, weight: 700 })
        p.text(r.m, PAD + 128, y + 90, 38, C.ink, { max: 600 })
        p.text(r.v, W - PAD - 32, y + 78, 56, C.gold, { align: 'right', max: 240 })
      } else {
        p.box(PAD, y, W - PAD * 2, 68, 18, n === 0 ? '#3a2226' : n % 2 ? C.alt : C.card)
        if (n === 0) p.box(PAD, y + 12, 7, 44, 4, C.red)
        let x = PAD
        r.cells.forEach((v, i) => {
          const w = widths[i], mid = x + w / 2
          if (i === rankAt) p.rank(n + 1, mid, y + 34)
          else if (i === nameAt) {
            p.crest(images.get(r.crest), x + 32, y + 34, 42, v)
            p.text(v, x + 66, y + 45, 32, C.ink, { max: w - 76 })
          } else if (Array.isArray(v)) {
            const start = mid - (v.length * 34 - 6) / 2
            v.forEach((res, j) => {
              p.box(start + j * 34, y + 20, 28, 28, 8, res === 'W' ? C.win : res === 'L' ? C.loss : C.draw)
              p.text(res, start + j * 34 + 14, y + 41, 20, C.ink, { align: 'center' })
            })
          } else p.text(v, mid, y + 45, 30, columns[i] === 'PTS' ? C.gold : C.ink, { align: 'center', max: w - 10 })
          x += w
        })
      }
      y += step
    })
    return p.canvas
  })
}

/* ---------- head to head ---------- */

export function downloadH2HPng({ playerA, playerB, crestA, crestB, h2hSummary: s }) {
  return deliver(`h2h-${playerA.name}-vs-${playerB.name}.png`, async () => {
    const [imgA, imgB] = await Promise.all([load(crestA), load(crestB)])
    const stats = [
      ['Head-to-head goals', s.goalsA, s.goalsB],
      ['Biggest win', s.biggestA, s.biggestB],
      ['League points', playerA.pts ?? 0, playerB.pts ?? 0],
      ['Goals for', playerA.gf ?? 0, playerB.gf ?? 0],
      ['Goals against', playerA.ga ?? 0, playerB.ga ?? 0],
    ]
    const meetings = s.meetings.slice(0, 6)
    const W = 1080
    const H = HEAD + 300 + stats.length * 68 + 70 + Math.max(meetings.length, 1) * 64 + FOOT + 16
    const p = pen(W, H)
    await frame(p, W, H, 'Head to head', `${s.totalPlayed} played · ${s.draws} drawn`)

    p.box(PAD, HEAD, W - PAD * 2, 276, 26, C.card)
    ;[[playerA, imgA, PAD + 160, s.winsA], [playerB, imgB, W - PAD - 160, s.winsB]].forEach(([pl, img, x, wins]) => {
      const club = pl.club_name || pl.club || ''
      p.crest(img, x, HEAD + 84, 112, club || pl.name)
      p.text(pl.name, x, HEAD + 182, 38, C.ink, { align: 'center', max: 280 })
      p.text(club, x, HEAD + 214, 24, C.soft, { align: 'center', max: 280, weight: 700 })
      p.text(`${wins} ${wins === 1 ? 'win' : 'wins'}`, x, HEAD + 254, 30, C.gold, { align: 'center' })
    })
    p.text(`${s.winsA} - ${s.winsB}`, W / 2, HEAD + 156, 82, C.ink, { align: 'center', max: 300 })

    let y = HEAD + 300
    stats.forEach(([label, a, b], i) => {
      p.box(PAD, y, W - PAD * 2, 60, 16, i % 2 ? C.alt : C.card)
      p.text(a, PAD + 40, y + 41, 32)
      p.text(label, W / 2, y + 39, 26, C.soft, { align: 'center', weight: 700 })
      p.text(b, W - PAD - 40, y + 41, 32, C.ink, { align: 'right' })
      y += 68
    })

    p.text('MEETINGS', PAD, y + 44, 26, C.soft)
    y += 70
    if (!meetings.length) p.text('No meetings yet', PAD, y + 34, 26, C.soft, { face: BODY, weight: 600 })
    meetings.forEach((m) => {
      const played = m.status === 'played' && m.home_score != null && m.away_score != null
      const name = (id) => (String(id) === String(playerA.id) ? playerA.name : playerB.name)
      const stage = !m.stage || m.stage === 'league' ? `MD${m.matchday || '-'}` : String(m.stage).toUpperCase()
      p.box(PAD, y, W - PAD * 2, 56, 28, C.card)
      p.text(stage, PAD + 30, y + 37, 24, C.red)
      p.text(`${name(m.home_id)}  v  ${name(m.away_id)}`, W / 2, y + 38, 28, C.ink, { align: 'center', max: 620 })
      p.text(played ? `${m.home_score} - ${m.away_score}` : 'VS', W - PAD - 30, y + 38, 28, played ? C.gold : C.soft, { align: 'right' })
      y += 64
    })
    return p.canvas
  })
}
