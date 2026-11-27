import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import * as THREE from 'three'
import { Canvas, useFrame, useThree } from '@react-three/fiber'
import { ContactShadows, Environment, Lightformer, OrbitControls } from '@react-three/drei'
import ProductSVG from './ProductSVG.jsx'
import ProductPhoto from './ProductPhoto.jsx'

/*
  Needs:  npm i three @react-three/fiber @react-three/drei
  (react-dom/server is already part of react-dom)

  What changed vs. the old CSS-layer version:
  - Real WebGL 3D: a solid extruded body with bevelled edges, so a true 360° turn
    never collapses into a paper-thin slice.
  - Your existing ProductSVG is rasterised at high resolution (HD) and used as the
    front/back texture; the body size is fitted to the visible artwork.
  - PBR metal/ceramic material + studio softbox lighting (offline, no HDR download),
    so reflections slide across the surface while it rotates.
  - Soft contact shadow on a turntable plate, drag to orbit, wheel/pinch to zoom.
*/

// az = azimuth (deg), pol = polar angle from top (deg), dist = camera distance
export const ANGLES = [
  { key: 'front', short: 'Front', label: 'Front Elevation', az: 0, pol: 84, dist: 7.2 },
  { key: 'left', short: 'Left 3/4', label: 'Left 3/4 View', az: -32, pol: 78, dist: 7 },
  { key: 'right', short: 'Right 3/4', label: 'Right 3/4 View', az: 32, pol: 78, dist: 7 },
  { key: 'iso', short: 'Top Iso', label: 'Architectural Iso', az: 38, pol: 52, dist: 7.4 },
  { key: 'macro', short: 'Macro', label: 'Finish Detail', az: 14, pol: 82, dist: 3.4 },
]

const SPIN_MS = 5500
const TEX_W = 2000
const TEX_H = 2400
const BODY_H = 2.6 // world height of the product
const DEPTH = 0.2 // real thickness of the body

/* ---------- SVG -> HD texture ---------- */
function useProductTexture(product, finish) {
  const [data, setData] = useState(null)

  useEffect(() => {
    let dead = false
    let url
    let markup = renderToStaticMarkup(
      <ProductSVG
        shape={product.shape}
        ceramic={product.ceramic}
        finish={finish}
        shadow={false}
        className=""
      />,
    )
    if (!/xmlns=/.test(markup)) markup = markup.replace('<svg', '<svg xmlns="http://www.w3.org/2000/svg"')
    markup = markup.replace(/<svg([^>]*?)>/, (m, attrs) => {
      const clean = attrs.replace(/\s(width|height)="[^"]*"/g, '')
      return `<svg${clean} width="${TEX_W}" height="${TEX_H}">`
    })

    const img = new Image()
    url = URL.createObjectURL(new Blob([markup], { type: 'image/svg+xml;charset=utf-8' }))
    img.onload = () => {
      if (dead) return
      const c = document.createElement('canvas')
      c.width = TEX_W
      c.height = TEX_H
      const ctx = c.getContext('2d', { willReadFrequently: true })
      ctx.drawImage(img, 0, 0, TEX_W, TEX_H)

      // measure visible artwork (bbox + average colour) on a small copy
      const S = 200
      const sm = document.createElement('canvas')
      sm.width = S
      sm.height = Math.round((S * TEX_H) / TEX_W)
      const sctx = sm.getContext('2d', { willReadFrequently: true })
      sctx.drawImage(c, 0, 0, sm.width, sm.height)
      const px = sctx.getImageData(0, 0, sm.width, sm.height).data
      let minX = sm.width, minY = sm.height, maxX = 0, maxY = 0
      let r = 0, g = 0, b = 0, n = 0
      for (let y = 0; y < sm.height; y++) {
        for (let x = 0; x < sm.width; x++) {
          const i = (y * sm.width + x) * 4
          if (px[i + 3] > 40) {
            if (x < minX) minX = x
            if (x > maxX) maxX = x
            if (y < minY) minY = y
            if (y > maxY) maxY = y
            r += px[i]; g += px[i + 1]; b += px[i + 2]; n++
          }
        }
      }
      if (!n) {
        minX = 0; minY = 0; maxX = sm.width - 1; maxY = sm.height - 1
        r = g = b = 180; n = 1
      }
      const fx = sm.width, fy = sm.height
      setData({
        canvas: c,
        bbox: { x0: minX / fx, x1: (maxX + 1) / fx, y0: minY / fy, y1: (maxY + 1) / fy },
        color: new THREE.Color(`rgb(${Math.round(r / n)},${Math.round(g / n)},${Math.round(b / n)})`),
      })
      URL.revokeObjectURL(url)
    }
    img.onerror = () => URL.revokeObjectURL(url)
    img.src = url
    return () => {
      dead = true
    }
  }, [product, finish])

  return data
}

