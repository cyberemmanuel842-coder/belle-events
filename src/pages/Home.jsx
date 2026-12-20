import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { COMPANY, PRESETS, SERVICES } from '../data'
import { usePlan, useReducedMotion } from '../store'
import { KineticText, PlanCanvas, Reveal, TiltCard } from '../components/ui'
import { waLink } from '../lib/logic'

gsap.registerPlugin(ScrollTrigger)

const HERO_ADDONS = { stage: true, led: true, dance: true, arch: true, dj: true, uplight: true }
const STEPS = [
  { k: '01', t: 'Blueprint', d: 'Every event starts as a floor plan: capacity, flow, sightlines and power.' },
  { k: '02', t: 'Dress the room', d: 'Tables, linen, a stage and draped fabric go in, styled to your palette.' },
  { k: '03', t: 'Light & sound', d: 'Trusses, uplighting, the LED wall and the DJ booth go in and get tuned.' },
  { k: '04', t: 'Your night', d: 'Your guests arrive to a finished room. Use the toggle below to switch between day and night.' },
]

function Hero() {
  const section = useRef(null)
  const progress = useRef(0)
  const reduced = useReducedMotion()
  const { state } = usePlan()

  useLayoutEffect(() => {
    if (reduced) { progress.current = 1; return }
    const ctx = gsap.context(() => {
      ScrollTrigger.create({
        trigger: section.current,
        start: 'top top',
        end: 'bottom bottom',
        scrub: true,
        onUpdate: (self) => { progress.current = self.progress },
      })
      const tl = gsap.timeline({ scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      tl.to('.hero-title-wrap', { yPercent: -30, opacity: 0, duration: 0.18 }, 0.04)
      gsap.utils.toArray('.hero-step').forEach((el, i) => {
        const at = 0.1 + i * 0.22
        tl.fromTo(el, { opacity: 0, y: 40 }, { opacity: 1, y: 0, duration: 0.07 }, at)
        if (i < STEPS.length - 1) tl.to(el, { opacity: 0, y: -40, duration: 0.07 }, at + 0.16)
      })
      tl.fromTo('.hero-progress-bar', { scaleX: 0 }, { scaleX: 1, duration: 1, ease: 'none' }, 0)
    }, section)
    return () => ctx.revert()
  }, [reduced])

  return (
    <section ref={section} className={`hero ${reduced ? 'hero-static' : ''}`} aria-label="Belle Events introduction">
      <div className="hero-sticky">
        <PlanCanvas
          mode="hero"
          eager
          className="hero-canvas"
          progressRef={progress}
          overrides={{ addons: HERO_ADDONS, guests: 220, eventType: 'wedding' }}
          camera={{ position: [0, 30, 30], fov: 40, near: 0.1, far: 300 }}
        />
        <div className="hero-vignette" />
        <div className="hero-title-wrap container">
          <p className="eyebrow">Belle Events Limited · Mombasa, Kenya</p>
          <KineticText text="Events, beautifully made." className="hero-title" delay={0.2} />
          <p className="hero-sub">Planning, decor, sound, entertainment and venues from one team. Scroll to watch a room get built.</p>
          <div className="hero-ctas">
            <Link to="/configurator" className="btn btn-pink" viewTransition>Design your event in 3D</Link>
            <a href={waLink('Hello Belle Events! I would like to plan an event.')} className="btn btn-ghost-light" target="_blank" rel="noreferrer">WhatsApp us</a>
          </div>
          <div className="scroll-hint" aria-hidden="true"><span />Scroll</div>
        </div>
        <div className="hero-steps container" aria-live="off">
          {STEPS.map((s) => (
            <div className="hero-step" key={s.k}>
              <span className="hs-k">{s.k}</span>
              <h2>{s.t}</h2>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
        <div className="hero-progress" aria-hidden="true"><div className="hero-progress-bar" /></div>
        <div className="hero-mode-pill" aria-hidden="true">{state.timeOfDay === 'day' ? 'Daytime garden ceremony' : 'Evening reception'}</div>
      </div>
    </section>
  )
}

function Services() {
  return (
    <section className="section services-section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">Five services, one team</p>
          <h2 className="display-md">Everything your event needs, <em>under one roof.</em></h2>
        </Reveal>
        <div className="services-grid">
          {SERVICES.map((s, i) => (
            <Reveal key={s.slug} delay={i * 0.06}>
              <TiltCard className={`service-card accent-${s.accent}`}>
                <span className="sc-no">{s.no}</span>
                <h3 style={{ viewTransitionName: `svc-${s.slug}` }}>{s.title}</h3>
                <p>{s.blurb}</p>
                <div className="sc-links">
                  <Link to={s.to} viewTransition className="sc-link">{s.cta} →</Link>
                  {s.to2 && <Link to={s.to2} viewTransition className="sc-link">{s.cta2} →</Link>}
                </div>
              </TiltCard>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function EventTypes() {
  const { dispatch } = usePlan()
  const nav = useNavigate()
  const go = (id) => {
    dispatch({ type: 'preset', id })
    nav('/configurator', { viewTransition: true })
  }
  const art = { corporate: '◆', wedding: '♥', graduation: '✦', birthday: '✺' }
  return (
    <section className="section types-section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">Start from a preset</p>
          <h2 className="display-md">Pick your occasion. <span className="script-inline">We'll set the room.</span></h2>
        </Reveal>
        <div className="types-grid">
          {Object.values(PRESETS).map((p, i) => (
            <Reveal key={p.id} delay={i * 0.05}>
              <button className={`type-card t-${p.id}`} onClick={() => go(p.id)}>
                <span className="type-art" aria-hidden="true">{art[p.id]}</span>
                <span className="type-name">{p.label}</span>
                <span className="type-tag">{p.tagline}</span>
                <span className="type-go">Configure in 3D →</span>
              </button>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function Tools() {
  const tools = [
    { to: '/configurator', t: '3D Event Configurator', d: 'Set the guest count, choose add-ons and walk around the room.' },
    { to: '/decor', t: 'Palette Switcher', d: 'Choose drapes, florals, centrepieces and lighting, then share the moodboard link.' },
    { to: '/sound-dj', t: 'Sound Spec Matcher', d: 'Get the right PA for your venue, preview genres and build your song lists.' },
    { to: '/venues', t: 'Venue Directory', d: 'Filter venues on the coast, in Nairobi and upcountry by capacity, generator backup and curfew.' },
    { to: '/entertainment', t: 'Entertainment Quick-Book', d: 'MCs, bands, sax players, dancers and speakers, with live availability.' },
    { to: '/planning', t: 'Run-of-Show & Portal', d: 'Edit the timeline, tick off checklists and seat your guests.' },
  ]
  return (
    <section className="section tools-section">
      <div className="container">
        <Reveal>
          <p className="eyebrow">Plan it yourself, then hand it to us</p>
          <h2 className="display-md">Six interactive tools, <em>one live quote.</em></h2>
          <p className="lede-dark">Every choice you make goes into one estimate in Kenyan Shillings. Send it to us on WhatsApp when you're ready.</p>
        </Reveal>
        <ol className="tools-list">
          {tools.map((t, i) => (
            <Reveal key={t.to} as="li" delay={i * 0.04}>
              <Link to={t.to} viewTransition className="tool-row">
                <span className="tr-no">{String(i + 1).padStart(2, '0')}</span>
                <span className="tr-t">{t.t}</span>
                <span className="tr-d">{t.d}</span>
                <span className="tr-arrow" aria-hidden="true">→</span>
              </Link>
            </Reveal>
          ))}
        </ol>
      </div>
    </section>
  )
}

function Process() {
  const steps = [
    ['Consult', 'A call or a visit to our Nyerere Avenue office to talk through your vision, guest list and budget.'],
    ['Design', 'A moodboard, floor plan, sound spec and an itemised quote.'],
    ['Coordinate', 'We book the vendors, confirm the timings and run the site visits.'],
    ['Celebrate', 'We set up, run the day and clear down. You enjoy your event.'],
  ]
  return (
    <section className="section process-section">
      <div className="container process-grid">
        <Reveal className="process-intro">
          <p className="eyebrow">How we work</p>
          <h2 className="display-md">From the first call <em>to the last dance.</em></h2>
          <Link to="/planning" className="btn btn-dark" viewTransition>See a sample run-of-show</Link>
        </Reveal>
        <div className="process-steps">
          {steps.map(([t, d], i) => (
            <Reveal key={t} delay={i * 0.08} className="process-step">
              <span className="ps-n">{i + 1}</span>
              <div><h3>{t}</h3><p>{d}</p></div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}

function ContactBand() {
  const reduced = useReducedMotion()
  return (
    <section className="section contact-band">
      <div className="container cb-inner">
        <motion.div className="cb-orb" animate={reduced ? {} : { rotate: 360 }} transition={{ repeat: Infinity, duration: 40, ease: 'linear' }} aria-hidden="true" />
        <Reveal>
          <p className="script-accent">Let's celebrate</p>
          <h2 className="display-md">Tell us about your event.</h2>
          <p className="cb-sub">{COMPANY.address}</p>
          <div className="hero-ctas">
            <Link to="/contact" className="btn btn-pink" viewTransition>Send an enquiry</Link>
            <a href={COMPANY.phoneHref} className="btn btn-ghost-light">Call {COMPANY.phone}</a>
            <a href={COMPANY.instagram} className="btn btn-ghost-light" target="_blank" rel="noreferrer">See our work on Instagram</a>
          </div>
        </Reveal>
      </div>
    </section>
  )
}

export default function Home() {
  useEffect(() => { ScrollTrigger.refresh() }, [])
  return (
    <>
      <Hero />
      <div className="dark-to-light">
        <Services />
        <EventTypes />
      </div>
      <div className="warm">
        <Tools />
        <Process />
      </div>
      <ContactBand />
    </>
  )
}
