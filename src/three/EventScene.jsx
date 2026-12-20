import { useEffect, useLayoutEffect, useMemo, useRef } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import { Environment, Lightformer, OrbitControls } from '@react-three/drei'
import * as THREE from 'three'
import { PRESETS, DRAPES, FLORALS, LIGHT_PRESETS } from '../data'
import { ModelSlot } from './ModelSlot'
import { ASSETS } from './assets'

/* ------------------------------------------------------------------ */
/* Layout                                                               */
/* ------------------------------------------------------------------ */
const clamp = (v, a, b) => Math.min(b, Math.max(a, v))
const ease = (t) => 1 - Math.pow(1 - t, 3)

export function computeLayout(guests, eventType, addons) {
  const seats = PRESETS[eventType]?.seats ?? 10
  const tables = Math.ceil(guests / seats)
  const sp = 2.9
  const cols = clamp(Math.ceil(Math.sqrt(tables * 1.7)), 2, 11)
  const rows = Math.ceil(tables / cols)
  const stageW = Math.min(16, 6 + guests / 50)
  const stageD = 3.6
  const stageH = 0.5 + Math.min(0.5, guests / 1200)
  const danceS = Math.min(10, 4 + guests / 90)
  const W = Math.max(stageW + 8, cols * sp + 6, danceS + 12)
  const stageZ = 1 + stageD / 2
  const danceZ = 1 + stageD + 1.4 + danceS / 2
  const tablesStart = (addons.dance ? danceZ + danceS / 2 : 1 + stageD + 1) + 2.4
  const D = tablesStart + (rows - 1) * sp + 3.5
  const off = -D / 2
  const positions = []
  for (let i = 0; i < tables; i++) {
    const r = Math.floor(i / cols)
    const inRow = r === rows - 1 ? tables - r * cols : cols
    const c = i - r * cols
    positions.push([(c - (inRow - 1) / 2) * sp, tablesStart + r * sp + off])
  }
  return { seats, tables, positions, stageW, stageD, stageH, stageZ: stageZ + off, danceS, danceZ: danceZ + off, W, D, H: 7, backZ: off }
}

/* ------------------------------------------------------------------ */
/* Lighting rig: day garden <-> night reception                         */
/* ------------------------------------------------------------------ */
const DAY = { bg: '#cfeaff', amb: 0.55, ambC: '#ffffff', hemi: 1.2, sky: '#cdeeff', ground: '#7d9a5a', dir: 2.8, dirC: '#fff1dc', floor: '#93b274', rough: 0.95, walls: 0, beam: 0, point: 0, glow: 0.25, env: 0.9 }
const NIGHT = { bg: '#09070c', amb: 0.16, ambC: '#7a6aa0', hemi: 0.3, sky: '#3a2a55', ground: '#0b0a0e', dir: 0.45, dirC: '#a9c0ff', floor: '#1d171f', rough: 0.38, walls: 1, beam: 1, point: 1, glow: 1, env: 0.28 }

function useSceneMaterials() {
  return useMemo(() => {
    const beamTex = makeBeamTexture()
    const beam = (c) => new THREE.MeshBasicMaterial({ color: c, transparent: true, opacity: 0.2, blending: THREE.AdditiveBlending, depthWrite: false, side: THREE.DoubleSide })
    const wash = (c) => new THREE.MeshBasicMaterial({ color: c, map: beamTex, transparent: true, opacity: 0.8, blending: THREE.AdditiveBlending, depthWrite: false })
    return {
      lensA: new THREE.MeshBasicMaterial({ color: '#ffae42', toneMapped: false }),
      lensB: new THREE.MeshBasicMaterial({ color: '#ff8a3d', toneMapped: false }),
      beamA: beam('#ffae42'),
      beamB: beam('#ff8a3d'),
      washA: wash('#ffae42'),
      washB: wash('#ff8a3d'),
      floor: new THREE.MeshStandardMaterial({ color: NIGHT.floor, roughness: NIGHT.rough, metalness: 0.05 }),
      walls: new THREE.MeshStandardMaterial({ color: '#1a1520', roughness: 0.9, transparent: true, opacity: 1, side: THREE.FrontSide }),
      ledU: { uTime: { value: 0 }, uA: { value: new THREE.Color('#ff1fa0') }, uB: { value: new THREE.Color('#38c6ff') }, uGlow: { value: 1 } },
      danceU: { uTime: { value: 0 }, uA: { value: new THREE.Color('#ffae42') }, uB: { value: new THREE.Color('#ff8a3d') }, uGlow: { value: 1 } },
    }
  }, [])
}

let _beamTex
function makeBeamTexture() {
  if (_beamTex) return _beamTex
  const c = document.createElement('canvas')
  c.width = 64; c.height = 256
  const g = c.getContext('2d')
  const grd = g.createLinearGradient(0, 256, 0, 0)
  grd.addColorStop(0, 'rgba(255,255,255,0.95)')
  grd.addColorStop(0.35, 'rgba(255,255,255,0.35)')
  grd.addColorStop(1, 'rgba(255,255,255,0)')
  g.fillStyle = grd
  g.fillRect(0, 0, 64, 256)
  const h = g.createLinearGradient(0, 0, 64, 0)
  h.addColorStop(0, 'rgba(0,0,0,1)'); h.addColorStop(0.5, 'rgba(0,0,0,0)'); h.addColorStop(1, 'rgba(0,0,0,1)')
  g.globalCompositeOperation = 'destination-out'
  g.fillStyle = h
  g.fillRect(0, 0, 64, 256)
  _beamTex = new THREE.CanvasTexture(c)
  _beamTex.colorSpace = THREE.SRGBColorSpace
  return _beamTex
}