/* ---------- The solid product ---------- */
function Product({ data, ceramic }) {
  const { gl } = useThree()

  const { geometry, faceMat, sideMat, w, h } = useMemo(() => {
    const { bbox, canvas, color } = data
    const bw = bbox.x1 - bbox.x0
    const bh = bbox.y1 - bbox.y0
    const h = BODY_H
    const w = (bw * TEX_W) / (bh * TEX_H) * h

    const r = Math.min(w, h) * 0.03
    const s = new THREE.Shape()
    s.moveTo(-w / 2 + r, -h / 2)
    s.lineTo(w / 2 - r, -h / 2)
    s.quadraticCurveTo(w / 2, -h / 2, w / 2, -h / 2 + r)
    s.lineTo(w / 2, h / 2 - r)
    s.quadraticCurveTo(w / 2, h / 2, w / 2 - r, h / 2)
    s.lineTo(-w / 2 + r, h / 2)
    s.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - r)
    s.lineTo(-w / 2, -h / 2 + r)
    s.quadraticCurveTo(-w / 2, -h / 2, -w / 2 + r, -h / 2)

    const bevel = 0.018
    const geo = new THREE.ExtrudeGeometry(s, {
      depth: DEPTH - bevel * 2,
      bevelEnabled: true,
      bevelThickness: bevel,
      bevelSize: bevel,
      bevelSegments: 5,
      curveSegments: 16,
    })
    geo.translate(0, 0, -(DEPTH - bevel * 2) / 2)
    // normalised UVs across the slab so the texture fits the front/back exactly
    const pos = geo.attributes.position
    const uv = geo.attributes.uv
    for (let i = 0; i < pos.count; i++) {
      uv.setXY(i, pos.getX(i) / w + 0.5, pos.getY(i) / h + 0.5)
    }
    uv.needsUpdate = true

    const tex = new THREE.CanvasTexture(canvas)
    tex.colorSpace = THREE.SRGBColorSpace
    tex.anisotropy = gl.capabilities.getMaxAnisotropy()
    tex.generateMipmaps = true
    tex.minFilter = THREE.LinearMipmapLinearFilter
    tex.repeat.set(bw, bh)
    tex.offset.set(bbox.x0, 1 - bbox.y1)
    tex.needsUpdate = true

    const faceMat = new THREE.MeshPhysicalMaterial({
      map: tex,
      alphaTest: 0.35,
      metalness: ceramic ? 0.0 : 0.55,
      roughness: ceramic ? 0.12 : 0.34,
      clearcoat: ceramic ? 1 : 0.35,
      clearcoatRoughness: 0.15,
      envMapIntensity: 1.25,
    })
    const sideMat = new THREE.MeshPhysicalMaterial({
      color: color.clone().multiplyScalar(0.9),
      metalness: ceramic ? 0.0 : 0.9,
      roughness: ceramic ? 0.18 : 0.26,
      clearcoat: ceramic ? 1 : 0.25,
      envMapIntensity: 1.5,
    })
    return { geometry: geo, faceMat, sideMat, w, h }
  }, [data, ceramic, gl])

  useEffect(
    () => () => {
      geometry.dispose()
      faceMat.map?.dispose()
      faceMat.dispose()
      sideMat.dispose()
    },
    [geometry, faceMat, sideMat],
  )

  return (
    <group position={[0, h / 2 + 0.07, 0]}>
      <mesh geometry={geometry} material={[faceMat, sideMat]} castShadow />
    </group>
  )
}

