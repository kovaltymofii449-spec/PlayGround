// ---------------------------------------------------------------------------
// KOVAL CITY — procedural 3D models: vehicles, characters, pets
// ---------------------------------------------------------------------------
import * as THREE from '../vendor/three.module.min.js'

const TAU = Math.PI * 2
export const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
export const lerp = (a, b, t) => a + (b - a) * t
export const smooth = (cur, target, t, dt) => cur + (target - cur) * (1 - Math.exp(-t * dt))

// Shared materials
const mat = (color, opts = {}) => new THREE.MeshStandardMaterial({ color, roughness: 0.65, metalness: 0.05, ...opts })
export const MATS = {
  tire: mat(0x0d0f12, { roughness: 0.92, metalness: 0 }),
  rim: mat(0xd6dbe2, { roughness: 0.25, metalness: 0.95 }),
  darkRim: mat(0x2a2d33, { roughness: 0.35, metalness: 0.85 }),
  black: mat(0x101317, { roughness: 0.55, metalness: 0.25 }),
  carbon: mat(0x1b1e23, { roughness: 0.32, metalness: 0.65 }),
  chrome: mat(0xe8ebef, { roughness: 0.12, metalness: 1.0 }),
  glass: new THREE.MeshPhysicalMaterial({ color: 0x0b1620, roughness: 0.06, metalness: 0.55, transparent: true, opacity: 0.62, envMapIntensity: 1.6, side: THREE.DoubleSide }),
  interior: mat(0x1b1c21, { roughness: 0.88 }),
  interiorLight: mat(0x6f675d, { roughness: 0.8 }),
  skin: mat(0xe6b58c, { roughness: 0.75 }),
}

const GEO_CACHE = {}
function cached(key, make) { return GEO_CACHE[key] || (GEO_CACHE[key] = make()) }

function box(w, h, d, material, x = 0, y = 0, z = 0) {
  const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), material)
  m.position.set(x, y, z)
  m.castShadow = true
  return m
}

// Extrude a side profile. pts: [[normalizedZ (-1 rear .. 1 front), y], ...]
function profileGeometry(pts, halfLen, width, bevel = 0.09) {
  const shape = new THREE.Shape()
  pts.forEach(([nz, y], i) => {
    const x = nz * halfLen
    if (i === 0) shape.moveTo(x, y); else shape.lineTo(x, y)
  })
  shape.closePath()
  const depth = Math.max(0.1, width - bevel * 2)
  const geo = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 3, steps: 1 })
  geo.rotateY(-Math.PI / 2)
  geo.computeBoundingBox()
  const c = new THREE.Vector3()
  geo.boundingBox.getCenter(c)
  geo.translate(-c.x, 0, -c.z)
  geo.computeVertexNormals()
  return geo
}

// Side window pane on the X plane from [[z, y], ...]
function sideGlassMesh(pts, x, material, flip = 1) {
  const shape = new THREE.Shape()
  pts.forEach(([z, y], i) => { if (i === 0) shape.moveTo(z * flip, y); else shape.lineTo(z * flip, y) })
  shape.closePath()
  const geo = new THREE.ShapeGeometry(shape)
  geo.rotateY(-Math.PI / 2)
  const m = new THREE.Mesh(geo, material)
  m.position.x = x
  m.scale.x = 1
  return m
}

function quadMesh(a, b, c, d, material, offset = 0) {
  const geo = new THREE.BufferGeometry()
  geo.setAttribute('position', new THREE.Float32BufferAttribute([...a, ...b, ...c, ...d], 3))
  geo.setIndex([0, 1, 2, 0, 2, 3])
  geo.computeVertexNormals()
  return new THREE.Mesh(geo, material)
}

function makeWheel(radius, width, rimMat = MATS.rim, simple = false) {
  const pivot = new THREE.Group()
  const spin = new THREE.Group()
  pivot.add(spin)
  const tireGeo = new THREE.CylinderGeometry(radius, radius, width, 20, 1)
  const tire = new THREE.Mesh(tireGeo, MATS.tire)
  tire.rotation.z = Math.PI / 2
  tire.castShadow = true
  spin.add(tire)
  const rimGeo = new THREE.CylinderGeometry(radius * 0.62, radius * 0.62, width + 0.03, 16, 1)
  const rim = new THREE.Mesh(rimGeo, rimMat)
  rim.rotation.z = Math.PI / 2
  spin.add(rim)
  if (!simple) {
    const hubGeo = new THREE.CylinderGeometry(radius * 0.2, radius * 0.2, width + 0.07, 10)
    const hub = new THREE.Mesh(hubGeo, MATS.black)
    hub.rotation.z = Math.PI / 2
    spin.add(hub)
    for (let i = 0; i < 5; i++) {
      const spoke = new THREE.Mesh(new THREE.BoxGeometry(width + 0.055, radius * 0.58, radius * 0.11), MATS.black)
      spoke.rotation.x = (i / 5) * Math.PI
      spoke.position.x = 0
      spin.add(spoke)
    }
  }
  pivot.userData.spin = spin
  pivot.userData.radius = radius
  return pivot
}