function LightingRig({ mats, timeOfDay, lightPreset, layout, uplight, reduced }) {
  const amb = useRef(), hemi = useRef(), dir = useRef(), points = useRef([])
  const { scene } = useThree()
  const tmp = useMemo(() => ({ c: new THREE.Color(), a: new THREE.Color(), b: new THREE.Color() }), [])
  const cur = useRef(timeOfDay === 'day' ? 0 : 1)
  useEffect(() => {
    if (!scene.background) scene.background = new THREE.Color(timeOfDay === 'day' ? DAY.bg : NIGHT.bg)
  }, [scene, timeOfDay])

  useFrame((state, dt) => {
    const target = timeOfDay === 'day' ? 0 : 1
    const k = reduced ? 1 : 1 - Math.exp(-dt * 2.6)
    cur.current += (target - cur.current) * k
    const n = cur.current
    const mix = (a, b) => a + (b - a) * n
    const mixC = (out, a, b) => out.set(a).lerp(tmp.c.set(b), n)
    amb.current.intensity = mix(DAY.amb, NIGHT.amb)
    mixC(amb.current.color, DAY.ambC, NIGHT.ambC)
    hemi.current.intensity = mix(DAY.hemi, NIGHT.hemi)
    mixC(hemi.current.color, DAY.sky, NIGHT.sky)
    mixC(hemi.current.groundColor, DAY.ground, NIGHT.ground)
    dir.current.intensity = mix(DAY.dir, NIGHT.dir)
    mixC(dir.current.color, DAY.dirC, NIGHT.dirC)
    mixC(scene.background, DAY.bg, NIGHT.bg)
    if (scene.fog) scene.fog.color.copy(scene.background)
    scene.environmentIntensity = mix(DAY.env, NIGHT.env)
    mixC(mats.floor.color, DAY.floor, NIGHT.floor)
    mats.floor.roughness = mix(DAY.rough, NIGHT.rough)
    mats.walls.opacity = mix(DAY.walls, NIGHT.walls)
    mats.walls.visible = mats.walls.opacity > 0.02

    const preset = LIGHT_PRESETS.find((p) => p.id === lightPreset) ?? LIGHT_PRESETS[0]
    tmp.a.set(preset.colors[0]); tmp.b.set(preset.colors[1])
    const ck = reduced ? 1 : 1 - Math.exp(-dt * 4)
    mats.lensA.color.lerp(tmp.a, ck); mats.lensB.color.lerp(tmp.b, ck)
    mats.beamA.color.lerp(tmp.a, ck); mats.beamB.color.lerp(tmp.b, ck)
    mats.washA.color.lerp(tmp.a, ck); mats.washB.color.lerp(tmp.b, ck)
    mats.danceU.uA.value.lerp(tmp.a, ck); mats.danceU.uB.value.lerp(tmp.b, ck)
    const beamOn = mix(DAY.beam, NIGHT.beam)
    mats.beamA.opacity = mats.beamB.opacity = 0.16 * beamOn
    mats.washA.opacity = mats.washB.opacity = 0.85 * beamOn
    mats.beamA.visible = mats.beamB.visible = mats.washA.visible = mats.washB.visible = beamOn > 0.02
    mats.ledU.uGlow.value = mix(0.75, 1.15)
    mats.danceU.uGlow.value = mix(DAY.glow, NIGHT.glow)
    if (!reduced) {
      mats.ledU.uTime.value = state.clock.elapsedTime
      mats.danceU.uTime.value = state.clock.elapsedTime
    }
    points.current.forEach((p, i) => {
      if (!p) return
      p.color.copy(i % 2 ? mats.lensB.color : mats.lensA.color)
      p.intensity = (uplight ? 26 : 10) * mix(DAY.point, NIGHT.point)
    })
  })

  const { W, D, stageZ } = layout
  const pts = [
    [-W / 2 + 1.2, 1.2, stageZ + 1],
    [W / 2 - 1.2, 1.2, stageZ + 1],
    [-W / 2 + 1.2, 1.2, D / 4],
    [W / 2 - 1.2, 1.2, D / 4],
  ]
  return (
    <>
      <ambientLight ref={amb} />
      <hemisphereLight ref={hemi} />
      <directionalLight
        ref={dir}
        position={[12, 18, 10]}
        castShadow
        shadow-mapSize={[1024, 1024]}
        shadow-camera-left={-22}
        shadow-camera-right={22}
        shadow-camera-top={22}
        shadow-camera-bottom={-22}
        shadow-bias={-0.0004}
      />
      {pts.map((p, i) => (
        <pointLight key={i} ref={(el) => (points.current[i] = el)} position={p} distance={W * 0.9} decay={1.4} />
      ))}
    </>
  )
}

/* ------------------------------------------------------------------ */
/* Reveal: staggered build driven by scroll progress                    */
/* ------------------------------------------------------------------ */
function Reveal({ progressRef, start = 0, span = 0.16, children }) {
  const g = useRef()
  useFrame(() => {
    if (!g.current) return
    const p = progressRef ? progressRef.current : 1
    const t = ease(clamp((p - start) / span, 0, 1))
    g.current.visible = t > 0.002
    g.current.scale.set(1, Math.max(t, 0.002), 1)
  })
  return <group ref={g}>{children}</group>
}

