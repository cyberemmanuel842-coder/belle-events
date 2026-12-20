import { PRESETS, ADDONS, CENTREPIECES, REGIONS, VENUES, ACTS, DRAPES, ARCHES, FLORALS, LIGHT_PRESETS, COMPANY } from '../data'

export const ksh = (n) => 'KSh ' + Math.round(n).toLocaleString('en-KE')

export function layoutFor(guests, eventType) {
  const seats = PRESETS[eventType]?.seats ?? 10
  const tables = Math.ceil(guests / seats)
  const stageWidth = Math.min(16, 6 + guests / 50)
  const danceSide = Math.min(10, 4 + guests / 90)
  const floorArea = Math.round(guests * 1.4 + 60)
  return { seats, tables, chairs: guests, stageWidth, danceSide, floorArea }
}

/** Sound, PA & DJ recommendation engine. */
export function recommendSound({ guests, setting, region, eventType }) {
  const outdoor = setting === 'outdoor'
  const effective = guests * (outdoor ? 1.5 : 1)
  let tier
  if (effective <= 90) tier = { id: 'essential', name: 'Essential', base: 35000 }
  else if (effective <= 260) tier = { id: 'premium', name: 'Premium', base: 75000 }
  else if (effective <= 520) tier = { id: 'pro', name: 'Pro Line Array', base: 145000 }
  else tier = { id: 'concert', name: 'Concert Line Array', base: 230000 }

  let tops = Math.max(2, Math.ceil(guests / (outdoor ? 45 : 70)))
  if (tops % 2) tops += 1
  const subs = Math.max(1, Math.ceil(tops / (outdoor ? 1.5 : 2)))
  const baseMics = { corporate: 4, wedding: 3, graduation: 2, birthday: 2 }[eventType] ?? 2
  const mics = baseMics + (guests > 300 ? 2 : 0)
  const mixer = effective <= 90 ? '12-ch digital mixer' : effective <= 260 ? '16-ch digital mixer (iPad control)' : effective <= 520 ? '24-ch digital console' : '32-ch digital console + stage box'
  const booth = effective <= 90 ? 'Compact DJ table with skirt' : effective <= 260 ? 'LED-front DJ booth' : 'Branded riser booth with LED front'
  const monitors = guests > 120 ? 2 : 1
  const delays = outdoor && guests > 300 ? 2 : 0
  const kva = Math.ceil((tops * 0.8 + subs * 1.5 + 3 + (delays * 1.2)) * 1.25)
  const generator = outdoor || guests > 300
  const speakerCost = tops * 4500 + subs * 6500 + mics * 2500 + delays * 9000
  const transport = REGIONS.find((r) => r.id === region)?.transport ?? 0
  const price = tier.base + speakerCost + (generator ? 18000 + kva * 600 : 0) + transport * 0.4
  const notes = []
  if (outdoor) notes.push('Outdoor: subs are cardioid-arrayed to keep bass off neighbours, and the system has weather covers and a rain tarp.')
  if (outdoor && region !== 'coast') notes.push('Upcountry and highland evenings get cold and damp, so we add mic windscreens and a heated equipment tent.')
  if (region === 'coast' && outdoor) notes.push('Salt air: gear is wiped down and covered between sets.')
  if (delays) notes.push(`${delays} delay towers carry clear speech to the back of the lawn.`)
  if (generator) notes.push(`A ${kva} kVA silent generator with changeover is recommended as backup.`)
  if (eventType === 'corporate') notes.push('Includes lectern mic, confidence monitor feed and a recording output.')
  return { tier, tops, subs, mics, mixer, booth, monitors, delays, kva, generator, price: Math.round(price / 500) * 500, notes }
}