// Vehicle dimensions & silhouette profiles
const BODY_SPECS = {
  super: {
    L: 4.62, W: 2.02, wheelbase: 2.72, wheelR: 0.37, track: 1.78, clearance: 0.17,
    profile: [[-1, 0.26], [0.985, 0.24], [0.995, 0.42], [0.9, 0.5], [0.62, 0.58], [0.34, 0.67], [-0.08, 0.79], [-0.55, 0.83], [-0.92, 0.8], [-1, 0.66], [-1.01, 0.42]],
    windows: [[-0.62, 0.68], [-0.42, 0.8], [0.02, 0.835], [0.34, 0.77], [0.56, 0.64], [0.2, 0.65]],
    windshield: { bottom: [0.37, 0.675], top: [-0.1, 0.8], width: 0.82 },
    rearGlass: { bottom: [-0.9, 0.7], top: [-0.53, 0.82], width: 0.7 },
    headY: 0.48, headX: 0.68, headZ: 1, tailY: 0.68, tailX: 0.62, tailZ: -1,
    spoiler: 'wing', seatX: 0.36, seatY: 0.66, seatZ: -0.08,
  },
  hyper: {
    L: 4.72, W: 2.14, wheelbase: 2.76, wheelR: 0.4, track: 1.88, clearance: 0.13,
    profile: [[-1, 0.22], [0.99, 0.2], [1.0, 0.38], [0.9, 0.44], [0.6, 0.52], [0.38, 0.6], [-0.04, 0.74], [-0.5, 0.8], [-0.9, 0.78], [-1.01, 0.62], [-1.02, 0.36]],
    windows: [[-0.58, 0.63], [-0.4, 0.76], [0.02, 0.785], [0.34, 0.72], [0.58, 0.57], [0.2, 0.6]],
    windshield: { bottom: [0.4, 0.605], top: [-0.06, 0.75], width: 0.78 },
    rearGlass: { bottom: [-0.88, 0.64], top: [-0.5, 0.79], width: 0.64 },
    headY: 0.42, headX: 0.72, headZ: 1, tailY: 0.65, tailX: 0.68, tailZ: -1,
    spoiler: 'bigwing', seatX: 0.34, seatY: 0.58, seatZ: -0.06,
  },
  sports: {
    L: 4.48, W: 1.94, wheelbase: 2.64, wheelR: 0.36, track: 1.68, clearance: 0.19,
    profile: [[-1, 0.3], [0.99, 0.27], [1.0, 0.5], [0.92, 0.6], [0.58, 0.7], [0.3, 0.84], [-0.12, 0.99], [-0.56, 1.0], [-0.92, 0.92], [-1.01, 0.68], [-1.01, 0.42]],
    windows: [[-0.68, 0.85], [-0.5, 0.965], [0.02, 0.985], [0.3, 0.9], [0.55, 0.72], [0.15, 0.78]],
    windshield: { bottom: [0.34, 0.79], top: [-0.12, 0.965], width: 0.82 },
    rearGlass: { bottom: [-0.92, 0.82], top: [-0.56, 0.975], width: 0.72 },
    headY: 0.58, headX: 0.66, headZ: 1, tailY: 0.78, tailX: 0.62, tailZ: -1,
    spoiler: 'lip', seatX: 0.36, seatY: 0.78, seatZ: -0.1,
  },
  classic: {
    L: 4.55, W: 1.86, wheelbase: 2.66, wheelR: 0.35, track: 1.6, clearance: 0.24,
    profile: [[-1, 0.36], [0.99, 0.34], [1.0, 0.6], [0.9, 0.72], [0.34, 0.78], [0.16, 1.1], [-0.52, 1.1], [-0.78, 0.82], [-1, 0.78], [-1.01, 0.5]],
    windows: [[-0.68, 0.82], [-0.48, 1.04], [0.1, 1.04], [0.26, 0.82]],
    windshield: { bottom: [0.34, 0.79], top: [0.17, 1.08], width: 0.82 },
    rearGlass: { bottom: [-0.8, 0.84], top: [-0.54, 1.07], width: 0.76 },
    headY: 0.62, headX: 0.64, headZ: 1, tailY: 0.62, tailX: 0.7, tailZ: -1,
    spoiler: 'chrome', round: true, seatX: 0.36, seatY: 0.88, seatZ: -0.12,
  },
  suv: {
    L: 4.82, W: 2.02, wheelbase: 2.86, wheelR: 0.43, track: 1.78, clearance: 0.34,
    profile: [[-1, 0.4], [0.99, 0.38], [1.0, 0.7], [0.94, 0.84], [0.52, 0.96], [0.32, 1.22], [-0.72, 1.26], [-0.92, 1.2], [-1.01, 0.9], [-1.01, 0.56]],
    windows: [[-0.8, 0.98], [-0.68, 1.17], [0.26, 1.17], [0.44, 0.96]],
    windshield: { bottom: [0.5, 0.97], top: [0.32, 1.2], width: 0.84 },
    rearGlass: { bottom: [-0.955, 1.02], top: [-0.86, 1.19], width: 0.78 },
    headY: 0.8, headX: 0.68, headZ: 1, tailY: 0.92, tailX: 0.7, tailZ: -1,
    spoiler: 'roofrails', seatX: 0.38, seatY: 0.92, seatZ: -0.1, pillar: true,
  },
  truck: {
    L: 5.45, W: 2.1, wheelbase: 3.35, wheelR: 0.46, track: 1.84, clearance: 0.38,
    profile: [[-1, 0.46], [0.99, 0.44], [1.0, 0.86], [0.95, 1.0], [0.46, 1.04], [0.3, 1.42], [-0.08, 1.46], [-0.08, 0.95], [-1.0, 0.95], [-1.01, 0.62]],
    windows: [[-0.04, 1.02], [-0.02, 1.38], [0.27, 1.38], [0.42, 1.02]],
    windshield: { bottom: [0.46, 1.04], top: [0.3, 1.4], width: 0.84 },
    rearGlass: { bottom: [-0.075, 1.08], top: [-0.075, 1.38], width: 0.7 },
    headY: 0.92, headX: 0.72, headZ: 1, tailY: 0.8, tailX: 0.82, tailZ: -1,
    spoiler: 'bed', seatX: 0.2, seatY: 1.06, seatZ: 0.04, pillar: true,
  },
  family: {
    L: 4.5, W: 1.84, wheelbase: 2.68, wheelR: 0.35, track: 1.6, clearance: 0.22,
    profile: [[-1, 0.32], [0.99, 0.3], [1.0, 0.58], [0.9, 0.7], [0.5, 0.8], [0.26, 1.06], [-0.42, 1.1], [-0.7, 1.04], [-0.94, 0.86], [-1.01, 0.6], [-1.01, 0.42]],
    windows: [[-0.62, 0.9], [-0.42, 1.06], [0.2, 1.065], [0.4, 0.84], [0.1, 0.82], [-0.58, 0.84]],
    windshield: { bottom: [0.5, 0.81], top: [0.27, 1.04], width: 0.84 },
    rearGlass: { bottom: [-0.93, 0.86], top: [-0.74, 1.03], width: 0.76 },
    headY: 0.66, headX: 0.64, headZ: 1, tailY: 0.78, tailX: 0.64, tailZ: -1,
    spoiler: 'lip', seatX: 0.36, seatY: 0.84, seatZ: -0.12, pillar: true,
  },
  luxury: {
    L: 5.15, W: 1.98, wheelbase: 3.08, wheelR: 0.37, track: 1.7, clearance: 0.2,
    profile: [[-1, 0.3], [0.99, 0.28], [1.0, 0.56], [0.93, 0.68], [0.58, 0.78], [0.32, 1.02], [-0.46, 1.06], [-0.78, 0.94], [-0.98, 0.82], [-1.01, 0.6], [-1.01, 0.42]],
    windows: [[-0.74, 0.88], [-0.5, 1.02], [0.24, 1.02], [0.46, 0.8], [0.05, 0.8], [-0.66, 0.82]],
    windshield: { bottom: [0.58, 0.79], top: [0.33, 1.0], width: 0.84 },
    rearGlass: { bottom: [-0.95, 0.84], top: [-0.78, 0.98], width: 0.74 },
    headY: 0.62, headX: 0.68, headZ: 1, tailY: 0.76, tailX: 0.68, tailZ: -1,
    spoiler: 'chrome', seatX: 0.38, seatY: 0.84, seatZ: -0.12, pillar: true,
  },
}

