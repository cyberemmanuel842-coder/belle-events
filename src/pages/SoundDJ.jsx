import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion } from 'framer-motion'
import { GENRES, PRESETS } from '../data'
import { usePlan, useReducedMotion } from '../store'
import { PageHeader, Photo, Reveal, Segmented, Switch } from '../components/ui'
import { recommendSound } from '../lib/logic'
import { synth, GENRE_INFO } from '../audio/synth'

function Coverage({ rec, outdoor, guests }) {
  const W = 320, H = 220
  const dots = Math.min(160, Math.round(guests / 4))
  const tops = []
  const half = rec.tops / 2
  for (let i = 0; i < half; i++) {
    const t = half === 1 ? 0 : i / (half - 1)
    tops.push([40 + t * 30, 46 + t * 70], [W - 40 - t * 30, 46 + t * 70])
  }
  return (
    <svg viewBox={`0 0 ${W} ${H}`} className="coverage" role="img" aria-label="Top-down speaker coverage plan">
      <rect x="4" y="4" width={W - 8} height={H - 8} rx="10" className={outdoor ? 'cov-lawn' : 'cov-hall'} />
      <rect x={W / 2 - 70} y="10" width="140" height="26" rx="4" className="cov-stage" />
      <text x={W / 2} y="28" textAnchor="middle" className="cov-label">STAGE</text>
      {Array.from({ length: dots }, (_, i) => <circle key={i} cx={30 + ((i * 47) % (W - 60))} cy={60 + ((i * 29) % (H - 80))} r="2" className="cov-guest" />)}
      {tops.map(([x, y], i) => (
        <g key={i}>
          <path d={`M${x} ${y} L ${x + (x < W / 2 ? 150 : -150)} ${y + 90} L ${x + (x < W / 2 ? 40 : -40)} ${y + 140} Z`} className="cov-beam" />
          <rect x={x - 6} y={y - 8} width="12" height="16" rx="2" className="cov-top" />
        </g>
      ))}
      {Array.from({ length: rec.subs }, (_, i) => <rect key={i} x={W / 2 - (rec.subs * 18) / 2 + i * 18} y="40" width="14" height="10" rx="2" className="cov-sub" />)}
      {Array.from({ length: rec.delays }, (_, i) => <g key={i}><rect x={i ? W - 70 : 60} y={H - 60} width="10" height="14" rx="2" className="cov-top" /><text x={i ? W - 65 : 65} y={H - 36} textAnchor="middle" className="cov-label sm">delay</text></g>)}
      <g className="cov-legend"><rect x="12" y={H - 22} width="10" height="10" rx="2" className="cov-top" /><text x="26" y={H - 13}>tops</text><rect x="62" y={H - 22} width="10" height="8" rx="2" className="cov-sub" /><text x="76" y={H - 13}>subs</text></g>
    </svg>
  )
}

