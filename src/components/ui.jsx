import { Fragment, useRef } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { useReducedMotion } from '../store'
import { photo } from '../data'

export function Logo({ dark = false, className = '' }) {
  return <img className={`logo ${className}`} src={dark ? './belle-logo-dark.png' : './belle-logo.png'} alt="Belle Events Limited" width="1007" height="483" />
}

/** Letter-by-letter kinetic headline. */
export function KineticText({ text, as: Tag = 'h1', className = '', delay = 0 }) {
  const reduced = useReducedMotion()
  const words = text.split(' ')
  let i = 0
  return (
    <Tag className={`kinetic ${className}`} aria-label={text}>
      {words.map((w, wi) => (
        <Fragment key={wi}>
        <span className="kw" aria-hidden="true">
          {w.split('').map((ch) => {
            const d = delay + i++ * 0.025
            return (
              <motion.span
                key={d}
                className="kc"
                initial={reduced ? false : { y: '110%', rotate: 8, opacity: 0 }}
                animate={{ y: '0%', rotate: 0, opacity: 1 }}
                transition={{ duration: 0.7, delay: d, ease: [0.2, 0.8, 0.2, 1] }}
              >
                {ch}
              </motion.span>
            )
          })}
        </span>
        {wi < words.length - 1 && ' '}
        </Fragment>
      ))}
    </Tag>
  )
}

/** Card with subtle 3D cursor tilt. */
export function TiltCard({ children, className = '', style, ...rest }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const mx = useMotionValue(0.5)
  const my = useMotionValue(0.5)
  const rx = useSpring(useTransform(my, [0, 1], [7, -7]), { stiffness: 200, damping: 18 })
  const ry = useSpring(useTransform(mx, [0, 1], [-9, 9]), { stiffness: 200, damping: 18 })
  const gx = useTransform(mx, (v) => `${v * 100}%`)
  const gy = useTransform(my, (v) => `${v * 100}%`)
  const onMove = (e) => {
    if (reduced) return
    const r = ref.current.getBoundingClientRect()
    mx.set((e.clientX - r.left) / r.width)
    my.set((e.clientY - r.top) / r.height)
  }
  const reset = () => { mx.set(0.5); my.set(0.5) }
  return (
    <motion.div
      ref={ref}
      className={`tilt ${className}`}
      style={{ ...style, rotateX: rx, rotateY: ry, '--gx': gx, '--gy': gy }}
      onMouseMove={onMove}
      onMouseLeave={reset}
      {...rest}
    >
      <div className="tilt-glare" />
      {children}
    </motion.div>
  )
}

export function PageHeader({ eyebrow, title, script, children, vt, img }) {
  return (
    <header className={`page-header ${img ? 'with-photo' : ''}`}>
      {img && <Photo name={img} className="header-photo" eager kenburns />}
      <div className="container">
        <p className="eyebrow" style={vt ? { viewTransitionName: `${vt}-eyebrow` } : undefined}>{eyebrow}</p>
        <KineticText text={title} className="display" />
        {script && <p className="script-accent">{script}</p>}
        {children && <div className="lede">{children}</div>}
      </div>
      <div className="header-glow" />
    </header>
  )
}

export function Reveal({ children, delay = 0, className = '', as = 'div' }) {
  const reduced = useReducedMotion()
  const M = motion[as]
  return (
    <M
      className={className}
      initial={reduced ? false : { opacity: 0, y: 28 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.7, delay, ease: [0.2, 0.8, 0.2, 1] }}
    >
      {children}
    </M>
  )
}

/** Responsive photo with lazy loading and a soft fade-in. */
export function Photo({ name, alt = '', className = '', position, eager = false, kenburns = false }) {
  return (
    <div className={`photo ${kenburns ? 'kenburns' : ''} ${className}`}>
      <img
        src={photo(name)}
        alt={alt}
        loading={eager ? 'eager' : 'lazy'}
        decoding="async"
        style={position ? { objectPosition: position } : undefined}
        onLoad={(e) => e.currentTarget.classList.add('loaded')}
      />
    </div>
  )
}

/** Photo that drifts slightly as the page scrolls (parallax). */
export function ParallaxPhoto({ name, alt = '', className = '', strength = 60 }) {
  const ref = useRef(null)
  const reduced = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], reduced ? [0, 0] : [-strength, strength])
  return (
    <div ref={ref} className={`photo parallax ${className}`}>
      <motion.img src={photo(name)} alt={alt} loading="lazy" decoding="async" style={{ y, scale: 1.18 }} onLoad={(e) => e.currentTarget.classList.add('loaded')} />
    </div>
  )
}

export function Segmented({ options, value, onChange, name, size = '' }) {
  return (
    <div className={`segmented ${size}`} role="radiogroup" aria-label={name}>
      {options.map((o) => (
        <button key={o.id} type="button" role="radio" aria-checked={value === o.id} className={value === o.id ? 'on' : ''} onClick={() => onChange(o.id)}>
          {value === o.id && <motion.span layoutId={`seg-${name}`} className="seg-pill" transition={{ type: 'spring', stiffness: 400, damping: 32 }} />}
          <span className="seg-label">{o.label}</span>
        </button>
      ))}
    </div>
  )
}

export function Switch({ checked, onChange, label, sub }) {
  return (
    <label className={`switch ${checked ? 'on' : ''}`}>
      <input type="checkbox" checked={checked} onChange={onChange} />
      <span className="switch-track"><span className="switch-thumb" /></span>
      <span className="switch-text"><b>{label}</b>{sub && <small>{sub}</small>}</span>
    </label>
  )
}