function buildWheelCar(vehicle, paintColor, simple) {
  const spec = BODY_SPECS[vehicle.body] || BODY_SPECS.family
  const { L, W, wheelbase, wheelR, track, clearance } = spec
  const halfLen = L / 2
  const paint = new THREE.MeshStandardMaterial({ color: paintColor, metalness: 0.55, roughness: 0.24, envMapIntensity: 1.25 })
  const root = new THREE.Group()
  const body = new THREE.Group()
  root.add(body)

  // Main body shell
  const shellGeo = profileGeometry(spec.profile, halfLen, W, 0.1)
  const shell = new THREE.Mesh(shellGeo, paint)
  shell.castShadow = true
  shell.receiveShadow = false
  body.add(shell)

  // Lower sill / trim
  body.add(box(W + 0.04, 0.13, L * 0.86, MATS.black, 0, clearance + 0.02, 0))

  // Side windows
  const gx = W / 2 + 0.012
  const winMat = MATS.glass
  body.add(sideGlassMesh(spec.windows, gx, winMat, 1))
  body.add(sideGlassMesh(spec.windows, -gx, winMat, -1))
  // pillars for regular cars
  if (spec.pillar) {
    const pz = vehicle.body === 'truck' ? 0.16 : vehicle.body === 'suv' ? 0.12 : 0.08
    body.add(box(0.035, 0.34, 0.1, paint, gx + 0.012, spec.profile.find(p => p[0] > pz - 0.01 && p[0] < pz + 0.01)?.[1] - 0.15 || 0.88, pz * halfLen))
    body.add(box(0.035, 0.34, 0.1, paint, -gx - 0.012, 0.88, pz * halfLen))
  }

  // Windshield / rear glass quads
  const ws = spec.windshield
  const wsHalf = (W * ws.width) / 2
  const wsY1 = ws.bottom[1], wsY2 = ws.top[1]
  const wsZ1 = ws.bottom[0] * halfLen, wsZ2 = ws.top[0] * halfLen
  body.add(quadMesh([-wsHalf, wsY1 + 0.015, wsZ1 + 0.015], [wsHalf, wsY1 + 0.015, wsZ1 + 0.015], [wsHalf * 0.92, wsY2 + 0.015, wsZ2 + 0.015], [-wsHalf * 0.92, wsY2 + 0.015, wsZ2 + 0.015], winMat))
  const rg = spec.rearGlass
  const rgHalf = (W * rg.width) / 2
  body.add(quadMesh([-rgHalf, rg.bottom[1] + 0.015, rg.bottom[0] * halfLen - 0.015], [rgHalf, rg.bottom[1] + 0.015, rg.bottom[0] * halfLen - 0.015], [rgHalf * 0.92, rg.top[1] + 0.015, rg.top[0] * halfLen - 0.015], [-rgHalf * 0.92, rg.top[1] + 0.015, rg.top[0] * halfLen - 0.015], winMat))

  // Interior: seats, dashboard, steering wheel
  const seatY = spec.seatY || 0.82
  const seatZ = spec.seatZ || -0.1
  const sx = spec.seatX || W * 0.2
  const interior = new THREE.Group()
  interior.add(box(W * 0.74, 0.08, L * 0.42, MATS.interior, 0, clearance + 0.3, -0.05))
  for (const s of [-1, 1]) {
    const px = s * sx
    interior.add(box(0.46, 0.14, 0.5, MATS.interiorLight, px, seatY - 0.02, seatZ))
    const back = box(0.46, 0.62, 0.14, MATS.interiorLight, px, seatY + 0.28, seatZ - 0.26)
    back.rotation.x = -0.14
    interior.add(back)
    interior.add(box(0.28, 0.16, 0.1, MATS.interior, px, seatY + 0.56, seatZ - 0.32))
  }
  // dashboard + center screen
  const dashZ = wsZ1 - 0.42
  interior.add(box(W * 0.66, 0.16, 0.32, MATS.interior, 0, seatY + 0.16, dashZ + 0.16))
  const screenMat = new THREE.MeshStandardMaterial({ color: 0x0d1b2a, emissive: 0x2ea8ff, emissiveIntensity: 0.8, roughness: 0.3 })
  const screen = box(0.34, 0.14, 0.02, screenMat, 0, seatY + 0.33, dashZ + 0.14)
  screen.rotation.x = -0.25
  interior.add(screen)
  // steering wheel
  const wheelRing = new THREE.Mesh(new THREE.TorusGeometry(0.17, 0.028, 6, 16), MATS.black)
  wheelRing.position.set(-sx, seatY + 0.32, dashZ + 0.04)
  wheelRing.rotation.x = -0.35
  interior.add(wheelRing)
  const wheelBar = box(0.28, 0.025, 0.03, MATS.black, -sx, seatY + 0.32, dashZ + 0.04)
  wheelBar.rotation.x = -0.35
  interior.add(wheelBar)
  body.add(interior)

  // Driver silhouette (only shown when the player is driving)
  const driver = new THREE.Group()
  const dTorso = new THREE.Mesh(new THREE.CapsuleGeometry(0.2, 0.32, 3, 8), new THREE.MeshStandardMaterial({ color: 0x2d4462, roughness: 0.85 }))
  dTorso.position.set(-sx, seatY + 0.32, seatZ - 0.08)
  driver.add(dTorso)
  const dHead = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 10), MATS.skin)
  dHead.position.set(-sx, seatY + 0.78, seatZ - 0.06)
  driver.add(dHead)
  const dHair = new THREE.Mesh(new THREE.SphereGeometry(0.168, 12, 8, 0, TAU, 0, Math.PI * 0.6), new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.85 }))
  dHair.position.set(-sx, seatY + 0.8, seatZ - 0.07)
  driver.add(dHair)
  driver.visible = false
  driver.userData.isDriver = true
  body.add(driver)

  // Lights
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xfff1cf, emissiveIntensity: 0.35, roughness: 0.2, metalness: 0.3 })
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x7a0b12, emissive: 0xff1a26, emissiveIntensity: 0.5, roughness: 0.3 })
  const hy = spec.headY, hx = W * 0.3, hz = halfLen
  const ty = spec.tailY, tx = W * 0.3, tz = -halfLen
  if (spec.round) {
    for (const s of [-1, 1]) {
      const hl = new THREE.Mesh(new THREE.CylinderGeometry(0.13, 0.13, 0.08, 14), headMat)
      hl.rotation.x = Math.PI / 2
      hl.position.set(s * hx * 0.86, hy + 0.08, hz + 0.01)
      body.add(hl)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(0.14, 0.025, 6, 16), MATS.chrome)
      ring.position.set(s * hx * 0.86, hy + 0.08, hz + 0.045)
      body.add(ring)
    }
  } else {
    for (const s of [-1, 1]) {
      const hl = box(0.42, 0.07, 0.06, headMat, s * hx * 0.84, hy + 0.08, hz - 0.01)
      hl.rotation.x = 0.0
      body.add(hl)
      const accent = box(0.1, 0.1, 0.05, MATS.black, s * (hx * 0.84 + 0.24), hy + 0.08, hz + 0.005)
      body.add(accent)
      body.add(box(0.5, 0.065, 0.05, tailMat, s * tx * 0.8, ty + 0.06, tz + 0.015))
    }
  }
  // grille
  body.add(box(W * 0.36, 0.17, 0.06, MATS.black, 0, hy - 0.02, hz + 0.005))
  // rear plate & bumper
  body.add(box(0.52, 0.13, 0.04, mat(0xf2f2ee, { roughness: 0.6 }), 0, ty - 0.22, tz - 0.02))
  // exhausts
  for (const s of [-1, 1]) {
    const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.055, 0.16, 10), MATS.chrome)
    ex.rotation.x = Math.PI / 2
    ex.position.set(s * W * 0.24, clearance + 0.12, tz - 0.02)
    body.add(ex)
  }

  // Mirrors
  for (const s of [-1, 1]) body.add(box(0.2, 0.1, 0.12, paint, s * (W / 2 + 0.09), seatY + 0.24, wsZ1 - 0.34))

  // Spoilers & type flourishes
  if (spec.spoiler === 'wing' || spec.spoiler === 'bigwing') {
    const wingW = spec.spoiler === 'bigwing' ? W * 0.94 : W * 0.86
    const wingY = spec.spoiler === 'bigwing' ? 1.16 : 1.02
    const wing = box(wingW, 0.06, 0.34, MATS.carbon, 0, wingY, -halfLen + 0.22)
    wing.rotation.x = 0.12
    body.add(wing)
    for (const s of [-1, 1]) body.add(box(0.06, 0.28, 0.16, MATS.carbon, s * W * 0.32, wingY - 0.14, -halfLen + 0.24))
  } else if (spec.spoiler === 'lip') {
    body.add(box(W * 0.8, 0.045, 0.18, MATS.carbon, 0, spec.profile[9][1] + 0.04, -halfLen + 0.14))
  } else if (spec.spoiler === 'chrome') {
    body.add(box(W * 0.92, 0.085, 0.14, MATS.chrome, 0, clearance + 0.24, halfLen + 0.02))
    body.add(box(W * 0.92, 0.085, 0.14, MATS.chrome, 0, clearance + 0.24, -halfLen - 0.02))
  } else if (spec.spoiler === 'roofrails') {
    for (const s of [-1, 1]) body.add(box(0.05, 0.05, L * 0.5, MATS.black, s * W * 0.34, 1.33, -0.44))
  } else if (spec.spoiler === 'bed') {
    // truck bed liner + roll bar
    body.add(box(W * 0.8, 0.04, L * 0.4, MATS.black, 0, 0.97, -halfLen + L * 0.23))
    for (const s of [-1, 1]) body.add(box(0.06, 0.42, 0.06, MATS.chrome, s * W * 0.36, 1.12, halfLen - L * 0.32))
  }
  // front splitter/side skirts
  if (['super', 'hyper', 'sports'].includes(vehicle.body)) {
    body.add(box(W * 0.94, 0.045, 0.3, MATS.carbon, 0, clearance + 0.04, halfLen - 0.1))
    for (const s of [-1, 1]) body.add(box(0.08, 0.1, L * 0.42, MATS.carbon, s * (W / 2 + 0.01), clearance + 0.1, 0))
  }
  // SUV roof box / truck cargo
  if (vehicle.body === 'suv') {
    body.add(box(W * 0.6, 0.16, L * 0.28, MATS.black, 0, 1.35, -0.5))
  }
  // racing stripe for some supercars
  if (['super', 'hyper'].includes(vehicle.body) && vehicle.index % 3 === 0) {
    for (const s of [-1, 1]) body.add(box(0.16, 0.012, L * 0.82, mat(0xf5f2ea, { roughness: 0.35, metalness: 0.3 }), s * 0.15, spec.profile[6][1] + 0.115, 0))
  }

  // Wheels
  const wheels = []
  const frontWheels = []
  const wb = wheelbase / 2
  for (const [sxw, szw, front] of [[-1, 1, 1], [1, 1, 1], [-1, -1, 0], [1, -1, 0]]) {
    const w = makeWheel(wheelR, vehicle.body === 'truck' ? 0.34 : 0.27, simple ? MATS.darkRim : MATS.rim, simple)
    w.position.set(sxw * (track / 2), wheelR, szw * wb)
    root.add(w)
    wheels.push(w)
    if (front) frontWheels.push(w)
    // dark wheel arch
    body.add(box(0.06, wheelR * 0.5, wheelR * 2.4, MATS.black, sxw * (W / 2 + 0.005), wheelR + 0.16, szw * wb))
  }

  // Glow sprites for lights (added by world for player cars only if opts.glow)
  root.userData = { vehicle, wheels, frontWheels, headMat, tailMat, driver, screenMat, halfLen, width: W, wheelR, wheelbase, type: 'car', bodyMaterial: paint }
  return root
}

