import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ACTS, ACT_CATEGORIES } from '../data'
import { usePlan, useReducedMotion } from '../store'
import { PageHeader, Segmented, TiltCard } from '../components/ui'
import { availability, ksh } from '../lib/logic'
import { synth } from '../audio/synth'

const REEL_MS = 15000

function Figure({ x, cls = '', children }) {
  return (
    <g className={`fig ${cls}`} transform={`translate(${x} 0)`}>
      <circle cx="0" cy="92" r="11" />
      <path d="M-14 110 Q 0 100 14 110 L 18 170 L -18 170 Z" />
      <rect x="-12" y="168" width="9" height="34" rx="4" /><rect x="3" y="168" width="9" height="34" rx="4" />
      {children}
    </g>
  )
}

function ReelArt({ act }) {
  const c = act.cat
  return (
    <svg viewBox="0 0 400 225" className="reel-svg" aria-hidden="true">
      <defs>
        <radialGradient id="rg1" cx="50%" cy="0%" r="80%"><stop offset="0" stopColor={`hsl(${act.hue} 95% 65%)`} stopOpacity=".9" /><stop offset="1" stopColor="#0b0a0e" stopOpacity="0" /></radialGradient>
      </defs>
      <rect width="400" height="225" fill="#0b0a0e" />
      <rect width="400" height="225" fill="url(#rg1)" className="reel-pulse" />
      <polygon points="120,0 150,0 230,225 40,225" className="reel-beam b1" />
      <polygon points="250,0 280,0 360,225 170,225" className="reel-beam b2" />
      <rect y="200" width="400" height="25" fill="#16121a" />
      <g fill="#060508">
        {c === 'MC' && <Figure x={200} cls="bob"><rect x="12" y="110" width="5" height="22" rx="2" transform="rotate(-30 14 120)" /></Figure>}
        {c === 'Live Band' && (<>
          <Figure x={110} cls="bob"><path d="M-20 130 L 22 118 L 26 126 L -16 140 Z" /></Figure>
          <Figure x={200} cls="bob d2"><rect x="-3" y="104" width="6" height="40" /></Figure>
          <g transform="translate(290 0)" className="bob d3"><circle cx="0" cy="112" r="10" /><rect x="-30" y="150" width="60" height="30" rx="14" /><circle cx="-22" cy="140" r="10" /><circle cx="22" cy="140" r="10" /></g>
        </>)}
        {c === 'Saxophonist' && <Figure x={200} cls="sway"><path d="M8 104 Q 30 120 22 150 Q 18 162 6 158 L 10 150 Q 16 140 4 112 Z" /></Figure>}
        {c === 'Dancers' && (<>
          <Figure x={120} cls="dance" /><Figure x={200} cls="dance d2" /><Figure x={280} cls="dance d3" />
        </>)}
        {c === 'Speaker' && (<>
          <Figure x={170} cls="bob" />
          <path d="M215 140 L 265 140 L 258 202 L 222 202 Z" />
        </>)}
      </g>
      <g className="reel-eq">{Array.from({ length: 22 }, (_, i) => <rect key={i} x={10 + i * 18} y="205" width="10" height="16" style={{ animationDelay: `${(i % 7) * 0.09}s` }} />)}</g>
    </svg>
  )
}

