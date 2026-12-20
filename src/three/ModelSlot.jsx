import { Component, Suspense, useMemo } from 'react'
import { useGLTF } from '@react-three/drei'
import { DRACO_PATH } from './assets'

class SlotBoundary extends Component {
  state = { failed: false }
  static getDerivedStateFromError() { return { failed: true } }
  componentDidCatch(err) { console.warn('[ModelSlot] GLB failed to load, using procedural mesh.', err) }
  render() { return this.state.failed ? this.props.fallback : this.props.children }
}

function GLB({ url, ...props }) {
  // useGLTF(url, draco, meshopt): Draco + Meshopt decoders are both enabled.
  const { scene } = useGLTF(url, DRACO_PATH ?? true, true)
  const clone = useMemo(() => {
    const c = scene.clone(true)
    c.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true } })
    return c
  }, [scene])
  return <primitive object={clone} {...props} />
}

/**
 * Renders a compressed .glb when `url` is set, otherwise (or on error)
 * renders its procedural children.
 */
export function ModelSlot({ url, children, ...props }) {
  if (!url) return children
  return (
    <SlotBoundary fallback={children}>
      <Suspense fallback={children}>
        <GLB url={url} {...props} />
      </Suspense>
    </SlotBoundary>
  )
}
