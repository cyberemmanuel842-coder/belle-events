import { PRESETS, ADDONS, CENTREPIECES, REGIONS, VENUES, ACTS, DRAPES, ARCHES, FLORALS, LIGHT_PRESETS, COMPANY } from '../data'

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
  if (effective <= 90) tier = { id: 'essential', name: 'Essential' }
  else if (effective <= 260) tier = { id: 'premium', name: 'Premium' }
  else if (effective <= 520) tier = { id: 'pro', name: 'Pro Line Array' }
  else tier = { id: 'concert', name: 'Concert Line Array' }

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
  const notes = []
  if (outdoor) notes.push('Outdoor: subs are cardioid-arrayed to keep bass off neighbours, and the system has weather covers and a rain tarp.')
  if (outdoor && region !== 'coast') notes.push('Upcountry and highland evenings get cold and damp, so we add mic windscreens and a heated equipment tent.')
  if (region === 'coast' && outdoor) notes.push('Salt air: gear is wiped down and covered between sets.')
  if (delays) notes.push(`${delays} delay towers carry clear speech to the back of the lawn.`)
  if (generator) notes.push(`A ${kva} kVA silent generator with changeover is recommended as backup.`)
  if (eventType === 'corporate') notes.push('Includes lectern mic, confidence monitor feed and a recording output.')
  return { tier, tops, subs, mics, mixer, booth, monitors, delays, kva, generator, notes }
}

/** The visitor's selections, grouped, with no prices. */
export function buildPlan(s) {
  const preset = PRESETS[s.eventType]
  const L = layoutFor(s.guests, s.eventType)
  const lines = []
  const add = (group, label) => lines.push({ group, label })

  add('Event', `${preset.label}: planning & on-day coordination`)
  add('Event', `${s.guests} guests · ${L.tables} round tables of ${L.seats}`)
  const venue = VENUES.find((v) => v.id === s.venueId)
  add('Venue', venue ? `${venue.name}, ${venue.area}` : 'Help me find a venue')
  const region = REGIONS.find((r) => r.id === s.region)
  add('Venue', `Location: ${region.label}`)

  const drape = DRAPES.find((d) => d.id === s.decor.drape)
  const arch = ARCHES.find((d) => d.id === s.decor.arch)
  const centre = CENTREPIECES.find((c) => c.id === s.decor.centre)
  const flor = FLORALS.find((d) => d.id === s.decor.florals)
  const light = LIGHT_PRESETS.find((d) => d.id === s.lightPreset)
  add('Decor', `${drape.label} draping · ${flor.label} florals`)
  add('Decor', `${arch.label} · ${centre.label} centrepieces`)
  add('Decor', `${light.label} lighting`)

  ADDONS.forEach((a) => s.addons[a.id] && add('Add-ons', a.label))

  if (s.sound.included) {
    const rec = recommendSound({ guests: s.guests, setting: s.sound.setting, region: s.region, eventType: s.eventType })
    add('Sound & DJ', `${rec.tier.name} PA (${rec.tops} tops, ${rec.subs} subs, ${rec.mics} mics) + DJ, ${s.sound.setting}`)
  }

  s.acts.forEach((id) => {
    const a = ACTS.find((x) => x.id === id)
    if (a) add('Entertainment', `${a.name} (${a.cat})`)
  })

  return { lines, layout: L, count: lines.length }
}

export function planText(s) {
  const p = buildPlan(s)
  const out = [`Hello ${COMPANY.short}! I'd like a quote for this event:`, '']
  if (s.client.name) out.push(`Name: ${s.client.name}`)
  out.push(`Date: ${s.eventDate || 'TBC'}`)
  let group = ''
  p.lines.forEach((l) => {
    if (l.group !== group) { group = l.group; out.push('', `${group}:`) }
    out.push(`• ${l.label}`)
  })
  if (s.songs.firstDance) out.push('', `First dance: ${s.songs.firstDance}`)
  if (s.songs.requests.length) out.push(`Song requests: ${s.songs.requests.join('; ')}`)
  if (s.songs.dnp.length) out.push(`Do NOT play: ${s.songs.dnp.join('; ')}`)
  if (s.client.notes) out.push('', `Notes: ${s.client.notes}`)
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
