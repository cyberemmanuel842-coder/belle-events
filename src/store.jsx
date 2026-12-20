import { createContext, useContext, useEffect, useMemo, useReducer, useState } from 'react'
import { PRESETS, TIMELINES } from './data'

const KEY = 'belle-events-plan-v1'

const timelineFor = (type) =>
  TIMELINES[type].map(([title, start, dur, owner], i) => ({ id: `${type}-${i}-${Math.random().toString(36).slice(2, 6)}`, title, start, dur, owner }))

export const initialState = {
  eventType: 'wedding',
  guests: PRESETS.wedding.defaultGuests,
  addons: { ...PRESETS.wedding.addons },
  venueId: null,
  region: 'coast',
  eventDate: '',
  timeOfDay: 'night',
  lightPreset: 'amber',
  decor: { drape: 'blush', arch: 'circle', centre: 'tall', florals: 'blushwhite' },
  sound: { included: true, setting: 'indoor' },
  songs: { firstDance: '', requests: [], dnp: [] },
  acts: [],
  client: { name: '', phone: '', notes: '' },
  timelines: { wedding: timelineFor('wedding'), corporate: timelineFor('corporate'), graduation: timelineFor('graduation'), birthday: timelineFor('birthday') },
}

function reducer(s, a) {
  switch (a.type) {
    case 'preset': {
      const p = PRESETS[a.id]
      return { ...s, eventType: a.id, addons: { ...p.addons }, guests: a.keepGuests ? s.guests : p.defaultGuests }
    }
    case 'set':
      return { ...s, ...a.patch }
    case 'addon':
      return { ...s, addons: { ...s.addons, [a.id]: !s.addons[a.id] } }
    case 'decor':
      return { ...s, decor: { ...s.decor, ...a.patch } }
    case 'sound':
      return { ...s, sound: { ...s.sound, ...a.patch } }
    case 'songs':
      return { ...s, songs: { ...s.songs, ...a.patch } }
    case 'client':
      return { ...s, client: { ...s.client, ...a.patch } }
    case 'toggleAct':
      return { ...s, acts: s.acts.includes(a.id) ? s.acts.filter((x) => x !== a.id) : [...s.acts, a.id] }
    case 'venue':
      return { ...s, venueId: a.venue.id, region: a.venue.region, guests: Math.min(s.guests, a.venue.capacity), sound: { ...s.sound, setting: a.venue.setting === 'outdoor' ? 'outdoor' : 'indoor' } }
    case 'timeline':
      return { ...s, timelines: { ...s.timelines, [a.eventType]: a.items } }
    case 'resetTimeline':
      return { ...s, timelines: { ...s.timelines, [a.eventType]: timelineFor(a.eventType) } }
    case 'reset':
      return { ...initialState, timeOfDay: s.timeOfDay }
    default:
      return s
  }
}

const Ctx = createContext(null)

export function PlanProvider({ children }) {
  const [state, dispatch] = useReducer(reducer, initialState, (init) => {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY))
      if (saved) return { ...init, ...saved, decor: { ...init.decor, ...saved.decor }, sound: { ...init.sound, ...saved.sound }, songs: { ...init.songs, ...saved.songs }, client: { ...init.client, ...saved.client }, timelines: { ...init.timelines, ...saved.timelines } }
    } catch { /* ignore */ }
    return init
  })
  const [drawerOpen, setDrawerOpen] = useState(false)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    localStorage.setItem(KEY, JSON.stringify(state))
  }, [state])

  useEffect(() => {
    if (!toast) return
    const t = setTimeout(() => setToast(null), 2600)
    return () => clearTimeout(t)
  }, [toast])

  const value = useMemo(() => ({ state, dispatch, drawerOpen, setDrawerOpen, toast, notify: setToast }), [state, drawerOpen, toast])
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>
}

export const usePlan = () => useContext(Ctx)

export function useReducedMotion() {
  const q = '(prefers-reduced-motion: reduce)'
  const [r, setR] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches)
  useEffect(() => {
    const m = window.matchMedia(q)
    const f = () => setR(m.matches)
    m.addEventListener('change', f)
    return () => m.removeEventListener('change', f)
  }, [])
  return r
}