function buildMotorcycle(vehicle, paintColor, simple) {
  const root = new THREE.Group()
  const paint = new THREE.MeshStandardMaterial({ color: paintColor, metalness: 0.55, roughness: 0.28, envMapIntensity: 1.2 })
  const wheelR = 0.33
  const wheels = []
  const rearW = makeWheel(wheelR, 0.2, MATS.darkRim, simple); rearW.position.set(0, wheelR, -0.78); root.add(rearW); wheels.push(rearW)
  const frontW = makeWheel(wheelR, 0.16, MATS.darkRim, simple); frontW.position.set(0, wheelR, 0.8); root.add(frontW); wheels.push(frontW)
  const frame = box(0.16, 0.22, 1.15, MATS.black, 0, 0.64, -0.02); root.add(frame)
  const engine = box(0.34, 0.34, 0.44, MATS.carbon, 0, 0.48, -0.02); root.add(engine)
  const tank = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), paint); tank.scale.set(0.95, 0.72, 1.5); tank.position.set(0, 0.86, 0.16); tank.castShadow = true; root.add(tank)
  const seat = box(0.3, 0.09, 0.62, MATS.interior, 0, 0.86, -0.42); root.add(seat)
  const tail = box(0.22, 0.12, 0.36, paint, 0, 0.88, -0.82); tail.rotation.x = -0.12; root.add(tail)
  const fork = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.035, 0.85, 8), MATS.chrome); fork.rotation.x = -0.38; fork.position.set(0, 0.72, 0.68); root.add(fork)
  const bar = box(0.62, 0.045, 0.045, MATS.black, 0, 1.06, 0.52); root.add(bar)
  const headMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xfff1cf, emissiveIntensity: 0.35, roughness: 0.2 })
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.12, 10, 8), headMat); head.position.set(0, 0.92, 0.82); root.add(head)
  const tailMat = new THREE.MeshStandardMaterial({ color: 0x7a0b12, emissive: 0xff1a26, emissiveIntensity: 0.5 })
  root.add(box(0.14, 0.06, 0.05, tailMat, 0, 0.9, -1.01))
  const ex = new THREE.Mesh(new THREE.CylinderGeometry(0.055, 0.065, 0.7, 8), MATS.chrome); ex.rotation.x = Math.PI / 2 - 0.12; ex.position.set(0.24, 0.45, -0.55); root.add(ex)
  // Rider
  const rider = new THREE.Group()
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.21, 0.4, 3, 8), new THREE.MeshStandardMaterial({ color: 0x1b1e24, roughness: 0.8 }))
  torso.position.set(0, 1.18, -0.22); torso.rotation.x = 0.35; rider.add(torso)
  const helmet = new THREE.Mesh(new THREE.SphereGeometry(0.2, 14, 12), paint); helmet.position.set(0, 1.62, -0.06); rider.add(helmet)
  const visor = new THREE.Mesh(new THREE.SphereGeometry(0.202, 12, 8, -0.6, 1.2, 1.1, 0.6), MATS.glass); visor.position.copy(helmet.position); rider.add(visor)
  for (const s of [-1, 1]) {
    const arm = box(0.1, 0.1, 0.62, MATS.black, s * 0.26, 1.2, 0.16); arm.rotation.x = 0.3; rider.add(arm)
    const leg = box(0.14, 0.5, 0.16, MATS.interior, s * 0.22, 0.74, -0.1); leg.rotation.x = -0.5; rider.add(leg)
  }
  rider.visible = false; rider.userData.isDriver = true; root.add(rider)
  root.userData = { vehicle, wheels, frontWheels: [frontW], headMat, tailMat, driver: rider, halfLen: 1.15, width: 0.7, wheelR, wheelbase: 1.6, type: 'moto' }
  return root
}

