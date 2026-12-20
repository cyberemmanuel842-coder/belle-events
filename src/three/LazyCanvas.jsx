import { Component, useEffect, useMemo, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { hasWebGL } from '../lib/logic'
import StaticFallback from './StaticFallback'

class GLBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

/**
 * WebGL canvas that only mounts once it nears the viewport (IntersectionObserver),
 * pauses rendering while off-screen, caps DPR for mobile, and swaps to a static
 * illustration when WebGL is unavailable or the context is lost.
 */
export default function LazyCanvas({ children, className = '', eager = false, camera, label = '3D event preview', fallback }) {
  const ref = useRef(null)
  const [mounted, setMounted] = useState(eager)
  const [visible, setVisible] = useState(eager)
  const [lost, setLost] = useState(false)
  const webgl = useMemo(() => hasWebGL(), [])
  const small = typeof window !== 'undefined' && window.innerWidth < 760

  useEffect(() => {
    const el = ref.current
    if (!el) return
    const io = new IntersectionObserver(
      ([e]) => {
        setVisible(e.isIntersecting)
        if (e.isIntersecting) setMounted(true)
      },
      { rootMargin: '250px 0px' }
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const fb = fallback ?? <StaticFallback />
  return (
    <div ref={ref} className={`canvas-wrap ${className}`} role="img" aria-label={label}>
      {!webgl || lost ? (
        fb
      ) : mounted ? (
        <GLBoundary fallback={fb}>
          <Canvas
            dpr={[1, 1.5]}
            shadows={!small}
            frameloop={visible ? 'always' : 'never'}
            camera={camera ?? { position: [18, 12, 22], fov: 42, near: 0.1, far: 300 }}
            gl={{ antialias: !small, powerPreference: 'high-performance' }}
            onCreated={({ gl }) => {
              gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setLost(true) })
            }}
          >
            {children}
          </Canvas>
        </GLBoundary>
      ) : (
        <div className="canvas-loading"><span className="spinner" />Loading 3D…</div>
      )}
    </div>
  )
}
