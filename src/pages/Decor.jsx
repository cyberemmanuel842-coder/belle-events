import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ARCHES, CENTREPIECES, DRAPES, FLORALS, LIGHT_PRESETS } from '../data'
import { usePlan } from '../store'
import { PageHeader, PlanCanvas, Reveal } from '../components/ui'

const DECOR_ADDONS = { stage: true, led: false, dance: false, arch: true, dj: false, uplight: true }
const valid = (list, v) => list.some((x) => x.id === v)

function CentreArt({ id, colors }) {
  if (id === 'tall') return (
    <svg viewBox="0 0 100 120"><rect x="47" y="40" width="6" height="66" fill="#d6b36a" /><rect x="34" y="104" width="32" height="6" rx="2" fill="#d6b36a" /><circle cx="50" cy="32" r="22" fill={colors[1]} /><circle cx="36" cy="26" r="11" fill={colors[0]} /><circle cx="64" cy="24" r="12" fill={colors[2]} /></svg>
  )
  if (id === 'low') return (
    <svg viewBox="0 0 100 120"><ellipse cx="50" cy="86" rx="38" ry="18" fill={colors[1]} /><circle cx="30" cy="80" r="12" fill={colors[0]} /><circle cx="68" cy="78" r="13" fill={colors[2]} /><circle cx="50" cy="72" r="12" fill={colors[0]} /><rect x="22" y="96" width="56" height="12" rx="4" fill="#d6b36a" /></svg>
  )
  if (id === 'floating') return (
    <svg viewBox="0 0 100 120">{[24, 50, 76].map((x, i) => <g key={x}><rect x={x - 11} y={56 + i * 6} width="22" height={50 - i * 6} rx="3" fill="#dff2ff" opacity=".7" /><ellipse cx={x} cy={50 + i * 6} rx="4" ry="8" fill="#ffd28a" /><circle cx={x} cy={52 + i * 6} r="12" fill="#ffd28a" opacity=".25" /></g>)}</svg>
  )
  return (
    <svg viewBox="0 0 100 120"><path d="M50 100 C 30 60, 20 30, 26 8 M50 100 C 50 50, 50 30, 50 4 M50 100 C 70 60, 80 30, 74 8" stroke="#eadcc0" strokeWidth="10" fill="none" strokeLinecap="round" /><rect x="38" y="92" width="24" height="22" rx="5" fill="#c8a27a" /></svg>
  )
}

