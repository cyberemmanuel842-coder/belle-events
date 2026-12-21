import { useEffect, useMemo, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { ACTS, ACT_CATEGORIES } from '../data'
import { usePlan, useReducedMotion } from '../store'
import { PageHeader, Photo, Segmented, TiltCard } from '../components/ui'
import { availability } from '../lib/logic'
import { synth } from '../audio/synth'

const REEL_MS = 15000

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
          <Photo name={act.img} alt={act.name} className="reel-photo" eager />
          <div className="reel-lights" style={{ '--h': act.hue }} />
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
            
          </div>
          <div className="reel-actions">
            <button className="btn btn-ghost sm" onClick={() => setMuted(!muted)}>{muted ? '🔇 Sound off' : '🔊 Sound on'}</button>
            <button className={`btn sm ${inPkg ? 'btn-dark' : 'btn-pink'}`} onClick={onToggle}>{inPkg ? '✓ In plan' : '+ Add to plan'}</button>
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
    notify(adding ? `${a.name} added to your plan` : `${a.name} removed`)
  }

  return (
    <>
      <PageHeader eyebrow="Entertainment Roster & Quick-Book" title="Book the entertainment." script="MCs, bands, sax & more" vt="svc-entertainment" img="concert-crowd">
        Watch a 15-second preview, check availability for your date and add acts to your event plan.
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
                        <Photo name={a.img} alt="" />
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

                          <button className={`btn sm ${inPkg ? 'btn-dark' : 'btn-pink'}`} onClick={() => toggle(a)} disabled={av.tone === 'bad' && !inPkg}>
                            {inPkg ? '✓ Added' : av.tone === 'bad' ? 'Unavailable' : '+ Add to plan'}
                          </button>
                        </div>
                      </div>
                    </TiltCard>
                  </motion.div>
                )
              })}
            </AnimatePresence>
          </motion.div>
          <p className="muted small center">Sample roster for illustration. Belle Events confirms each act's availability and fee with your quote.</p>

          <AnimatePresence>
            {selected.length > 0 && (
              <motion.div className="pkg-bar" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 40, opacity: 0 }}>
                <span><b>{selected.length}</b> act{selected.length > 1 ? 's' : ''} in your plan</span>
                <span className="pkg-names">{selected.map((a) => a.name).join(' · ')}</span>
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
