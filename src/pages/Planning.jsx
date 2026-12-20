import { useMemo, useState } from 'react'
import { AnimatePresence, motion, Reorder, useDragControls } from 'framer-motion'
import { CHECKLIST, PRESETS, VENDORS } from '../data'
import { usePlan } from '../store'
import { PageHeader, Reveal, Segmented } from '../components/ui'
import { ksh } from '../lib/logic'

const toMin = (t) => { const [h, m] = t.split(':').map(Number); return h * 60 + m }
const toTime = (m) => { m = ((m % 1440) + 1440) % 1440; return `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}` }

function Block({ item, onChange, onRemove }) {
  const controls = useDragControls()
  return (
    <Reorder.Item value={item} dragListener={false} dragControls={controls} className="tl-item" layout>
      <button className="tl-grip" onPointerDown={(e) => controls.start(e)} aria-label="Drag to reorder">⋮⋮</button>
      <input className="tl-time" type="time" value={item.start} onChange={(e) => onChange({ start: e.target.value })} aria-label="Start time" />
      <input className="tl-title" value={item.title} onChange={(e) => onChange({ title: e.target.value })} aria-label="Block title" />
      <div className="tl-dur">
        <button onClick={() => onChange({ dur: Math.max(5, item.dur - 15) })} aria-label="Shorten 15 minutes">−</button>
        <span>{item.dur}<small>m</small></span>
        <button onClick={() => onChange({ dur: item.dur + 15 })} aria-label="Lengthen 15 minutes">+</button>
      </div>
      <input className="tl-owner" value={item.owner} onChange={(e) => onChange({ owner: e.target.value })} aria-label="Owner" />
      <button className="tl-del" onClick={onRemove} aria-label={`Remove ${item.title}`}>✕</button>
    </Reorder.Item>
  )
}

function Timeline() {
  const { state, dispatch, notify } = usePlan()
  const [type, setType] = useState(state.eventType)
  const items = state.timelines[type]
  const set = (next) => dispatch({ type: 'timeline', eventType: type, items: next })
  const update = (id, patch) => set(items.map((i) => (i.id === id ? { ...i, ...patch } : i)))
  const ripple = () => {
    let t = toMin(items[0].start)
    set(items.map((i) => { const out = { ...i, start: toTime(t) }; t += i.dur; return out }))
    notify('Times rippled from the first block')
  }
  const addBlock = () => {
    const last = items[items.length - 1]
    const start = last ? toTime(toMin(last.start) + last.dur) : '12:00'
    set([...items, { id: `n-${Date.now()}`, title: 'New block', start, dur: 30, owner: 'Belle crew' }])
  }
  const gantt = useMemo(() => {
    if (!items.length) return { rows: [], span: 1, t0: 0 }
    const t0 = toMin(items[0].start)
    const rows = items.map((i) => { let s = toMin(i.start); if (s < t0 - 60) s += 1440; return { ...i, s: s - t0, e: s - t0 + i.dur } })
    const span = Math.max(...rows.map((r) => r.e), 60)
    return { rows, span, t0 }
  }, [items])
  const copy = async () => {
    const txt = `${PRESETS[type].label}: run-of-show\n` + items.map((i) => `${i.start} (${i.dur}m) ${i.title} [${i.owner}]`).join('\n')
    try { await navigator.clipboard.writeText(txt); notify('Run-of-show copied') } catch { notify('Copy failed') }
  }
  const hours = Math.ceil(gantt.span / 60)
  const step = hours > 8 ? 2 : 1

  return (
    <div className="timeline-wrap">
      <div className="tl-toolbar">
        <Segmented name="tltype" value={type} onChange={setType} options={Object.values(PRESETS).map((p) => ({ id: p.id, label: p.short }))} />
        <div className="tl-actions">
          <button className="btn btn-ghost sm" onClick={ripple}>Ripple times</button>
          <button className="btn btn-ghost sm" onClick={addBlock}>+ Block</button>
          <button className="btn btn-ghost sm" onClick={copy}>Copy</button>
          <button className="btn btn-ghost sm" onClick={() => dispatch({ type: 'resetTimeline', eventType: type })}>Reset</button>
        </div>
      </div>
      <div className="tl-grid">
        <Reorder.Group axis="y" values={items} onReorder={set} className="tl-list">
          {items.map((i) => <Block key={i.id} item={i} onChange={(p) => update(i.id, p)} onRemove={() => set(items.filter((x) => x.id !== i.id))} />)}
        </Reorder.Group>
        <div className="gantt" aria-label="Timeline chart">
          <div className="gantt-hours">{Array.from({ length: Math.floor(hours / step) + 1 }, (_, k) => k * step).map((h) => <span key={h} style={{ left: `${Math.min(96, ((h * 60) / gantt.span) * 100)}%` }}>{toTime(gantt.t0 + h * 60)}</span>)}</div>
          {gantt.rows.map((r, idx) => (
            <div className="gantt-row" key={r.id}>
              <motion.div
                className={`gantt-bar c${idx % 4}`}
                layout
                style={{ left: `${(r.s / gantt.span) * 100}%`, width: `${Math.max(1.5, (r.dur / gantt.span) * 100)}%` }}
                title={`${r.start} ${r.title}`}
              >
                <span>{r.title}</span>
              </motion.div>
            </div>
          ))}
        </div>
      </div>
      <p className="muted small">Drag ⋮⋮ to reorder, then use "Ripple times" to recalculate the start times. Your edits are saved in this browser.</p>
    </div>
  )
}