export default function Decor() {
  const { state, dispatch, notify } = usePlan()
  const [params, setParams] = useSearchParams()
  const loaded = useRef(false)
  const { decor, lightPreset } = state

  // Read a shared moodboard from the URL once.
  useEffect(() => {
    const patch = {}
    const d = params.get('drape'), a = params.get('arch'), c = params.get('centre'), f = params.get('florals'), l = params.get('light')
    if (valid(DRAPES, d)) patch.drape = d
    if (valid(ARCHES, a)) patch.arch = a
    if (valid(CENTREPIECES, c)) patch.centre = c
    if (valid(FLORALS, f)) patch.florals = f
    if (Object.keys(patch).length) dispatch({ type: 'decor', patch })
    if (valid(LIGHT_PRESETS, l)) dispatch({ type: 'set', patch: { lightPreset: l, timeOfDay: 'night' } })
    if (Object.keys(patch).length || l) notify('Loaded the shared moodboard')
    loaded.current = true
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Keep the URL in sync so it can be shared.
  useEffect(() => {
    if (!loaded.current) return
    setParams({ drape: decor.drape, arch: decor.arch, centre: decor.centre, florals: decor.florals, light: lightPreset }, { replace: true, preventScrollReset: true })
  }, [decor, lightPreset, setParams])

  const shareUrl = useMemo(() => {
    const q = new URLSearchParams({ drape: decor.drape, arch: decor.arch, centre: decor.centre, florals: decor.florals, light: lightPreset })
    return `${window.location.origin}${window.location.pathname}#/decor?${q}`
  }, [decor, lightPreset])

  const drape = DRAPES.find((d) => d.id === decor.drape)
  const flor = FLORALS.find((d) => d.id === decor.florals)
  const arch = ARCHES.find((d) => d.id === decor.arch)
  const centre = CENTREPIECES.find((d) => d.id === decor.centre)
  const light = LIGHT_PRESETS.find((d) => d.id === lightPreset)
  const set = (patch) => dispatch({ type: 'decor', patch })

  const copy = async () => {
    try { await navigator.clipboard.writeText(shareUrl); notify('Moodboard link copied: share it with family or your committee') } catch { notify(shareUrl) }
  }

  return (
    <>
      <PageHeader eyebrow="Decor Styling & Palette Switcher" title="Style it your way." script="then share the moodboard" vt="svc-decor">
        Choose fabric tones, florals, an arch and lighting. The 3D preview and moodboard change with each choice, and the link at the bottom saves the whole look.
      </PageHeader>

      <section className="section decor-section">
        <div className="container decor-grid">
          <div className="decor-preview">
            <PlanCanvas mode="decor" className="decor-canvas" eager overrides={{ addons: DECOR_ADDONS, guests: 60 }} camera={{ position: [6, 4, 10], fov: 45 }} />
            <p className="canvas-tip">Preview: head-table stage, arch, backdrop and guest tables. Drag to orbit.</p>
          </div>

          <div className="decor-controls">
            <fieldset className="panel-block">
              <legend>Draping fabric tone</legend>
              <div className="swatches">
                {DRAPES.map((d) => (
                  <button key={d.id} className={`swatch ${decor.drape === d.id ? 'on' : ''}`} onClick={() => set({ drape: d.id })} aria-pressed={decor.drape === d.id} title={d.label}>
                    <span style={{ background: d.hex }} />
                    <small>{d.label}</small>
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Floral palette</legend>
              <div className="chip-row">
                {FLORALS.map((f) => (
                  <button key={f.id} className={`chip ${decor.florals === f.id ? 'on' : ''}`} onClick={() => set({ florals: f.id })} aria-pressed={decor.florals === f.id}>
                    <span className="dots">{f.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>{f.label}
                  </button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Floral arch style</legend>
              <div className="chip-row">
                {ARCHES.map((a) => (
                  <button key={a.id} className={`chip ${decor.arch === a.id ? 'on' : ''}`} onClick={() => set({ arch: a.id })} aria-pressed={decor.arch === a.id}>{a.label}</button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Centrepiece</legend>
              <div className="chip-row">
                {CENTREPIECES.map((c) => (
                  <button key={c.id} className={`chip ${decor.centre === c.id ? 'on' : ''}`} onClick={() => set({ centre: c.id })} aria-pressed={decor.centre === c.id}>{c.label}</button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Lighting preset</legend>
              <div className="chip-row">
                {LIGHT_PRESETS.map((l) => (
                  <button key={l.id} className={`chip ${lightPreset === l.id ? 'on' : ''}`} onClick={() => dispatch({ type: 'set', patch: { lightPreset: l.id, timeOfDay: 'night' } })} aria-pressed={lightPreset === l.id}>
                    <span className="dots"><i style={{ background: l.swatch }} /></span>{l.label}
                  </button>
                ))}
              </div>
            </fieldset>
          </div>
        </div>
      </section>

      <section className="section moodboard-section">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Your moodboard</p>
            <h2 className="display-md">{drape.label} with <em>{flor.label.toLowerCase()}</em></h2>
          </Reveal>
          <div className="moodboard">
            <AnimatePresence mode="popLayout">
              <motion.div layout key={`f-${drape.id}`} className="mood-card mood-fabric" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} style={{ '--c': drape.hex }}>
                <div className="mood-art fabric-art" />
                <h4>Fabric</h4><p>{drape.label} backdrop and ceiling swags</p>
              </motion.div>
              <motion.div layout key={`fl-${flor.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art floral-art">
                  {Array.from({ length: 18 }, (_, i) => <i key={i} style={{ background: flor.colors[i % 3], left: `${(i * 37) % 90}%`, top: `${(i * 53) % 80}%`, width: 26 + (i % 4) * 10, height: 26 + (i % 4) * 10 }} />)}
                </div>
                <h4>Florals</h4><p>{flor.label}</p>
              </motion.div>
              <motion.div layout key={`a-${arch.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className={`mood-art arch-art arch-${arch.id}`} style={{ '--c': flor.colors[1], '--d': drape.hex }}><span /></div>
                <h4>Arch</h4><p>{arch.label}: {arch.note}</p>
              </motion.div>
              <motion.div layout key={`c-${centre.id}-${flor.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art centre-art"><CentreArt id={centre.id} colors={flor.colors} /></div>
                <h4>Centrepiece</h4><p>{centre.label}</p>
              </motion.div>
              <motion.div layout key={`l-${light.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art light-art" style={{ '--a': light.colors[0], '--b': light.colors[1] }} />
                <h4>Lighting</h4><p>{light.label} uplighting</p>
              </motion.div>
            </AnimatePresence>
          </div>
          <div className="share-box">
            <div>
              <h4>Share this look</h4>
              <p className="muted small">The link saves every choice above. Anyone who opens it sees the same moodboard.</p>
              <code className="share-url">{shareUrl}</code>
            </div>
            <div className="share-actions">
              <button className="btn btn-pink" onClick={copy}>Copy moodboard link</button>
              <a className="btn btn-ghost" target="_blank" rel="noreferrer" href={`https://wa.me/?text=${encodeURIComponent('Our Belle Events decor moodboard: ' + shareUrl)}`}>Share on WhatsApp</a>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
