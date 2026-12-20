import { Link } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ADDONS, PRESETS, VENUES } from '../data'
import { usePlan } from '../store'
import { PageHeader, PlanCanvas, Segmented, Switch } from '../components/ui'
import { buildQuote, ksh, layoutFor } from '../lib/logic'

export default function Configurator() {
  const { state, dispatch, setDrawerOpen } = usePlan()
  const venue = VENUES.find((v) => v.id === state.venueId)
  const L = layoutFor(state.guests, state.eventType)
  const q = buildQuote(state)
  const max = venue ? venue.capacity : 600
  const over = venue && state.guests >= venue.capacity

  return (
    <>
      <PageHeader eyebrow="Interactive 3D Event Configurator" title="Build your room." script="drag to look around" vt="svc-events">
        Choose an occasion, set your guest count and switch add-ons on or off. The room updates as you go, and so does your quote.
      </PageHeader>

      <section className="section config-section">
        <div className="container config-grid">
          <div className="config-stage">
            <PlanCanvas className="config-canvas" eager />
            <div className="canvas-hud">
              <span><b>{L.tables}</b> tables</span>
              <span><b>{L.chairs}</b> chairs</span>
              <span><b>{L.stageWidth.toFixed(1)} m</b> stage</span>
              <span><b>~{L.floorArea} m²</b> floor</span>
            </div>
            <p className="canvas-tip">Drag to orbit · scroll or pinch to zoom · use the Day/Night toggle at the bottom left</p>
          </div>

          <aside className="config-panel" aria-label="Configurator controls">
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
              <p className="muted small">{PRESETS[state.eventType].seats} seats per round table{state.eventType === 'corporate' ? ' (cabaret style)' : ''}.</p>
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
              <h4>Add-ons</h4>
              <div className="addon-list">
                {ADDONS.map((a) => (
                  <Switch key={a.id} checked={!!state.addons[a.id]} onChange={() => dispatch({ type: 'addon', id: a.id })} label={a.label} sub={`${a.note} · from ${ksh(a.price)}`} />
                ))}
              </div>
            </div>

            <div className="panel-block">
              <h4>Region</h4>
              <Segmented name="region" value={state.region} onChange={(id) => dispatch({ type: 'set', patch: { region: id } })} options={[{ id: 'coast', label: 'Coast' }, { id: 'nairobi', label: 'Nairobi' }, { id: 'upcountry', label: 'Upcountry' }]} />
            </div>

            <button className="quote-summary" onClick={() => setDrawerOpen(true)}>
              <span>Live quote (incl. VAT)</span>
              <motion.b key={q.total} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }}>{ksh(q.total)}</motion.b>
              <small>{q.lines.length} line items · open the breakdown →</small>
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