/* ---------- Turntable plate with calibration marks ---------- */
function Plate() {
  return (
    <group>
      <mesh position={[0, 0.03, 0]} receiveShadow>
        <cylinderGeometry args={[2.3, 2.35, 0.14, 128]} />
        <meshPhysicalMaterial color="#e9e9ee" metalness={0.5} roughness={0.28} clearcoat={0.6} envMapIntensity={1} />
      </mesh>
      <mesh position={[0, 0.101, 0]} rotation={[-Math.PI / 2, 0, 0]}>
        <ringGeometry args={[2.05, 2.08, 128]} />
        <meshBasicMaterial color="#000" transparent opacity={0.22} />
      </mesh>
      <mesh position={[0, 0.102, 2.2]} rotation={[-Math.PI / 2, 0, 0]}>
        <planeGeometry args={[0.05, 0.22]} />
        <meshBasicMaterial color="#b8924a" />
      </mesh>
    </group>
  )
}

/* ---------- Camera preset glide + spin + angle readout ---------- */
function Rig({ controlsRef, goal, spinSignal, onDeg, onSpinEnd }) {
  const { camera } = useThree()
  const target = useMemo(() => new THREE.Vector3(0, BODY_H / 2 + 0.07, 0), [])
  const sph = useMemo(() => new THREE.Spherical(), [])
  const vec = useMemo(() => new THREE.Vector3(), [])
  const lastDeg = useRef(-1)
  const spinStart = useRef(0)
  const spinBase = useRef(0)

  useEffect(() => {
    camera.position.set(0, 3.2, 7.2)
    controlsRef.current?.target.copy(target)
  }, [camera, controlsRef, target])

  useEffect(() => {
    if (!spinSignal) return
    const c = controlsRef.current
    if (!c) return
    vec.copy(camera.position).sub(c.target)
    sph.setFromVector3(vec)
    spinBase.current = sph.theta
    spinStart.current = performance.now()
  }, [spinSignal, camera, controlsRef, sph, vec])

  useFrame((_, dt) => {
    const c = controlsRef.current
    if (!c) return
    vec.copy(camera.position).sub(c.target)
    sph.setFromVector3(vec)

    if (spinSignal) {
      const t = Math.min(1, (performance.now() - spinStart.current) / SPIN_MS)
      const eased = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2
      sph.theta = spinBase.current + eased * Math.PI * 2
      sph.phi += (THREE.MathUtils.degToRad(80) - sph.phi) * Math.min(1, dt * 3)
      sph.radius += (7 - sph.radius) * Math.min(1, dt * 3)
      vec.setFromSpherical(sph)
      camera.position.copy(c.target).add(vec)
      camera.lookAt(c.target)
      if (t >= 1) onSpinEnd()
    } else if (goal) {
      const k = 1 - Math.exp(-dt * 5.5)
      let dTheta = THREE.MathUtils.degToRad(goal.az) - sph.theta
      dTheta = Math.atan2(Math.sin(dTheta), Math.cos(dTheta))
      sph.theta += dTheta * k
      sph.phi += (THREE.MathUtils.degToRad(goal.pol) - sph.phi) * k
      sph.radius += (goal.dist - sph.radius) * k
      vec.setFromSpherical(sph)
      camera.position.copy(c.target).add(vec)
      camera.lookAt(c.target)
    }

    const deg = Math.round((((THREE.MathUtils.radToDeg(sph.theta) % 360) + 360) % 360))
    if (deg !== lastDeg.current) {
      lastDeg.current = deg
      onDeg(deg)
    }
  })

  return null
}

/* ---------- Studio softbox lighting (no network needed) ---------- */
function StudioEnv() {
  return (
    <Environment resolution={512} background={false}>
      <color attach="background" args={['#d9d9df']} />
      <Lightformer form="rect" intensity={4} position={[0, 5, 2]} scale={[8, 3, 1]} rotation-x={Math.PI / 2} />
      <Lightformer form="rect" intensity={3} position={[-5, 2, 3]} scale={[2, 6, 1]} rotation-y={Math.PI / 2.5} />
      <Lightformer form="rect" intensity={3} position={[5, 2, 3]} scale={[2, 6, 1]} rotation-y={-Math.PI / 2.5} />
      <Lightformer form="rect" intensity={1.6} position={[0, 1, -6]} scale={[10, 4, 1]} />
      <Lightformer form="ring" intensity={2} position={[0, 3, 6]} scale={3} />
    </Environment>
  )
}

