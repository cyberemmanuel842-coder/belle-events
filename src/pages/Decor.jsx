import { useEffect, useMemo, useRef } from 'react'
import { useSearchParams } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ARCHES, CENTREPIECES, DRAPES, FLORALS, LIGHT_PRESETS } from '../data'
import { usePlan } from '../store'
import { PageHeader, Photo, Reveal } from '../components/ui'

const valid = (list, v) => list.some((x) => x.id === v)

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
    if (valid(LIGHT_PRESETS, l)) dispatch({ type: 'set', patch: { lightPreset: l } })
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
      <PageHeader eyebrow="Decor Styling & Palette Switcher" title="Style it your way." script="then share the moodboard" vt="svc-decor" img="draped-arch">
        Choose fabric tones, florals, an arch, centrepieces and lighting. The preview and moodboard change with each choice, and the link at the bottom saves the whole look.
      </PageHeader>

      <section className="section decor-section">
        <div className="container decor-grid">
          <div className="decor-preview">
            <div className="decor-collage" style={{ '--drape': drape.hex, '--la': light.colors[0], '--lb': light.colors[1] }}>
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={`main-${arch.id}`} className="dc-main" initial={{ opacity: 0, scale: 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
                  <Photo name={arch.img} alt={arch.label} eager kenburns />
                </motion.div>
              </AnimatePresence>
              <div className="dc-light" />
              <div className="dc-drape" aria-hidden="true" />
              <AnimatePresence mode="popLayout" initial={false}>
                <motion.div key={`c-${centre.id}`} className="dc-inset dc-centre" initial={{ opacity: 0, y: 20, rotate: 4 }} animate={{ opacity: 1, y: 0, rotate: -3 }} exit={{ opacity: 0 }}>
                  <Photo name={centre.img} alt={centre.label} />
                  <span>{centre.label}</span>
                </motion.div>
                <motion.div key={`l-${light.id}`} className="dc-inset dc-lightcard" initial={{ opacity: 0, y: 20, rotate: -4 }} animate={{ opacity: 1, y: 0, rotate: 3 }} exit={{ opacity: 0 }}>
                  <Photo name={light.img} alt={light.label} />
                  <span>{light.label}</span>
                </motion.div>
              </AnimatePresence>
              <div className="dc-palette">
                <span style={{ background: drape.hex }} title={drape.label} />
                {flor.colors.map((c) => <span key={c} style={{ background: c }} />)}
                <em>{drape.label} · {flor.label}</em>
              </div>
            </div>
            <p className="canvas-tip">Live preview: arch style, centrepiece, lighting mood, fabric tone and floral palette.</p>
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
                  <button key={a.id} className={`photo-chip ${decor.arch === a.id ? 'on' : ''}`} onClick={() => set({ arch: a.id })} aria-pressed={decor.arch === a.id}><Photo name={a.img} alt="" /><span>{a.label}</span></button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Table styling</legend>
              <div className="chip-row">
                {CENTREPIECES.map((c) => (
                  <button key={c.id} className={`photo-chip ${decor.centre === c.id ? 'on' : ''}`} onClick={() => set({ centre: c.id })} aria-pressed={decor.centre === c.id}><Photo name={c.img} alt="" /><span>{c.label}</span></button>
                ))}
              </div>
            </fieldset>
            <fieldset className="panel-block">
              <legend>Lighting preset</legend>
              <div className="chip-row">
                {LIGHT_PRESETS.map((l) => (
                  <button key={l.id} className={`chip ${lightPreset === l.id ? 'on' : ''}`} onClick={() => dispatch({ type: 'set', patch: { lightPreset: l.id } })} aria-pressed={lightPreset === l.id}>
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
                <div className="mood-art floral-photo">
                  <Photo name="flowers" alt="Florals" />
                  <span className="mood-dots">{flor.colors.map((c) => <i key={c} style={{ background: c }} />)}</span>
                </div>
                <h4>Florals</h4><p>{flor.label}</p>
              </motion.div>
              <motion.div layout key={`a-${arch.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art"><Photo name={arch.img} alt={arch.label} /></div>
                <h4>Arch</h4><p>{arch.label}: {arch.note}</p>
              </motion.div>
              <motion.div layout key={`c-${centre.id}-${flor.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art"><Photo name={centre.img} alt={centre.label} /></div>
                <h4>Tables</h4><p>{centre.label}</p>
              </motion.div>
              <motion.div layout key={`l-${light.id}`} className="mood-card" initial={{ opacity: 0, scale: 0.94 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }}>
                <div className="mood-art light-photo" style={{ '--a': light.colors[0], '--b': light.colors[1] }}><Photo name={light.img} alt={light.label} /></div>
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