function ReelModal({ act, onClose, inPkg, onToggle }) {
  const reduced = useReducedMotion()
  const [muted, setMuted] = useState(false)
  const [run, setRun] = useState(0)
  const [done, setDone] = useState(false)

  useEffect(() => {
    setDone(false)
    if (!muted) { try { synth.play(act.genre) } catch { /* no audio */ } }
    const t = setTimeout(() => { setDone(true); synth.stop() }, REEL_MS)
    return () => { clearTimeout(t); synth.stop() }
  }, [act, run, muted])

  useEffect(() => {
    const f = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [onClose])

  return (
    <motion.div className="modal-scrim" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={onClose}>
      <motion.div className="reel-modal" role="dialog" aria-modal="true" aria-label={`${act.name} reel preview`} onClick={(e) => e.stopPropagation()} layoutId={`act-${act.id}`}>
        <div className={`reel ${reduced ? 'still' : ''}`} key={run}>
          <ReelArt act={act} />
          <div className="reel-caption">
            <span className="reel-live">● REEL</span>
            <b>{act.name}</b>
            <span>{act.cat}</span>
          </div>
          <div className="reel-progress"><span style={{ animationDuration: `${REEL_MS}ms` }} /></div>
          {done && <button className="reel-replay" onClick={() => setRun(run + 1)}>↺ Replay</button>}
        </div>
        <div className="reel-info">
          <div>
            <h3>{act.name}</h3>
            <p className="muted">{act.blurb}</p>
            <p><b>{ksh(act.rate)}</b> <span className="muted">/ {act.unit}</span></p>
          </div>
          <div className="reel-actions">
            <button className="btn btn-ghost sm" onClick={() => setMuted(!muted)}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
            <button className={`btn sm ${inPkg ? 'btn-dark' : 'btn-pink'}`} onClick={onToggle}>{inPkg ? '✓ In package' : '+ Add to package'}</button>
            <button className="icon-btn" onClick={onClose} aria-label="Close reel">✕</button>
          </div>
        </div>
      </motion.div>
    </motion.div>
  )
}

export default function Entertainment() {
  const { state, dispatch, notify } = usePlan()
  const [cat, setCat] = useState('All')
  const [open, setOpen] = useState(null)
  const list = useMemo(() => ACTS.filter((a) => cat === 'All' || a.cat === cat), [cat])
  const selected = ACTS.filter((a) => state.acts.includes(a.id))
  const toggle = (a) => {
    const adding = !state.acts.includes(a.id)
    dispatch({ type: 'toggleAct', id: a.id })
    notify(adding ? `${a.name} added to your package` : `${a.name} removed`)
  }

  return (
    <>
      <PageHeader eyebrow="Entertainment Roster & Quick-Book" title="Book the entertainment." script="MCs, bands, sax & more" vt="svc-entertainment">
        Watch a 15-second reel, check availability for your date and add acts to your package. Rates are in KSh.
      </PageHeader>

      <section className="section ent-section">
        <div className="container">
          <div className="ent-toolbar panel">
            <Segmented name="cat" value={cat} onChange={setCat} options={ACT_CATEGORIES.map((c) => ({ id: c, label: c }))} />
            <label className="field inline">
              <span>Event date</span>
              <input type="date" value={state.eventDate} onChange={(e) => dispatch({ type: 'set', patch: { eventDate: e.target.value } })} />
            </label>
          </div>

          <motion.div className="act-grid" layout>
            <AnimatePresence mode="popLayout">
              {list.map((a) => {
                const av = availability(a.id, state.eventDate)
                const inPkg = state.acts.includes(a.id)
                return (
                  <motion.div key={a.id} layout initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.9 }}>
                    <TiltCard className={`act-card ${inPkg ? 'in' : ''}`}>
                      <motion.button className="act-thumb" layoutId={`act-${a.id}`} onClick={() => setOpen(a)} aria-label={`Play ${a.name} reel`} style={{ '--h': a.hue }}>
                        <span className="act-initials">{a.name.split(' ').map((w) => w[0]).join('').slice(0, 2)}</span>
                        <span className="act-play">▶ 15s reel</span>
                      </motion.button>
                      <div className="act-body">
                        <div className="row-between">
                          <span className="act-cat">{a.cat}</span>
                          <span className={`badge ${av.tone}`}>{av.label}</span>
                        </div>
                        <h3>{a.name}</h3>
                        <p className="muted small">{a.blurb}</p>
                        <div className="act-foot">
                          <span><b>{ksh(a.rate)}</b><small> / {a.unit}</small></span>
                          <button className={`btn sm ${inPkg ? 'btn-dark' : 'btn-pink'}`} onClick={() => toggle(a)} disabled={av.tone === 'bad' && !inPkg}>
                            {inPkg ? '✓ Added' : av.tone === 'bad' ? 'Unavailable' : '+ Add to package'}
                          </button>
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
          <p className="muted small center">Sample roster for illustration. Belle Events confirms each act's availability and contract before booking.</p>

          <AnimatePresence>
            {selected.length > 0 && (
              <motion.div className="pkg-bar" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
                <span><b>{selected.length}</b> act{selected.length > 1 ? 's' : ''} in your package</span>
                <span className="pkg-names">{selected.map((a) => a.name).join(' · ')}</span>
                <b>{ksh(selected.reduce((t, a) => t + a.rate, 0))}</b>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </section>

      <AnimatePresence>
        {open && <ReelModal act={open} onClose={() => setOpen(null)} inPkg={state.acts.includes(open.id)} onToggle={() => toggle(open)} />}
      </AnimatePresence>
    </>
  )
}