function buildJet(vehicle, paintColor) {
  const root = new THREE.Group()
  const paint = new THREE.MeshStandardMaterial({ color: paintColor, metalness: 0.55, roughness: 0.25, envMapIntensity: 1.2 })
  const white = mat(0xf2f0ea, { roughness: 0.3, metalness: 0.3 })
  const fus = new THREE.Mesh(new THREE.CapsuleGeometry(1.55, 15, 8, 16), white)
  fus.rotation.x = Math.PI / 2; fus.position.set(0, 3.0, 0); fus.castShadow = true; root.add(fus)
  const nose = new THREE.Mesh(new THREE.ConeGeometry(1.55, 4.2, 16), white); nose.rotation.x = Math.PI / 2; nose.position.set(0, 3.0, 11.4); root.add(nose)
  const stripe = box(0.2, 0.82, 13, paint, 0, 3.0, -0.3); stripe.position.x = 1.5; root.add(stripe)
  const stripe2 = stripe.clone(); stripe2.position.x = -1.5; root.add(stripe2)
  const stripTop = box(0.16, 0.04, 12, paint, 0, 4.56, -0.2); root.add(stripTop)
  // cockpit windows
  const cockpit = box(1.9, 0.28, 1.1, MATS.glass, 0, 4.15, 8.6); cockpit.rotation.x = 0.35; root.add(cockpit)
  // swept wings
  const wingShape = new THREE.Shape()
  wingShape.moveTo(0, 0); wingShape.lineTo(9.5, -3.6); wingShape.lineTo(9.9, -4.5); wingShape.lineTo(1.6, -2.4); wingShape.lineTo(0, -3.6); wingShape.closePath()
  const wingGeo = new THREE.ExtrudeGeometry(wingShape, { depth: 0.24, bevelEnabled: false })
  wingGeo.rotateX(-Math.PI / 2)
  const wingR = new THREE.Mesh(wingGeo, white); wingR.position.set(1.2, 2.6, 0.6); wingR.rotation.z = 0.05; root.add(wingR)
  const wingL = wingR.clone(); wingL.scale.x = -1; wingL.position.x = -1.2; root.add(wingL)
  // engines
  for (const s of [-1, 1]) {
    const eng = new THREE.Mesh(new THREE.CylinderGeometry(0.62, 0.72, 3.4, 14), MATS.chrome); eng.rotation.x = Math.PI / 2; eng.position.set(s * 2.5, 2.7, -5.0); root.add(eng)
    const noz = new THREE.Mesh(new THREE.CylinderGeometry(0.52, 0.68, 0.7, 14), MATS.black); noz.rotation.x = Math.PI / 2; noz.position.set(s * 2.5, 2.7, -6.9); root.add(noz)
  }
  // T-tail
  const finShape = new THREE.Shape(); finShape.moveTo(0, 0); finShape.lineTo(4.2, 0); finShape.lineTo(3.0, 4.8); finShape.lineTo(1.6, 4.8); finShape.closePath()
  const finGeo = new THREE.ExtrudeGeometry(finShape, { depth: 0.26, bevelEnabled: false }); finGeo.rotateY(-Math.PI / 2); finGeo.translate(0.13, 0, 0)
  const fin = new THREE.Mesh(finGeo, paint); fin.position.set(0, 3.9, -6.2); root.add(fin)
  const stab = box(7.8, 0.18, 1.25, white, 0, 8.65, -6.8); root.add(stab)
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.16, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff2b2b, emissive: 0xff2b2b, emissiveIntensity: 2 })); beacon.position.set(0, 8.9, -6.5); root.add(beacon)
  // windows row
  for (let i = 0; i < 9; i++) {
    for (const s of [-1, 1]) {
      const wm = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.34, 0.5), MATS.glass); wm.position.set(s * 1.5, 3.65, 5.2 - i * 1.0); root.add(wm)
    }
  }
  const gear = new THREE.Group()
  for (const s of [-1, 1]) { const strut = box(0.14, 1.8, 0.2, MATS.black, s * 2.2, 1.5, -0.5); gear.add(strut); const wr = new THREE.Mesh(new THREE.CylinderGeometry(0.48, 0.48, 0.3, 14), MATS.tire); wr.rotation.z = Math.PI / 2; wr.position.set(s * 2.2, 0.48, -0.5); gear.add(wr) }
  root.add(gear)
  root.userData = { vehicle, wheels: [], frontWheels: [], headMat: null, tailMat: null, driver: null, halfLen: 12, width: 14, wheelR: 0.5, wheelbase: 0, type: 'jet', bodyMaterial: paint }
  return root
}

function buildHeli(vehicle, paintColor) {
  const root = new THREE.Group()
  const paint = new THREE.MeshStandardMaterial({ color: paintColor, metalness: 0.55, roughness: 0.25, envMapIntensity: 1.2 })
  const body = new THREE.Mesh(new THREE.SphereGeometry(1.45, 16, 12), paint); body.scale.set(1, 1.15, 1.7); body.position.set(0, 2.2, 0); body.castShadow = true; root.add(body)
  const glass = new THREE.Mesh(new THREE.SphereGeometry(1.2, 14, 10, 0, TAU, 0, Math.PI * 0.62), MATS.glass); glass.scale.set(1, 1.1, 1.25); glass.position.set(0, 2.4, 1.15); root.add(glass)
  const boom = box(0.42, 0.42, 6.6, paint, 0, 2.35, -3.9); root.add(boom)
  const fin = box(0.16, 1.3, 1.3, paint, 0, 3.0, -7.0); root.add(fin)
  const tailRotor = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.4, 0.2), MATS.black); tailRotor.position.set(0.28, 3.0, -7.15); tailRotor.name = 'tailRotor'; root.add(tailRotor)
  const mast = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 0.6, 8), MATS.black); mast.position.set(0, 3.9, 0); root.add(mast)
  const rotor = new THREE.Group(); rotor.position.set(0, 4.25, 0)
  for (let i = 0; i < 4; i++) { const blade = box(0.34, 0.05, 10.5, MATS.carbon, 0, 0, 0); blade.rotation.y = i * Math.PI / 2; blade.position.set(Math.sin(i * Math.PI / 2) * 5.25, 0, Math.cos(i * Math.PI / 2) * 5.25); rotor.add(blade) }
  rotor.name = 'rotor'; root.add(rotor)
  for (const s of [-1, 1]) {
    root.add(box(0.12, 0.12, 2.6, MATS.black, s * 1.15, 0.14, 0.2))
    root.add(box(0.1, 0.85, 0.1, MATS.black, s * 1.15, 0.56, 0.8)); root.add(box(0.1, 0.85, 0.1, MATS.black, s * 1.15, 0.56, -0.6))
  }
  root.userData = { vehicle, wheels: [], frontWheels: [], headMat: null, tailMat: null, driver: null, halfLen: 6.5, width: 11, wheelR: 0.5, wheelbase: 0, type: 'heli', bodyMaterial: paint }
  return root
}