export function buildQuote(s) {
  const preset = PRESETS[s.eventType]
  const L = layoutFor(s.guests, s.eventType)
  const lines = []
  const add = (group, label, amount) => amount > 0 && lines.push({ group, label, amount })

  add('Planning', `${preset.label}: planning & on-day coordination`, preset.planningFee)
  add('Setup', `${L.tables} tables × ${L.seats} seats, linen & chairs`, L.tables * 4200 + s.guests * 380)

  const centre = CENTREPIECES.find((c) => c.id === s.decor.centre)
  add('Decor', `${centre.label} centrepieces × ${L.tables}`, centre.price * L.tables)
  const drape = DRAPES.find((d) => d.id === s.decor.drape)
  add('Decor', `${drape.label} fabric backdrop & ceiling swags`, 32000 + Math.round(L.stageWidth * 2500))

  ADDONS.forEach((a) => {
    if (!s.addons[a.id]) return
    let amount = a.price
    let label = a.label
    if (a.id === 'stage') { amount = Math.round(a.price * (L.stageWidth / 8)); label += ` (${L.stageWidth.toFixed(1)} m wide)` }
    if (a.id === 'dance') { amount = Math.round(a.price * (L.danceSide / 6)); label += ` (${L.danceSide.toFixed(0)}×${L.danceSide.toFixed(0)} m)` }
    if (a.id === 'uplight') { const fx = Math.max(8, Math.round(s.guests / 15)); amount = a.price + fx * 1500; label += ` (${fx} fixtures)` }
    if (a.id === 'arch') { label += `: ${ARCHES.find((x) => x.id === s.decor.arch).label}` }
    add('Add-ons', label, amount)
  })

  if (s.sound.included) {
    const rec = recommendSound({ guests: s.guests, setting: s.sound.setting, region: s.region, eventType: s.eventType })
    add('Sound & DJ', `${rec.tier.name} PA (${rec.tops} tops, ${rec.subs} subs, ${rec.mics} mics) + DJ`, rec.price)
  }

  s.acts.forEach((id) => {
    const a = ACTS.find((x) => x.id === id)
    if (a) add('Entertainment', `${a.name}: ${a.cat} (${a.unit})`, a.rate)
  })

  const venue = VENUES.find((v) => v.id === s.venueId)
  if (venue) add('Venue', `${venue.name}, ${venue.area} (hire from)`, venue.from)

  const region = REGIONS.find((r) => r.id === s.region)
  add('Logistics', `Crew transport & logistics: ${region.label}`, region.transport)

  const subtotal = lines.reduce((t, l) => t + l.amount, 0)
  const vat = Math.round(subtotal * 0.16)
  return { lines, subtotal, vat, total: subtotal + vat, layout: L }
}

export function quoteText(s) {
  const q = buildQuote(s)
  const preset = PRESETS[s.eventType]
  const drape = DRAPES.find((d) => d.id === s.decor.drape)
  const arch = ARCHES.find((d) => d.id === s.decor.arch)
  const centre = CENTREPIECES.find((d) => d.id === s.decor.centre)
  const flor = FLORALS.find((d) => d.id === s.decor.florals)
  const light = LIGHT_PRESETS.find((d) => d.id === s.lightPreset)
  const venue = VENUES.find((v) => v.id === s.venueId)
  const out = []
  out.push(`Hello ${COMPANY.short}! I'd like a quote:`)
  out.push('')
  if (s.client.name) out.push(`Name: ${s.client.name}`)
  out.push(`Event: ${preset.label}`)
  out.push(`Date: ${s.eventDate || 'TBC'}`)
  out.push(`Guests: ${s.guests} (${q.layout.tables} tables)`)
  out.push(`Venue: ${venue ? `${venue.name}, ${venue.area}` : 'Need help sourcing'}`)
  out.push(`Decor: ${drape.label} drapes · ${arch.label} · ${centre.label} · ${flor.label} florals · ${light.label} lighting`)
  out.push(`Sound: ${s.sound.included ? `${s.sound.setting} setup` : 'not needed'}`)
  if (s.songs.firstDance) out.push(`First dance: ${s.songs.firstDance}`)
  if (s.songs.requests.length) out.push(`Song requests: ${s.songs.requests.join('; ')}`)
  if (s.songs.dnp.length) out.push(`Do NOT play: ${s.songs.dnp.join('; ')}`)
  out.push('')
  out.push('Estimate:')
  q.lines.forEach((l) => out.push(`• ${l.label}: ${ksh(l.amount)}`))
  out.push(`Subtotal ${ksh(q.subtotal)} + VAT ${ksh(q.vat)}`)
  out.push(`TOTAL (indicative): ${ksh(q.total)}`)
  if (s.client.notes) { out.push(''); out.push(`Notes: ${s.client.notes}`) }
  return out.join('\n')
}

export const waLink = (text) => `https://wa.me/${COMPANY.whatsapp}?text=${encodeURIComponent(text)}`
export const mailLink = (subject, body) => `mailto:${COMPANY.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`

/** Deterministic availability per act and date (demo). */
export function availability(actId, date) {
  if (!date) return { label: 'Pick a date', tone: 'muted' }
  let h = 0
  const k = actId + date
  for (let i = 0; i < k.length; i++) h = (h * 31 + k.charCodeAt(i)) >>> 0
  const r = h % 10
  if (r < 6) return { label: 'Available', tone: 'ok' }
  if (r < 8) return { label: 'Limited: 1 slot', tone: 'warn' }
  return { label: 'Booked', tone: 'bad' }
}

export function hasWebGL() {
  try {
    const c = document.createElement('canvas')
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')))
  } catch {
    return false
  }
}