export default function ProductStage({ product, finish, angleKey, onAngle }) {
  const controlsRef = useRef(null)
  const spinTimer = useRef(null)

  const [showPhoto, setShowPhoto] = useState(false)
  const [spinning, setSpinning] = useState(false)
  const [spinSignal, setSpinSignal] = useState(0)
  const [degDisplay, setDegDisplay] = useState(0)
  const [zoomLevel, setZoomLevel] = useState(1)
  const [dragging, setDragging] = useState(false)
  const [goal, setGoal] = useState(null)

  const data = useProductTexture(product, finish)

  useEffect(() => {
    setShowPhoto(false)
  }, [product?.id])

  // preset buttons -> glide camera
  useEffect(() => {
    const a = ANGLES.find((x) => x.key === angleKey)
    if (!a) return
    setSpinning(false)
    setSpinSignal(0)
    setGoal(a)
    setZoomLevel(Number((7.2 / a.dist).toFixed(2)))
  }, [angleKey])

  const stopSpin = useCallback(() => {
    clearTimeout(spinTimer.current)
    setSpinning(false)
    setSpinSignal(0)
  }, [])

  const start360Turntable = () => {
    setGoal(null)
    onAngle(null)
    setSpinning(true)
    setSpinSignal((n) => n + 1)
  }

  const onSpinEnd = useCallback(() => {
    setSpinning(false)
    setSpinSignal(0)
    onAngle('front')
  }, [onAngle])

  const adjustZoom = (delta) => {
    stopSpin()
    setGoal(null)
    onAngle(null)
    const c = controlsRef.current
    if (!c) return
    const next = Math.max(0.55, Math.min(2.4, Number((zoomLevel + delta).toFixed(2))))
    setZoomLevel(next)
    const dir = c.object.position.clone().sub(c.target).normalize()
    const s = new THREE.Spherical().setFromVector3(dir.multiplyScalar(7.2 / next))
    setGoal({
      az: THREE.MathUtils.radToDeg(s.theta),
      pol: THREE.MathUtils.radToDeg(s.phi),
      dist: 7.2 / next,
    })
  }

  return (
    <div className="relative flex h-full w-full flex-col overflow-hidden bg-gradient-to-b from-[#F9F9FB] via-[#F2F2F5] to-[#E6E6EB]">
      {/* Top HUD */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-2 px-4 pt-4 pr-16 sm:px-6 sm:pt-5 md:pr-6">
        <div className="pointer-events-auto inline-flex items-center gap-2.5 rounded-full border border-black/[0.09] bg-white/90 px-3.5 py-1.5 font-mono text-[10px] font-semibold uppercase tracking-[0.18em] text-black/65 shadow-2xs backdrop-blur-md">
          <span className={`h-1.5 w-1.5 rounded-full ${spinning ? 'animate-ping bg-brass' : 'bg-obsidian'}`} />
          <span>{showPhoto ? 'Studio Photography' : `360° Turntable · ${String(degDisplay).padStart(3, '0')}°`}</span>
        </div>

        <div className="pointer-events-auto inline-flex rounded-full border border-black/10 bg-white/90 p-0.5 shadow-sm backdrop-blur-md">
          <button
            type="button"
            onClick={() => setShowPhoto(false)}
            className={`rounded-full px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              !showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            360° 3D
          </button>
          <button
            type="button"
            onClick={() => setShowPhoto(true)}
            className={`rounded-full px-3.5 py-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] transition ${
              showPhoto ? 'bg-obsidian text-white shadow-xs' : 'text-black/55 hover:text-obsidian'
            }`}
          >
            Photo
          </button>
        </div>
      </div>

      {/* Stage */}
      <div
        className={`relative min-h-0 flex-1 select-none overflow-hidden ${
          showPhoto ? 'cursor-default' : dragging ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onDoubleClick={() => {
          setShowPhoto(false)
          stopSpin()
          onAngle('front')
          setGoal(ANGLES[0])
        }}
        style={{ touchAction: 'none' }}
      >
        {showPhoto ? (
          <div className="absolute inset-x-4 bottom-4 top-16 overflow-hidden rounded-2xl border border-black/10 bg-white shadow-lg sm:inset-x-8 sm:bottom-6 sm:top-18">
            <ProductPhoto product={product} finish={finish} fit="contain" showBadge={false} className="h-full w-full" />
          </div>
        ) : (
          <Canvas
            shadows
            dpr={[1, 2]}
            camera={{ fov: 30, near: 0.1, far: 60, position: [0, 3.2, 7.2] }}
            gl={{
              antialias: true,
              alpha: true,
              powerPreference: 'high-performance',
              toneMapping: THREE.ACESFilmicToneMapping,
              toneMappingExposure: 1.05,
            }}
            onCreated={({ gl }) => {
              gl.outputColorSpace = THREE.SRGBColorSpace
            }}
          >
            <StudioEnv />
            <ambientLight intensity={0.25} />
            <directionalLight
              position={[3, 6, 5]}
              intensity={1.1}
              castShadow
              shadow-mapSize={[2048, 2048]}
              shadow-bias={-0.0004}
            />

            <Plate />
            <ContactShadows position={[0, 0.101, 0]} opacity={0.5} scale={7} blur={2.6} far={3} resolution={1024} />
            {data && <Product data={data} ceramic={product.ceramic} />}

            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              enableDamping
              dampingFactor={0.08}
              rotateSpeed={0.8}
              minDistance={2.6}
              maxDistance={12}
              minPolarAngle={Math.PI * 0.12}
              maxPolarAngle={Math.PI * 0.52}
              onStart={() => {
                stopSpin()
                setGoal(null)
                setDragging(true)
                onAngle(null)
              }}
              onEnd={() => setDragging(false)}
            />
            <Rig
              controlsRef={controlsRef}
              goal={goal}
              spinSignal={spinSignal}
              onDeg={setDegDisplay}
              onSpinEnd={onSpinEnd}
            />
          </Canvas>
        )}
      </div>

      {/* Bottom dock */}
      <div className="z-20 border-t border-black/[0.08] bg-white/85 px-3 py-2.5 backdrop-blur-xl sm:px-6 sm:py-3.5">
        <div className="no-scrollbar flex items-center justify-between gap-2 overflow-x-auto">
          <div className="flex shrink-0 items-center gap-1.5">
            {ANGLES.map((a) => {
              const isActive = angleKey === a.key && !showPhoto
              return (
                <button
                  key={a.key}
                  type="button"
                  onClick={() => {
                    setShowPhoto(false)
                    onAngle(a.key)
                  }}
                  className={`shrink-0 rounded-full border px-3 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:px-3.5 sm:py-2 sm:text-[11.5px] ${
                    isActive
                      ? 'border-obsidian bg-obsidian text-white shadow-xs'
                      : 'border-black/10 bg-white text-black/65 hover:border-black/30 hover:text-obsidian'
                  }`}
                >
                  <span className="sm:hidden">{a.short}</span>
                  <span className="hidden sm:inline">{a.label}</span>
                </button>
              )
            })}
          </div>

          <div className="flex shrink-0 items-center gap-2">
            {!showPhoto && (
              <div className="hidden items-center rounded-full border border-black/12 bg-white p-0.5 sm:flex">
                <button
                  type="button"
                  onClick={() => adjustZoom(-0.25)}
                  aria-label="Zoom out"
                  className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-black/5"
                >
                  −
                </button>
                <span className="w-11 text-center font-mono text-[10.5px] font-semibold text-black/60">
                  {Math.round(zoomLevel * 100)}%
                </span>
                <button
                  type="button"
                  onClick={() => adjustZoom(0.25)}
                  aria-label="Zoom in"
                  className="grid h-7 w-7 place-items-center rounded-full text-xs font-bold text-obsidian transition hover:bg-black/5"
                >
                  +
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => {
                setShowPhoto(false)
                start360Turntable()
              }}
              className={`flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[11px] font-semibold tracking-wide transition-all duration-200 sm:py-2 sm:text-[11.5px] ${
                spinning
                  ? 'border-brass bg-brass text-white shadow-xs'
                  : 'border-black/15 bg-white text-obsidian hover:border-obsidian'
              }`}
            >
              <svg
                width="13"
                height="13"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
                strokeLinecap="round"
                strokeLinejoin="round"
                className={spinning ? 'animate-spin' : ''}
              >
                <path d="M21 12a9 9 0 1 1-3-6.7" />
                <path d="M21 4v5h-5" />
              </svg>
              <span>360° Spin</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}