const SAMPLE_GUESTS = ['Amina K.', 'Otieno J.', 'Fatma A.', 'Wanjiku M.', 'Hassan O.', 'Grace N.', 'Juma S.', 'Mercy W.', 'Ali B.', 'Njeri K.', 'Kevin O.', 'Zainab H.', 'Brian M.', 'Halima R.', 'Peter K.', 'Aisha M.', 'Collins T.', 'Rehema J.', 'Daniel W.', 'Salma F.', 'Mwangi P.', 'Lucy A.', 'Omar S.', 'Esther C.']

function Seating() {
  const { state } = usePlan()
  const seats = PRESETS[state.eventType].seats
  const [tables, setTables] = useState(() => Array.from({ length: 4 }, (_, i) => ({ id: i + 1, name: i === 0 ? 'Head table' : `Table ${i + 1}`, guests: [] })))
  const [pool, setPool] = useState(SAMPLE_GUESTS)
  const [picked, setPicked] = useState(null)
  const [newGuest, setNewGuest] = useState('')

  const seat = (guest, tableId) => {
    const t = tables.find((x) => x.id === tableId)
    if (!t || t.guests.length >= seats || t.guests.includes(guest)) return
    setTables(tables.map((x) => ({ ...x, guests: x.id === tableId ? [...x.guests, guest] : x.guests.filter((g) => g !== guest) })))
    setPool(pool.filter((g) => g !== guest))
    setPicked(null)
  }
  const unseat = (guest) => {
    setTables(tables.map((x) => ({ ...x, guests: x.guests.filter((g) => g !== guest) })))
    setPool([...pool, guest])
  }
  const autoFill = () => {
    let p = [...pool]
    const next = tables.map((t) => { const room = seats - t.guests.length; const add = p.slice(0, room); p = p.slice(room); return { ...t, guests: [...t.guests, ...add] } })
    setTables(next); setPool(p)
  }
  return (
    <div className="seating">
      <div className="seat-pool" onDragOver={(e) => e.preventDefault()} onDrop={(e) => unseat(e.dataTransfer.getData('text/plain'))}>
        <h5>Unseated ({pool.length})</h5>
        <form className="add-row" onSubmit={(e) => { e.preventDefault(); const g = newGuest.trim(); if (g && !pool.includes(g)) setPool([...pool, g]); setNewGuest('') }}>
          <input value={newGuest} onChange={(e) => setNewGuest(e.target.value)} placeholder="Add guest" aria-label="Add guest" />
          <button className="btn btn-pink sm">Add</button>
        </form>
        <div className="guest-chips">
          {pool.map((g) => (
            <button key={g} draggable onDragStart={(e) => e.dataTransfer.setData('text/plain', g)} className={`guest ${picked === g ? 'picked' : ''}`} onClick={() => setPicked(picked === g ? null : g)}>{g}</button>
          ))}
        </div>
        <div className="row-gap">
          <button className="btn btn-ghost sm" onClick={autoFill}>Auto-fill</button>
          <button className="btn btn-ghost sm" onClick={() => setTables([...tables, { id: Date.now(), name: `Table ${tables.length + 1}`, guests: [] }])}>+ Table</button>
        </div>
        <p className="muted small">Drag a guest onto a table, or tap a guest and then tap a table.</p>
      </div>
      <div className="seat-tables">
        {tables.map((t) => (
          <div key={t.id} className={`seat-table ${picked ? 'target' : ''} ${t.guests.length >= seats ? 'full' : ''}`} onDragOver={(e) => e.preventDefault()} onDrop={(e) => seat(e.dataTransfer.getData('text/plain'), t.id)} onClick={() => picked && seat(picked, t.id)}>
            <div className="st-round">
              <span>{t.name}</span>
              <small>{t.guests.length}/{seats}</small>
              {Array.from({ length: seats }, (_, i) => {
                const a = (i / seats) * Math.PI * 2 - Math.PI / 2
                const g = t.guests[i]
                return <span key={i} className={`st-seat ${g ? 'taken' : ''}`} style={{ left: `${50 + Math.cos(a) * 62}%`, top: `${50 + Math.sin(a) * 62}%` }} title={g || 'Empty seat'}>{g ? g[0] : ''}</span>
              })}
            </div>
            <ul>
              <AnimatePresence initial={false}>
                {t.guests.map((g) => (
                  <motion.li key={g} draggable initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} onDragStart={(e) => e.dataTransfer.setData('text/plain', g)}>
                    {g} <button onClick={(e) => { e.stopPropagation(); unseat(g) }} aria-label={`Unseat ${g}`}>✕</button>
                  </motion.li>
                ))}
              </AnimatePresence>
            </ul>
          </div>
        ))}
      </div>
    </div>
  )
}

