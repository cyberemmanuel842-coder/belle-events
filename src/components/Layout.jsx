import { useEffect, useState } from 'react'
import { Link, NavLink, Outlet, ScrollRestoration, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { usePlan } from '../store'
import { COMPANY, LIGHT_PRESETS, PRESETS, VENUES } from '../data'
import { buildQuote, ksh, quoteText, waLink, mailLink } from '../lib/logic'
import { Logo } from './ui'

const NAV = [
  { to: '/configurator', label: '3D Configurator' },
  { to: '/decor', label: 'Decor' },
  { to: '/sound-dj', label: 'Sound & DJ' },
  { to: '/venues', label: 'Venues' },
  { to: '/entertainment', label: 'Entertainment' },
  { to: '/planning', label: 'Planning' },
]

function Nav() {
  const [open, setOpen] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()
  useEffect(() => setOpen(false), [loc.pathname])
  useEffect(() => {
    const f = () => setScrolled(window.scrollY > 24)
    f()
    window.addEventListener('scroll', f, { passive: true })
    return () => window.removeEventListener('scroll', f)
  }, [])
  return (
    <header className={`nav ${scrolled ? 'scrolled' : ''} ${open ? 'open' : ''}`}>
      <div className="nav-inner">
        <Link to="/" className="nav-logo" aria-label="Belle Events home" viewTransition>
          <Logo />
        </Link>
        <nav className="nav-links" aria-label="Main">
          {NAV.map((n) => (
            <NavLink key={n.to} to={n.to} viewTransition className={({ isActive }) => (isActive ? 'active' : '')}>
              {({ isActive }) => (
                <>
                  {n.label}
                  {isActive && <motion.span layoutId="nav-underline" className="nav-underline" />}
                </>
              )}
            </NavLink>
          ))}
        </nav>
        <Link to="/contact" className="btn btn-pink nav-cta" viewTransition>Book a consult</Link>
        <button className="burger" aria-label={open ? 'Close menu' : 'Open menu'} aria-expanded={open} onClick={() => setOpen(!open)}>
          <span /><span />
        </button>
      </div>
      <AnimatePresence>
        {open && (
          <motion.nav className="mobile-menu" initial={{ opacity: 0, y: -12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} aria-label="Mobile">
            {[{ to: '/', label: 'Home' }, ...NAV, { to: '/contact', label: 'Contact' }].map((n, i) => (
              <motion.div key={n.to} initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: i * 0.04 }}>
                <NavLink to={n.to} viewTransition>{n.label}</NavLink>
              </motion.div>
            ))}
          </motion.nav>
        )}
      </AnimatePresence>
    </header>
  )
}

function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <Logo className="footer-logo" />
          <p className="muted">Full-service event planning, decor, sound and entertainment from Mombasa, for events across Kenya.</p>
          <div className="socials">
            <a href={COMPANY.instagram} target="_blank" rel="noreferrer">Instagram</a>
            <a href={COMPANY.facebook} target="_blank" rel="noreferrer">Facebook</a>
            <a href={waLink('Hello Belle Events!')} target="_blank" rel="noreferrer">WhatsApp</a>
          </div>
        </div>
        <div>
          <h4>Visit</h4>
          <p><a href={COMPANY.maps} target="_blank" rel="noreferrer">{COMPANY.address}</a></p>
          <h4>Talk to us</h4>
          <p><a href={COMPANY.phoneHref}>{COMPANY.phone}</a><br /><a href={waLink('Hello Belle Events!')} target="_blank" rel="noreferrer">WhatsApp {COMPANY.whatsappDisplay}</a><br /><a href={`mailto:${COMPANY.email}`}>{COMPANY.email}</a></p>
        </div>
        <div>
          <h4>Plan</h4>
          <ul className="footer-links">
            {NAV.map((n) => <li key={n.to}><Link to={n.to} viewTransition>{n.label}</Link></li>)}
            <li><Link to="/contact" viewTransition>Contact & enquiry</Link></li>
          </ul>
        </div>
      </div>
      <div className="container footer-base">
        <span>© {new Date().getFullYear()} {COMPANY.name}. All rights reserved.</span>
        <span className="muted">Prices shown are indicative estimates in Kenyan Shillings and include 16% VAT.</span>
      </div>
    </footer>
  )
}

