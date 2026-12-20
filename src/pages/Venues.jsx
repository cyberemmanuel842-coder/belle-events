import { useMemo, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { REGIONS, VENUES } from '../data'
import { usePlan } from '../store'
import { PageHeader, Segmented, TiltCard } from '../components/ui'
import { ksh } from '../lib/logic'

const late = (c) => c === 'None' || c >= '23:00'

function VenueArt({ v }) {
  const hue = { coast: [195, 330], nairobi: [260, 320], upcountry: [140, 30] }[v.region]
  return (
    <div className={`venue-art set-${v.setting}`} style={{ '--h1': hue[0], '--h2': hue[1] }}>
      <span className="va-sun" />
      <span className="va-ground" />
      {v.setting !== 'indoor' && <span className="va-tent" />}
      {v.setting !== 'outdoor' && <span className="va-hall" />}
      <span className="va-cap">{v.capacity}</span>
    </div>
  )
}

export default function Venues() {
  const { state, dispatch, notify } = usePlan()
  const nav = useNavigate()
  const [region, setRegion] = useState('all')
  const [setting, setSetting] = useState('all')
  const [minCap, setMinCap] = useState(Math.min(state.guests, 600))
  const [flags, setFlags] = useState({ parking: false, generator: false, tent: false, late: false })
  const [q, setQ] = useState('')

  const list = useMemo(() => VENUES.filter((v) =>
    (region === 'all' || v.region === region) &&
    (setting === 'all' || v.setting === setting || v.setting === 'both') &&
    v.capacity >= minCap &&
    (!flags.parking || v.parking) && (!flags.generator || v.generator) && (!flags.tent || v.tent) && (!flags.late || late(v.curfew)) &&
    (!q || `${v.name} ${v.area}`.toLowerCase().includes(q.toLowerCase()))
  ), [region, setting, minCap, flags, q])

  const use = (v) => {
    dispatch({ type: 'venue', venue: v })
    notify(`${v.name} added to your plan`)
    nav('/configurator', { viewTransition: true })
  }

  return (
    <>
      <PageHeader eyebrow="Venue Sourcing Directory" title="Find the right venue." script="coast, city or countryside" vt="svc-venues">
        Filter venues on the coast, in Nairobi and upcountry by capacity, parking, generator backup, noise curfew and space for a rain-plan tent. Choose "Use this venue" to send it to the configurator and your quote.
      </PageHeader>

      <section className="section venues-section">
        <div className="container">
          <div className="filters panel">
            <div className="filter-row">
              <Segmented name="vregion" value={region} onChange={setRegion} options={[{ id: 'all', label: 'All regions' }, ...REGIONS.map((r) => ({ id: r.id, label: r.label }))]} />
              <Segmented name="vsetting" value={setting} onChange={setSetting} options={[{ id: 'all', label: 'Any' }, { id: 'indoor', label: 'Indoor' }, { id: 'outdoor', label: 'Outdoor' }]} />
            </div>
            <div className="filter-row">
              <label className="cap-filter">
                <span>Min. capacity <b>{minCap}</b></span>
                <input type="range" min={0} max={600} step={10} value={minCap} onChange={(e) => setMinCap(+e.target.value)} className="range sm" style={{ '--p': `${(minCap / 600) * 100}%` }} />
              </label>
              <div className="flag-chips">
                {[['parking', 'Parking'], ['generator', 'Backup generator'], ['tent', 'Rain-plan tent space'], ['late', 'Curfew 23:00 or later']].map(([k, l]) => (
                  <button key={k} className={`chip ${flags[k] ? 'on' : ''}`} aria-pressed={flags[k]} onClick={() => setFlags({ ...flags, [k]: !flags[k] })}>{flags[k] ? '✓ ' : ''}{l}</button>
                ))}
              </div>
              <input className="search" type="search" placeholder="Search name or area" value={q} onChange={(e) => setQ(e.target.value)} aria-label="Search venues" />
            </div>
          </div>
          <p className="result-count" aria-live="polite">{list.length} venue{list.length !== 1 ? 's' : ''} match · <span className="muted">sample listings for illustration</span></p>

          <motion.div className="venue-grid" layout>
            <AnimatePresence mode="popLayout">
              {list.map((v) => (
                <motion.div key={v.id} layout initial={{ opacity: 0, scale: 0.92 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.92 }} transition={{ duration: 0.3 }}>
                  <TiltCard className={`venue-card ${state.venueId === v.id ? 'selected' : ''}`}>
                    <VenueArt v={v} />
                    <div className="vc-body">
                      <div className="vc-top">
                        <span className="vc-region">{REGIONS.find((r) => r.id === v.region).label}</span>
                        <span className="vc-setting">{v.setting === 'both' ? 'Indoor + outdoor' : v.setting}</span>
                      </div>
                      <h3>{v.name}</h3>
                      <p className="muted small">{v.area} · {v.vibe}</p>
                      <ul className="tags">
                        <li>{v.capacity} guests</li>
                        <li className={v.parking ? '' : 'no'}>{v.parking ? 'Parking' : 'No parking'}</li>
                        <li className={v.generator ? '' : 'no'}>{v.generator ? 'Generator' : 'No generator'}</li>
                        <li>Curfew {v.curfew}</li>
                        <li className={v.tent ? '' : 'no'}>{v.tent ? 'Tent space' : 'No tent space'}</li>
                      </ul>
                      <div className="vc-foot">
                        <span>from <b>{ksh(v.from)}</b></span>
                        <button className="btn btn-pink sm" onClick={() => use(v)}>{state.venueId === v.id ? 'Selected ✓' : 'Use this venue'}</button>
                      </div>
                    </div>
                  </TiltCard>
                </motion.div>
              ))}
            </AnimatePresence>
          </motion.div>
          {!list.length && <div className="empty-state"><p>No venues match these filters. Try a lower capacity or fewer requirements, or <a href="#/contact">ask us to source one for you</a>.</p></div>}
        </div>
      </section>
    </>
  )
}