/* ------------------------------------------------------------------ */
/* Room                                                                 */
/* ------------------------------------------------------------------ */
function Room({ layout, mats }) {
  const { W, D, H, backZ } = layout
  return (
    <group>
      <mesh rotation-x={-Math.PI / 2} receiveShadow material={mats.floor}>
        <planeGeometry args={[160, 160]} />
      </mesh>
      <mesh position={[0, H / 2, backZ - 0.05]} material={mats.walls} receiveShadow>
        <planeGeometry args={[W, H]} />
      </mesh>
      <mesh position={[-W / 2, H / 2, 0]} rotation-y={Math.PI / 2} material={mats.walls}>
        <planeGeometry args={[D, H]} />
      </mesh>
      <mesh position={[W / 2, H / 2, 0]} rotation-y={-Math.PI / 2} material={mats.walls}>
        <planeGeometry args={[D, H]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Tables, chairs, centrepieces (instanced)                             */
/* ------------------------------------------------------------------ */
const MAX_TABLES = 80
const MAX_CHAIRS = 640
const dummy = new THREE.Object3D()

function Tables({ layout, eventType, decor }) {
  const cloth = useRef(), seat = useRef(), back = useRef(), stem = useRef(), bloom = useRef()
  const preset = PRESETS[eventType]
  const drape = DRAPES.find((d) => d.id === decor.drape)?.hex ?? '#fff'
  const florals = FLORALS.find((f) => f.id === decor.florals)?.colors ?? ['#fff']
  const style = decor.centre
  const clothColor = useMemo(() => new THREE.Color(preset.cloth).lerp(new THREE.Color(drape), 0.18), [preset.cloth, drape])

  const geo = useMemo(() => {
    switch (style) {
      case 'low':
        return { stem: new THREE.CylinderGeometry(0.2, 0.14, 0.12, 20), stemY: 0.83, bloom: new THREE.SphereGeometry(0.32, 16, 10), bloomY: 0.95, bloomScale: [1, 0.55, 1] }
      case 'floating':
        return { stem: new THREE.CylinderGeometry(0.13, 0.13, 0.34, 20), stemY: 0.94, bloom: new THREE.SphereGeometry(0.06, 10, 8), bloomY: 1.02, bloomScale: [1, 1.3, 1], candle: true }
      case 'pampas':
        return { stem: new THREE.CylinderGeometry(0.09, 0.12, 0.4, 16), stemY: 0.97, bloom: new THREE.ConeGeometry(0.38, 0.95, 14, 1, true), bloomY: 1.62, bloomScale: [1, 1, 1], pampas: true }
      default:
        return { stem: new THREE.CylinderGeometry(0.025, 0.06, 0.95, 10), stemY: 1.24, bloom: new THREE.SphereGeometry(0.28, 16, 12), bloomY: 1.82, bloomScale: [1, 0.85, 1] }
    }
  }, [style])

  useLayoutEffect(() => {
    const { positions, seats } = layout
    let ci = 0
    const colors = florals.map((c) => new THREE.Color(c))
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.39, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix()
      cloth.current.setMatrixAt(i, dummy.matrix)
      dummy.position.set(x, geo.stemY, z); dummy.updateMatrix()
      stem.current.setMatrixAt(i, dummy.matrix)
      dummy.position.set(x, geo.bloomY, z); dummy.scale.set(...geo.bloomScale); dummy.updateMatrix()
      bloom.current.setMatrixAt(i, dummy.matrix)
      bloom.current.setColorAt(i, geo.pampas ? new THREE.Color('#eadcc0') : geo.candle ? new THREE.Color('#ffd28a') : colors[i % colors.length])
      for (let s = 0; s < seats && ci < MAX_CHAIRS; s++, ci++) {
        const a = (s / seats) * Math.PI * 2
        const cx = x + Math.cos(a) * 1.28, cz = z + Math.sin(a) * 1.28
        dummy.scale.set(1, 1, 1)
        dummy.rotation.set(0, -a + Math.PI / 2, 0)
        dummy.position.set(cx, 0.47, cz); dummy.updateMatrix()
        seat.current.setMatrixAt(ci, dummy.matrix)
        dummy.position.set(x + Math.cos(a) * 1.5, 0.78, z + Math.sin(a) * 1.5); dummy.updateMatrix()
        back.current.setMatrixAt(ci, dummy.matrix)
      }
    })
    const n = positions.length
    cloth.current.count = stem.current.count = bloom.current.count = n
    seat.current.count = back.current.count = ci
    ;[cloth, stem, bloom, seat, back].forEach((r) => (r.current.instanceMatrix.needsUpdate = true))
    if (bloom.current.instanceColor) bloom.current.instanceColor.needsUpdate = true
    ;[cloth, stem, bloom, seat, back].forEach((r) => r.current.computeBoundingSphere?.())
  }, [layout, geo, florals])

  return (
    <group>
      <instancedMesh ref={cloth} args={[undefined, undefined, MAX_TABLES]} castShadow receiveShadow frustumCulled={false}>
        <cylinderGeometry args={[0.95, 1.1, 0.78, 36, 1]} />
        <meshPhysicalMaterial color={clothColor} roughness={0.75} sheen={1} sheenColor="#ffffff" sheenRoughness={0.6} />
      </instancedMesh>
      <instancedMesh ref={seat} args={[undefined, undefined, MAX_CHAIRS]} castShadow frustumCulled={false}>
        <boxGeometry args={[0.46, 0.08, 0.46]} />
        <meshStandardMaterial color={preset.chair} metalness={preset.chairMetal} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={back} args={[undefined, undefined, MAX_CHAIRS]} castShadow frustumCulled={false}>
        <boxGeometry args={[0.46, 0.6, 0.06]} />
        <meshStandardMaterial color={preset.chair} metalness={preset.chairMetal} roughness={0.35} />
      </instancedMesh>
      <instancedMesh ref={stem} args={[geo.stem, undefined, MAX_TABLES]} frustumCulled={false}>
        {geo.candle ? (
          <meshPhysicalMaterial color="#dff2ff" transmission={0.6} roughness={0.05} thickness={0.2} transparent opacity={0.6} />
        ) : (
          <meshStandardMaterial color={style === 'pampas' ? '#c8a27a' : '#d6b36a'} metalness={style === 'pampas' ? 0.1 : 0.9} roughness={0.28} />
        )}
      </instancedMesh>
      <instancedMesh ref={bloom} args={[geo.bloom, undefined, MAX_TABLES]} castShadow frustumCulled={false}>
        {geo.candle ? <meshBasicMaterial toneMapped={false} /> : <meshStandardMaterial roughness={0.8} side={THREE.DoubleSide} />}
      </instancedMesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Stage, backdrop, truss                                               */
/* ------------------------------------------------------------------ */
function Stage({ layout, mats, show }) {
  const { stageW, stageD, stageH, stageZ } = layout
  if (!show) return null
  return (
    <ModelSlot url={ASSETS.stage} position={[0, 0, stageZ]}>
      <group position={[0, 0, stageZ]}>
        <mesh position={[0, stageH / 2, 0]} castShadow receiveShadow>
          <boxGeometry args={[stageW, stageH, stageD]} />
          <meshStandardMaterial color="#141017" roughness={0.25} metalness={0.3} />
        </mesh>
        <mesh position={[0, stageH - 0.03, stageD / 2 + 0.01]} material={mats.lensA}>
          <boxGeometry args={[stageW, 0.04, 0.02]} />
        </mesh>
        <mesh position={[0, stageH * 0.35, stageD / 2 + 0.6]} castShadow>
          <boxGeometry args={[2.2, stageH * 0.7, 1.2]} />
          <meshStandardMaterial color="#141017" roughness={0.3} />
        </mesh>
      </group>
    </ModelSlot>
  )
}

function fabricGeometry(w, h) {
  const g = new THREE.PlaneGeometry(w, h, 160, 24)
  const p = g.attributes.position
  for (let i = 0; i < p.count; i++) {
    const x = p.getX(i), y = p.getY(i)
    const v = (y + h / 2) / h
    const amp = 0.08 + 0.12 * (1 - v)
    p.setZ(i, Math.sin(x * 6.2) * amp + Math.sin(x * 2.1 + 1.3) * 0.05)
  }
  g.computeVertexNormals()
  return g
}

function catenary(a, b, sag, n = 24) {
  const pts = []
  for (let i = 0; i <= n; i++) {
    const t = i / n
    const p = new THREE.Vector3().lerpVectors(a, b, t)
    p.y -= Math.sin(t * Math.PI) * sag
    pts.push(p)
  }
  return new THREE.CatmullRomCurve3(pts)
}

function Backdrop({ layout, decor }) {
  const { stageW, stageZ, stageD, W, D, H, backZ } = layout
  const color = DRAPES.find((d) => d.id === decor.drape)?.hex ?? '#f4b8cf'
  const w = stageW + 3
  const geo = useMemo(() => fabricGeometry(w, 5.8), [w])
  const swags = useMemo(() => {
    const top = H - 0.3
    const out = []
    const n = 5
    for (let i = 0; i < n; i++) {
      const x = -W / 2 + ((i + 0.5) / n) * W
      out.push(new THREE.TubeGeometry(catenary(new THREE.Vector3(x, top, backZ + 0.4), new THREE.Vector3(0, top + 0.1, backZ + D * 0.55), 0.7), 40, 0.07, 8))
    }
    return out
  }, [W, D, H, backZ])
  return (
    <group>
      <mesh geometry={geo} position={[0, 2.9, stageZ - stageD / 2 - 0.35]} castShadow receiveShadow>
        <meshPhysicalMaterial color={color} roughness={0.7} sheen={1} sheenColor="#ffffff" sheenRoughness={0.45} side={THREE.DoubleSide} />
      </mesh>
      {swags.map((g, i) => (
        <mesh key={i} geometry={g}>
          <meshPhysicalMaterial color={color} roughness={0.75} sheen={1} sheenColor="#fff" transparent opacity={0.7} />
        </mesh>
      ))}
    </group>
  )
}

function Truss({ layout, mats }) {
  const ref = useRef()
  const { stageW, stageZ, stageD } = layout
  const span = stageW + 1.6
  const height = 5.6
  const z = stageZ + stageD / 2 - 0.2
  const segs = useMemo(() => {
    const s = []
    const seg = (a, b) => s.push([new THREE.Vector3(...a), new THREE.Vector3(...b)])
    const w = 0.3
    const chord = (from, to, axis) => {
      const corners = axis === 'y' ? [[-w / 2, 0, -w / 2], [w / 2, 0, -w / 2], [w / 2, 0, w / 2], [-w / 2, 0, w / 2]] : [[0, -w / 2, -w / 2], [0, w / 2, -w / 2], [0, w / 2, w / 2], [0, -w / 2, w / 2]]
      corners.forEach((c) => seg([from[0] + c[0], from[1] + c[1], from[2] + c[2]], [to[0] + c[0], to[1] + c[1], to[2] + c[2]]))
      const len = new THREE.Vector3(...to).distanceTo(new THREE.Vector3(...from))
      const steps = Math.floor(len / 0.5)
      for (let i = 0; i < steps; i++) {
        const t0 = i / steps, t1 = (i + 1) / steps
        const P = (t, c) => [from[0] + (to[0] - from[0]) * t + c[0], from[1] + (to[1] - from[1]) * t + c[1], from[2] + (to[2] - from[2]) * t + c[2]]
        seg(P(t0, corners[i % 2 ? 0 : 1]), P(t1, corners[i % 2 ? 1 : 0]))
        seg(P(t0, corners[i % 2 ? 3 : 2]), P(t1, corners[i % 2 ? 2 : 3]))
      }
    }
    chord([-span / 2, 0, z], [-span / 2, height, z], 'y')
    chord([span / 2, 0, z], [span / 2, height, z], 'y')
    chord([-span / 2, height, z], [span / 2, height, z], 'x')
    return s
  }, [span, z])

  useLayoutEffect(() => {
    const up = new THREE.Vector3(0, 1, 0)
    segs.forEach(([a, b], i) => {
      const dir = new THREE.Vector3().subVectors(b, a)
      dummy.position.copy(a).add(b).multiplyScalar(0.5)
      dummy.quaternion.setFromUnitVectors(up, dir.clone().normalize())
      dummy.scale.set(1, dir.length(), 1)
      dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
    })
    dummy.quaternion.identity()
    ref.current.count = segs.length
    ref.current.instanceMatrix.needsUpdate = true
  }, [segs])

  const fixtures = useMemo(() => {
    const n = Math.max(3, Math.round(span / 2.2))
    return Array.from({ length: n }, (_, i) => -span / 2 + 0.8 + (i / (n - 1)) * (span - 1.6))
  }, [span])

  return (
    <group>
      <instancedMesh ref={ref} args={[undefined, undefined, 1200]} castShadow frustumCulled={false}>
        <cylinderGeometry args={[0.022, 0.022, 1, 6]} />
        <meshStandardMaterial color="#c9ccd3" metalness={0.95} roughness={0.28} />
      </instancedMesh>
      {fixtures.map((x, i) => (
        <group key={i} position={[x, height - 0.45, z]} rotation-x={0.45}>
          <mesh castShadow>
            <boxGeometry args={[0.28, 0.34, 0.28]} />
            <meshStandardMaterial color="#111" roughness={0.4} metalness={0.6} />
          </mesh>
          <mesh position={[0, -0.18, 0]} rotation-x={Math.PI / 2} material={i % 2 ? mats.lensB : mats.lensA}>
            <circleGeometry args={[0.11, 16]} />
          </mesh>
          <mesh position={[0, -3.3, 0]} material={i % 2 ? mats.beamB : mats.beamA}>
            <cylinderGeometry args={[0.1, 1.1, 6.2, 20, 1, true]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* LED wall + dance floor (shaders)                                     */
/* ------------------------------------------------------------------ */
const ledFrag = /* glsl */ `
uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uGlow; varying vec2 vUv;
void main(){
  vec2 g = fract(vUv * vec2(64.0, 36.0));
  float px = smoothstep(0.0, 0.18, g.x) * smoothstep(0.0, 0.18, g.y);
  float w = sin(vUv.x * 7.0 + uTime * 1.3) + sin(vUv.y * 5.0 - uTime * 0.9) + sin((vUv.x + vUv.y) * 9.0 + uTime * 0.6);
  vec3 c = mix(uA, uB, 0.5 + 0.5 * sin(w * 1.4));
  float ring = smoothstep(0.02, 0.0, abs(length((vUv - 0.5) * vec2(1.78, 1.0)) - 0.28 - 0.04 * sin(uTime * 1.5)));
  c += ring * 0.8;
  gl_FragColor = vec4(c * (0.35 + 0.65 * px) * uGlow, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const danceFrag = /* glsl */ `
uniform float uTime; uniform vec3 uA; uniform vec3 uB; uniform float uGlow; varying vec2 vUv;
float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898, 78.233))) * 43758.5453); }
void main(){
  vec2 cell = floor(vUv * 8.0);
  vec2 f = fract(vUv * 8.0);
  float edge = smoothstep(0.0, 0.06, f.x) * smoothstep(0.0, 0.06, f.y) * smoothstep(1.0, 0.94, f.x) * smoothstep(1.0, 0.94, f.y);
  float r = h(cell);
  float pulse = 0.5 + 0.5 * sin(uTime * (1.5 + r * 2.5) + r * 6.28);
  vec3 c = mix(uA, uB, step(0.5, h(cell + 3.1)));
  vec3 base = vec3(0.92, 0.92, 0.95);
  vec3 col = mix(base * 0.35, c * (0.3 + pulse), uGlow) * edge + vec3(0.02) * (1.0 - edge);
  gl_FragColor = vec4(col, 1.0);
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
}`
const vert = /* glsl */ `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`

function LedWall({ layout, mats, raised }) {
  const { stageW, stageZ, stageD, stageH } = layout
  const w = Math.min(stageW * 0.62, 7.5)
  const h = (w * 9) / 16
  const y = stageH + 0.4 + h / 2 + (raised ? 1.4 : 0)
  return (
    <group position={[0, 0, stageZ - stageD / 2 + 0.05]}>
      <mesh position={[0, y, 0]}>
        <planeGeometry args={[w, h]} />
        <shaderMaterial uniforms={mats.ledU} vertexShader={vert} fragmentShader={ledFrag} toneMapped={false} />
      </mesh>
      <mesh position={[0, y, -0.06]}>
        <boxGeometry args={[w + 0.2, h + 0.2, 0.1]} />
        <meshStandardMaterial color="#0a0a0a" roughness={0.5} />
      </mesh>
      <mesh position={[0, (y - h / 2) / 2, -0.06]}>
        <boxGeometry args={[0.2, y - h / 2, 0.2]} />
        <meshStandardMaterial color="#0a0a0a" />
      </mesh>
    </group>
  )
}

function DanceFloor({ layout, mats }) {
  const { danceS, danceZ } = layout
  return (
    <group position={[0, 0.03, danceZ]}>
      <mesh rotation-x={-Math.PI / 2} receiveShadow>
        <planeGeometry args={[danceS, danceS]} />
        <shaderMaterial uniforms={mats.danceU} vertexShader={vert} fragmentShader={danceFrag} />
      </mesh>
      <mesh position={[0, -0.01, 0]}>
        <boxGeometry args={[danceS + 0.2, 0.05, danceS + 0.2]} />
        <meshStandardMaterial color="#c9ccd3" metalness={0.9} roughness={0.25} />
      </mesh>
    </group>
  )
}

function DJBooth({ layout, mats }) {
  const { danceS, danceZ, W } = layout
  const x = -Math.min(danceS / 2 + 2.2, W / 2 - 2)
  const z = danceZ - danceS / 2 + 0.8
  return (
    <ModelSlot url={ASSETS.djBooth} position={[x, 0, z]}>
      <group position={[x, 0, z]} rotation-y={0.5}>
        <mesh position={[0, 0.55, 0]} castShadow>
          <boxGeometry args={[2.3, 1.1, 0.9]} />
          <meshStandardMaterial color="#121014" roughness={0.3} metalness={0.4} />
        </mesh>
        <mesh position={[0, 0.55, 0.455]} material={mats.lensB}>
          <planeGeometry args={[2.1, 0.9]} />
        </mesh>
        <mesh position={[0, 0.58, 0.462]} material={mats.lensA}>
          <planeGeometry args={[2.1, 0.12]} />
        </mesh>
        {[-0.65, 0.65].map((dx) => (
          <mesh key={dx} position={[dx, 1.14, 0]}>
            <cylinderGeometry args={[0.22, 0.22, 0.05, 24]} />
            <meshStandardMaterial color="#2a2a2e" metalness={0.8} roughness={0.3} />
          </mesh>
        ))}
        <mesh position={[0, 1.15, 0]}>
          <boxGeometry args={[0.5, 0.07, 0.45]} />
          <meshStandardMaterial color="#1b1b1f" />
        </mesh>
        <mesh position={[0, 1.32, -0.25]} rotation-x={-0.3}>
          <boxGeometry args={[0.55, 0.36, 0.02]} />
          <meshStandardMaterial color="#c9ccd3" metalness={0.9} roughness={0.25} />
        </mesh>
      </group>
    </ModelSlot>
  )
}

/* ------------------------------------------------------------------ */
/* Floral arch                                                          */
/* ------------------------------------------------------------------ */
function Flowers({ points, palette }) {
  const ref = useRef()
  useLayoutEffect(() => {
    const cols = [...palette, '#5f8f5a', '#7fae6d'].map((c) => new THREE.Color(c))
    points.forEach(([x, y, z, s], i) => {
      dummy.position.set(x, y, z); dummy.rotation.set(0, 0, 0); dummy.scale.setScalar(s); dummy.updateMatrix()
      ref.current.setMatrixAt(i, dummy.matrix)
      ref.current.setColorAt(i, cols[(i * 7 + Math.floor(s * 100)) % cols.length])
    })
    ref.current.count = points.length
    ref.current.instanceMatrix.needsUpdate = true
    if (ref.current.instanceColor) ref.current.instanceColor.needsUpdate = true
  }, [points, palette])
  return (
    <instancedMesh ref={ref} args={[undefined, undefined, 700]} castShadow frustumCulled={false}>
      <icosahedronGeometry args={[1, 1]} />
      <meshStandardMaterial roughness={0.85} />
    </instancedMesh>
  )
}

function rng(seed) {
  let s = seed
  return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646
}

function Arch({ layout, decor, onStage }) {
  const { stageZ, stageD, stageH } = layout
  const base = onStage ? stageH : 0
  const z = onStage ? stageZ + stageD / 2 - 0.9 : stageZ + stageD / 2 + 0.8
  const palette = FLORALS.find((f) => f.id === decor.florals)?.colors ?? ['#fff']
  const drape = DRAPES.find((d) => d.id === decor.drape)?.hex ?? '#fff'
  const style = decor.arch
  const flowers = useMemo(() => {
    const r = rng(42)
    const pts = []
    const cluster = (cx, cy, n, spread) => {
      for (let i = 0; i < n; i++) pts.push([cx + (r() - 0.5) * spread, cy + (r() - 0.5) * spread, (r() - 0.5) * 0.35, 0.07 + r() * 0.09])
    }
    if (style === 'circle') {
      for (let a = 3.4; a < 5.2; a += 0.05) cluster(Math.cos(a) * 1.65, 1.8 + Math.sin(a) * 1.65, 4, 0.45)
      for (let a = 0.4; a < 1.2; a += 0.06) cluster(Math.cos(a) * 1.65, 1.8 + Math.sin(a) * 1.65, 3, 0.4)
    } else if (style === 'classic') {
      for (let a = 0.6; a < 2.55; a += 0.05) cluster(Math.cos(a) * 1.4, 2.2 + Math.sin(a) * 1.4, 3, 0.4)
      cluster(-1.4, 0.3, 26, 0.6); cluster(1.4, 0.3, 26, 0.6)
    } else if (style === 'hexagon') {
      ;[0, 2, 3].forEach((k) => { const a = (k * Math.PI) / 3; cluster(Math.cos(a) * 1.75, 1.85 + Math.sin(a) * 1.75, 40, 0.7) })
    } else {
      for (let i = 0; i < 520; i++) pts.push([(r() - 0.5) * 3.5, 0.2 + r() * 2.7, 0.12 + r() * 0.1, 0.09 + r() * 0.07])
    }
    return pts
  }, [style])

  return (
    <ModelSlot url={ASSETS.arch} position={[0, base, z]}>
      <group position={[0, base, z]}>
        {style === 'circle' && (
          <mesh position={[0, 1.8, 0]} castShadow>
            <torusGeometry args={[1.65, 0.045, 12, 96]} />
            <meshStandardMaterial color="#d6b36a" metalness={0.9} roughness={0.25} />
          </mesh>
        )}
        {style === 'hexagon' && (
          <mesh position={[0, 1.85, 0]} castShadow>
            <torusGeometry args={[1.75, 0.045, 8, 6]} />
            <meshStandardMaterial color="#d6b36a" metalness={0.9} roughness={0.25} />
          </mesh>
        )}
        {style === 'classic' && (
          <group>
            {[-1.4, 1.4].map((x) => (
              <mesh key={x} position={[x, 1.1, 0]} castShadow>
                <cylinderGeometry args={[0.05, 0.05, 2.2, 10]} />
                <meshStandardMaterial color="#f5efe6" roughness={0.5} />
              </mesh>
            ))}
            <mesh position={[0, 2.2, 0]} castShadow>
              <torusGeometry args={[1.4, 0.05, 10, 64, Math.PI]} />
              <meshStandardMaterial color="#f5efe6" roughness={0.5} />
            </mesh>
            <mesh position={[0, 2.2, 0.08]}>
              <torusGeometry args={[1.42, 0.13, 10, 64, Math.PI]} />
              <meshPhysicalMaterial color={drape} roughness={0.7} sheen={1} sheenColor="#fff" transparent opacity={0.85} />
            </mesh>
          </group>
        )}
        {style === 'wall' && (
          <mesh position={[0, 1.55, 0]} castShadow>
            <boxGeometry args={[3.7, 3.0, 0.18]} />
            <meshStandardMaterial color="#e9efe1" roughness={0.9} />
          </mesh>
        )}
        <Flowers points={flowers} palette={palette} />
      </group>
    </ModelSlot>
  )
}

/* ------------------------------------------------------------------ */
/* Uplighting rig                                                       */
/* ------------------------------------------------------------------ */
function Uplights({ layout, mats }) {
  const { W, D, backZ, H } = layout
  const spots = useMemo(() => {
    const out = []
    const n = Math.max(3, Math.round(D / 3.2))
    for (let i = 0; i < n; i++) {
      const z = backZ + 1.5 + (i / Math.max(1, n - 1)) * (D - 3)
      out.push({ p: [-W / 2 + 0.25, 0, z], ry: Math.PI / 2 })
      out.push({ p: [W / 2 - 0.25, 0, z], ry: -Math.PI / 2 })
    }
    const nb = Math.max(4, Math.round(W / 3))
    for (let i = 0; i < nb; i++) out.push({ p: [-W / 2 + 1 + (i / (nb - 1)) * (W - 2), 0, backZ + 0.25], ry: 0 })
    return out
  }, [W, D, backZ])
  return (
    <group>
      {spots.map((s, i) => (
        <group key={i} position={s.p} rotation-y={s.ry}>
          <mesh position={[0, 0.12, 0.05]}>
            <boxGeometry args={[0.24, 0.24, 0.16]} />
            <meshStandardMaterial color="#111" metalness={0.6} roughness={0.4} />
          </mesh>
          <mesh position={[0, 0.12, 0.14]} material={i % 2 ? mats.lensB : mats.lensA}>
            <circleGeometry args={[0.08, 12]} />
          </mesh>
          <mesh position={[0, H * 0.42, 0.02]} material={i % 2 ? mats.washB : mats.washA}>
            <planeGeometry args={[1.6, H * 0.84]} />
          </mesh>
        </group>
      ))}
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Blueprint wireframe (hero start state)                               */
/* ------------------------------------------------------------------ */
function Blueprint({ layout, progressRef }) {
  const group = useRef()
  const tables = useRef()
  const mat = useMemo(() => new THREE.MeshBasicMaterial({ color: '#9fd8ff', wireframe: true, transparent: true, opacity: 0.55 }), [])
  const lineMat = useMemo(() => new THREE.LineBasicMaterial({ color: '#9fd8ff', transparent: true, opacity: 0.8 }), [])
  const { W, D, H, stageW, stageD, stageH, stageZ, positions } = layout
  const edges = useMemo(() => new THREE.EdgesGeometry(new THREE.BoxGeometry(W, H, D)), [W, H, D])
  const grid = useMemo(() => {
    const g = new THREE.GridHelper(Math.max(W, D) + 8, Math.round(Math.max(W, D) + 8), '#ff4fb0', '#2c3550')
    g.material.transparent = true
    g.material.opacity = 0.5
    return g
  }, [W, D])
  useLayoutEffect(() => {
    positions.forEach(([x, z], i) => {
      dummy.position.set(x, 0.39, z); dummy.rotation.set(0, 0, 0); dummy.scale.set(1, 1, 1); dummy.updateMatrix()
      tables.current.setMatrixAt(i, dummy.matrix)
    })
    tables.current.count = positions.length
    tables.current.instanceMatrix.needsUpdate = true
  }, [positions])
  useFrame(() => {
    const p = progressRef ? progressRef.current : 1
    const o = 1 - clamp((p - 0.12) / 0.55, 0, 1)
    mat.opacity = 0.55 * o
    lineMat.opacity = 0.8 * Math.max(o, 0.08)
    grid.material.opacity = 0.5 * o
    group.current.visible = o > 0.01 || p < 0.98
  })
  return (
    <group ref={group}>
      <lineSegments geometry={edges} material={lineMat} position={[0, H / 2, 0]} />
      <primitive object={grid} position={[0, 0.01, 0]} />
      <instancedMesh ref={tables} args={[undefined, mat, MAX_TABLES]} frustumCulled={false}>
        <cylinderGeometry args={[0.95, 1.1, 0.78, 14, 1]} />
      </instancedMesh>
      <mesh material={mat} position={[0, stageH / 2, stageZ]}>
        <boxGeometry args={[stageW, stageH, stageD, 6, 1, 3]} />
      </mesh>
      <mesh material={mat} position={[0, 1.8 + stageH, stageZ + stageD / 2 - 0.9]}>
        <torusGeometry args={[1.65, 0.05, 4, 24]} />
      </mesh>
    </group>
  )
}

/* ------------------------------------------------------------------ */
/* Cameras                                                              */
/* ------------------------------------------------------------------ */
function HeroCamera({ progressRef, reduced }) {
  const { camera } = useThree()
  const look = useMemo(() => new THREE.Vector3(), [])
  useFrame((state) => {
    const p = progressRef.current
    const t = reduced ? 0 : state.clock.elapsedTime
    const e = ease(clamp(p / 0.85, 0, 1))
    const ang = -0.9 + e * 1.35 + Math.sin(t * 0.08) * 0.08
    const r = 34 - e * 12
    const y = 30 - e * 22
    camera.position.set(Math.sin(ang) * r, y, Math.cos(ang) * r)
    look.set(0, 1.5 + e * 0.8, -2 + e * -1.5)
    camera.lookAt(look)
  })
  return null
}

function FitControls({ layout, focus, autoRotate }) {
  const controls = useRef()
  const { camera } = useThree()
  const target = useRef({ dist: 0, until: 0 })
  const lookY = focus === 'decor' ? layout.stageH + 1.6 : 1
  const lookZ = focus === 'decor' ? layout.stageZ + 1.5 : 0
  const want = focus === 'decor' ? 11 : Math.max(layout.W, layout.D) * 0.95 + 6
  useEffect(() => {
    target.current = { dist: want, until: performance.now() + 1400 }
    if (controls.current) controls.current.target.set(0, lookY, lookZ)
  }, [want, lookY, lookZ])
  useFrame(() => {
    if (performance.now() > target.current.until || !controls.current) return
    const t = controls.current.target
    const dir = camera.position.clone().sub(t)
    const d = dir.length()
    const nd = d + (target.current.dist - d) * 0.08
    camera.position.copy(t).add(dir.normalize().multiplyScalar(nd))
    controls.current.update()
  })
  return (
    <OrbitControls
      ref={controls}
      makeDefault
      enableDamping
      autoRotate={autoRotate}
      autoRotateSpeed={0.35}
      maxPolarAngle={Math.PI / 2.08}
      minDistance={4}
      maxDistance={70}
      target={[0, lookY, lookZ]}
    />
  )
}

/* ------------------------------------------------------------------ */
/* Root scene                                                           */
/* ------------------------------------------------------------------ */
export default function EventScene({
  mode = 'configurator',
  guests = 150,
  eventType = 'wedding',
  addons = {},
  decor,
  timeOfDay = 'night',
  lightPreset = 'amber',
  progressRef,
  reduced = false,
  autoRotate = false,
}) {
  const mats = useSceneMaterials()
  const layout = useMemo(() => computeLayout(guests, eventType, addons), [guests, eventType, addons])
  const pr = mode === 'hero' ? progressRef : null
  const archOnStage = addons.stage

  return (
    <>
      <fog attach="fog" args={['#09070c', 45, 110]} />
      <Environment resolution={64} frames={1}>
        <Lightformer form="rect" intensity={2} position={[0, 6, 0]} rotation-x={Math.PI / 2} scale={[12, 12, 1]} />
        <Lightformer form="rect" intensity={1} color="#ffd1e8" position={[-8, 3, 0]} rotation-y={Math.PI / 2} scale={[10, 4, 1]} />
        <Lightformer form="rect" intensity={1} color="#bfe6ff" position={[8, 3, 0]} rotation-y={-Math.PI / 2} scale={[10, 4, 1]} />
      </Environment>
      <LightingRig mats={mats} timeOfDay={timeOfDay} lightPreset={lightPreset} layout={layout} uplight={!!addons.uplight} reduced={reduced} />

      {mode === 'hero' ? <HeroCamera progressRef={progressRef} reduced={reduced} /> : <FitControls layout={layout} focus={mode === 'decor' ? 'decor' : 'full'} autoRotate={autoRotate && !reduced} />}
      {mode === 'hero' && <Blueprint layout={layout} progressRef={progressRef} />}

      <Reveal progressRef={pr} start={0.02} span={0.1}>
        <Room layout={layout} mats={mats} />
      </Reveal>
      <Reveal progressRef={pr} start={0.12}>
        <Tables layout={layout} eventType={eventType} decor={decor} />
      </Reveal>
      <Reveal progressRef={pr} start={0.24}>
        <Stage layout={layout} mats={mats} show={addons.stage} />
      </Reveal>
      <Reveal progressRef={pr} start={0.32}>
        <Backdrop layout={layout} decor={decor} />
      </Reveal>
      {(addons.stage || addons.uplight) && (
        <Reveal progressRef={pr} start={0.42}>
          <Truss layout={layout} mats={mats} />
        </Reveal>
      )}
      {addons.led && (
        <Reveal progressRef={pr} start={0.5}>
          <LedWall layout={layout} mats={mats} raised={addons.arch && archOnStage} />
        </Reveal>
      )}
      {addons.dance && (
        <Reveal progressRef={pr} start={0.56} span={0.1}>
          <DanceFloor layout={layout} mats={mats} />
        </Reveal>
      )}
      {addons.dj && (
        <Reveal progressRef={pr} start={0.62}>
          <DJBooth layout={layout} mats={mats} />
        </Reveal>
      )}
      {addons.arch && (
        <Reveal progressRef={pr} start={0.68}>
          <Arch layout={layout} decor={decor} onStage={archOnStage} />
        </Reveal>
      )}
      {addons.uplight && (
        <Reveal progressRef={pr} start={0.76}>
          <Uplights layout={layout} mats={mats} />
        </Reveal>
      )}
    </>
  )
}
