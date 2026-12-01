import * as THREE from 'three'
import type { BottleHandle } from './bottle'

/**
 * Procedural blister card: printed front (photo cut-out with alpha), generated back,
 * and six clear PET bubbles over the tablets. Card width = 2.2 units.
 */
const W = 2.2
const ASPECT = 1579 / 1116
const H = W * ASPECT
// tablet centers on the card (normalized, from the artwork)
const PILLS_U = [0.288, 0.503, 0.716]
const PILLS_V = [0.592, 0.742]
const PILL_R = 0.205

let maskPromise: Promise<HTMLImageElement> | null = null
let logoPromise: Promise<HTMLImageElement> | null = null
const loadImg = (src: string) => new Promise<HTMLImageElement>((res, rej) => {
  const i = new Image()
  i.onload = () => res(i)
  i.onerror = rej
  i.src = src
})

async function drawBack(canvas: HTMLCanvasElement, accent: string) {
  const g = canvas.getContext('2d')!
  const cw = canvas.width, ch = canvas.height
  maskPromise ??= loadImg('/blister/mask.png')
  logoPromise ??= loadImg('/logo.svg')
  const [mask, logo] = await Promise.all([maskPromise, logoPromise]).catch(() => [null, null] as const)
  g.clearRect(0, 0, cw, ch)
  g.save()
  // background
  const bg = g.createLinearGradient(0, 0, 0, ch)
  bg.addColorStop(0, '#0c0c0e')
  bg.addColorStop(1, '#050506')
  g.fillStyle = bg
  g.fillRect(0, 0, cw, ch)
  const glow = g.createRadialGradient(cw * 0.5, ch * 0.62, 10, cw * 0.5, ch * 0.62, cw * 0.8)
  glow.addColorStop(0, accent + 'aa')
  glow.addColorStop(1, 'transparent')
  g.fillStyle = glow
  g.fillRect(0, 0, cw, ch)
  // foil dots where the bubbles are (seen from behind)
  g.fillStyle = 'rgba(210,210,220,0.18)'
  for (const v of PILLS_V) for (const u of PILLS_U) {
    g.beginPath()
    g.arc((1 - u) * cw, v * ch, (PILL_R / W) * cw * 1.05, 0, Math.PI * 2)
    g.fill()
  }
  // logo in silver
  if (logo) {
    const lw = cw * 0.62, lh = lw * (40.73 / 101.03)
    const off = document.createElement('canvas')
    off.width = lw; off.height = lh
    const og = off.getContext('2d')!
    og.drawImage(logo, 0, 0, lw, lh)
    og.globalCompositeOperation = 'source-in'
    const sil = og.createLinearGradient(0, 0, 0, lh)
    sil.addColorStop(0, '#ffffff'); sil.addColorStop(0.5, '#9a9aa0'); sil.addColorStop(1, '#e6e6ea')
    og.fillStyle = sil
    og.fillRect(0, 0, lw, lh)
    g.drawImage(off, (cw - lw) / 2, ch * 0.16)
  }
  g.fillStyle = '#f3f3f4'
  g.textAlign = 'center'
  g.font = `600 ${cw * 0.05}px Montserrat, sans-serif`
  g.fillText('7-HYDROXYMITRAGYNINE', cw / 2, ch * 0.36)
  g.font = `700 ${cw * 0.034}px Montserrat, sans-serif`
  g.fillStyle = accent
  g.fillText('6 TABLETS  ·  200MG PER TABLET  ·  1200MG', cw / 2, ch * 0.41)
  g.fillStyle = '#f3f3f4'
  g.font = `400 ${cw * 0.2}px "Bebas Neue", Impact, sans-serif`
  g.fillText('21+', cw / 2, ch * 0.88)
  g.font = `500 ${cw * 0.026}px Montserrat, sans-serif`
  g.fillStyle = 'rgba(243,243,244,0.7)'
  ;['PUSH TABLET THROUGH FOIL', 'Keep out of reach of children.', 'Not evaluated by the FDA. Adults 21+ only.'].forEach((t, i) => g.fillText(t, cw / 2, ch * 0.92 + i * cw * 0.038))
  g.restore()
  // cut to the card shape
  if (mask) {
    g.globalCompositeOperation = 'destination-in'
    g.save()
    g.translate(cw, 0)
    g.scale(-1, 1) // the back is mirrored
    // the mask is white-on-black; turn luminance into alpha
    const mc = document.createElement('canvas')
    mc.width = cw; mc.height = ch
    const mg = mc.getContext('2d')!
    mg.drawImage(mask, 0, 0, cw, ch)
    const d = mg.getImageData(0, 0, cw, ch)
    for (let i = 0; i < d.data.length; i += 4) { d.data[i + 3] = d.data[i]; }
    mg.putImageData(d, 0, 0)
    g.drawImage(mc, 0, 0)
    g.restore()
    g.globalCompositeOperation = 'source-over'
  }
}

export function createBlister(): BottleHandle & { setAccent: (c: string) => void } {
  const group = new THREE.Group()
  const inner = new THREE.Group()
  group.add(inner)

  const frontMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.32, metalness: 0.05, clearcoat: 0.7, clearcoatRoughness: 0.15,
    alphaTest: 0.5, transparent: false, side: THREE.FrontSide,
  })
  const front = new THREE.Mesh(new THREE.PlaneGeometry(W, H), frontMat)
  front.position.z = 0.012
  front.visible = false
  inner.add(front)

  const backCanvas = document.createElement('canvas')
  backCanvas.width = 768
  backCanvas.height = Math.round(768 * ASPECT)
  const backTex = new THREE.CanvasTexture(backCanvas)
  backTex.colorSpace = THREE.SRGBColorSpace
  const backMat = new THREE.MeshPhysicalMaterial({
    map: backTex, roughness: 0.4, metalness: 0.15, clearcoat: 0.4, alphaTest: 0.5, side: THREE.FrontSide,
  })
  const back = new THREE.Mesh(new THREE.PlaneGeometry(W, H), backMat)
  back.rotation.y = Math.PI
  back.position.z = -0.012
  inner.add(back)

  // clear PET bubbles
  const bubbleMat = new THREE.MeshPhysicalMaterial({
    color: 0xffffff, roughness: 0.04, metalness: 0, clearcoat: 1, clearcoatRoughness: 0.02,
    transparent: true, opacity: 0.22, depthWrite: false, envMapIntensity: 2.2,
  })
  const bubbleGeo = new THREE.SphereGeometry(PILL_R * 1.12, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2)
  for (const v of PILLS_V) for (const u of PILLS_U) {
    const b = new THREE.Mesh(bubbleGeo, bubbleMat)
    b.rotation.x = Math.PI / 2
    b.scale.set(1, 0.42, 1)
    b.position.set((u - 0.5) * W, (0.5 - v) * H, 0.014)
    inner.add(b)
  }

  let accent = '#ffffff'
  const redraw = () => { drawBack(backCanvas, accent).then(() => { backTex.needsUpdate = true }).catch(() => {}) }
  redraw()

  return {
    group,
    inner,
    height: H,
    setLabel(t: THREE.Texture) {
      t.wrapS = THREE.ClampToEdgeWrapping
      frontMat.map = t
      frontMat.needsUpdate = true
      front.visible = true
    },
    setAccent(c: string) {
      if (c === accent) return
      accent = c
      redraw()
    },
    dispose() {
      group.traverse((o) => {
        const m = o as THREE.Mesh
        if (m.isMesh) { m.geometry.dispose(); (m.material as THREE.Material).dispose() }
      })
      backTex.dispose()
    },
  }
}