function buildYacht(vehicle, paintColor) {
  const root = new THREE.Group()
  const hull = new THREE.MeshStandardMaterial({ color: 0xf6f5f1, roughness: 0.3, metalness: 0.25, envMapIntensity: 1.2 })
  const accent = new THREE.MeshStandardMaterial({ color: paintColor, roughness: 0.35, metalness: 0.3 })
  const hullShape = new THREE.Shape(); hullShape.moveTo(-8, 0); hullShape.lineTo(10, 0); hullShape.lineTo(12.5, 1.8); hullShape.lineTo(-8.6, 1.8); hullShape.closePath()
  const hullGeo = new THREE.ExtrudeGeometry(hullShape, { depth: 4.4, bevelEnabled: true, bevelSize: 0.3, bevelThickness: 0.4, bevelSegments: 2 }); hullGeo.rotateY(-Math.PI / 2); hullGeo.translate(2.2, 0, 0)
  const h = new THREE.Mesh(hullGeo, hull); h.position.y = 0.5; h.castShadow = true; root.add(h)
  const stripe = box(4.42, 0.28, 20.4, accent, 0, 1.45, 2.2); root.add(stripe)
  const deck = box(4.0, 0.16, 18.5, mat(0xc79b63, { roughness: 0.65 }), 0, 2.38, 2.0); root.add(deck)
  const cabin = box(3.3, 1.9, 8.4, hull, 0, 3.4, 1.2); root.add(cabin)
  const glassBand = box(3.34, 0.85, 8.1, MATS.glass, 0, 3.55, 1.2); root.add(glassBand)
  const upper = box(2.8, 1.45, 5.2, hull, 0, 5.05, 0.4); root.add(upper)
  const upperGlass = box(2.84, 0.68, 5.0, MATS.glass, 0, 5.15, 0.4); root.add(upperGlass)
  const fly = box(3.6, 0.16, 3.8, hull, 0, 5.85, -0.6); root.add(fly)
  const arch = box(0.22, 2.0, 0.25, MATS.chrome, 0, 6.6, -1.9); root.add(arch)
  const radar = new THREE.Mesh(new THREE.SphereGeometry(0.5, 12, 8), hull); radar.position.set(0, 7.75, -1.9); root.add(radar)
  for (const s of [-1, 1]) root.add(box(0.1, 0.9, 0.1, MATS.chrome, s * 1.3, 6.25, -1.9))
  for (const s of [-1, 1]) { const rail = box(0.07, 0.07, 12, MATS.chrome, s * 2.0, 3.0, 5.5); root.add(rail); for (let i = 0; i < 7; i++) root.add(box(0.05, 0.55, 0.05, MATS.chrome, s * 2.0, 2.72, 0 + i * 1.8)) }
  root.userData = { vehicle, wheels: [], frontWheels: [], headMat: null, tailMat: null, driver: null, halfLen: 12, width: 4.6, wheelR: 0.5, wheelbase: 0, type: 'yacht', bodyMaterial: accent }
  return root
}

export function buildVehicleModel(vehicle, color = null, opts = {}) {
  const paintColor = color || vehicle.color || '#d9dde3'
  let root
  if (vehicle.body === 'moto') root = buildMotorcycle(vehicle, paintColor, !!opts.simple)
  else if (vehicle.body === 'jet') root = buildJet(vehicle, paintColor)
  else if (vehicle.body === 'heli') root = buildHeli(vehicle, paintColor)
  else if (vehicle.body === 'yacht') root = buildYacht(vehicle, paintColor)
  else root = buildWheelCar(vehicle, paintColor, !!opts.simple)
  root.userData.paintColor = paintColor
  root.traverse(o => { if (o.isMesh && o.geometry && ['car', 'moto'].includes(root.userData.type)) { /* casts set per part */ } })
  return root
}

export function setVehiclePaint(root, color) {
  if (root.userData.bodyMaterial) root.userData.bodyMaterial.color.set(color)
  // reskin rider helmet
  if (root.userData.type === 'moto' && root.userData.driver) {
    root.userData.driver.children.forEach(c => { if (c.material && c.material === root.userData.driver.children[0]?.material) return })
  }
  root.userData.paintColor = color
}

export function setVehicleLights(root, headOn, brakeOn = false) {
  const { headMat, tailMat } = root.userData
  if (headMat) headMat.emissiveIntensity = headOn ? 3.2 : 0.3
  if (tailMat) tailMat.emissiveIntensity = brakeOn ? 2.8 : (headOn ? 1.1 : 0.45)
}