function Checklist() {
  const [done, setDone] = useState(() => new Set(['Set budget & guest range', 'Shortlist & book venue']))
  const total = CHECKLIST.reduce((t, g) => t + g.items.length, 0)
  const pct = Math.round((done.size / total) * 100)
  const toggle = (i) => { const n = new Set(done); n.has(i) ? n.delete(i) : n.add(i); setDone(n) }
  return (
    <div className="checklist">
      <div className="progress-ring" style={{ '--p': pct }}><span>{pct}%</span><small>done</small></div>
      <div className="check-groups">
        {CHECKLIST.map((g) => (
          <div key={g.group}>
            <h5>{g.group}</h5>
            {g.items.map((i) => (
              <label key={i} className={`check ${done.has(i) ? 'on' : ''}`}>
                <input type="checkbox" checked={done.has(i)} onChange={() => toggle(i)} />
                <span className="box">{done.has(i) ? '✓' : ''}</span>{i}
              </label>
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}

function Vendors() {
  const [status, setStatus] = useState({ d1: 'approved', d5: 'approved' })
  const label = { approved: 'Approved', changes: 'Changes requested', pending: 'Awaiting you' }
  const approved = VENDORS.filter((v) => status[v.id] === 'approved').reduce((t, v) => t + v.amount, 0)
  return (
    <div className="vendors">
      <table>
        <thead><tr><th>Vendor</th><th>Quote</th><th>Status</th><th><span className="sr-only">Actions</span></th></tr></thead>
        <tbody>
          {VENDORS.map((v) => {
            const s = status[v.id] || 'pending'
            return (
              <tr key={v.id}>
                <td><b>{v.role}</b><small>{v.name}</small></td>
                <td>{ksh(v.amount)}</td>
                <td><span className={`badge ${s === 'approved' ? 'ok' : s === 'changes' ? 'warn' : 'muted'}`}>{label[s]}</span></td>
                <td className="v-actions">
                  <button className="btn btn-pink sm" onClick={() => setStatus({ ...status, [v.id]: 'approved' })} disabled={s === 'approved'}>Approve</button>
                  <button className="btn btn-ghost sm" onClick={() => setStatus({ ...status, [v.id]: 'changes' })}>Request changes</button>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>
      <p className="muted small">Approved so far: <b>{ksh(approved)}</b> of {ksh(VENDORS.reduce((t, v) => t + v.amount, 0))}</p>
    </div>
  )
}

export default function Planning() {
  const [tab, setTab] = useState('checklist')
  const { state } = usePlan()
  return (
    <>
      <PageHeader eyebrow="Event Planning & Coordination" title="Every minute, planned." script="run-of-show to client portal" vt="svc-planning">
        Start from a sample timeline for your event type and change the blocks to suit. Then look through the client portal our booked couples and committees use.
      </PageHeader>

      <section className="section plan-section">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Sample run-of-show</p>
            <h2 className="display-md">Edit the <em>timeline.</em></h2>
          </Reveal>
          <Timeline />
        </div>
      </section>

      <section className="section warm portal-section">
        <div className="container">
          <Reveal>
            <p className="eyebrow">Client portal preview</p>
            <h2 className="display-md">Your event, <em>in one place.</em></h2>
          </Reveal>
          <div className="portal">
            <div className="portal-top">
              <div className="portal-id">
                <span className="avatar">{(state.client.name || 'You')[0]}</span>
                <div><b>{state.client.name || 'Your event'}</b><small>{PRESETS[state.eventType].label} · {state.eventDate || 'date TBC'} · {state.guests} guests</small></div>
              </div>
              <Segmented name="portal" value={tab} onChange={setTab} options={[{ id: 'checklist', label: 'Checklist' }, { id: 'vendors', label: 'Vendor approvals' }, { id: 'seating', label: 'Seating planner' }]} />
            </div>
            <AnimatePresence mode="wait">
              <motion.div key={tab} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.25 }}>
                {tab === 'checklist' && <Checklist />}
                {tab === 'vendors' && <Vendors />}
                {tab === 'seating' && <Seating />}
              </motion.div>
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  )
}