function Player() {
  const [genre, setGenre] = useState('afrobeats')
  const [playing, setPlaying] = useState(null)
  const [vol, setVol] = useState(0.7)
  const canvas = useRef(null)
  const reduced = useReducedMotion()

  useEffect(() => synth.on((g) => setPlaying(g)), [])
  useEffect(() => () => synth.stop(), [])
  useEffect(() => synth.setVolume(vol), [vol])

  useEffect(() => {
    let raf
    const draw = () => {
      raf = requestAnimationFrame(draw)
      const c = canvas.current
      if (!c) return
      const ctx = c.getContext('2d')
      const w = (c.width = c.clientWidth * 2), h = (c.height = c.clientHeight * 2)
      ctx.clearRect(0, 0, w, h)
      const bins = 48
      const data = new Uint8Array(64)
      if (synth.analyser && playing) synth.analyser.getByteFrequencyData(data)
      const bw = w / bins
      for (let i = 0; i < bins; i++) {
        const v = playing ? data[i] / 255 : 0.04 + 0.03 * Math.sin(i * 0.5 + performance.now() / (reduced ? 1e9 : 600))
        const bh = Math.max(4, v * h * 0.9)
        const g = ctx.createLinearGradient(0, h, 0, h - bh)
        g.addColorStop(0, '#ff1493'); g.addColorStop(1, '#9fd8ff')
        ctx.fillStyle = g
        ctx.fillRect(i * bw + 2, h - bh, bw - 4, bh)
      }
    }
    draw()
    return () => cancelAnimationFrame(raf)
  }, [playing, reduced])

  const toggle = () => {
    try {
      if (playing === genre) synth.stop()
      else synth.play(genre)
    } catch { alert('Audio preview is not supported in this browser.') }
  }
  const pick = (id) => {
    setGenre(id)
    if (playing) synth.play(id)
  }
  const info = GENRE_INFO[genre]
  return (
    <div className="player">
      <div className="player-tabs" role="tablist" aria-label="Genres">
        {GENRES.map((g) => (
          <button key={g.id} role="tab" aria-selected={genre === g.id} className={genre === g.id ? 'on' : ''} onClick={() => pick(g.id)}>
            {genre === g.id && <motion.span layoutId="genre-pill" className="seg-pill" />}
            <span className="seg-label">{g.label}</span>
          </button>
        ))}
      </div>
      <div className="player-body">
        <button className={`play-btn ${playing ? 'playing' : ''}`} onClick={toggle} aria-label={playing === genre ? 'Stop preview' : `Play ${genre} preview`}>
          {playing === genre ? '❚❚' : '▶'}
        </button>
        <div className="player-meta">
          <b>{GENRES.find((g) => g.id === genre).label} <span className="muted">· {info.bpm} BPM</span></b>
          <span>{info.mood}</span>
          <small className="muted">Best for: {info.when}</small>
        </div>
        <label className="vol">
          <span className="sr-only">Volume</span>
          <input type="range" min="0" max="1" step="0.01" value={vol} onChange={(e) => setVol(+e.target.value)} className="range sm" style={{ '--p': `${vol * 100}%` }} />
        </label>
      </div>
      <canvas ref={canvas} className="viz" aria-hidden="true" />
      <p className="muted small">These loops are generated live in your browser with the Web Audio API, to give you a feel for each genre's tempo and groove. Your DJ plays the real tracks.</p>
    </div>
  )
}

function SongLists() {
  const { state, dispatch, notify } = usePlan()
  const [req, setReq] = useState('')
  const [dnp, setDnp] = useState('')
  const add = (key, val, clear) => {
    const v = val.trim()
    if (!v) return
    if (state.songs[key].includes(v)) return notify('Already on the list')
    dispatch({ type: 'songs', patch: { [key]: [...state.songs[key], v] } })
    clear('')
  }
  const remove = (key, v) => dispatch({ type: 'songs', patch: { [key]: state.songs[key].filter((x) => x !== v) } })
  return (
    <div className="songs">
      <label className="field">
        <span>First dance / walk-in song</span>
        <input value={state.songs.firstDance} onChange={(e) => dispatch({ type: 'songs', patch: { firstDance: e.target.value } })} placeholder="e.g. Malaika: Fadhili William" />
      </label>
      <div className="song-cols">
        <div>
          <h5>Must-play requests</h5>
          <form onSubmit={(e) => { e.preventDefault(); add('requests', req, setReq) }} className="add-row">
            <input value={req} onChange={(e) => setReq(e.target.value)} placeholder="Song: Artist" aria-label="Add a song request" />
            <button className="btn btn-pink sm" type="submit">Add</button>
          </form>
          <ul className="song-list">
            <AnimatePresence initial={false}>
              {state.songs.requests.map((s) => (
                <motion.li key={s} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                  <span>♪ {s}</span><button onClick={() => remove('requests', s)} aria-label={`Remove ${s}`}>✕</button>
                </motion.li>
              ))}
            </AnimatePresence>
            {!state.songs.requests.length && <li className="empty">No requests yet</li>}
          </ul>
        </div>
        <div>
          <h5>Do-not-play</h5>
          <form onSubmit={(e) => { e.preventDefault(); add('dnp', dnp, setDnp) }} className="add-row">
            <input value={dnp} onChange={(e) => setDnp(e.target.value)} placeholder="Song or genre to avoid" aria-label="Add a do-not-play song" />
            <button className="btn btn-dark sm" type="submit">Add</button>
          </form>
          <ul className="song-list dnp">
            <AnimatePresence initial={false}>
              {state.songs.dnp.map((s) => (
                <motion.li key={s} layout initial={{ opacity: 0, x: -10 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: 10 }}>
                  <span>⊘ {s}</span><button onClick={() => remove('dnp', s)} aria-label={`Remove ${s}`}>✕</button>
                </motion.li>
              ))}
            </AnimatePresence>
            {!state.songs.dnp.length && <li className="empty">Nothing blocked</li>}
          </ul>
        </div>
      </div>
      <p className="muted small">Both lists are attached to your quote and sent with your WhatsApp summary.</p>
    </div>
  )
}

