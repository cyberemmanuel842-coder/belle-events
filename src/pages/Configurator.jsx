import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ADDONS, PRESETS, VENUES } from '../data'
import { usePlan } from '../store'
import { PageHeader, Photo, Segmented } from '../components/ui'
import { buildPlan, layoutFor } from '../lib/logic'

export default function Configurator() {
  const { state, dispatch, setDrawerOpen } = usePlan()
  const venue = VENUES.find((v) => v.id === state.venueId)
  const preset = PRESETS[state.eventType]
  const L = layoutFor(state.guests, state.eventType)
  const plan = buildPlan(state)
  const max = venue ? venue.capacity : 600
  const over = venue && state.guests >= venue.capacity

  return (
    <>
      <PageHeader eyebrow="Event Builder" title="Build your event." script="your way" vt="svc-events" img="hero-reception">
        Choose your occasion, set your guest count and pick the extras you want. Your plan updates as you go, ready to send to us for a quote.
      </PageHeader>

      <section className="section config-section">
        <div className="container config-grid">
          <div className="config-stage">
            <div className="config-photo">
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={state.eventType} className="config-photo-inner" initial={{ opacity: 0, scale: 1.06 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.6 }}>
                  <Photo name={preset.img} alt={preset.label} eager kenburns />
                </motion.div>
              </AnimatePresence>
              <div className="config-photo-caption">
                <p className="eyebrow">{preset.label}</p>
                <p>{preset.tagline}</p>
              </div>
              <div className="canvas-hud">
                <span><b>{state.guests}</b> guests</span>
                <span><b>{L.tables}</b> tables</span>
                <span><b>{L.seats}</b> per table</span>
                <span><b>~{L.floorArea} m²</b> floor space</span>
              </div>
            </div>

            <h4 className="addon-title">Add-ons <span className="muted">· tap to add or remove</span></h4>
            <div className="addon-grid">
              {ADDONS.map((a) => {
                const on = !!state.addons[a.id]
                return (
                  <motion.button key={a.id} className={`addon-card ${on ? 'on' : ''}`} onClick={() => dispatch({ type: 'addon', id: a.id })} aria-pressed={on} whileTap={{ scale: 0.97 }}>
                    <Photo name={a.img} alt="" />
                    <span className="addon-check" aria-hidden="true">{on ? '✓' : '+'}</span>
                    <span className="addon-text"><b>{a.label}</b><small>{a.note}</small></span>
                  </motion.button>
                )
              })}
            </div>
          </div>

          <aside className="config-panel" aria-label="Event builder controls">
            <div className="panel-block">
              <h4>Occasion</h4>
              <div className="preset-grid">
                {Object.values(PRESETS).map((p) => (
                  <button key={p.id} className={`preset-btn ${state.eventType === p.id ? 'on' : ''}`} onClick={() => dispatch({ type: 'preset', id: p.id, keepGuests: !!venue })} aria-pressed={state.eventType === p.id}>
                    {state.eventType === p.id && <motion.span layoutId="preset-pill" className="preset-pill" />}
                    <span>{p.label}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="panel-block">
              <div className="row-between">
                <h4>Guests</h4>
                <motion.output key={state.guests} initial={{ scale: 1.25 }} animate={{ scale: 1 }} className="big-num">{state.guests}</motion.output>
              </div>
              <input
                type="range"
                min={20}
                max={max}
                step={10}
                value={Math.min(state.guests, max)}
                onChange={(e) => dispatch({ type: 'set', patch: { guests: +e.target.value } })}
                className="range"
                aria-label="Guest count"
                style={{ '--p': `${((Math.min(state.guests, max) - 20) / (max - 20)) * 100}%` }}
              />
              <div className="range-scale"><span>20</span><span>{max}</span></div>
              <p className="muted small">{L.tables} round tables of {L.seats}{state.eventType === 'corporate' ? ' (cabaret style)' : ''}.</p>
            </div>

            <div className="panel-block">
              <h4>Venue</h4>
              {venue ? (
                <div className="venue-chip">
                  <div><b>{venue.name}</b><small>{venue.area} · up to {venue.capacity} guests · {venue.setting}</small></div>
                  <button className="icon-btn" onClick={() => dispatch({ type: 'set', patch: { venueId: null } })} aria-label="Clear venue">✕</button>
                </div>
              ) : (
                <Link to="/venues" className="btn btn-ghost full" viewTransition>Choose from the venue directory →</Link>
              )}
              <AnimatePresence>{over && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} className="warn small">You're at this venue's full capacity.</motion.p>}</AnimatePresence>
            </div>

            <div className="panel-block">
              <h4>Region</h4>
              <Segmented name="region" value={state.region} onChange={(id) => dispatch({ type: 'set', patch: { region: id } })} options={[{ id: 'coast', label: 'Coast' }, { id: 'nairobi', label: 'Nairobi' }, { id: 'upcountry', label: 'Upcountry' }]} />
            </div>

            <button className="quote-summary" onClick={() => setDrawerOpen(true)}>
              <span>My event plan</span>
              <motion.b key={plan.count} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{plan.count} selections</motion.b>
              <small>Review and request a quote →</small>
            </button>
            <div className="panel-links">
              <Link to="/decor" viewTransition>Style the decor →</Link>
              <Link to="/sound-dj" viewTransition>Match the sound →</Link>
            </div>
          </aside>
        </div>
      </section>
    </>
  )
}