// ---------------------------------------------------------------------------
// Characters
// ---------------------------------------------------------------------------
export function buildCharacter(spec, opts = {}) {
  const s = opts.scale || 1
  const outfit = opts.outfit || { top: spec.color, bottom: '#2a3550', shoes: '#f2f0eb', accent: '#e2b45a' }
  const root = new THREE.Group()
  const skinMat = new THREE.MeshStandardMaterial({ color: spec.skin || '#e6b58c', roughness: 0.72 })
  const hairMat = new THREE.MeshStandardMaterial({ color: spec.hair || '#2d211b', roughness: 0.85 })
  const topMat = new THREE.MeshStandardMaterial({ color: outfit.top, roughness: 0.8 })
  const bottomMat = new THREE.MeshStandardMaterial({ color: outfit.bottom, roughness: 0.82 })
  const shoeMat = new THREE.MeshStandardMaterial({ color: outfit.shoes, roughness: 0.6 })
  const accentMat = new THREE.MeshStandardMaterial({ color: outfit.accent, roughness: 0.5, metalness: 0.2 })

  const rig = new THREE.Group()
  rig.scale.setScalar(s)
  root.add(rig)

  // torso
  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.25, 0.46, 4, 10), topMat)
  torso.position.y = 1.28; torso.scale.set(1.12, 1, 0.72); torso.castShadow = true
  rig.add(torso)
  // hem / belt
  const belt = new THREE.Mesh(new THREE.CylinderGeometry(0.255, 0.26, 0.09, 12), accentMat); belt.position.y = 0.98; belt.scale.z = 0.74; rig.add(belt)
  // chest accent
  if (opts.accent !== false) {
    const logo = new THREE.Mesh(new THREE.BoxGeometry(0.16, 0.3, 0.03), accentMat); logo.position.set(0.13, 1.42, 0.185); rig.add(logo)
  }
  // neck + head
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.085, 0.1, 0.14, 8), skinMat); neck.position.y = 1.67; rig.add(neck)
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.205, 18, 14), skinMat); head.position.y = 1.87; head.scale.set(0.95, 1.08, 0.96); head.castShadow = true; rig.add(head)
  // hair cap + back
  const hairCap = new THREE.Mesh(new THREE.SphereGeometry(0.218, 18, 12, 0, TAU, 0, Math.PI * 0.56), hairMat); hairCap.position.set(0, 1.895, -0.012); hairCap.scale.set(1, 1.05, 1.02); rig.add(hairCap)
  const hairBack = new THREE.Mesh(new THREE.SphereGeometry(0.208, 14, 10), hairMat); hairBack.position.set(0, 1.84, -0.065); hairBack.scale.set(1.01, 0.95, 0.86); rig.add(hairBack)
  if (opts.longHair) {
    const hb = new THREE.Mesh(new THREE.CapsuleGeometry(0.14, 0.36, 3, 8), hairMat); hb.position.set(0, 1.62, -0.13); hb.scale.set(1.45, 1, 0.55); rig.add(hb)
  }
  // face
  for (const sx of [-1, 1]) {
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.024, 8, 6), new THREE.MeshStandardMaterial({ color: 0x1d1714, roughness: 0.3 })); eye.position.set(sx * 0.075, 1.895, 0.185); rig.add(eye)
    const brow = new THREE.Mesh(new THREE.BoxGeometry(0.065, 0.014, 0.02), hairMat); brow.position.set(sx * 0.075, 1.94, 0.185); brow.rotation.z = -sx * 0.1; rig.add(brow)
    const ear = new THREE.Mesh(new THREE.SphereGeometry(0.035, 6, 6), skinMat); ear.position.set(sx * 0.195, 1.875, 0); ear.scale.set(0.5, 1, 0.7); rig.add(ear)
  }
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.027, 6, 6), skinMat); nose.position.set(0, 1.845, 0.2); nose.scale.set(0.8, 1.1, 1.2); rig.add(nose)
  const mouth = new THREE.Mesh(new THREE.BoxGeometry(0.08, 0.017, 0.02), new THREE.MeshStandardMaterial({ color: 0x9c5c52, roughness: 0.6 })); mouth.position.set(0, 1.79, 0.19); rig.add(mouth)
  // optional accessories
  if (opts.sunglasses) {
    const gm = new THREE.MeshStandardMaterial({ color: 0x0c0d10, roughness: 0.15, metalness: 0.6 })
    for (const sx of [-1, 1]) { const lens = new THREE.Mesh(new THREE.BoxGeometry(0.105, 0.06, 0.03), gm); lens.position.set(sx * 0.075, 1.9, 0.2); rig.add(lens) }
    const bridge = new THREE.Mesh(new THREE.BoxGeometry(0.05, 0.016, 0.025), gm); bridge.position.set(0, 1.905, 0.2); rig.add(bridge)
  }
  if (opts.cap) {
    const capMat = new THREE.MeshStandardMaterial({ color: outfit.accent, roughness: 0.7 })
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.222, 16, 8, 0, TAU, 0, Math.PI * 0.48), capMat); cap.position.set(0, 1.92, 0); rig.add(cap)
    const brim = new THREE.Mesh(new THREE.BoxGeometry(0.25, 0.03, 0.18), capMat); brim.position.set(0, 1.93, 0.22); rig.add(brim)
  }
  if (opts.glasses) {
    const fm = new THREE.MeshStandardMaterial({ color: 0x20232a, roughness: 0.3, metalness: 0.5 })
    for (const sx of [-1, 1]) { const r = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.011, 5, 12), fm); r.position.set(sx * 0.075, 1.9, 0.2); rig.add(r) }
  }

  // arms
  const arms = {}
  for (const side of ['left', 'right']) {
    const sx = side === 'left' ? -1 : 1
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.34, 1.5, 0)
    const sleeve = new THREE.Mesh(new THREE.CapsuleGeometry(0.09, 0.46, 3, 8), topMat); sleeve.position.y = -0.29; sleeve.castShadow = true; pivot.add(sleeve)
    const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.094, 0.094, 0.07, 8), accentMat); cuff.position.y = -0.52; pivot.add(cuff)
    const hand = new THREE.Mesh(new THREE.SphereGeometry(0.085, 8, 8), skinMat); hand.position.y = -0.61; pivot.add(hand)
    pivot.rotation.z = sx * 0.07
    rig.add(pivot); arms[side] = pivot
  }
  // legs
  const legs = {}
  for (const side of ['left', 'right']) {
    const sx = side === 'left' ? -1 : 1
    const pivot = new THREE.Group(); pivot.position.set(sx * 0.145, 0.94, 0)
    const thigh = new THREE.Mesh(new THREE.CapsuleGeometry(0.115, 0.5, 3, 8), bottomMat); thigh.position.y = -0.31; thigh.castShadow = true; pivot.add(thigh)
    const shin = new THREE.Mesh(new THREE.CapsuleGeometry(0.1, 0.32, 3, 8), bottomMat); shin.position.y = -0.69; pivot.add(shin)
    const shoe = new THREE.Mesh(new THREE.BoxGeometry(0.19, 0.12, 0.32), shoeMat); shoe.position.set(0, -0.885, 0.07); shoe.castShadow = true; pivot.add(shoe)
    const sole = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.035, 0.34), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.7 })); sole.position.set(0, -0.94, 0.07); pivot.add(sole)
    rig.add(pivot); legs[side] = pivot
  }
  root.userData = { rig, torso, head, arms, legs, phase: Math.random() * 6, scale: s, baseHeadY: 1.87 * s }
  return root
}

export function animateCharacter(root, speed, dt, time, mode = 'walk') {
  const u = root.userData
  if (!u || !u.legs) return
  const moving = Math.abs(speed) > 0.15
  u.phase += dt * (moving ? (speed > 5 ? 11 : 8) : 1.6)
  const amp = moving ? Math.min(0.85, (speed > 5 ? 0.8 : 0.55)) : 0.04
  const t = u.phase
  if (mode === 'sit') {
    u.legs.left.rotation.x = -1.25; u.legs.right.rotation.x = -1.25
    u.arms.left.rotation.x = -0.6; u.arms.right.rotation.x = -0.6
    u.rig.position.y = -0.28
    return
  }
  u.rig.position.y = moving ? Math.abs(Math.sin(t)) * 0.045 : Math.sin(time * 1.8) * 0.012
  u.legs.left.rotation.x = moving ? Math.sin(t) * amp : 0
  u.legs.right.rotation.x = moving ? -Math.sin(t) * amp : 0
  u.arms.left.rotation.x = moving ? -Math.sin(t) * amp * 0.8 : Math.sin(time * 1.5) * 0.04
  u.arms.right.rotation.x = moving ? Math.sin(t) * amp * 0.8 : -Math.sin(time * 1.5) * 0.04
  u.arms.left.rotation.z = -0.07
  u.arms.right.rotation.z = 0.07
  u.torso.rotation.x = moving ? 0.07 * Math.min(1, speed / 6) : 0
  u.torso.rotation.y = moving ? Math.sin(t) * 0.06 : 0
  u.head.rotation.y = moving ? Math.sin(t * 0.5) * 0.05 : Math.sin(time * 0.7) * 0.16
}