export default function SoundDJ() {
  const { state, dispatch } = usePlan()
  const outdoor = state.sound.setting === 'outdoor'
  const rec = recommendSound({ guests: state.guests, setting: state.sound.setting, region: state.region, eventType: state.eventType })
  const spec = [
    ['PA tier', rec.tier.name],
    ['Top speakers', `${rec.tops} × 12" / line-array tops`],
    ['Subwoofers', `${rec.subs} × 18" subs`],
    ['Wireless mics', `${rec.mics} handheld/lapel (UHF)`],
    ['Mixer', rec.mixer],
    ['Stage monitors', `${rec.monitors} wedge${rec.monitors > 1 ? 's' : ''}`],
    ['DJ booth', rec.booth],
    ...(rec.delays ? [['Delay towers', `${rec.delays}`]] : []),
    ['Power', rec.generator ? `${rec.kva} kVA silent generator + changeover` : `${rec.kva} kVA from venue mains`],
  ]
  return (
    <>
      <PageHeader eyebrow="Sound, PA & DJ Spec Matcher" title="Sound sized to your room." script="and a DJ who reads it" vt="svc-sound" img="stage-truss">
        Enter your guest count and venue setting and we'll recommend a full rig. Below that, try the genre previews and build your song lists.
      </PageHeader>

      <section className="section sound-section">
        <div className="container sound-grid">
          <div className="panel sound-inputs">
            <div className="panel-block">
              <div className="row-between"><h4>Guests</h4><output className="big-num">{state.guests}</output></div>
              <input type="range" min={20} max={600} step={10} value={state.guests} onChange={(e) => dispatch({ type: 'set', patch: { guests: +e.target.value } })} className="range" aria-label="Guest count" style={{ '--p': `${((state.guests - 20) / 580) * 100}%` }} />
            </div>
            <div className="panel-block">
              <h4>Venue setting</h4>
              <Segmented name="setting" value={state.sound.setting} onChange={(id) => dispatch({ type: 'sound', patch: { setting: id } })} options={[{ id: 'indoor', label: 'Indoor hall' }, { id: 'outdoor', label: 'Outdoor garden' }]} />
            </div>
            <div className="panel-block">
              <h4>Location</h4>
              <Segmented name="sregion" value={state.region} onChange={(id) => dispatch({ type: 'set', patch: { region: id } })} options={[{ id: 'coast', label: 'Mombasa & Coast' }, { id: 'nairobi', label: 'Nairobi' }, { id: 'upcountry', label: 'Upcountry' }]} />
            </div>
            <div className="panel-block">
              <h4>Event</h4>
              <Segmented name="stype" size="sm" value={state.eventType} onChange={(id) => dispatch({ type: 'preset', id, keepGuests: true })} options={Object.values(PRESETS).map((p) => ({ id: p.id, label: p.short }))} />
            </div>
            <Switch checked={state.sound.included} onChange={() => dispatch({ type: 'sound', patch: { included: !state.sound.included } })} label="Include sound & DJ in my plan" sub="Added to your event plan" />
          </div>

          <motion.div className="panel rec-card" layout>
            <div className="rec-head">
              <div>
                <p className="eyebrow">Recommended rig</p>
                <AnimatePresence mode="wait"><motion.h3 key={rec.tier.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }}>{rec.tier.name}</motion.h3></AnimatePresence>
              </div>
              <Photo name={rec.tier.id === 'essential' ? 'studio-mic' : rec.tier.id === 'premium' ? 'mic-crowd' : 'stage-truss'} alt="" className="rec-photo" />
            </div>
            <dl className="spec">
              {spec.map(([k, v]) => (<div key={k}><dt>{k}</dt><dd>{v}</dd></div>))}
            </dl>
            <Coverage rec={rec} outdoor={outdoor} guests={state.guests} />
            <ul className="rec-notes">{rec.notes.map((n) => <li key={n}>{n}</li>)}</ul>
          </motion.div>
        </div>
      </section>

      <section className="section warm player-section">
        <div className="container player-grid">
          <Reveal>
            <p className="eyebrow">Genre previews</p>
            <h2 className="display-md">Hear the <em>vibe.</em></h2>
            <Player />
          </Reveal>
          <Reveal delay={0.1}>
            <p className="eyebrow">Your music brief</p>
            <h2 className="display-md">Requests & <em>do-not-play.</em></h2>
            <SongLists />
          </Reveal>
        </div>
      </section>
    </>
  )
}
