import { useEffect, useLayoutEffect, useRef } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { motion } from 'framer-motion'
import { COMPANY, PRESETS, SERVICES } from '../data'
import { usePlan, useReducedMotion } from '../store'
import { KineticText, ParallaxPhoto, Photo, Reveal, TiltCard } from '../components/ui'
import { waLink } from '../lib/logic'

gsap.registerPlugin(ScrollTrigger)

const STEPS = [
  { k: '01', img: 'hero-ballroom', t: 'Plan the room', d: 'Every event starts with a floor plan: capacity, flow, sightlines and power.' },
  { k: '02', img: 'hero-aisle', t: 'Dress it', d: 'Florals, linen, draping and styled tables, all in your palette.' },
  { k: '03', img: 'hero-lights', t: 'Light & sound', d: 'Stage lighting, uplighting and a sound system tuned to the room.' },
  { k: '04', img: 'hero-night', t: 'Your night', d: 'Your guests arrive, and the celebration begins.' },
]

function Hero() {
  const section = useRef(null)
  const reduced = useReducedMotion()

  useLayoutEffect(() => {
    if (reduced) return
    const ctx = gsap.context(() => {
      const tl = gsap.timeline({ scrollTrigger: { trigger: section.current, start: 'top top', end: 'bottom bottom', scrub: 0.6 } })
      tl.to('.hero-title-wrap', { yPercent: -30, opacity: 0, duration: 0.14 }, 0.04)
      tl.fromTo('.hero-layer-0 img', { scale: 1.05 }, { scale: 1.25, duration: 0.3, ease: 'none' }, 0)
      gsap.utils.toArray('.hero-step').forEach((el, i) => {
        const at = 0.1 + i * 0.22
        tl.fromTo(`.hero-layer-${i + 1}`, { opacity: 0 }, { opacity: 1, duration: 0.08 }, at - 0.02)
        tl.fromTo(`.hero-layer-${i + 1} img`, { scale: 1.18 }, { scale: 1.02, duration: 0.3, ease: 'none' }, at - 0.02)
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
        <div className="hero-layers">
          <Photo name="hero-reception" alt="Draped reception hall with chandelier and warm string lights" className="hero-layer hero-layer-0" eager />
          {!reduced && STEPS.map((s, i) => <Photo key={s.img} name={s.img} alt="" className={`hero-layer hero-layer-${i + 1}`} eager={i === 0} />)}
        </div>
        <div className="hero-vignette" />
        <div className="hero-title-wrap container">
          <p className="eyebrow">Belle Events Limited · Mombasa, Kenya</p>
          <KineticText text="Events, beautifully made." className="hero-title" delay={0.2} />
          <p className="hero-sub">Planning, decor, sound, entertainment and venues from one team, for weddings, corporate events, graduations and birthdays.</p>
          <div className="hero-ctas">
            <Link to="/configurator" className="btn btn-pink" viewTransition>Plan your event</Link>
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
                <Photo name={s.img} alt={s.title} className="sc-photo" />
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
                <Photo name={p.img} alt="" className="type-photo" />
                <span className="type-art" aria-hidden="true">{art[p.id]}</span>
                <span className="type-name">{p.label}</span>
                <span className="type-tag">{p.tagline}</span>
                <span className="type-go">Plan this event →</span>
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
    { to: '/configurator', t: 'Event Builder', d: 'Choose your occasion, guest count and add-ons.' },
    { to: '/decor', t: 'Palette Switcher', d: 'Choose drapes, florals, centrepieces and lighting, and see the moodboard update as you go.' },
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
          <h2 className="display-md">Six interactive tools, <em>one event plan.</em></h2>
          <p className="lede-dark">Every choice you make goes into one event plan. Send it to us on WhatsApp and we'll reply with a tailored quote.</p>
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

const GALLERY = [
  ['toast', 'Guests raising a toast at a reception'],
  ['wedding-aisle', 'Garden ceremony aisle with flower stands'],
  ['graduation', 'Graduates throwing their caps'],
  ['concert-crowd', 'Crowd dancing under stage lights'],
  ['long-table', 'Long dinner table with low florals'],
  ['conference', 'Conference stage with a full audience'],
  ['balloons', 'Colourful balloons for a birthday'],
  ['bouquet', 'Bride holding a bouquet'],
]

function Gallery() {
  return (
    <section className="section gallery-section">
      <div className="container">
        <Reveal className="gallery-head">
          <div>
            <p className="eyebrow">Moments we love</p>
            <h2 className="display-md">Celebrations, <em>beautifully made.</em></h2>
          </div>
          <a href={COMPANY.instagram} target="_blank" rel="noreferrer" className="btn btn-dark">Follow @belleeventsltd</a>
        </Reveal>
        <div className="gallery-grid">
          {GALLERY.map(([n, alt], i) => (
            <Reveal key={n} delay={(i % 4) * 0.05} className={`g-item g-${i}`}>
              <ParallaxPhoto name={n} alt={alt} strength={30} />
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
      <ParallaxPhoto name="confetti-stage" alt="" className="cb-photo" strength={80} />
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
        <Gallery />
      </div>
      <ContactBand />
    </>
  )
}