export function buildPet(spec) {
  const root = new THREE.Group()
  const isDog = spec.pet === 'dog'
  const fur = new THREE.MeshStandardMaterial({ color: spec.color || '#d9a05b', roughness: 0.92 })
  const dark = new THREE.MeshStandardMaterial({ color: isDog ? '#7d5a39' : '#5f6673', roughness: 0.9 })
  const body = new THREE.Mesh(new THREE.CapsuleGeometry(isDog ? 0.24 : 0.19, isDog ? 0.55 : 0.42, 4, 10), fur)
  body.rotation.z = Math.PI / 2; body.position.y = isDog ? 0.56 : 0.4; root.add(body)
  const head = new THREE.Mesh(new THREE.SphereGeometry(isDog ? 0.24 : 0.2, 14, 12), fur)
  head.position.set(isDog ? 0.48 : 0.36, isDog ? 0.78 : 0.58, 0); root.add(head)
  const snout = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.13, 0.17), dark)
  snout.position.set(isDog ? 0.67 : 0.53, isDog ? 0.72 : 0.54, 0); root.add(snout)
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.045, 8, 6), mat(0x151515)); nose.position.set(isDog ? 0.77 : 0.62, isDog ? 0.75 : 0.57, 0); root.add(nose)
  for (const s of [-1, 1]) {
    const ear = new THREE.Mesh(isDog ? new THREE.SphereGeometry(0.11, 8, 8) : new THREE.ConeGeometry(0.11, 0.22, 4), isDog ? dark : fur)
    ear.position.set(isDog ? 0.42 : 0.33, isDog ? 0.92 : 0.84, s * 0.14); if (isDog) ear.scale.set(0.8, 1.2, 0.6); else ear.rotation.z = s * -0.25
    root.add(ear)
    const eye = new THREE.Mesh(new THREE.SphereGeometry(0.032, 6, 6), mat(0x111111)); eye.position.set(isDog ? 0.64 : 0.5, isDog ? 0.85 : 0.64, s * 0.105); root.add(eye)
  }
  // tail
  const tail = new THREE.Mesh(new THREE.CapsuleGeometry(0.055, isDog ? 0.38 : 0.5, 3, 6), isDog ? fur : dark)
  tail.position.set(isDog ? -0.52 : -0.4, isDog ? 0.78 : 0.62, 0); tail.rotation.z = isDog ? 0.85 : 1.35; tail.rotation.x = 0; root.add(tail)
  root.userData.tail = tail
  // legs
  const legPositions = isDog ? [[0.3, 0.2], [0.3, -0.2], [-0.3, 0.2], [-0.3, -0.2]] : [[0.2, 0.13], [0.2, -0.13], [-0.2, 0.13], [-0.2, -0.13]]
  root.userData.legs = []
  const legLen = isDog ? 0.42 : 0.3
  for (const [lx, lz] of legPositions) {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.065, 0.055, legLen, 8), fur)
    leg.position.set(lx, legLen / 2, lz); root.add(leg); root.userData.legs.push(leg)
  }
  if (isDog) { const collar = new THREE.Mesh(new THREE.TorusGeometry(0.19, 0.035, 6, 14), mat(0xd43a3a)); collar.position.set(0.31, 0.72, 0); collar.rotation.y = Math.PI / 2; root.add(collar) }
  root.scale.setScalar(optsScale(spec))
  return root
}
function optsScale(spec) { return spec.name === 'Baby K' ? 0.55 : spec.age && spec.age < 14 ? 0.76 : 1 }

export function disposeObject(obj) {
  obj.traverse(o => {
    if (o.isMesh) {
      if (o.geometry && !Object.values(GEO_CACHE).includes(o.geometry) && o.geometry.userData?.shared !== true) {
        // Only dispose unique geometry (not shared cached ones from other helpers)
        if (!['SphereGeometry', 'CapsuleGeometry', 'TorusGeometry'].includes(o.geometry.type) || o.userData.disposable) o.geometry.dispose?.()
      }
    }
  })
}

// Create a small SVG thumbnail for UI cards
export function vehicleSVG(vehicle, color) {
  const c = color || vehicle.color || '#c9ced6'
  const body = vehicle.body
  let shape = ''
  if (body === 'moto') {
    shape = `<circle cx="22" cy="46" r="11" fill="#111"/><circle cx="78" cy="46" r="11" fill="#111"/><path d="M26 42 L48 28 L72 40 L58 46 Z" fill="${c}"/><path d="M42 30 L60 24 L66 30 L52 34 Z" fill="#1b1e23"/>`
  } else if (body === 'jet') {
    shape = `<path d="M8 42 L26 34 L72 34 L92 40 L68 46 L28 46 Z" fill="${c}"/><path d="M42 36 L58 20 L64 22 L54 36 Z" fill="#e9edf2"/><path d="M46 44 L58 56 L64 52 L56 42 Z" fill="#e9edf2"/>`
  } else if (body === 'yacht') {
    shape = `<path d="M8 48 L92 48 L82 58 L20 58 Z" fill="#f3f4f6"/><rect x="32" y="36" width="38" height="12" rx="3" fill="${c}"/><rect x="42" y="26" width="20" height="10" rx="2" fill="#f3f4f6"/><rect x="38" y="39" width="26" height="4" fill="#7fd0ea"/>`
  } else if (body === 'truck') {
    shape = `<path d="M6 50 L6 30 L30 30 L42 16 L64 16 L64 50 Z" fill="${c}"/><path d="M44 20 L60 20 L60 30 L40 30 Z" fill="#9fd3ea"/><rect x="60" y="32" width="30" height="18" fill="${c}"/><circle cx="26" cy="52" r="10" fill="#111"/><circle cx="76" cy="52" r="10" fill="#111"/>`
  } else if (body === 'suv') {
    shape = `<path d="M8 52 L8 36 L20 34 L32 18 L70 18 L84 34 L94 38 L94 52 Z" fill="${c}"/><path d="M35 22 L54 22 L54 34 L27 34 Z" fill="#9fd3ea"/><path d="M58 22 L68 22 L80 34 L58 34 Z" fill="#9fd3ea"/><circle cx="26" cy="52" r="11" fill="#111"/><circle cx="76" cy="52" r="11" fill="#111"/>`
  } else if (body === 'family' || body === 'luxury') {
    shape = `<path d="M6 52 L6 38 L18 34 L33 18 L63 18 L78 34 L94 38 L94 52 Z" fill="${c}"/><path d="M36 22 L48 22 L48 34 L28 34 Z" fill="#9fd3ea"/><path d="M52 22 L62 22 L74 34 L52 34 Z" fill="#9fd3ea"/><circle cx="25" cy="52" r="10" fill="#111"/><circle cx="77" cy="52" r="10" fill="#111"/>`
  } else {
    const low = body === 'classic' ? 38 : 42
    shape = `<path d="M4 54 L8 42 L24 38 L42 24 L66 24 L82 38 L96 42 L96 54 Z" fill="${c}"/><path d="M46 27 L62 27 L76 39 L34 39 Z" fill="#9fd3ea"/><circle cx="24" cy="53" r="11" fill="#111"/><circle cx="78" cy="53" r="11" fill="#111"/><rect x="4" y="47" width="14" height="4" rx="2" fill="#fff4cc"/>`
  }
  return `<svg viewBox="0 0 100 68" class="vehicle-svg" aria-hidden="true"><defs><linearGradient id="g${vehicle.id}" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="#ffffff" stop-opacity=".22"/><stop offset="1" stop-color="#000" stop-opacity="0"/></linearGradient></defs>${shape}<rect width="100" height="68" fill="url(#g${vehicle.id})"/></svg>`
}