function DayNight() {
  const { state, dispatch } = usePlan()
  const night = state.timeOfDay === 'night'
  return (
    <div className="daynight" role="group" aria-label="Scene lighting">
      <button
        className={`dn-switch ${night ? 'night' : 'day'}`}
        onClick={() => dispatch({ type: 'set', patch: { timeOfDay: night ? 'day' : 'night' } })}
        aria-label={night ? 'Switch to daytime garden lighting' : 'Switch to evening reception lighting'}
        title={night ? 'Evening reception' : 'Daytime garden'}
      >
        <motion.span className="dn-knob" layout transition={{ type: 'spring', stiffness: 500, damping: 30 }}>
          {night ? '☾' : '☀'}
        </motion.span>
        <span className="dn-label">{night ? 'Night' : 'Day'}</span>
      </button>
      <AnimatePresence>
        {night && (
          <motion.div className="dn-presets" initial={{ opacity: 0, width: 0 }} animate={{ opacity: 1, width: 'auto' }} exit={{ opacity: 0, width: 0 }}>
            {LIGHT_PRESETS.map((p) => (
              <button
                key={p.id}
                className={`dn-chip ${state.lightPreset === p.id ? 'on' : ''}`}
                style={{ background: p.swatch }}
                onClick={() => dispatch({ type: 'set', patch: { lightPreset: p.id } })}
                aria-label={`${p.label} uplighting`}
                aria-pressed={state.lightPreset === p.id}
                title={p.label}
              />
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

function QuoteButton() {
  const { state, setDrawerOpen } = usePlan()
  const q = buildQuote(state)
  return (
    <button className="quote-fab" onClick={() => setDrawerOpen(true)} aria-label="Open your live quote">
      <span className="qf-label">Live quote</span>
      <motion.span key={q.total} className="qf-total" initial={{ y: 8, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>{ksh(q.total)}</motion.span>
    </button>
  )
}

function WhatsAppFab() {
  return (
    <a className="wa-fab" href={waLink('Hello Belle Events! I would like to plan an event.')} target="_blank" rel="noreferrer" aria-label="Chat with Belle Events on WhatsApp">
      <svg viewBox="0 0 32 32" width="28" height="28" aria-hidden="true"><path fill="currentColor" d="M16 3C9 3 3.3 8.6 3.3 15.6c0 2.5.7 4.8 2 6.8L3.2 29l6.8-2.1c1.9 1 4 1.6 6.1 1.6 7 0 12.7-5.7 12.7-12.7S23 3 16 3zm0 23.2c-2 0-3.9-.6-5.5-1.6l-.4-.2-4 1.2 1.3-3.9-.3-.4a10.4 10.4 0 1 1 8.9 4.9zm5.7-7.8c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.5 8.5 0 0 1-4.2-3.7c-.3-.5.3-.5.9-1.6.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4s-1.2 1.1-1.2 2.8 1.2 3.2 1.4 3.4 2.4 3.6 5.7 5c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.3.2-1.5c-.1-.1-.3-.2-.6-.3z" /></svg>
    </a>
  )
}

function QuoteDrawer() {
  const { state, dispatch, drawerOpen, setDrawerOpen, notify } = usePlan()
  const q = buildQuote(state)
  const text = quoteText(state)
  const venue = VENUES.find((v) => v.id === state.venueId)
  useEffect(() => {
    const f = (e) => e.key === 'Escape' && setDrawerOpen(false)
    window.addEventListener('keydown', f)
    return () => window.removeEventListener('keydown', f)
  }, [setDrawerOpen])
  const groups = [...new Set(q.lines.map((l) => l.group))]
  const copy = async () => {
    try { await navigator.clipboard.writeText(text); notify('Quote summary copied') } catch { notify('Copy failed: select the text manually') }
  }
  return (
    <AnimatePresence>
      {drawerOpen && (
        <>
          <motion.div className="drawer-scrim" onClick={() => setDrawerOpen(false)} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} />
          <motion.aside
            className="drawer"
            role="dialog"
            aria-modal="true"
            aria-label="Your live quote"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: 'spring', stiffness: 260, damping: 32 }}
          >
            <div className="drawer-head">
              <div>
                <p className="eyebrow">Indicative estimate</p>
                <h3>{PRESETS[state.eventType].label}</h3>
                <p className="muted small">{state.guests} guests · {q.layout.tables} tables · {venue ? venue.name : 'venue TBC'}</p>
              </div>
              <button className="icon-btn" onClick={() => setDrawerOpen(false)} aria-label="Close quote">✕</button>
            </div>
            <div className="drawer-body">
              <div className="field-row">
                <label className="field"><span>Your name</span><input value={state.client.name} onChange={(e) => dispatch({ type: 'client', patch: { name: e.target.value } })} placeholder="e.g. Amina & Otieno" /></label>
                <label className="field"><span>Event date</span><input type="date" value={state.eventDate} onChange={(e) => dispatch({ type: 'set', patch: { eventDate: e.target.value } })} /></label>
              </div>
              {groups.map((g) => (
                <div key={g} className="q-group">
                  <h5>{g}</h5>
                  <AnimatePresence initial={false}>
                    {q.lines.filter((l) => l.group === g).map((l) => (
                      <motion.div layout key={l.label} className="q-line" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }}>
                        <span>{l.label}</span><b>{ksh(l.amount)}</b>
                      </motion.div>
                    ))}
                  </AnimatePresence>
                </div>
              ))}
              <div className="q-totals">
                <div><span>Subtotal</span><b>{ksh(q.subtotal)}</b></div>
                <div><span>VAT 16%</span><b>{ksh(q.vat)}</b></div>
                <div className="q-total"><span>Total</span><b>{ksh(q.total)}</b></div>
              </div>
              {(state.songs.requests.length > 0 || state.songs.dnp.length > 0) && (
                <p className="muted small">Includes {state.songs.requests.length} song requests and {state.songs.dnp.length} do-not-play entries for your DJ.</p>
              )}
              <label className="field"><span>Notes for the team</span><textarea rows={3} value={state.client.notes} onChange={(e) => dispatch({ type: 'client', patch: { notes: e.target.value } })} placeholder="Theme, colours, dietary needs, anything else…" /></label>
            </div>
            <div className="drawer-foot">
              <a className="btn btn-wa" href={waLink(text)} target="_blank" rel="noreferrer">Send on WhatsApp</a>
              <div className="drawer-foot-row">
                <a className="btn btn-ghost" href={mailLink(`Quote request: ${PRESETS[state.eventType].label}`, text)}>Email</a>
                <button className="btn btn-ghost" onClick={copy}>Copy</button>
                <button className="btn btn-ghost" onClick={() => { dispatch({ type: 'reset' }); notify('Plan reset') }}>Reset</button>
              </div>
            </div>
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  )
}

function Toast() {
  const { toast } = usePlan()
  return (
    <div className="toast-wrap" aria-live="polite">
      <AnimatePresence>{toast && <motion.div className="toast" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: 30, opacity: 0 }}>{toast}</motion.div>}</AnimatePresence>
    </div>
  )
}

export default function Layout() {
  return (
    <>
      <a href="#main" className="skip" onClick={(e) => { e.preventDefault(); document.getElementById('main')?.focus() }}>Skip to content</a>
      <Nav />
      <main id="main" tabIndex={-1}>
        <Outlet />
      </main>
      <Footer />
      <div className="floating">
        <DayNight />
        <div className="floating-right">
          <QuoteButton />
          <WhatsAppFab />
        </div>
      </div>
      <QuoteDrawer />
      <Toast />
      <ScrollRestoration />
    </>
  )
}
