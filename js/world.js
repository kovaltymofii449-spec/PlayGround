// ---------------------------------------------------------------------------
// KOVAL CITY — world builder: sky, ocean, city, mansion, outskirts, traffic
// ---------------------------------------------------------------------------
import * as THREE from '../vendor/three.module.min.js'
import { buildVehicleModel } from './models.js'
import { VEHICLE_BY_ID } from './data.js'

const TAU = Math.PI * 2
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))
const lerp = (a, b, t) => a + (b - a) * t

function rng(seed) {
  let a = seed >>> 0
  return () => {
    a |= 0; a = (a + 0x6D2B79F5) | 0
    let t = Math.imul(a ^ (a >>> 15), 1 | a)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}
const pick = (arr, r) => arr[Math.floor(r() * arr.length) % arr.length]

function canvasTexture(w, h, draw, repeat = true) {
  const c = document.createElement('canvas'); c.width = w; c.height = h
  const ctx = c.getContext('2d'); draw(ctx, w, h)
  const t = new THREE.CanvasTexture(c)
  t.colorSpace = THREE.SRGBColorSpace
  t.anisotropy = 4
  if (repeat) { t.wrapS = THREE.RepeatWrapping; t.wrapT = THREE.RepeatWrapping }
  return t
}

// --- Facade textures (albedo + emissive window mask) ------------------------
function makeFacadePair(style) {
  const S = 512, C = 8, cell = S / C
  const map = document.createElement('canvas'); map.width = map.height = S
  const em = document.createElement('canvas'); em.width = em.height = S
  const g = map.getContext('2d'), e = em.getContext('2d')
  const r = rng(style.length * 97 + style.charCodeAt(0) * 13)
  e.fillStyle = '#000'; e.fillRect(0, 0, S, S)

  const litWindow = (x, y, w, h, warm = true) => {
    const grad = e.createLinearGradient(x, y, x, y + h)
    if (warm) { grad.addColorStop(0, 'rgba(255,226,170,0.96)'); grad.addColorStop(0.6, 'rgba(255,184,96,0.82)'); grad.addColorStop(1, 'rgba(255,154,74,0.66)') }
    else { grad.addColorStop(0, 'rgba(210,235,255,0.92)'); grad.addColorStop(1, 'rgba(130,190,240,0.7)') }
    e.fillStyle = grad; e.fillRect(x, y, w, h)
    e.fillStyle = 'rgba(20,16,12,0.35)'; e.fillRect(x, y + h * (0.55 + r() * 0.2), w, h * 0.12)
  }

  if (style === 'glass') {
    g.fillStyle = '#0c2033'; g.fillRect(0, 0, S, S)
    for (let i = 0; i < C; i++) for (let j = 0; j < C; j++) {
      const x = i * cell, y = j * cell, hue = 202 + r() * 16, light = 24 + r() * 16 + (j < 2 ? 7 : 0)
      const grad = g.createLinearGradient(x, y, x + cell, y + cell)
      grad.addColorStop(0, `hsl(${hue},${44 + r() * 16}%,${light + 12}%)`)
      grad.addColorStop(0.55, `hsl(${hue},52%,${light}%)`)
      grad.addColorStop(1, `hsl(${hue + 8},46%,${light - 7}%)`)
      g.fillStyle = grad; g.fillRect(x + 3, y + 3, cell - 6, cell - 7)
      g.fillStyle = 'rgba(255,255,255,0.08)'; g.fillRect(x + 6, y + 6, cell * 0.32, 3)
      if (r() < 0.3) { g.fillStyle = 'rgba(255,255,255,0.09)'; g.beginPath(); g.moveTo(x + 8, y + cell - 8); g.lineTo(x + cell * 0.5, y + 6); g.lineTo(x + cell * 0.68, y + 6); g.lineTo(x + 24, y + cell - 8); g.fill() }
      // mullions
      g.fillStyle = '#10202e'; g.fillRect(x, y, cell, 4); g.fillRect(x, y, 3, cell); g.fillRect(x + cell - 3, y, 3, cell)
      g.fillStyle = 'rgba(190,220,240,0.22)'; g.fillRect(x + 3, y + 3, cell - 6, 1.5)
      if (r() < 0.34) litWindow(x + 4, y + 5, cell - 8, cell - 11, r() < 0.8)
    }
  } else if (style === 'dark') {
    g.fillStyle = '#20262f'; g.fillRect(0, 0, S, S)
    const grd = g.createLinearGradient(0, 0, 0, S); grd.addColorStop(0, '#2c3440'); grd.addColorStop(1, '#1a2028'); g.fillStyle = grd; g.fillRect(0, 0, S, S)
    for (let j = 0; j < C; j++) {
      const y = j * cell
      g.fillStyle = '#11161d'; g.fillRect(0, y + 40, S, 6)
      for (let i = 0; i < C; i++) {
        const x = i * cell
        const wg = g.createLinearGradient(x, y + 10, x, y + 40)
        wg.addColorStop(0, `hsl(${200 + r() * 14},34%,${38 + r() * 12}%)`); wg.addColorStop(1, `hsl(${208 + r() * 10},38%,${19 + r() * 8}%)`)
        g.fillStyle = wg; g.fillRect(x + 5, y + 10, cell - 10, 30)
        g.fillStyle = 'rgba(255,255,255,0.1)'; g.fillRect(x + 5, y + 10, cell - 10, 2)
        g.fillStyle = '#3b4552'; g.fillRect(x, y + 9, 3, 32)
        if (r() < 0.32) litWindow(x + 6, y + 12, cell - 12, 26, r() < 0.75)
      }
      g.fillStyle = 'rgba(255,255,255,0.035)'; g.fillRect(0, y, S, 2)
    }
  } else if (style === 'stone') {
    g.fillStyle = '#d6c9b5'; g.fillRect(0, 0, S, S)
    for (let i = 0; i < 2600; i++) { g.fillStyle = `rgba(${r() < 0.5 ? '255,255,255' : '40,30,20'},${0.025 + r() * 0.04})`; g.fillRect(r() * S, r() * S, 2 + r() * 3, 2 + r() * 3) }
    for (let j = 0; j < C; j++) {
      const y = j * cell
      g.fillStyle = 'rgba(90,70,50,0.18)'; g.fillRect(0, y + 56, S, 5)
      for (let i = 0; i < C; i++) {
        const x = i * cell
        g.fillStyle = '#b8a88f'; g.fillRect(x + 13, y + 11, cell - 22, 36)
        const wg = g.createLinearGradient(x, y + 14, x, y + 46); wg.addColorStop(0, `hsl(${204 + r() * 14},30%,${34 + r() * 12}%)`); wg.addColorStop(1, `hsl(${210},36%,${16 + r() * 8}%)`)
        g.fillStyle = wg; g.fillRect(x + 15, y + 13, cell - 26, 32)
        g.fillStyle = '#efe8dc'; g.fillRect(x + cell / 2 - 1.5, y + 13, 3, 32); g.fillRect(x + 15, y + 28, cell - 26, 2)
        g.fillStyle = 'rgba(255,255,255,0.16)'; g.fillRect(x + 15, y + 13, cell - 26, 2)
        if (j % 2 === 1) { g.fillStyle = '#efe8dc'; g.fillRect(x + 5, y + 47, cell - 10, 4); g.fillStyle = 'rgba(40,30,20,0.22)'; g.fillRect(x + 5, y + 51, cell - 10, 4) }
        g.fillStyle = 'rgba(70,55,40,0.3)'; g.fillRect(x + 9, y + 47, cell - 18, 1.5)
        if (r() < 0.3) litWindow(x + 16, y + 15, cell - 28, 28, r() < 0.82)
      }
    }
  } else if (style === 'white') {
    g.fillStyle = '#e7e2d9'; g.fillRect(0, 0, S, S)
    for (let j = 0; j < C; j++) {
      const y = j * cell
      g.fillStyle = '#f2eee7'; g.fillRect(0, y, S, 32)
      g.fillStyle = 'rgba(70,60,50,0.18)'; g.fillRect(0, y + 32, S, 3)
      for (let i = 0; i < C; i++) {
        const x = i * cell
        const wg = g.createLinearGradient(x, y + 36, x, y + 60); wg.addColorStop(0, `hsl(${198 + r() * 14},38%,${40 + r() * 10}%)`); wg.addColorStop(1, `hsl(${206},42%,${22 + r() * 8}%)`)
        g.fillStyle = wg; g.fillRect(x + 5, y + 36, cell - 8, 24)
        g.fillStyle = '#f2eee7'; g.fillRect(x, y + 34, 5, 28)
        if (r() < 0.3) litWindow(x + 7, y + 37, cell - 12, 22, r() < 0.8)
      }
    }
  } else { // brick
    g.fillStyle = '#995c47'; g.fillRect(0, 0, S, S)
    for (let y = 0; y < S; y += 8) { g.fillStyle = `rgba(30,12,8,${0.12 + r() * 0.06})`; g.fillRect(0, y, S, 1.5); for (let x = (y / 8 % 2) * 12; x < S; x += 24) { g.fillStyle = 'rgba(0,0,0,0.08)'; g.fillRect(x, y, 1.2, 8) } if (r() < 0.3) { g.fillStyle = 'rgba(255,210,180,0.05)'; g.fillRect(0, y, S, 8) } }
    for (let j = 0; j < C; j++) {
      const y = j * cell
      g.fillStyle = '#e7d9c5'; g.fillRect(0, y + 50, S, 7); g.fillStyle = 'rgba(30,15,10,0.25)'; g.fillRect(0, y + 57, S, 4)
      for (let i = 0; i < C; i++) {
        const x = i * cell
        g.fillStyle = '#eadfce'; g.fillRect(x + 11, y + 12, cell - 22, 38)
        const wg = g.createLinearGradient(x, y + 15, x, y + 47); wg.addColorStop(0, `hsl(${205 + r() * 10},26%,${34 + r() * 10}%)`); wg.addColorStop(1, `hsl(${212},34%,${17 + r() * 8}%)`)
        g.fillStyle = wg; g.fillRect(x + 14, y + 15, cell - 28, 32)
        g.fillStyle = '#eadfce'; g.fillRect(x + cell / 2 - 2, y + 15, 4, 32); g.fillRect(x + 14, y + 30, cell - 28, 2.5)
        if (r() < 0.34) litWindow(x + 15, y + 17, cell - 30, 28, r() < 0.85)
      }
    }
  }
  const mapTex = new THREE.CanvasTexture(map); mapTex.colorSpace = THREE.SRGBColorSpace; mapTex.wrapS = mapTex.wrapT = THREE.RepeatWrapping; mapTex.anisotropy = 4
  const emTex = new THREE.CanvasTexture(em); emTex.colorSpace = THREE.SRGBColorSpace; emTex.wrapS = emTex.wrapT = THREE.RepeatWrapping
  return { map: mapTex, emissive: emTex }
}

const STYLE_INFO = {
  glass: { tileW: 3.1, tileH: 3.6, rough: 0.18, metal: 0.55, color: 0xffffff },
  dark: { tileW: 3.3, tileH: 3.5, rough: 0.32, metal: 0.45, color: 0xffffff },
  stone: { tileW: 3.6, tileH: 3.4, rough: 0.78, metal: 0.05, color: 0xffffff },
  white: { tileW: 3.5, tileH: 3.5, rough: 0.65, metal: 0.08, color: 0xffffff },
  brick: { tileW: 3.5, tileH: 3.3, rough: 0.85, metal: 0.03, color: 0xffffff },
}

// Ground / surface textures
function noiseTexture(base, specks, count, size = 256) {
  return canvasTexture(size, size, (g, w, h) => {
    g.fillStyle = base; g.fillRect(0, 0, w, h)
    const r = rng(count + w)
    for (let i = 0; i < count; i++) {
      g.fillStyle = specks[Math.floor(r() * specks.length)]
      const s = 1 + r() * 2.4
      g.fillRect(r() * w, r() * h, s, s)
    }
  })
}

export class World {
  constructor(canvas) {
    this.canvas = canvas
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', alpha: false, stencil: false })
    this.renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 1.5))
    this.renderer.setSize(window.innerWidth, window.innerHeight, false)
    this.renderer.shadowMap.enabled = true
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap
    this.renderer.outputColorSpace = THREE.SRGBColorSpace
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping
    this.renderer.toneMappingExposure = 1.02

    this.scene = new THREE.Scene()
    this.scene.fog = new THREE.FogExp2(0xc9d9e6, 0.0005)
    this.camera = new THREE.PerspectiveCamera(56, window.innerWidth / window.innerHeight, 0.25, 2600)
    this.camera.position.set(-320, 14, 240)

    this.colliders = []
    this.nightMats = []
    this.poiGlows = []
    this.trees = []
    this.palms = []
    this.landmarks = []
    this.upgradeObjs = {}
    this.timeAnim = 0
    this.tmp = new THREE.Vector3()
    this.ray = new THREE.Vector2()

    // deterministic random
    this.rand = rng(20260616)
    this.buildTextures()
    this.buildEnvMap()
    this.buildSky()
    this.buildLights()
    this.buildWaterAndLand()
    this.buildRoads()
    this.buildCity()
    this.buildMansion()
    this.buildOutskirts()
    this.buildNature()
    this.buildStreetLights()
    this.buildClouds()
    this.buildRain()
    this.buildBeacon()
    this.buildTraffic()
    this.buildPedestrians()
  }

  // -------------------------------------------------------------------------
  buildTextures() {
    this.facades = {}
    for (const style of Object.keys(STYLE_INFO)) {
      const pair = makeFacadePair(style)
      this.facades[style] = {
        mapCanvas: pair.map.image, emCanvas: pair.emissive.image,
        baseMap: pair.map, baseEm: pair.emissive,
      }
    }
    this.tex = {
      asphalt: noiseTexture('#25282e', ['rgba(255,255,255,0.055)', 'rgba(0,0,0,0.25)', 'rgba(120,130,140,0.08)'], 1400),
      sidewalk: noiseTexture('#b5b2aa', ['rgba(70,65,58,0.12)', 'rgba(255,255,255,0.15)', 'rgba(60,60,60,0.08)'], 900),
      grass: noiseTexture('#5d7a48', ['rgba(255,240,170,0.10)', 'rgba(20,45,20,0.25)', 'rgba(120,160,90,0.22)'], 2600),
      sand: noiseTexture('#dfc99c', ['rgba(255,250,230,0.28)', 'rgba(130,100,60,0.16)', 'rgba(180,150,100,0.2)'], 1800),
      stone: noiseTexture('#d9d1c2', ['rgba(255,255,255,0.4)', 'rgba(110,95,70,0.18)', 'rgba(80,70,55,0.12)'], 1000),
      wood: noiseTexture('#b98a55', ['rgba(70,40,15,0.2)', 'rgba(255,230,190,0.2)'], 900),
      cloud: canvasTexture(256, 128, (g, w, h) => {
        const r = rng(77)
        for (let i = 0; i < 14; i++) {
          const x = 40 + r() * (w - 80), y = h * 0.58 + (r() - 0.5) * 26, rad = 24 + r() * 34
          const gr = g.createRadialGradient(x, y, 2, x, y, rad)
          gr.addColorStop(0, 'rgba(255,255,255,0.85)'); gr.addColorStop(0.55, 'rgba(255,255,255,0.32)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
          g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2)
        }
      }, false),
      beam: canvasTexture(64, 256, (g, w, h) => {
        const gr = g.createLinearGradient(0, 0, 0, h)
        gr.addColorStop(0, 'rgba(255,255,255,0)'); gr.addColorStop(0.45, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.9, 'rgba(255,255,255,1)'); gr.addColorStop(1, 'rgba(255,255,255,0.7)')
        g.fillStyle = gr; g.fillRect(0, 0, w, h)
        const side = g.createLinearGradient(0, 0, w, 0)
        side.addColorStop(0, 'rgba(0,0,0,1)'); side.addColorStop(0.3, 'rgba(0,0,0,0)'); side.addColorStop(0.7, 'rgba(0,0,0,0)'); side.addColorStop(1, 'rgba(0,0,0,1)')
        g.globalCompositeOperation = 'destination-out'; g.fillStyle = side; g.fillRect(0, 0, w, h)
      }, false),
      glow: canvasTexture(128, 128, (g, w, h) => {
        const gr = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, w / 2)
        gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.25, 'rgba(255,255,255,0.55)'); gr.addColorStop(0.6, 'rgba(255,255,255,0.12)'); gr.addColorStop(1, 'rgba(255,255,255,0)')
        g.fillStyle = gr; g.fillRect(0, 0, w, h)
      }, false),
      ring: canvasTexture(128, 128, (g, w, h) => {
        g.strokeStyle = 'rgba(255,255,255,0.95)'; g.lineWidth = 7; g.beginPath(); g.arc(w / 2, h / 2, 48, 0, TAU); g.stroke()
        g.strokeStyle = 'rgba(255,255,255,0.35)'; g.lineWidth = 2; g.beginPath(); g.arc(w / 2, h / 2, 57, 0, TAU); g.stroke()
      }, false),
    }
    for (const t of [this.tex.asphalt, this.tex.sidewalk, this.tex.grass, this.tex.sand, this.tex.stone, this.tex.wood]) t.repeat.set(6, 6)
  }

  signTexture(text, opts = {}) {
    const { fg = '#ffffff', bg = 'rgba(8,16,26,0.86)', accent = '#f4c45c', sub = '', width = 1024, height = 256, size = 110, border = true, font = '800' } = opts
    return canvasTexture(width, height, (g, w, h) => {
      g.clearRect(0, 0, w, h)
      if (bg !== 'transparent') {
        g.fillStyle = bg
        const r = 28
        g.beginPath(); g.roundRect(8, 8, w - 16, h - 16, r); g.fill()
        if (border) { g.strokeStyle = accent; g.lineWidth = 5; g.beginPath(); g.roundRect(16, 16, w - 32, h - 32, r - 8); g.stroke() }
      }
      g.textAlign = 'center'; g.textBaseline = 'middle'
      let fs = size
      g.font = `${font} ${fs}px Manrope, "DM Sans", Arial, sans-serif`
      while (g.measureText(text).width > w * 0.86 && fs > 24) { fs -= 4; g.font = `${font} ${fs}px Manrope, "DM Sans", Arial, sans-serif` }
      const cy = sub ? h * 0.44 : h * 0.52
      g.shadowColor = accent; g.shadowBlur = 18
      g.fillStyle = fg; g.fillText(text, w / 2, cy)
      g.shadowBlur = 0
      g.fillStyle = accent; g.fillRect(w / 2 - 50, cy + fs * 0.52, 100, 4)
      if (sub) { g.font = '700 34px "DM Sans", Arial, sans-serif'; g.fillStyle = accent; g.letterSpacing = '8px'; g.fillText(sub.toUpperCase(), w / 2, h * 0.79) }
    }, false)
  }

  signMesh(text, w, h, opts = {}) {
    const tex = this.signTexture(text, { ...opts, width: opts.texW || 1024, height: opts.texH || Math.round(1024 * h / w) })
    const m = new THREE.Mesh(new THREE.PlaneGeometry(w, h), new THREE.MeshBasicMaterial({ map: tex, transparent: true, toneMapped: false, side: THREE.DoubleSide, depthWrite: false }))
    return m
  }

  facadeMat(style, w, h) {
    const info = STYLE_INFO[style]
    const map = this.facades[style].baseMap.clone(); map.needsUpdate = true
    const em = this.facades[style].baseEm.clone(); em.needsUpdate = true
    map.repeat.set(Math.max(1, Math.round(w / (info.tileW * 8)) * 1) || 1, Math.max(1, h / (info.tileH * 8)))
    // Use fractional repeats for natural partial floors: x scaled to width, y to height in units of 8 modules
    map.repeat.set(Math.max(0.5, w / (info.tileW * 8)), Math.max(0.5, h / (info.tileH * 8)))
    em.repeat.copy(map.repeat)
    const m = new THREE.MeshStandardMaterial({ map, emissiveMap: em, emissive: 0xffffff, emissiveIntensity: 0.08, roughness: info.rough, metalness: info.metal, envMapIntensity: style === 'glass' ? 1.4 : 0.6 })
    this.nightMats.push(m)
    return m
  }

  // -------------------------------------------------------------------------
  buildEnvMap() {
    const envScene = new THREE.Scene()
    const geo = new THREE.SphereGeometry(60, 32, 16)
    const mat = new THREE.ShaderMaterial({
      side: THREE.BackSide,
      vertexShader: `varying vec3 vP; void main(){ vP = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `varying vec3 vP; void main(){ float h = normalize(vP).y; vec3 top = vec3(0.22,0.45,0.78); vec3 hor = vec3(1.0,0.78,0.55); vec3 bot = vec3(0.14,0.15,0.14); vec3 c = h > 0.0 ? mix(hor, top, pow(h, 0.55)) : mix(hor*0.55, bot, clamp(-h*4.0,0.0,1.0)); gl_FragColor = vec4(c*1.15, 1.0); }`,
    })
    envScene.add(new THREE.Mesh(geo, mat))
    const sunMat = new THREE.MeshBasicMaterial({ color: 0xffffff })
    const sunMesh = new THREE.Mesh(new THREE.SphereGeometry(6, 16, 8), sunMat); sunMesh.position.set(28, 22, 14); envScene.add(sunMesh)
    const strip = new THREE.Mesh(new THREE.PlaneGeometry(50, 8), new THREE.MeshBasicMaterial({ color: 0xfff4dd, side: THREE.DoubleSide })); strip.position.set(0, 16, -32); strip.lookAt(0, 0, 0); envScene.add(strip)
    const pmrem = new THREE.PMREMGenerator(this.renderer)
    this.envMap = pmrem.fromScene(envScene, 0.03).texture
    this.scene.environment = this.envMap
    pmrem.dispose()
  }

  buildSky() {
    this.skyUniforms = {
      topColor: { value: new THREE.Color(0x2e6db4) }, horizonColor: { value: new THREE.Color(0xffd6a8) }, groundColor: { value: new THREE.Color(0xc7b79f) },
      sunColor: { value: new THREE.Color(0xffe4b8) }, sunDir: { value: new THREE.Vector3(0.6, 0.25, 0.3).normalize() }, moonDir: { value: new THREE.Vector3(-0.5, 0.45, -0.4).normalize() },
      night: { value: 0 }, cloudiness: { value: 0.2 }, time: { value: 0 },
    }
    const skyMat = new THREE.ShaderMaterial({
      uniforms: this.skyUniforms, side: THREE.BackSide, depthWrite: false, fog: false,
      vertexShader: `varying vec3 vDir; void main(){ vDir = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
      fragmentShader: `
        varying vec3 vDir;
        uniform vec3 topColor, horizonColor, groundColor, sunColor, sunDir, moonDir;
        uniform float night, cloudiness, time;
        float hash(vec3 p){ p = fract(p * 0.3183099 + 0.1); p *= 17.0; return fract(p.x * p.y * p.z * (p.x + p.y + p.z)); }
        void main(){
          vec3 d = normalize(vDir);
          float h = d.y;
          vec3 col = mix(horizonColor, topColor, pow(clamp(h, 0.0, 1.0), 0.42));
          col = mix(col, groundColor, smoothstep(0.0, -0.16, h));
          // sun glow and disc
          float sd = max(dot(d, normalize(sunDir)), 0.0);
          float sun = smoothstep(0.9991, 0.99955, sd);
          col += sunColor * (sun * 3.0 + pow(sd, 120.0) * 0.55 + pow(sd, 14.0) * 0.18) * (1.0 - cloudiness * 0.75);
          // warm horizon band around sun azimuth
          vec2 sunAz = normalize(vec2(sunDir.x, sunDir.z)); vec2 dAz = normalize(vec2(d.x, d.z) + 0.0001);
          col += sunColor * pow(max(dot(dAz, sunAz), 0.0), 5.0) * exp(-abs(h) * 7.0) * 0.28 * (1.0 - cloudiness * 0.6);
          // moon
          float md = max(dot(d, normalize(moonDir)), 0.0);
          col += vec3(0.86, 0.92, 1.0) * smoothstep(0.99955, 0.99975, md) * night * 1.6;
          col += vec3(0.45, 0.58, 0.85) * pow(md, 28.0) * 0.25 * night;
          // stars
          vec3 sp = floor(d * 310.0);
          float st = step(0.9972, hash(sp));
          float tw = 0.65 + 0.35 * sin(time * 2.0 + hash(sp + 3.1) * 30.0);
          col += vec3(0.85, 0.9, 1.0) * st * night * tw * smoothstep(0.03, 0.25, h) * (1.0 - cloudiness * 0.9);
          // soft clouds haze near horizon when overcast
          col = mix(col, mix(horizonColor, vec3(0.55,0.58,0.62), 0.6), cloudiness * 0.22 * smoothstep(0.45, 0.0, abs(h)));
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
    this.sky = new THREE.Mesh(new THREE.SphereGeometry(1900, 32, 20), skyMat)
    this.sky.renderOrder = -10; this.sky.frustumCulled = false
    this.scene.add(this.sky)
  }

  buildLights() {
    this.hemi = new THREE.HemisphereLight(0xbfd9ff, 0x6f6655, 0.75)
    this.scene.add(this.hemi)
    this.sun = new THREE.DirectionalLight(0xffe7c4, 2.6)
    this.sun.castShadow = true
    this.sun.shadow.mapSize.set(2048, 2048)
    this.sun.shadow.camera.near = 1; this.sun.shadow.camera.far = 240
    const sc = this.sun.shadow.camera; sc.left = -70; sc.right = 70; sc.top = 70; sc.bottom = -70
    this.sun.shadow.bias = -0.0006; this.sun.shadow.normalBias = 0.05
    this.scene.add(this.sun); this.scene.add(this.sun.target)
    this.fill = new THREE.DirectionalLight(0x9fc4ff, 0.35)
    this.fill.position.set(-40, 35, -50)
    this.scene.add(this.fill)
    this.ambient = new THREE.AmbientLight(0xffffff, 0.16)
    this.scene.add(this.ambient)
  }

  // -------------------------------------------------------------------------
  makeWaterMaterial(opts = {}) {
    const { deep = 0x0b3b5c, shallow = 0x1e7f9e, wave = 1, spec = 1, fogMix = 1 } = opts
    return new THREE.ShaderMaterial({
      uniforms: {
        time: { value: 0 }, sunDir: { value: new THREE.Vector3(0.5, 0.4, 0.3) }, sunColor: { value: new THREE.Color(0xffe9c4) },
        skyColor: { value: new THREE.Color(0x9fc7e8) }, deepColor: { value: new THREE.Color(deep) }, shallowColor: { value: new THREE.Color(shallow) },
        fogColor: { value: new THREE.Color(0xc9d9e6) }, fogDensity: { value: 0.0005 }, fogMix: { value: fogMix }, wave: { value: wave }, spec: { value: spec },
      },
      vertexShader: `
        uniform float time, wave; varying vec3 vWorld;
        void main(){
          vec4 wp = modelMatrix * vec4(position, 1.0);
          wp.z += (sin(position.x * 0.07 + time * 1.1) + sin(position.y * 0.09 - time * 0.8)) * 0.16 * wave;
          vWorld = wp.xyz;
          gl_Position = projectionMatrix * viewMatrix * wp;
        }`,
      fragmentShader: `
        uniform float time, fogDensity, fogMix, wave, spec;
        uniform vec3 sunDir, sunColor, skyColor, deepColor, shallowColor, fogColor;
        varying vec3 vWorld;
        void main(){
          vec3 viewDir = normalize(cameraPosition - vWorld);
          float nx = cos(vWorld.x * 0.07 + time * 1.1) * 0.15 + cos(vWorld.x * 0.33 - time * 1.8) * 0.05;
          float nz = cos(vWorld.z * 0.09 - time * 0.8) * 0.16 + cos(vWorld.z * 0.29 + time * 1.4) * 0.05;
          vec3 n = normalize(vec3(-nx * wave, 1.0, -nz * wave));
          float fres = pow(1.0 - max(dot(n, viewDir), 0.0), 3.0);
          float k = clamp(fres * 0.9 + 0.1, 0.0, 1.0);
          vec3 col = mix(deepColor, shallowColor, k);
          col = mix(col, skyColor, fres * 0.5);
          vec3 hv = normalize(normalize(sunDir) + viewDir);
          float sh = max(dot(n, hv), 0.0);
          col += sunColor * (pow(sh, 160.0) * 2.2 * spec + pow(sh, 18.0) * 0.14 * spec);
          float foam = smoothstep(0.82, 1.0, (sin(vWorld.x * 0.55 + time * 1.3) * sin(vWorld.z * 0.48 - time * 1.05)) * 0.5 + 0.5 + 0.12);
          col = mix(col, vec3(0.9, 0.96, 1.0), foam * 0.13 * (0.4 + fres));
          float dist = length(cameraPosition - vWorld);
          float f = clamp(1.0 - exp(-fogDensity * fogDensity * dist * dist), 0.0, 1.0) * fogMix;
          col = mix(col, fogColor, f);
          gl_FragColor = vec4(col, 1.0);
        }`,
    })
  }

  groundMat(tex, repeatX, repeatZ, color = 0xffffff, rough = 0.95) {
    const t = tex.clone(); t.needsUpdate = true; t.repeat.set(repeatX, repeatZ)
    return new THREE.MeshStandardMaterial({ map: t, color, roughness: rough, metalness: 0.0 })
  }

  buildWaterAndLand() {
    // Ocean
    this.waterMats = []
    const oceanMat = this.makeWaterMaterial({ deep: 0x0b3554, shallow: 0x1b7d98, wave: 1.0, spec: 1.0, fogMix: 1 })
    this.oceanMat = oceanMat; this.waterMats.push(oceanMat)
    this.ocean = new THREE.Mesh(new THREE.PlaneGeometry(4200, 4200, 96, 96), oceanMat)
    this.ocean.rotation.x = -Math.PI / 2; this.ocean.position.y = -0.62
    this.scene.add(this.ocean)

    // Main landmasses
    const addLand = (cx, cz, w, d, tex, rx, rz, top = 0, color = 0xffffff, rough = 0.96) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, 1, d), this.groundMat(tex, rx, rz, color, rough))
      m.position.set(cx, top - 0.5, cz); m.receiveShadow = true; this.scene.add(m); return m
    }
    addLand(-77.5, -35, 825, 792, this.tex.grass, 46, 44)          // main land x[-490,335] z[-431,361]
    addLand(50, -525, 440, 190, this.tex.grass, 24, 12, 0, 0xc9d1c0) // northern mountain base
    addLand(500, 281, 204, 226, this.tex.grass, 14, 16)            // Luxury Island
    // Beach sand
    addLand(100, 322.5, 462, 69, this.tex.sand, 38, 5, 0.035, 0xffffff, 0.9)
    addLand(500, 384, 204, 22, this.tex.sand, 16, 2, 0.04, 0xf3e3bf, 0.9)
    addLand(409, 270, 24, 226, this.tex.sand, 2, 16, 0.038, 0xf3e3bf, 0.9)
    // Estate / countryside lawns are slightly richer green
    addLand(-300, 150, 150, 116, this.tex.grass, 10, 8, 0.05, 0xbfe0a0, 0.98)
    addLand(-395, 65, 160, 130, this.tex.grass, 10, 8, 0.048, 0xc9e3a4, 0.98)
    addLand(52, -352, 130, 92, this.tex.grass, 8, 6, 0.046, 0xb9d6a6, 0.98)

    // Distant islets for horizon depth
    const rockMat = new THREE.MeshStandardMaterial({ color: 0x59654f, roughness: 1 })
    const sandMat = new THREE.MeshStandardMaterial({ color: 0xd8c59c, roughness: 0.95 })
    for (const [x, z, s] of [[-690, 200, 46], [-620, 620, 70], [620, -380, 56], [760, 120, 64], [180, 760, 90], [-200, 780, 52], [720, 560, 40]]) {
      const isle = new THREE.Mesh(new THREE.CylinderGeometry(s * 0.5, s, 7, 12), sandMat); isle.position.set(x, -2, z); isle.scale.y = 1.4; this.scene.add(isle)
      const hill = new THREE.Mesh(new THREE.ConeGeometry(s * 0.62, s * 0.9, 9), rockMat); hill.position.set(x + s * 0.1, s * 0.4, z); this.scene.add(hill)
      const green = new THREE.Mesh(new THREE.ConeGeometry(s * 0.56, s * 0.82, 9), new THREE.MeshStandardMaterial({ color: 0x5c7d53, roughness: 1 })); green.position.set(x + s * 0.1, s * 0.44, z); this.scene.add(green)
    }

    // --- Koval Bridge --------------------------------------------------------
    const deckMat = new THREE.MeshStandardMaterial({ color: 0x2c3037, roughness: 0.86 })
    const deck = new THREE.Mesh(new THREE.BoxGeometry(84, 0.5, 13), deckMat); deck.position.set(366, -0.08, 280); deck.receiveShadow = true; this.scene.add(deck)
    const walkMat = new THREE.MeshStandardMaterial({ color: 0xc9c5ba, roughness: 0.8 })
    for (const s of [-1, 1]) {
      const walk = new THREE.Mesh(new THREE.BoxGeometry(84, 0.62, 1.8), walkMat); walk.position.set(366, 0.02, 280 + s * 7.2); this.scene.add(walk)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(84, 0.12, 0.12), new THREE.MeshStandardMaterial({ color: 0xdfe5ea, roughness: 0.3, metalness: 0.8 })); rail.position.set(366, 1.25, 280 + s * 8); this.scene.add(rail)
      for (let x = 330; x <= 402; x += 8) {
        const post = new THREE.Mesh(new THREE.BoxGeometry(0.12, 1.2, 0.12), rail.material); post.position.set(x, 0.66, 280 + s * 8); this.scene.add(post)
      }
    }
    const towerMat = new THREE.MeshStandardMaterial({ color: 0xe4e2dc, roughness: 0.5, metalness: 0.2 })
    const cableMat = new THREE.MeshBasicMaterial({ color: 0xdfe8f0 })
    for (const tx of [350, 382]) {
      for (const s of [-1, 1]) {
        const leg = new THREE.Mesh(new THREE.BoxGeometry(1.5, 26, 1.4), towerMat); leg.position.set(tx, 8.5, 280 + s * 7.6); this.scene.add(leg)
        for (let k = 0; k < 6; k++) {
          const cx = tx + (k + 1) * 3.2
          const cable = new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.07, 1, 5), cableMat)
          const topY = 21, x2 = cx, z2 = 280 + s * 8, x1 = tx, z1 = 280 + s * 7.6
          const len = Math.hypot(x2 - x1, topY - 0.6, z2 - z1)
          cable.scale.y = len; cable.position.set((x1 + x2) / 2, (topY + 0.6) / 2, (z1 + z2) / 2)
          cable.rotation.z = Math.PI / 2 - Math.atan2(topY - 0.6, x2 - x1); cable.rotation.y = Math.atan2(z2 - z1, x2 - x1) * s
          this.scene.add(cable)
        }
      }
      const beam = new THREE.Mesh(new THREE.BoxGeometry(1.5, 1.2, 17), towerMat); beam.position.set(tx, 21.5, 280); this.scene.add(beam)
      const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0xff2222, emissiveIntensity: 2 })); beacon.position.set(tx, 22.4, 280); this.scene.add(beacon)
    }
    // Bridge sign
    const bs = this.signMesh('KOVAL BRIDGE', 22, 5.5, { sub: 'LUXURY ISLAND', fg: '#f8f6ef', accent: '#f4c45c' })
    bs.position.set(322, 6.5, 271.8); this.scene.add(bs)
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 8, 0.4), towerMat); post.position.set(322 + s * 10, 2.6, 271.8); this.scene.add(post) }
    this.bridgeArea = { minX: 328, maxX: 407, minZ: 272.4, maxZ: 287.6 }
  }

  addRoad(cx, cz, lenX, lenZ, top = 0.04) {
    const mat = new THREE.MeshStandardMaterial({ map: this.tex.asphalt.clone(), roughness: 0.93, metalness: 0.02, color: 0xffffff })
    mat.map.needsUpdate = true; mat.map.repeat.set(Math.max(1, lenX / 10), Math.max(1, lenZ / 10))
    const m = new THREE.Mesh(new THREE.BoxGeometry(lenX, 0.08, lenZ), mat)
    m.position.set(cx, top - 0.04, cz); m.receiveShadow = true; this.scene.add(m); return m
  }

  buildRoads() {
    const step = 70
    this.roadSegs = []     // for map + dashes {x1,z1,x2,z2}
    this.gridLines = [-280, -210, -140, -70, 0, 70, 140, 210, 280]
    const H = this.gridLines, V = this.gridLines
    // Horizontal grid roads (top 0.04), extended on chosen lines
    const hExt = { 210: [-368, 324], 140: [-468, 280], 70: [-470, 280], '-70': [-470, 280], 280: [-280, 331], '-280': [-280, 280], '-210': [-280, 280], '-140': [-280, 280], 0: [-280, 280], 35: [280, 352] }
    for (const z of H) {
      const [x1, x2] = hExt[z] || [-280, 280]
      this.addRoad((x1 + x2) / 2, z, x2 - x1 + 12, 12, 0.04)
      this.roadSegs.push({ x1, z1: z, x2, z2: z, kind: 'h', ext: !!(hExt[z] && (hExt[z][0] !== -280 || hExt[z][1] !== 280)) })
    }
    // extra horizontal roads (not on grid lines): mountain village loop, upper north, south estate etc.
    const extraH = [
      { x1: -6, x2: 106, z: -397 }, { x1: 0, x2: 100, z: -310 },
    ]
    for (const e of extraH) { this.addRoad((e.x1 + e.x2) / 2, e.z, e.x2 - e.x1 + 12, 10, 0.039); this.roadSegs.push({ x1: e.x1, z1: e.z, x2: e.x2, z2: e.z, kind: 'h', width: 10 }) }
    // Vertical grid roads (top 0.041 to avoid overlapping coplanar strips)
    for (const x of V) {
      this.addRoad(x, 0, 12, 572, 0.041)
      this.roadSegs.push({ x1: x, z1: -280, x2: x, z2: 280, kind: 'v' })
    }
    const extraV = [
      { x: 0, z1: -397, z2: -280, width: 10 }, { x: 100, z1: -397, z2: -310, width: 10 },
      { x: 352, z1: 20, z2: 40, width: 10 },
    ]
    for (const e of extraV) { this.addRoad(e.x, (e.z1 + e.z2) / 2, e.width, e.z2 - e.z1 + e.width, 0.042); this.roadSegs.push({ x1: e.x, z1: e.z1, x2: e.x, z2: e.z2, kind: 'v', width: e.width }) }
    // Marina loop road
    this.addRoad(300, 192, 10, 36, 0.0415)
    this.addRoad(300, 175, 16, 10, 0.0425)
    // Raceway access pad
    const pad = new THREE.Mesh(new THREE.BoxGeometry(34, 0.08, 44), new THREE.MeshStandardMaterial({ color: 0x2a2d33, roughness: 0.9 }))
    pad.position.set(352, 0.0, 16); pad.receiveShadow = true; this.scene.add(pad)
    // Gas station + repair aprons
    for (const [x, z, w, d] of [[175, 168, 54, 44], [-105, 170, 54, 42], [105, 110, 52, 34]]) {
      const apron = new THREE.Mesh(new THREE.BoxGeometry(w, 0.09, d), new THREE.MeshStandardMaterial({ color: 0x8f8e8a, roughness: 0.88 }))
      apron.position.set(x, 0.085, z); apron.receiveShadow = true; this.scene.add(apron)
    }

    // --- Block slabs (sidewalks) --------------------------------------------
    const centers = [-245, -175, -105, -35, 35, 105, 175, 245]
    this.blockCenters = centers
    const slabMat = new THREE.MeshStandardMaterial({ map: this.tex.sidewalk.clone(), roughness: 0.9, color: 0xf2efe8 }); slabMat.map.needsUpdate = true; slabMat.map.repeat.set(5, 5)
    const slabGeo = new THREE.BoxGeometry(58, 0.12, 58)
    const slabs = new THREE.InstancedMesh(slabGeo, slabMat, 64)
    const dummy = new THREE.Object3D(); let si = 0
    for (const x of centers) for (const z of centers) { dummy.position.set(x, 0.06, z); dummy.updateMatrix(); slabs.setMatrixAt(si++, dummy.matrix) }
    slabs.receiveShadow = true; this.scene.add(slabs)

    // Grass / plazas overlays on special blocks
    this.addBlockOverlay(35, 175, 52, 52, this.tex.grass, 0xbfe3a4, 0.128)      // Central Park
    this.addBlockOverlay(35, 35, 50, 50, this.tex.stone, 0xe4ddd0, 0.13)        // Downtown Plaza
    this.addBlockOverlay(35, -105, 52, 52, this.tex.stone, 0xdad3c6, 0.128)     // Koval Tower plaza
    this.addBlockOverlay(495, 280, 52, 52, this.tex.stone, 0xe8dfcf, 0.128)     // Island club plaza
    this.addBlockOverlay(105, 105, 54, 52, this.tex.stone, 0xd9d5cc, 0.132)     // motors forecourt
    this.addBlockOverlay(-175, -105, 54, 52, this.tex.stone, 0xd9d5cc, 0.132)   // mall plaza
    this.addBlockOverlay(175, 175, 54, 52, this.tex.stone, 0xb8b6b1, 0.13)      // gas apron base
    this.addBlockOverlay(-105, 175, 54, 52, this.tex.stone, 0xb8b6b1, 0.13)     // repair apron base
    this.addBlockOverlay(352, 24, 30, 36, this.tex.asphalt, 0x9a9a9a, 0.13)     // raceway pit lane (visual)

    // --- Lane markings (instanced dashes) -----------------------------------
    const dashes = []
    const pushDashes = (x1, z1, x2, z2, horizontal) => {
      const len = Math.hypot(x2 - x1, z2 - z1)
      if (horizontal) { for (let x = x1 + (x2 > x1 ? 9 : -9); x < x2 - 8; x += 7) dashes.push([x, z1, Math.PI / 2]) }
      else { for (let z = z1 + (z2 > z1 ? 9 : -9); z < z2 - 8; z += 7) dashes.push([x1, z, 0]) }
    }
    for (const z of H) { const [x1, x2] = hExt[z] || [-280, 280]; pushDashes(x1, z, x2, z, true) }
    for (const e of extraH) pushDashes(e.x1, e.z, e.x2, e.z, true)
    for (const x of V) pushDashes(x, -280, x, 280, false)
    for (const e of extraV) pushDashes(e.x, e.z1, e.x, e.z2, false)
    const dashGeo = new THREE.BoxGeometry(0.16, 0.02, 2.8)
    const dashMat = new THREE.MeshStandardMaterial({ color: 0xf0d891, emissive: 0x3a2f12, emissiveIntensity: 0.25, roughness: 0.6 })
    const dashMesh = new THREE.InstancedMesh(dashGeo, dashMat, dashes.length)
    dashes.forEach(([x, z, ry], i) => { dummy.position.set(x, 0.072, z); dummy.rotation.set(0, ry, 0); dummy.updateMatrix(); dashMesh.setMatrixAt(i, dummy.matrix) })
    dummy.rotation.set(0, 0, 0); this.scene.add(dashMesh)

    // --- Crosswalks around inner intersections ------------------------------
    const stripes = []
    const addCross = (x, z) => {
      for (let k = -2; k <= 2; k++) {
        stripes.push([x + k * 1.5, z - 8.3, Math.PI / 2, 0.75, 2.5])
        stripes.push([x + k * 1.5, z + 8.3, Math.PI / 2, 0.75, 2.5])
        stripes.push([x - 8.3, z + k * 1.5, 0, 0.75, 2.5])
        stripes.push([x + 8.3, z + k * 1.5, 0, 0.75, 2.5])
      }
    }
    for (let i = 1; i < H.length - 1; i++) for (let j = 1; j < H.length - 1; j++) {
      if ((i + j) % 1 === 0) addCross(H[j], H[i])
    }
    const stripeGeo = new THREE.BoxGeometry(2.5, 0.02, 0.72)
    const stripeMat = new THREE.MeshStandardMaterial({ color: 0xe9e6dd, roughness: 0.8 })
    const stripeMesh = new THREE.InstancedMesh(stripeGeo, stripeMat, stripes.length)
    stripes.forEach(([x, z, ry], i) => { dummy.position.set(x, 0.074, z); dummy.rotation.set(0, ry, 0); dummy.updateMatrix(); stripeMesh.setMatrixAt(i, dummy.matrix) })
    dummy.rotation.set(0, 0, 0); this.scene.add(stripeMesh)

    //--- Estate driveway & motor court paving --------------------------------
    this.addBlockOverlay(-300, 188.5, 102, 27, this.tex.stone, 0xe2d7c3, 0.136)
    this.addBlockOverlay(-299, 203, 10, 8, this.tex.stone, 0xe2d7c3, 0.137)
    this.addBlockOverlay(-300, 149, 62, 52, this.tex.stone, 0xdccfba, 0.125) // rear terrace/garden deck base
  }

  addBlockOverlay(x, z, w, d, tex, color, top) {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, 0.06, d), this.groundMat(tex, Math.max(2, w / 9), Math.max(2, d / 9), color, 0.92))
    m.position.set(x, top - 0.03, z); m.receiveShadow = true; this.scene.add(m); return m
  }

  // -------------------------------------------------------------------------
  addCollider(cx, cz, w, d, tag = '') {
    this.colliders.push({ minX: cx - w / 2, maxX: cx + w / 2, minZ: cz - d / 2, maxZ: cz + d / 2, tag })
  }

  buildCity() {
    const meshStd = (color, rough = 0.7, metal = 0.1) => new THREE.MeshStandardMaterial({ color, roughness: rough, metalness: metal })
    const M = this.mats = {
      roof: meshStd(0x363b44, 0.86, 0.12), roofLight: meshStd(0xd9d4c9, 0.8, 0.05), trimWhite: meshStd(0xf0ede6, 0.55, 0.08),
      trimDark: meshStd(0x20252d, 0.5, 0.35), gold: meshStd(0xd5a94a, 0.32, 0.8), wood: meshStd(0x9a6637, 0.72, 0.05),
      concrete: meshStd(0xbfbcb4, 0.9, 0.02), terracotta: meshStd(0xa9523a, 0.85, 0.02), slate: meshStd(0x424b58, 0.82, 0.05),
      charcoal: meshStd(0x24272d, 0.8, 0.1), red: meshStd(0xb52a2f, 0.5, 0.25), yellow: meshStd(0xe8b13a, 0.55, 0.1),
      doorWood: meshStd(0x5b3a22, 0.55, 0.1), hedge: meshStd(0x36633b, 0.95, 0), awningA: meshStd(0xc8453c, 0.8, 0), awningB: meshStd(0x2f6b76, 0.8, 0),
      awningC: meshStd(0xe3c169, 0.8, 0), glassClear: new THREE.MeshPhysicalMaterial({ color: 0x9fd1ea, roughness: 0.08, metalness: 0.3, transparent: true, opacity: 0.42, envMapIntensity: 1.4 }),
      lamp: new THREE.MeshStandardMaterial({ color: 0xfff2d0, emissive: 0xffd491, emissiveIntensity: 2.2, roughness: 0.3 }),
      water: this.makeWaterMaterial({ deep: 0x0f6f8c, shallow: 0x54c7cf, wave: 0.25, spec: 0.8, fogMix: 0 }),
    }
    this.waterMats.push(M.water)
    M.glassClear.userData = { shared: true }

    const C = this.blockCenters
    const TYPES = [
      ['midrise', 'midrise', 'tower', 'tower', 'tower', 'tower', 'midrise', 'apartments'],
      ['midrise', 'midrise', 'tower', 'tower', 'tower', 'tower', 'midrise', 'apartments'],
      ['midrise', 'mall', 'tower', 'tower', 'kovaltower', 'tower', 'midrise', 'residential'],
      ['residential', 'restaurant', 'tower', 'tower', 'tower', 'tower', 'media', 'residential'],
      ['residential', 'hospital', 'midrise', 'midrise', 'plaza', 'cafe', 'gym', 'residential'],
      ['apartments', 'residential', 'police', 'residential', 'residential', 'motors', 'fire', 'residential'],
      ['residential', 'residential', 'repair', 'residential', 'park', 'residential', 'gas', 'residential'],
      ['residential', 'residential', 'residential', 'hotel', 'residential', 'apartments', 'residential', 'apartments'],
    ]
    this.TYPES = TYPES
    this.downtownCenter = new THREE.Vector2(35, -105)

    this.buildKovalTower(35, -105)

    const shopNames = ['KOVAL BANK', 'AURELIA', 'NOCTIS', 'SORA HOTEL', 'LUMEN', 'ATELIER', 'KESTREL', 'VELOCE', 'STRADA', 'SORA', 'KOVAL & CO.', 'MERIDIAN']
    for (let r = 0; r < 8; r++) for (let c = 0; c < 8; c++) {
      const x = C[c], z = C[r], type = TYPES[r][c]
      if (type === 'kovaltower') continue
      const rnd = rng(r * 131 + c * 977 + 7)
      if (type === 'tower') {
        const dist = Math.hypot(x - this.downtownCenter.x, z - this.downtownCenter.y)
        const boost = clamp(1.25 - dist / 260, 0.7, 1.25)
        const single = rnd() < 0.28
        const styles = ['glass', 'glass', 'dark', 'white', 'stone']
        const crowns = ['spire', 'step', 'step', 'flat', 'spire']
        if (single) {
          const h = (78 + rnd() * 58) * boost
          this.makeTower(x, z, 27, 25, h, pick(styles, rnd), { crown: pick(crowns, rnd), name: shopNames[Math.floor(rnd() * shopNames.length)], idx: r * 8 + c })
        } else {
          const h1 = (62 + rnd() * 62) * boost, h2 = (42 + rnd() * 48) * boost
          this.makeTower(x - 12.5, z - 11.5, 22, 21, h1, pick(styles, rnd), { crown: pick(crowns, rnd), name: shopNames[Math.floor(rnd() * shopNames.length)], idx: r * 8 + c })
          this.makeTower(x + 12.8, z + 12.5, 20, 20, h2, pick(styles, rnd), { crown: pick(crowns, rnd), idx: r * 8 + c + 100 })
        }
      } else if (type === 'midrise') {
        this.fillMidriseBlock(x, z, rnd, (r + c) % 2 === 0)
      } else if (type === 'apartments') {
        this.fillApartmentBlock(x, z, rnd)
      } else if (type === 'residential') {
        this.fillResidentialBlock(x, z, r * 8 + c, rnd)
      } else {
        const builders = { mall: 'buildMall', restaurant: 'buildRestaurant', media: 'buildMedia', hospital: 'buildHospital', plaza: 'buildPlaza', cafe: 'buildCafe', gym: 'buildGym', police: 'buildPolice', motors: 'buildMotors', fire: 'buildFire', repair: 'buildRepair', park: 'buildPark', gas: 'buildGas', hotel: 'buildHotel' }
        if (builders[type]) this[builders[type]](x, z, rnd)
      }
    }
  }

  makeTower(cx, cz, w, d, h, style, opts = {}) {
    const M = this.mats, g = new THREE.Group(); g.position.set(cx, 0, cz)
    const podH = 7.2
    const podW = w + 5.5, podD = d + 5.5
    // podium
    const pMat = this.facadeMat(style === 'glass' ? 'dark' : 'glass', podW, podH)
    const pod = new THREE.Mesh(new THREE.BoxGeometry(podW, podH, podD), pMat); pod.position.y = podH / 2 + 0.12; pod.castShadow = true; pod.receiveShadow = true; g.add(pod)
    const podCap = new THREE.Mesh(new THREE.BoxGeometry(podW + 0.7, 0.45, podD + 0.7), M.trimWhite); podCap.position.y = podH + 0.32; g.add(podCap)
    // canopy over entrance
    const can = new THREE.Mesh(new THREE.BoxGeometry(podW * 0.55, 0.22, 2.2), M.trimDark); can.position.set(0, 3.7, podD / 2 + 1.0); g.add(can)
    // shaft
    const shaftMat = this.facadeMat(style, w, h)
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), shaftMat); shaft.position.y = podH + 0.5 + h / 2; shaft.castShadow = true; g.add(shaft)
    let top = podH + 0.5 + h
    // corner fins
    if (style === 'glass' || style === 'dark') {
      const finMat = style === 'glass' ? M.trimWhite : M.trimDark
      for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
        const fin = new THREE.Mesh(new THREE.BoxGeometry(0.55, h + 0.4, 0.55), finMat); fin.position.set(sx * (w / 2 - 0.05), podH + 0.5 + h / 2, sz * (d / 2 - 0.05)); g.add(fin)
      }
    }
    // crown
    const crown = opts.crown || 'flat'
    if (crown === 'step') {
      const h2 = h * 0.14, w2 = w * 0.66, d2 = d * 0.66
      const upper = new THREE.Mesh(new THREE.BoxGeometry(w2, h2, d2), shaftMat); upper.position.y = top + h2 / 2; g.add(upper)
      const upCap = new THREE.Mesh(new THREE.BoxGeometry(w2 + 0.5, 0.4, d2 + 0.5), M.trimWhite); upCap.position.y = top + h2 + 0.15; g.add(upCap)
      const mech = new THREE.Mesh(new THREE.BoxGeometry(w2 * 0.5, 2.2, d2 * 0.5), M.roof); mech.position.y = top + h2 + 1.3; g.add(mech)
      top += h2 + 2.4
      if (opts.spire !== false) {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.35, h * 0.14, 8), M.trimWhite); sp.position.y = top + h * 0.07; g.add(sp); top += h * 0.14
      }
    } else {
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.8, 0.5, d + 0.8), M.roof); cap.position.y = top + 0.15; g.add(cap)
      const mech = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 2.6, d * 0.36), M.roof); mech.position.set(-w * 0.12, top + 1.8, -d * 0.1); g.add(mech)
      const mech2 = new THREE.Mesh(new THREE.BoxGeometry(w * 0.22, 1.6, d * 0.22), M.roofLight); mech2.position.set(w * 0.22, top + 1.3, d * 0.18); g.add(mech2)
      top += 2.5
      if (crown === 'spire') {
        const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.28, h * 0.18 + 6, 8), M.trimWhite); sp.position.y = top + (h * 0.1 + 3); g.add(sp); top += h * 0.2 + 6
        const bea = new THREE.Mesh(new THREE.SphereGeometry(0.32, 8, 6), new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2626, emissiveIntensity: 2.5 })); bea.position.y = top + 0.3; g.add(bea)
      }
    }
    // podium sign
    if (opts.name) {
      const sign = this.signMesh(opts.name, Math.min(podW * 0.62, 15), Math.min(podW * 0.62, 15) * 0.24, { fg: '#f7f4ec', accent: '#f0c15e', bg: 'rgba(8,14,22,0.88)', size: 100 })
      sign.position.set(0, podH - 1.15, podD / 2 + 0.42); g.add(sign)
    }
    this.scene.add(g)
    this.addCollider(cx, cz, podW, podD, 'tower')
    return g
  }

  fillMidriseBlock(x, z, rnd, three = true) {
    const styles = ['stone', 'white', 'brick', 'stone', 'dark', 'glass']
    const signs = ['KOVAL REALTY', 'LUMEN STUDIO', 'SORA DENTAL', 'CITY BOOKS', 'ATELIER 9', 'KOVAL LEGAL', 'ORBIT TECH', 'MORNING BREW']
    const layout = three ? [[-14.5, -11.5, 24, 21, 0], [14.5, 12, 23, 22, 1], [-13, 13.5, 20, 17, 2]] : [[-12, -10, 27, 23, 0], [13.5, 11.5, 24, 22, 1]]
    for (const [ox, oz, w, d, ti] of layout) {
      const h = 15 + Math.floor(rnd() * 18) + (ti === 0 ? 6 : 0)
      const style = pick(styles, rnd)
      const cx = x + ox, cz = z + oz, g = new THREE.Group(); g.position.set(cx, 0, cz)
      const mat = this.facadeMat(style, w, h)
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; body.receiveShadow = true; g.add(body)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.7, 0.45, d + 0.7), this.mats.roof); cap.position.y = h + 0.3; g.add(cap)
      const ac = new THREE.Mesh(new THREE.BoxGeometry(w * 0.3, 1.3, d * 0.3), this.mats.roofLight); ac.position.set(w * 0.18, h + 1.1, -d * 0.15); g.add(ac)
      // storefront band + awning
      const band = new THREE.Mesh(new THREE.BoxGeometry(w * 0.82, 2.7, 0.35), this.mats.glassClear); band.position.set(0, 1.7, d / 2 + 0.12); g.add(band)
      const awnMat = [this.mats.awningA, this.mats.awningB, this.mats.awningC][Math.floor(rnd() * 3)]
      const awn = new THREE.Mesh(new THREE.BoxGeometry(w * 0.7, 0.18, 1.8), awnMat); awn.position.set(0, 3.35, d / 2 + 0.95); awn.rotation.x = 0.12; g.add(awn)
      const sign = this.signMesh(pick(signs, rnd), Math.min(w * 0.62, 9), Math.min(w * 0.62, 9) * 0.22, { fg: '#fbf7ee', bg: 'rgba(12,18,26,0.9)', accent: '#f0c15e', size: 100 })
      sign.position.set(0, 4.25, d / 2 + 0.3); g.add(sign)
      // balconies on upper floors for some styles
      if (style === 'white' || style === 'stone') {
        for (let b = 0; b < 2; b++) {
          const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.42, 0.14, 1.2), this.mats.trimWhite); bal.position.set((b ? 1 : -1) * w * 0.2, 7.2 + b * 3.5, d / 2 + 0.6); g.add(bal)
        }
      }
      g.rotation.y = 0
      this.scene.add(g)
      this.addCollider(cx, cz, w, d, 'midrise')
    }
  }

  fillApartmentBlock(x, z, rnd) {
    const styles = ['brick', 'stone', 'white', 'brick']
    const layout = [[-14.5, 11.5, 24, 24, 1], [14.5, -11.5, 24, 24, 0]]
    for (const [ox, oz, w, d, ti] of layout) {
      const h = 21 + Math.floor(rnd() * 14)
      const cx = x + ox, cz = z + oz, g = new THREE.Group(); g.position.set(cx, 0, cz)
      const style = pick(styles, rnd), mat = this.facadeMat(style, w, h)
      const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; body.receiveShadow = true; g.add(body)
      const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 0.6, 0.5, d + 0.6), this.mats.roof); cap.position.y = h + 0.3; g.add(cap)
      for (let f = 1; f < Math.floor(h / 3.4) - 1; f += 2) {
        const bal = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.16, 1.3), this.mats.trimWhite); bal.position.set((f % 4 === 1 ? -1 : 1) * w * 0.18, 3.3 * f + 0.6, d / 2 + 0.65); g.add(bal)
        const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.5, 0.75, 0.07), this.mats.glassClear); rail.position.set(bal.position.x, bal.position.y + 0.45, d / 2 + 1.26); g.add(rail)
      }
      const door = new THREE.Mesh(new THREE.BoxGeometry(2.0, 2.8, 0.25), this.mats.trimDark); door.position.set(0, 1.55, d / 2 + 0.1); g.add(door)
      const awn = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.2, 1.8), this.mats.awningB); awn.position.set(0, 3.25, d / 2 + 0.9); g.add(awn)
      this.scene.add(g)
      this.addCollider(cx, cz, w, d, 'apartment')
    }
  }

  fillResidentialBlock(x, z, seed, rnd) {
    // perimeter hedges
    for (const [hx, hz, hw, hd] of [[0, -27.2, 48, 0.9], [0, 27.2, 48, 0.9]]) {
      const hedge = new THREE.Mesh(new THREE.BoxGeometry(hw, 1.1, hd), this.mats.hedge); hedge.position.set(x + hx, 0.66, z + hz); this.scene.add(hedge)
    }
    // three houses: two facing north (top), one facing south (bottom)
    this.makeHouse(x - 14.5, z - 13.5, Math.PI, seed * 3 + 1)
    this.makeHouse(x + 14.5, z - 13.5, Math.PI, seed * 3 + 2)
    this.makeHouse(x, z + 14.0, 0, seed * 3 + 3)
    // sidewalk trees / driveways
    for (const [dx, dz, dw, dd] of [[-6.5, -26, 4.2, 9], [22.5, -26, 4.2, 9], [7, 25.5, 4.2, 8.5]]) {
      const dwy = new THREE.Mesh(new THREE.BoxGeometry(dw, 0.03, dd), new THREE.MeshStandardMaterial({ color: 0x8d8a84, roughness: 0.9 })); dwy.position.set(x + dx, 0.135, z + dz); dwy.receiveShadow = true; this.scene.add(dwy)
    }
  }

  makeHouse(cx, cz, rot, seed, scale = 1) {
    const rnd = rng(seed * 7919 + 13)
    const styles = ['modern', 'suburban', 'villa', 'brick', 'modern']
    const style = styles[Math.floor(rnd() * styles.length)]
    const w = (style === 'villa' ? 13.5 : 12) + rnd() * 2
    const d = (style === 'villa' ? 10.5 : 9.5) + rnd() * 1.5
    const twoStory = style === 'modern' || style === 'villa' || rnd() < 0.55
    const h = (twoStory ? 6.4 : 3.7) + rnd() * 1.4
    const facade = style === 'modern' ? 'white' : style === 'brick' ? 'brick' : style === 'suburban' ? 'stone' : 'white'
    const g = new THREE.Group(); g.position.set(cx, 0.12, cz); g.rotation.y = rot
    const bodyMat = this.facadeMat(facade, w, h)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), bodyMat); body.position.y = h / 2; body.castShadow = true; body.receiveShadow = true; g.add(body)
    let roofColor = this.mats.slate
    if (style === 'suburban' || style === 'brick') {
      const rmat = rnd() < 0.5 ? this.mats.terracotta : this.mats.slate
      const rh = 2.4 + rnd() * 1.2
      const sh = new THREE.Shape(); sh.moveTo(-w / 2 - 0.7, 0); sh.lineTo(w / 2 + 0.7, 0); sh.lineTo(0, rh); sh.closePath()
      const roofGeo = new THREE.ExtrudeGeometry(sh, { depth: d + 1.2, bevelEnabled: false }); roofGeo.translate(0, 0, -(d + 1.2) / 2)
      const roof = new THREE.Mesh(roofGeo, rmat); roof.position.y = h; roof.castShadow = true; g.add(roof)
      if (rnd() < 0.6) { const chim = new THREE.Mesh(new THREE.BoxGeometry(0.9, 2.4, 0.9), this.mats.brickChimney || this.mats.terracotta); chim.position.set(w * 0.25, h + rh * 0.55, -d * 0.18); g.add(chim) }
    } else if (style === 'villa') {
      const roof = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 3.2, 4), this.mats.terracotta); roof.rotation.y = Math.PI / 4; roof.scale.z = (d + 1.4) / (w + 1.4); roof.position.y = h + 1.5; roof.castShadow = true; g.add(roof)
    } else {
      const slab = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.32, d + 1.4), this.mats.trimWhite); slab.position.y = h + 0.14; g.add(slab)
      const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.1, 0.55, d + 0.1), this.mats.wood); band.position.y = h - 0.28; g.add(band)
      const balc = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.18, 2.0), this.mats.trimWhite); balc.position.set(w * 0.12, h * 0.52, d / 2 + 0.9); g.add(balc)
      const rail = new THREE.Mesh(new THREE.BoxGeometry(w * 0.56, 0.9, 0.08), this.mats.glassClear); rail.position.set(w * 0.12, h * 0.52 + 0.55, d / 2 + 1.85); g.add(rail)
    }
    // front door + steps + porch
    const doorX = -w * 0.18
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.35, 2.45, 0.16), style === 'modern' ? this.mats.doorWood : this.mats.trimDark); door.position.set(doorX, 1.35, d / 2 + 0.08); g.add(door)
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.07, 6, 6), this.mats.gold); knob.position.set(doorX + 0.45, 1.35, d / 2 + 0.19); g.add(knob)
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 1.3), this.mats.concrete); step.position.set(doorX, 0.14, d / 2 + 0.65); g.add(step)
    const porch = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.2, 2.2), this.mats.trimWhite); porch.position.set(doorX, 2.85, d / 2 + 1.0); g.add(porch)
    // garage wing
    const hasGarage = true
    const gw = 5.0, gh = 3.0, gd = 5.2, gx = w / 2 + 1.8, gz = 0.6
    if (hasGarage) {
      const gbody = new THREE.Mesh(new THREE.BoxGeometry(gw, gh, gd), this.facadeMat(facade === 'brick' ? 'brick' : 'white', gw, gh)); gbody.position.set(gx, gh / 2, gz); gbody.castShadow = true; g.add(gbody)
      const groof = new THREE.Mesh(new THREE.BoxGeometry(gw + 0.6, 0.3, gd + 0.6), style === 'modern' ? this.mats.trimWhite : roofColor); groof.position.set(gx, gh + 0.12, gz); g.add(groof)
      const gdoor = new THREE.Mesh(new THREE.BoxGeometry(3.5, 2.25, 0.12), this.mats.trimWhite); gdoor.position.set(gx, 1.2, gz + gd / 2 + 0.04); g.add(gdoor)
      for (let k = 0; k < 4; k++) { const groove = new THREE.Mesh(new THREE.BoxGeometry(3.5, 0.05, 0.04), this.mats.concrete); groove.position.set(gx, 0.5 + k * 0.5, gz + gd / 2 + 0.11); g.add(groove) }
    }
    // backyard pool for some
    const pool = rnd() < 0.32
    if (pool) {
      const pdeck = new THREE.Mesh(new THREE.BoxGeometry(7, 0.1, 4.6), this.mats.concrete); pdeck.position.set(-w * 0.05, 0.06, -d / 2 - 3.3); g.add(pdeck)
      const water = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.08, 3.2), this.mats.water); water.position.set(-w * 0.05, 0.13, -d / 2 - 3.3); g.add(water)
    }
    this.scene.add(g)
    // Collider in world space (rot is 0 or PI)
    const maxLocalX = gx + gw / 2, minLocalX = -w / 2
    const minLocalZ = -d / 2, maxLocalZ = d / 2
    let cMinX, cMaxX, cMinZ, cMaxZ
    if (Math.abs(rot) > 1) { cMinX = cx - maxLocalX; cMaxX = cx - minLocalX; cMinZ = cz - maxLocalZ; cMaxZ = cz - minLocalZ }
    else { cMinX = cx + minLocalX; cMaxX = cx + maxLocalX; cMinZ = cz + minLocalZ; cMaxZ = cz + maxLocalZ }
    this.colliders.push({ minX: cMinX, maxX: cMaxX, minZ: cMinZ, maxZ: cMaxZ, tag: 'house' })
  }

  spawnDisplayCar(name, x, z, ry, color, y = 0.14) {
    const v = VEHICLE_BY_ID[Object.keys(VEHICLE_BY_ID).find(k => VEHICLE_BY_ID[k].name === name)]
    if (!v) return null
    const m = buildVehicleModel(v, color || v.color, { simple: false })
    m.position.set(x, y, z); m.rotation.y = ry
    m.userData.simpleLights = true
    this.scene.add(m)
    ;(this.displayCars = this.displayCars || []).push(m)
    return m
  }

  buildKovalTower(x, z) {
    const M = this.mats, cz = z - 6
    const g = new THREE.Group(); g.position.set(x, 0, cz)
    // podium
    const podW = 40, podD = 34, podH = 8
    const pmat = this.facadeMat('dark', podW, podH)
    const pod = new THREE.Mesh(new THREE.BoxGeometry(podW, podH, podD), pmat); pod.position.y = podH / 2 + 0.12; pod.castShadow = true; g.add(pod)
    const pcap = new THREE.Mesh(new THREE.BoxGeometry(podW + 1, 0.5, podD + 1), M.trimWhite); pcap.position.y = podH + 0.33; g.add(pcap)
    const can = new THREE.Mesh(new THREE.BoxGeometry(20, 0.35, 5.2), M.gold); can.position.set(0, 5.4, podD / 2 + 2.2); g.add(can)
    for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.25, 0.25, 5.3, 10), M.trimWhite); col.position.set(s * 8.5, 2.75, podD / 2 + 4.3); g.add(col) }
    // shaft
    const w = 29, d = 27, h = 152
    const mat = this.facadeMat('glass', w, h); mat.color.set(0xcfeeff); mat.envMapIntensity = 1.7
    const shaft = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); shaft.position.y = podH + 0.5 + h / 2; shaft.castShadow = true; g.add(shaft)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
      const fin = new THREE.Mesh(new THREE.BoxGeometry(0.9, h + 0.6, 0.9), M.trimWhite); fin.position.set(sx * (w / 2), podH + 0.5 + h / 2, sz * (d / 2)); g.add(fin)
    }
    // stepped crown
    let top = podH + 0.5 + h
    for (const [sw, sd, sh] of [[22, 20, 11], [15, 14, 9], [9, 9, 8]]) {
      const tier = new THREE.Mesh(new THREE.BoxGeometry(sw, sh, sd), mat); tier.position.y = top + sh / 2; g.add(tier)
      const tc = new THREE.Mesh(new THREE.BoxGeometry(sw + 0.8, 0.45, sd + 0.8), M.trimWhite); tc.position.y = top + sh + 0.2; g.add(tc)
      top += sh + 0.4
    }
    const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.6, 36, 10), M.trimWhite); sp.position.y = top + 18; g.add(sp)
    const bea = new THREE.Mesh(new THREE.SphereGeometry(0.5, 10, 8), new THREE.MeshStandardMaterial({ color: 0xff3333, emissive: 0xff2222, emissiveIntensity: 3 })); bea.position.y = top + 36; g.add(bea)
    // KOVAL glowing sign on the shaft (front + side)
    const sign = this.signMesh('KOVAL', 24, 7.2, { fg: '#ffffff', accent: '#f3c660', bg: 'transparent', border: false, size: 190, texW: 1024, texH: 300 })
    sign.position.set(0, podH + 22, d / 2 + 0.35); g.add(sign)
    const signSide = this.signMesh('KOVAL', 22, 6.6, { fg: '#ffffff', accent: '#f3c660', bg: 'transparent', border: false, size: 190, texW: 1024, texH: 300 })
    signSide.rotation.y = Math.PI / 2; signSide.position.set(w / 2 + 0.35, podH + 22, 0); g.add(signSide)
    const podSign = this.signMesh('KOVAL TOWER', 19, 4.2, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(8,14,22,0.9)', size: 110, sub: 'DOWNTOWN KOVAL CITY' })
    podSign.position.set(0, 6.6, podD / 2 + 0.35); g.add(podSign)
    this.scene.add(g)
    this.addCollider(x, cz, podW, podD, 'kovaltower')
    // plaza dressing: heroes' ring sculpture + planters (offset from mission target)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.6, 0.38, 12, 40), M.gold); ring.position.set(x - 10, 6.5, z + 3); ring.rotation.y = 0.6; ring.castShadow = true; this.scene.add(ring)
    const base = new THREE.Mesh(new THREE.CylinderGeometry(3.6, 4.2, 1.2, 24), M.trimDark); base.position.set(x - 10, 0.74, z + 3); this.scene.add(base)
    for (const [px, pz] of [[x - 24, z + 8], [x + 24, z + 8], [x - 24, z - 4], [x + 24, z - 4]]) {
      const pl = new THREE.Mesh(new THREE.BoxGeometry(3.4, 1.3, 3.4), M.wood); pl.position.set(px, 0.78, pz); this.scene.add(pl)
      const bush = new THREE.Mesh(new THREE.SphereGeometry(1.7, 10, 8), M.hedge); bush.position.set(px, 2.4, pz); bush.scale.y = 1.2; this.scene.add(bush)
      this.trees.push({ x: px, z: pz, s: 1.2, kind: 'round', skipTrunk: false })
    }
    this.landmarks.push({ id: 'kovaltower', x, z: z + 16, name: 'Koval Tower' })
  }

  buildMall(x, z, rnd) {
    const M = this.mats, cz = z - 5
    const g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 50, d = 40, h = 18
    const mat = this.facadeMat('glass', w, h); mat.color.set(0xd8eefc); mat.envMapIntensity = 1.5
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 4, 1.0, d + 4), M.trimWhite); roof.position.y = h + 0.72; g.add(roof)
    // skylights
    for (const sx of [-12, 12]) { const sky = new THREE.Mesh(new THREE.BoxGeometry(14, 0.4, 10), M.glassClear); sky.position.set(sx, h + 1.4, -4); g.add(sky); const frame = new THREE.Mesh(new THREE.BoxGeometry(15, 0.3, 11), M.trimWhite); frame.position.set(sx, h + 1.25, -4); g.add(frame) }
    // entrance canopy
    const can = new THREE.Mesh(new THREE.BoxGeometry(28, 0.8, 9), M.trimWhite); can.position.set(0, 7.4, d / 2 + 4.2); can.castShadow = true; g.add(can)
    const canGlow = new THREE.Mesh(new THREE.BoxGeometry(27, 0.12, 0.25), new THREE.MeshBasicMaterial({ color: 0xffd67a, toneMapped: false })); canGlow.position.set(0, 6.98, d / 2 + 8.6); g.add(canGlow)
    for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.BoxGeometry(0.7, 7.2, 0.7), M.trimWhite); col.position.set(s * 12.5, 3.7, d / 2 + 7.8); g.add(col) }
    // glass entrance arch
    const arch = new THREE.Mesh(new THREE.BoxGeometry(15, 7.0, 0.3), M.glassClear); arch.position.set(0, 3.6, d / 2 + 0.15); g.add(arch)
    for (const sx of [-5, 0, 5]) { const mullion = new THREE.Mesh(new THREE.BoxGeometry(0.25, 7.0, 0.4), M.trimDark); mullion.position.set(sx, 3.6, d / 2 + 0.2); g.add(mullion) }
    for (const sz of [-1, 1]) { const fin = new THREE.Mesh(new THREE.BoxGeometry(3.2, h, 0.8), M.trimWhite); fin.position.set(sz * 21, h / 2 + 0.12, d / 2 + 0.25); g.add(fin) }
    const sign = this.signMesh('KOVAL MALL', 25, 6.6, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(8,16,26,0.92)', size: 150, sub: 'SHOP · DINE · DISCOVER', texW: 1200, texH: 320 })
    sign.position.set(0, 14.2, d / 2 + 0.5); g.add(sign)
    const sign2 = this.signMesh('KOVAL MALL', 26, 6.6, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(8,16,26,0.9)', size: 150, sub: 'SHOP · DINE · DISCOVER', texW: 1200, texH: 320 })
    sign2.position.set(w / 2 + 0.2, 13.6, 0); sign2.rotation.y = Math.PI / 2; g.add(sign2)
    this.scene.add(g)
    this.addCollider(x, cz, w, d + 1, 'mall')
    // planters, palms & benches in forecourt
    for (const s of [-1, 1]) {
      const planter = new THREE.Mesh(new THREE.BoxGeometry(6, 1.3, 4), M.concrete); planter.position.set(x + s * 21, 0.78, z + 20.5); this.scene.add(planter)
      this.palms.push({ x: x + s * 21, z: z + 20.5, s: 1.25 })
    }
    this.landmarks.push({ id: 'mall', x, z: z + 26, name: 'Koval Mall' })
  }

  buildMotors(x, z, rnd) {
    const M = this.mats
    const cz = z - 5
    const g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 48, d = 34, h = 9.6
    const mat = this.facadeMat('dark', w, h)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    // glass showroom front (clear)
    const front = new THREE.Mesh(new THREE.BoxGeometry(w - 4, h - 1.8, 0.3), M.glassClear); front.position.set(0, h / 2 + 0.4, d / 2 + 0.22); g.add(front)
    for (const sx of [-w / 2 + 2, -w / 6, w / 6, w / 2 - 2]) { const mull = new THREE.Mesh(new THREE.BoxGeometry(0.35, h, 0.5), M.trimWhite); mull.position.set(sx, h / 2 + 0.12, d / 2 + 0.25); g.add(mull) }
    const header = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 1.4, 0.6), M.trimWhite); header.position.set(0, h - 0.4, d / 2 + 0.3); g.add(header)
    // roof & cantilever canopy
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 5, 0.8, d + 2.5), M.trimWhite); roof.position.set(0, h + 0.75, 0.6); roof.castShadow = true; g.add(roof)
    const canopy = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.55, 11), M.roof); canopy.position.set(0, 6.4, d / 2 + 6.2); canopy.castShadow = true; g.add(canopy)
    const canopyEdge = new THREE.Mesh(new THREE.BoxGeometry(w + 2.1, 0.16, 0.25), new THREE.MeshBasicMaterial({ color: 0x44e0d0, toneMapped: false })); canopyEdge.position.set(0, 6.15, d / 2 + 11.7); g.add(canopyEdge)
    for (const s of [-1, 1]) {
      const col = new THREE.Mesh(new THREE.BoxGeometry(0.8, 6.3, 0.8), M.trimWhite); col.position.set(s * (w / 2 - 0.5), 3.3, d / 2 + 10.8); col.rotation.z = s * 0.12; g.add(col)
    }
    // glowing trim on roof
    const trimLight = new THREE.Mesh(new THREE.BoxGeometry(w + 5.1, 0.14, 0.24), new THREE.MeshBasicMaterial({ color: 0xf5c869, toneMapped: false })); trimLight.position.set(0, h + 0.4, 2.0 + d / 2 + 0.5); g.add(trimLight)
    const bigSign = this.signMesh('KOVAL MOTORS', 31, 7.2, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(7,14,22,0.94)', size: 150, sub: 'LUXURY & PERFORMANCE', texW: 1400, texH: 340 })
    bigSign.position.set(0, h + 5.6, d / 2 + 1.2); g.add(bigSign)
    for (const sx of [-12, 12]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.4, 3.4, 0.4), M.trimDark); post.position.set(sx, h + 2.0, d / 2 + 1.0); g.add(post) }
    // vertical neon strips on facade
    for (const s of [-1, 1]) {
      const strip = new THREE.Mesh(new THREE.BoxGeometry(0.25, h - 2.4, 0.25), new THREE.MeshBasicMaterial({ color: 0x45dfd0, toneMapped: false })); strip.position.set(s * (w / 2 - 1.1), 4.2, d / 2 + 0.6); g.add(strip)
    }
    const doorSign = this.signMesh('SHOWROOM', 8, 1.8, { fg: '#0d141c', accent: '#bf8e2f', bg: 'rgba(244,199,100,0.96)', size: 100, border: false })
    doorSign.position.set(0, 4.9, d / 2 + 0.62); g.add(doorSign)
    this.scene.add(g)
    this.addCollider(x, cz, w, d, 'motors')

    // Forecourt display turntables with hero cars
    const display = [
      ['Koval Vortex R', x - 17, z + 21.5, 0.5, '#c91f2c'], ['Strada F8 Tributo', x - 2, z + 22.3, -0.35, '#f0b429'],
      ['Koval Hyper X', x + 14, z + 21.6, 0.6, '#eef1f4'], ['Koval Sprint R', x + 24.5, z + 15.5, -1.1, '#1f77d0'],
    ]
    for (const [name, cx, dz, ry, color] of display) {
      const pad = new THREE.Mesh(new THREE.CylinderGeometry(3.9, 4.1, 0.16, 28), M.charcoal); pad.position.set(cx, 0.22, dz); this.scene.add(pad)
      const ring = new THREE.Mesh(new THREE.TorusGeometry(3.9, 0.09, 8, 40), new THREE.MeshBasicMaterial({ color: 0x45dfd0, toneMapped: false })); ring.rotation.x = Math.PI / 2; ring.position.set(cx, 0.33, dz); this.scene.add(ring)
      this.spawnDisplayCar(name, cx, dz, ry, color, 0.34)
    }
    this.landmarks.push({ id: 'motors', x, z: z + 22, name: 'Koval Motors' })
  }

  buildCafe(x, z, rnd) {
    const M = this.mats
    const g = new THREE.Group(); g.position.set(x, 0, z - 13)
    const w = 38, d = 23, h = 7.6
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.facadeMat('brick', w, h)); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.5, d + 2), M.trimDark); roof.position.y = h + 0.4; g.add(roof)
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(w - 4, 0.12, d - 4), M.wood); roofDeck.position.y = h + 0.72; g.add(roofDeck)
    // striped awning
    for (let i = 0; i < 10; i++) {
      const s = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.16, 3.2), i % 2 ? M.awningC : M.trimWhite); s.position.set(-14.4 + i * 3.2, 4.35, d / 2 + 1.5); s.rotation.x = 0.24; g.add(s)
    }
    const glassFront = new THREE.Mesh(new THREE.BoxGeometry(24, 3.1, 0.2), M.glassClear); glassFront.position.set(-3, 1.9, d / 2 + 0.14); g.add(glassFront)
    for (const sx of [-15, -9, -3, 3, 9]) { const mull = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.1, 0.3), M.trimDark); mull.position.set(sx, 1.9, d / 2 + 0.22); g.add(mull) }
    const door = new THREE.Mesh(new THREE.BoxGeometry(1.8, 2.7, 0.22), M.doorWood); door.position.set(12.5, 1.5, d / 2 + 0.16); g.add(door)
    const sign = this.signMesh('KOVAL CAFÉ', 21, 4.6, { fg: '#fff7e8', accent: '#f3c660', bg: 'rgba(22,14,10,0.92)', size: 150, sub: 'COFFEE · KITCHEN · GOOD COMPANY', texW: 1100, texH: 260 })
    sign.position.set(-3, 6.35, d / 2 + 0.35); g.add(sign)
    this.scene.add(g)
    this.addCollider(x, z - 13, w, d, 'cafe')
    // patio with umbrellas & tables
    const patio = new THREE.Mesh(new THREE.BoxGeometry(42, 0.06, 22), this.groundMat(this.tex.wood, 5, 3, 0xd9b98c)); patio.position.set(x, 0.17, z + 11.5); this.scene.add(patio)
    const cols = [0xf2efe7, 0xd94a42, 0xf2efe7, 0x2f8b88]
    for (let i = 0; i < 4; i++) for (let j = 0; j < 2; j++) {
      const px = x - 15 + i * 10, pz = z + 6.5 + j * 8.5
      const table = new THREE.Mesh(new THREE.CylinderGeometry(1.05, 1.05, 0.1, 16), M.trimWhite); table.position.set(px, 1.15, pz); this.scene.add(table)
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.24, 1.0, 8), M.trimDark); leg.position.set(px, 0.65, pz); this.scene.add(leg)
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.8, 6), M.trimDark); pole.position.set(px, 2.5, pz); this.scene.add(pole)
      const umb = new THREE.Mesh(new THREE.ConeGeometry(2.5, 1.0, 8), new THREE.MeshStandardMaterial({ color: cols[(i + j) % cols.length], roughness: 0.8 })); umb.position.set(px, 4.1, pz); this.scene.add(umb)
      for (const a of [0.8, 4.0]) { const chair = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.75, 0.75), M.trimDark); chair.position.set(px + Math.cos(a) * 1.75, 0.6, pz + Math.sin(a) * 1.75); this.scene.add(chair) }
    }
    this.landmarks.push({ id: 'cafe', x, z: z + 26, name: 'Koval Café' })
  }

  buildRestaurant(x, z, rnd) {
    const M = this.mats, cz = z - 12
    const g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 40, d = 22, h = 8.6
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.facadeMat('stone', w, h)); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 2.4, 0.6, d + 2.4), M.terracotta); roof.position.y = h + 0.4; g.add(roof)
    for (let i = 0; i < 9; i++) { const awn = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.16, 3.0), i % 2 ? M.awningA : M.awningC); awn.position.set(-13 + i * 3.25, 4.1, d / 2 + 1.4); awn.rotation.x = 0.28; g.add(awn) }
    const sign = this.signMesh('KOVAL KITCHEN', 22, 4.3, { fg: '#fff8ea', accent: '#f3c660', bg: 'rgba(42,14,12,0.92)', size: 140, sub: 'FAMILY RECIPES · SINCE DAY ONE', texW: 1200, texH: 260 })
    sign.position.set(0, 6.7, d / 2 + 0.35); g.add(sign)
    const win = new THREE.Mesh(new THREE.BoxGeometry(w - 8, 2.7, 0.25), M.glassClear); win.position.set(0, 2.0, d / 2 + 0.14); g.add(win)
    this.scene.add(g)
    this.addCollider(x, cz, w, d, 'restaurant')
    const patio = new THREE.Mesh(new THREE.BoxGeometry(42, 0.06, 13), this.groundMat(this.tex.stone, 6, 2, 0xd9c8ad)); patio.position.set(x, 0.17, cz + 18); this.scene.add(patio)
    for (let i = 0; i < 5; i++) {
      const px = x - 16 + i * 8, pz = cz + 18
      const table = new THREE.Mesh(new THREE.CylinderGeometry(0.95, 0.95, 0.09, 14), M.trimWhite); table.position.set(px, 1.15, pz); this.scene.add(table)
      const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.09, 0.22, 1.0, 8), M.trimDark); leg.position.set(px, 0.65, pz); this.scene.add(leg)
      const umb = new THREE.Mesh(new THREE.ConeGeometry(2.4, 0.9, 8), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xc63c34 : 0xf1e9da, roughness: 0.8 })); umb.position.set(px, 3.95, pz); this.scene.add(umb)
      const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.05, 2.6, 6), M.trimDark); pole.position.set(px, 2.5, pz); this.scene.add(pole)
    }
  }

  buildPlaza(x, z, rnd) {
    const M = this.mats
    // circular fountain offset from the centre
    const fx = x + 10, fz = z + 8
    const basin = new THREE.Mesh(new THREE.CylinderGeometry(5.6, 5.9, 0.9, 32), M.trimWhite); basin.position.set(fx, 0.56, fz); basin.castShadow = true; this.scene.add(basin)
    const rim = new THREE.Mesh(new THREE.TorusGeometry(5.75, 0.26, 10, 36), M.trimWhite); rim.rotation.x = Math.PI / 2; rim.position.set(fx, 1.02, fz); this.scene.add(rim)
    const water = new THREE.Mesh(new THREE.CircleGeometry(5.4, 32), M.water); water.rotation.x = -Math.PI / 2; water.position.set(fx, 1.06, fz); this.scene.add(water)
    const ped = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.8, 2.2, 12), M.trimDark); ped.position.set(fx, 1.9, fz); this.scene.add(ped)
    const top = new THREE.Mesh(new THREE.CylinderGeometry(1.9, 0.7, 0.45, 20), M.trimWhite); top.position.set(fx, 3.15, fz); this.scene.add(top)
    const sph = new THREE.Mesh(new THREE.SphereGeometry(0.9, 18, 14), M.gold); sph.position.set(fx, 4.3, fz); this.scene.add(sph)
    this.addCollider(fx, fz, 10.5, 10.5, 'fountain')
    // kiosk
    const kx = x - 13, kz = z + 9
    const kiosk = new THREE.Mesh(new THREE.BoxGeometry(6, 3.2, 4.5), this.facadeMat('brick', 6, 3.2)); kiosk.position.set(kx, 1.72, kz); kiosk.castShadow = true; this.scene.add(kiosk)
    const kroof = new THREE.Mesh(new THREE.BoxGeometry(7.4, 0.35, 6), M.awningB); kroof.position.set(kx, 3.75, kz); this.scene.add(kroof)
    this.addCollider(kx, kz, 6, 4.5, 'kiosk')
    // KOVAL PLAZA letter sign
    const sign = this.signMesh('KOVAL PLAZA', 20, 4.8, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(9,16,26,0.9)', size: 140, sub: 'MEET ME IN THE CITY', texW: 1200, texH: 290 })
    sign.position.set(x, 5.4, z - 21.5); this.scene.add(sign)
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.45, 4.6, 0.45), M.trimDark); post.position.set(x + s * 8.6, 2.55, z - 21.5); this.scene.add(post) }
    // benches, planters, trees
    for (const [bx, bz, br] of [[x - 14, z - 8, 0], [x + 3, z - 10, 0], [x - 2, z + 16, Math.PI], [x + 19, z - 2, Math.PI / 2], [x - 20, z + 2, -Math.PI / 2]]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.32, 1.2), M.wood); bench.position.set(bx, 0.95, bz); bench.rotation.y = br; this.scene.add(bench)
      const back = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.9, 0.16), M.wood); back.position.set(bx + Math.sin(br) * 0.55, 1.5, bz + Math.cos(br) * 0.55); back.rotation.y = br; this.scene.add(back)
    }
    for (const [tx, tz, s] of [[x - 20, z - 15, 1.5], [x + 20, z + 15, 1.6], [x - 20, z + 17, 1.3], [x + 21, z - 16, 1.4], [x - 6, z - 18, 1.2], [x + 13, z + 21, 1.25]]) this.trees.push({ x: tx, z: tz, s, kind: 'round' })
  }

  buildPark(x, z, rnd) {
    const M = this.mats
    // pond
    const px = x + 12, pz = z + 4
    const pond = new THREE.Mesh(new THREE.CircleGeometry(9.5, 40), M.water); pond.rotation.x = -Math.PI / 2; pond.scale.set(1.25, 0.8, 1); pond.position.set(px, 0.17, pz); this.scene.add(pond)
    const pondEdge = new THREE.Mesh(new THREE.TorusGeometry(9.7, 0.5, 8, 44), M.concrete); pondEdge.rotation.x = Math.PI / 2; pondEdge.scale.set(1.25, 0.8, 1); pondEdge.position.set(px, 0.3, pz); this.scene.add(pondEdge)
    // paths
    const pathMat = this.groundMat(this.tex.stone, 6, 2, 0xe8dfcf)
    const p1 = new THREE.Mesh(new THREE.BoxGeometry(50, 0.07, 4), pathMat); p1.position.set(x, 0.16, z + 18); this.scene.add(p1)
    const p2 = new THREE.Mesh(new THREE.BoxGeometry(4, 0.07, 50), pathMat); p2.position.set(x - 8, 0.17, z); this.scene.add(p2)
    const p3 = new THREE.Mesh(new THREE.BoxGeometry(30, 0.07, 3.2), pathMat); p3.position.set(x + 8, 0.17, z - 15); p3.rotation.y = 0.55; this.scene.add(p3)
    // gazebo
    const gx = x - 13, gz = z - 7
    const base = new THREE.Mesh(new THREE.CylinderGeometry(4.6, 4.8, 0.5, 8), M.trimWhite); base.position.set(gx, 0.42, gz); this.scene.add(base)
    for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; const post = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.14, 4.2, 8), M.trimWhite); post.position.set(gx + Math.cos(a) * 4.1, 2.7, gz + Math.sin(a) * 4.1); this.scene.add(post) }
    const gRoof = new THREE.Mesh(new THREE.ConeGeometry(5.8, 3.0, 8), M.slate); gRoof.position.set(gx, 6.2, gz); gRoof.castShadow = true; this.scene.add(gRoof)
    const gTop = new THREE.Mesh(new THREE.SphereGeometry(0.35, 8, 8), M.gold); gTop.position.set(gx, 7.85, gz); this.scene.add(gTop)
    // flower beds & fountain
    for (let i = 0; i < 16; i++) {
      const a = i / 16 * TAU, r = 5 + (i % 3) * 2.2
      const fx = x - 10 + Math.cos(a) * r, fz = z + 13 + Math.sin(a) * r * 0.55
      const bed = new THREE.Mesh(new THREE.SphereGeometry(0.8, 8, 6), new THREE.MeshStandardMaterial({ color: [0xe76f8b, 0xf3c95a, 0xf4efe6, 0xc67bd6, 0xf08a4b][i % 5], roughness: 0.9 })); bed.scale.y = 0.65; bed.position.set(fx, 0.55, fz); this.scene.add(bed)
    }
    const sign = this.signMesh('CENTRAL PARK', 15, 3.4, { fg: '#f8f6ef', accent: '#f3c660', bg: 'rgba(12,30,20,0.88)', size: 130, sub: 'KOVAL CITY PARKS', texW: 1000, texH: 240 })
    sign.position.set(x - 12, 4.4, z + 23.5); this.scene.add(sign)
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 3.8, 0.35), M.trimDark); post.position.set(x - 12 + s * 6.4, 2.1, z + 23.5); this.scene.add(post) }
    // benches
    for (const [bx, bz, br] of [[x - 20, z + 17, 0], [x + 4, z + 17, 0], [x + 2, z - 2, Math.PI / 2], [x - 4, z + 8, Math.PI / 2]]) {
      const bench = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.3, 1.0), M.wood); bench.position.set(bx, 0.8, bz); bench.rotation.y = br; this.scene.add(bench)
    }
    // trees
    for (const [tx, tz, ts, kind] of [[-22, -20, 1.8, 'round'], [-14, -21, 1.5, 'pine'], [4, -22, 1.7, 'round'], [20, -19, 1.9, 'round'], [23, -8, 1.5, 'pine'], [-22, 4, 1.7, 'round'], [-21, -6, 1.4, 'round'], [21, 22, 1.6, 'round'], [9, 23, 1.4, 'round'], [-2, -14, 1.4, 'round'], [-1, 6, 1.5, 'pine']]) this.trees.push({ x: x + tx, z: z + tz, s: ts, kind })
  }

  // --- Emergency, services and remaining special blocks ---------------------
  buildPolice(x, z) {
    const M = this.mats, cz = z - 13, g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 44, d = 28, h = 13
    const mat = this.facadeMat('glass', w, h); mat.color.set(0xcfe2ff)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const band = new THREE.Mesh(new THREE.BoxGeometry(w + 0.5, 1.3, d + 0.5), new THREE.MeshStandardMaterial({ color: 0x1d4f9c, roughness: 0.5, metalness: 0.2 })); band.position.y = 4.4; g.add(band)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.5, d + 1.2), M.trimWhite); roof.position.y = h + 0.4; g.add(roof)
    const can = new THREE.Mesh(new THREE.BoxGeometry(16, 0.35, 5), M.trimDark); can.position.set(0, 4.2, d / 2 + 2.4); g.add(can)
    for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.BoxGeometry(0.35, 4.1, 0.35), M.trimWhite); col.position.set(s * 7, 2.2, d / 2 + 4.5); g.add(col) }
    const sign = this.signMesh('KCPD', 15, 4.2, { fg: '#ffffff', accent: '#7fb6ff', bg: 'rgba(10,26,54,0.94)', size: 150, sub: 'KOVAL CITY POLICE', texW: 900, texH: 260 })
    sign.position.set(0, h + 2.4, d / 2 - 0.3); g.add(sign)
    for (const sx of [-5, 5]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.3, 1.8, 0.3), M.trimDark); post.position.set(sx, h + 1.0, d / 2 - 0.5); g.add(post) }
    const beacon = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.35, 0.5), new THREE.MeshStandardMaterial({ color: 0x1f6fff, emissive: 0x1f6fff, emissiveIntensity: 2.5 })); beacon.position.set(0, h + 1.1, -d / 2 + 4); g.add(beacon)
    this.scene.add(g); this.addCollider(x, cz, w, d, 'police')
    // flag pole
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.1, 0.14, 12, 8), M.trimWhite); pole.position.set(x - 21, 6.2, cz + 20); this.scene.add(pole)
    const flag = new THREE.Mesh(new THREE.BoxGeometry(0.06, 2.2, 3.4), new THREE.MeshStandardMaterial({ color: 0x1f4f9c, roughness: 0.8 })); flag.position.set(x - 21, 11.2, cz + 21.7); this.scene.add(flag)
    // patrol cruisers
    for (const [dx, dz, ry] of [[-12, 22, 0.2], [10, 22.5, -0.15]]) {
      const car = this.spawnDisplayCar('Koval Cruiser S', x + dx, cz + dz + 8, ry, '#f3f5f7', 0.14)
      if (car) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(1.25, 0.16, 0.32), new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2c2c, emissiveIntensity: 2.2 })); bar.position.set(0, 1.28, -0.1); car.add(bar)
        const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.17, 0.34), new THREE.MeshStandardMaterial({ color: 0x2f7dff, emissive: 0x2f7dff, emissiveIntensity: 2.2 })); bar2.position.set(0.8, 1.28, -0.1); car.add(bar2)
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.25, 3.2), new THREE.MeshStandardMaterial({ color: 0x1d4f9c, roughness: 0.5 })); stripe.position.set(0, 0.62, 0); car.add(stripe)
      }
    }
  }

  buildFire(x, z) {
    const M = this.mats, cz = z - 13, g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 44, d = 28, h = 12
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), this.facadeMat('brick', w, h)); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.6, d + 1.5), M.roof); roof.position.y = h + 0.42; g.add(roof)
    for (const bx of [-13.5, 0, 13.5]) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(10.5, 6.6, 0.35), new THREE.MeshStandardMaterial({ color: 0xa32126, roughness: 0.6, metalness: 0.15 })); bay.position.set(bx, 3.5, d / 2 + 0.2); g.add(bay)
      for (let k = 0; k < 6; k++) { const slat = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.08, 0.38), M.trimWhite); slat.position.set(bx, 0.8 + k * 1.05, d / 2 + 0.23); g.add(slat) }
    }
    const sign = this.signMesh('KCFD', 15, 4.0, { fg: '#fff6ea', accent: '#ffcb6b', bg: 'rgba(66,14,14,0.94)', size: 150, sub: 'STATION 7 · FIRE & RESCUE', texW: 1000, texH: 260 })
    sign.position.set(0, h + 2.3, d / 2 - 0.2); g.add(sign)
    const stripe = new THREE.Mesh(new THREE.BoxGeometry(w + 0.4, 0.5, d + 0.4), new THREE.MeshStandardMaterial({ color: 0xf0c15b, roughness: 0.5 })); stripe.position.y = 8.0; g.add(stripe)
    this.scene.add(g); this.addCollider(x, cz, w, d, 'fire')
    const truck = this.spawnDisplayCar('Koval Hauler HD', x, cz + 23, 0, '#c52328', 0.14)
    if (truck) {
      const ladder = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.25, 8.5), new THREE.MeshStandardMaterial({ color: 0xdfe4e8, roughness: 0.35, metalness: 0.7 })); ladder.position.set(0, 2.3, -0.8); ladder.rotation.x = -0.08; truck.add(ladder)
      const bar = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.18, 0.36), new THREE.MeshStandardMaterial({ color: 0xff3b3b, emissive: 0xff2c2c, emissiveIntensity: 2.4 })); bar.position.set(0, 1.68, 0.55); truck.add(bar)
      const bar2 = new THREE.Mesh(new THREE.BoxGeometry(0.4, 0.19, 0.38), new THREE.MeshStandardMaterial({ color: 0x2f7dff, emissive: 0x2f7dff, emissiveIntensity: 2.4 })); bar2.position.set(0.92, 1.68, 0.55); truck.add(bar2)
    }
    for (let i = 0; i < 4; i++) { const hyd = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.22, 1.0, 8), M.red); hyd.position.set(x - 19 + i * 3.4, 0.6, cz + 14.5); this.scene.add(hyd) }
  }

  buildRepair(x, z) {
    const M = this.mats, cz = z - 11, g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 46, d = 28, h = 8.6
    const mat = this.facadeMat('dark', w, h)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.6, d + 2), M.roof); roof.position.y = h + 0.42; g.add(roof)
    for (const bx of [-14, 0, 14]) {
      const bay = new THREE.Mesh(new THREE.BoxGeometry(10.5, 5.6, 0.3), new THREE.MeshStandardMaterial({ color: 0x9aa1a8, roughness: 0.45, metalness: 0.45 })); bay.position.set(bx, 3.0, d / 2 + 0.2); g.add(bay)
      for (let k = 0; k < 5; k++) { const slat = new THREE.Mesh(new THREE.BoxGeometry(10.3, 0.08, 0.34), M.trimDark); slat.position.set(bx, 0.8 + k * 1.1, d / 2 + 0.22); g.add(slat) }
    }
    // checkered strip
    for (let i = 0; i < 22; i++) { const sq = new THREE.Mesh(new THREE.BoxGeometry(2.0, 0.42, 0.3), i % 2 ? M.trimWhite : M.trimDark); sq.position.set(-21 + i * 2, 6.6, d / 2 + 0.25); g.add(sq) }
    const sign = this.signMesh('KOVAL AUTO WORKS', 27, 4.7, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(10,14,20,0.95)', size: 135, sub: 'REPAIR · DETAIL · TUNE', texW: 1300, texH: 250 })
    sign.position.set(0, h + 3.3, d / 2 - 0.2); g.add(sign)
    for (const sx of [-10, 10]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.35, 2.2, 0.35), M.trimDark); post.position.set(sx, h + 1.2, d / 2 - 0.4); g.add(post) }
    this.scene.add(g); this.addCollider(x, cz, w, d, 'repair')
    // tires & crates dressing
    for (let i = 0; i < 9; i++) { const tire = new THREE.Mesh(new THREE.TorusGeometry(0.55, 0.22, 8, 14), new THREE.MeshStandardMaterial({ color: 0x131518, roughness: 0.9 })); tire.rotation.x = Math.PI / 2; tire.position.set(x - 20 + (i % 3) * 1.5, 0.3 + Math.floor(i / 3) * 0.42, cz + 17.5); this.scene.add(tire) }
    const c1 = this.spawnDisplayCar('Koval Sprint R', x - 14, cz + 24.5, 0.25, '#1f77d0', 0.14)
    const c2 = this.spawnDisplayCar('Aurelia S7', x + 15, cz + 25, -0.2, '#e8e3d8', 0.14)
    // workshop sign board
    const board = this.signMesh('OPEN · KOVAL MOTORS SERVICE', 14, 2.4, { fg: '#111820', accent: '#e5b343', bg: 'rgba(243,198,96,0.96)', size: 90, border: false, texW: 1100, texH: 190 })
    board.position.set(x + 6, 3.4, cz + 17.8); this.scene.add(board)
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.14, 3.0, 0.14), M.trimDark); post.position.set(x + 6 + s * 5.5, 1.9, cz + 17.8); this.scene.add(post) }
  }

  buildGas(x, z) {
    const M = this.mats
    // convenience store
    const sx = x + 14, sz = z - 16, sg = new THREE.Group(); sg.position.set(sx, 0, sz)
    const store = new THREE.Mesh(new THREE.BoxGeometry(18, 5.2, 13), this.facadeMat('white', 18, 5.2)); store.position.y = 2.72; store.castShadow = true; sg.add(store)
    const sroof = new THREE.Mesh(new THREE.BoxGeometry(19.5, 0.5, 14.5), M.trimDark); sroof.position.y = 5.55; sg.add(sroof)
    const fascia = new THREE.Mesh(new THREE.BoxGeometry(19.7, 1.0, 14.7), M.red); fascia.position.y = 5.95; sg.add(fascia)
    const ssign = this.signMesh('KOVAL FUEL', 11, 2.5, { fg: '#fff8ea', accent: '#ffd06a', bg: 'transparent', border: false, size: 140 }); ssign.position.set(0, 5.95, 7.4); sg.add(ssign)
    this.scene.add(sg); this.addCollider(sx, sz, 18, 13, 'gas-store')
    // canopy
    const cx = x - 5, cz = z + 2
    const can = new THREE.Mesh(new THREE.BoxGeometry(36, 1.0, 17), M.trimWhite); can.position.set(cx, 6.2, cz); can.castShadow = true; this.scene.add(can)
    const canBand = new THREE.Mesh(new THREE.BoxGeometry(36.4, 1.2, 17.4), M.red); canBand.position.set(cx, 6.15, cz); this.scene.add(canBand)
    const canSign = this.signMesh('KOVAL FUEL', 14, 2.6, { fg: '#ffffff', accent: '#ffd06a', bg: 'transparent', border: false, size: 150 }); canSign.position.set(cx, 6.2, cz + 8.75); this.scene.add(canSign)
    const underLight = new THREE.Mesh(new THREE.BoxGeometry(30, 0.12, 10), new THREE.MeshStandardMaterial({ color: 0xfff5dd, emissive: 0xffe9bd, emissiveIntensity: 1.2 })); underLight.position.set(cx, 5.65, cz); this.scene.add(underLight)
    for (const px of [-16, 16]) for (const pz of [-7, 7]) { const col = new THREE.Mesh(new THREE.BoxGeometry(0.65, 5.7, 0.65), M.trimWhite); col.position.set(cx + px, 3.0, cz + pz); this.scene.add(col); this.addCollider(cx + px, cz + pz, 1.1, 1.1, 'gas-col') }
    // pumps
    for (const px of [-9, 2, 11]) {
      const pump = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.2, 0.9), M.trimWhite); pump.position.set(cx + px, 1.25, cz); pump.castShadow = true; this.scene.add(pump)
      const screen = new THREE.Mesh(new THREE.BoxGeometry(0.8, 0.55, 0.06), new THREE.MeshStandardMaterial({ color: 0x0c1c26, emissive: 0x39c6d6, emissiveIntensity: 1.0 })); screen.position.set(cx + px, 1.85, cz + 0.48); this.scene.add(screen)
      const band = new THREE.Mesh(new THREE.BoxGeometry(1.56, 0.32, 0.96), M.red); band.position.set(cx + px, 2.2, cz); this.scene.add(band)
      this.addCollider(cx + px, cz, 2.2, 2.2, 'pump')
      const island = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.22, 1.8), M.concrete); island.position.set(cx + px, 0.25, cz); this.scene.add(island)
    }
    // price pylon
    const py = new THREE.Mesh(new THREE.BoxGeometry(0.7, 8.5, 0.7), M.trimWhite); py.position.set(x - 22, 4.4, z - 14); this.scene.add(py)
    const priceTex = this.signTexture('KOVAL FUEL', { sub: '95 · 1.89   98 · 2.09   EV · 0.42', fg: '#ffffff', accent: '#ffd06a', bg: 'rgba(20,10,10,0.95)', size: 120, texW: 700, texH: 360, height: 360 })
    const price = new THREE.Mesh(new THREE.PlaneGeometry(5.2, 2.7), new THREE.MeshBasicMaterial({ map: priceTex, transparent: true, toneMapped: false })); price.position.set(x - 22, 9.6, z - 13.6); this.scene.add(price)
    for (const s of [-1, 1]) { const post = new THREE.Mesh(new THREE.BoxGeometry(0.18, 3.4, 0.18), M.trimDark); post.position.set(x - 22 + s * 2.1, 8.9, z - 14.1); this.scene.add(post) }
  }

  buildGym(x, z) {
    const M = this.mats, cz = z - 13, g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 42, d = 26, h = 11.5
    const mat = this.facadeMat('dark', w, h)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.4, 0.5, d + 1.4), M.trimDark); roof.position.y = h + 0.38; g.add(roof)
    const neon = new THREE.Mesh(new THREE.BoxGeometry(w - 4, 0.16, 0.3), new THREE.MeshBasicMaterial({ color: 0x45dfd0, toneMapped: false })); neon.position.set(0, 4.3, d / 2 + 0.35); g.add(neon)
    const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 6, 3.2, 0.25), M.glassClear); glass.position.set(0, 2.2, d / 2 + 0.15); g.add(glass)
    const sign = this.signMesh('IRON KOVAL', 22, 4.8, { fg: '#ffffff', accent: '#45dfd0', bg: 'rgba(8,14,20,0.94)', size: 150, sub: 'FITNESS CLUB', texW: 1100, texH: 260 })
    sign.position.set(0, 8.3, d / 2 + 0.35); g.add(sign)
    this.scene.add(g); this.addCollider(x, cz, w, d, 'gym')
    for (let i = 0; i < 3; i++) {
      const rack = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.35, 2.2), M.trimDark); rack.position.set(x - 15 + i * 2.9, 0.38, cz + 19); this.scene.add(rack)
      const plates = new THREE.Mesh(new THREE.CylinderGeometry(0.55, 0.55, 0.35, 14), M.trimDark); plates.rotation.x = Math.PI / 2; plates.position.set(x - 15.8 + i * 2.9, 1.4, cz + 18.3); this.scene.add(plates)
      const bar = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 2.2, 8), M.chrome); bar.position.set(x - 15.8 + i * 2.9, 1.4, cz + 18.3); this.scene.add(bar)
    }
  }

  buildHospital(x, z) {
    const M = this.mats, cz = z - 9, g = new THREE.Group(); g.position.set(x, 0, cz)
    const pw = 46, pd = 34, ph = 8
    const pod = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), this.facadeMat('dark', pw, ph)); pod.position.y = ph / 2 + 0.12; pod.castShadow = true; g.add(pod)
    const pcap = new THREE.Mesh(new THREE.BoxGeometry(pw + 1, 0.5, pd + 1), M.trimWhite); pcap.position.y = ph + 0.35; g.add(pcap)
    const w = 32, d = 24, h = 34
    const mat = this.facadeMat('white', w, h)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = ph + 0.5 + h / 2; body.castShadow = true; g.add(body)
    const top = ph + 0.5 + h
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.8, d + 1.5), M.trimWhite); cap.position.y = top + 0.3; g.add(cap)
    // helipad
    const pad = new THREE.Mesh(new THREE.CylinderGeometry(7, 7, 0.3, 28), M.trimDark); pad.position.y = top + 0.9; g.add(pad)
    const ring = new THREE.Mesh(new THREE.TorusGeometry(6.2, 0.25, 8, 36), M.trimWhite); ring.rotation.x = Math.PI / 2; ring.position.y = top + 1.1; g.add(ring)
    for (const s of [-1, 1]) { const bar = new THREE.Mesh(new THREE.BoxGeometry(0.6, 0.12, 4.2), M.trimWhite); bar.position.set(s * 1.6, top + 1.12, 0); g.add(bar) }
    const hbar = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.12, 0.65), M.trimWhite); hbar.position.y = top + 1.12; g.add(hbar)
    // red cross
    for (const [cw, ch] of [[5.2, 1.7], [1.7, 5.2]]) { const c = new THREE.Mesh(new THREE.BoxGeometry(cw, ch, 0.4), new THREE.MeshStandardMaterial({ color: 0xd42b32, emissive: 0x8a1218, emissiveIntensity: 0.6 })); c.position.set(0, ph + 4.8, pd / 2 + 0.4); g.add(c) }
    const sign = this.signMesh('KOVAL MEDICAL', 28, 5.4, { fg: '#ffffff', accent: '#75c7ee', bg: 'rgba(10,20,34,0.93)', size: 140, sub: '24/7 EMERGENCY & WELLNESS', texW: 1200, texH: 250 })
    sign.position.set(0, top - 4.2, d / 2 + 0.5); g.add(sign)
    const can = new THREE.Mesh(new THREE.BoxGeometry(19, 0.4, 6.2), M.trimWhite); can.position.set(0, 5.2, pd / 2 + 3.4); g.add(can)
    const redLine = new THREE.Mesh(new THREE.BoxGeometry(19.2, 0.16, 0.3), new THREE.MeshBasicMaterial({ color: 0xff4952, toneMapped: false })); redLine.position.set(0, 4.98, pd / 2 + 6.4); g.add(redLine)
    for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.28, 5.0, 10), M.trimWhite); col.position.set(s * 8.4, 2.7, pd / 2 + 5.8); g.add(col) }
    this.scene.add(g); this.addCollider(x, cz, pw, pd, 'hospital')
  }

  buildMedia(x, z) {
    const M = this.mats, cz = z - 8, g = new THREE.Group(); g.position.set(x, 0, cz)
    const w = 42, d = 32, h = 22
    const mat = this.facadeMat('glass', w, h); mat.color.set(0xc4dff2)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = h / 2 + 0.12; body.castShadow = true; g.add(body)
    const roof = new THREE.Mesh(new THREE.BoxGeometry(w + 1.5, 0.7, d + 1.5), M.trimDark); roof.position.y = h + 0.45; g.add(roof)
    for (const sx of [-15, -5, 5, 15]) { const fin = new THREE.Mesh(new THREE.BoxGeometry(0.7, h + 2, 0.9), M.trimWhite); fin.position.set(sx, h / 2 + 0.5, d / 2 + 0.45); g.add(fin) }
    const sign = this.signMesh('KOVAL MEDIA', 25, 5.2, { fg: '#ffffff', accent: '#45dfd0', bg: 'rgba(8,14,22,0.94)', size: 150, sub: 'STUDIOS · BROADCAST · CREATORS', texW: 1200, texH: 260 })
    sign.position.set(0, h - 3.2, d / 2 + 0.85); g.add(sign)
    // satellite dish
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.2, 0.3, 2.4, 8), M.trimWhite); pole.position.set(-12, h + 1.8, 4); g.add(pole)
    const dish = new THREE.Mesh(new THREE.SphereGeometry(3.2, 16, 10, 0, TAU, 0, Math.PI * 0.4), M.trimWhite); dish.position.set(-12, 5.2, 4); dish.rotation.x = -1.0; dish.rotation.z = 0.4; g.add(dish)
    this.scene.add(g); this.addCollider(x, cz, w, d, 'media')
  }

  buildHotel(x, z) {
    const M = this.mats, cz = z - 12, g = new THREE.Group(); g.position.set(x, 0, cz)
    const pw = 44, pd = 28, ph = 10
    const pod = new THREE.Mesh(new THREE.BoxGeometry(pw, ph, pd), this.facadeMat('glass', pw, ph)); pod.position.y = ph / 2 + 0.12; pod.castShadow = true; g.add(pod)
    const pcap = new THREE.Mesh(new THREE.BoxGeometry(pw + 2, 0.6, pd + 2), M.trimWhite); pcap.position.y = ph + 0.4; g.add(pcap)
    const w = 28, d = 22, h = 34
    const mat = this.facadeMat('white', w, h); mat.color.set(0xfff8ee)
    const body = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); body.position.y = ph + 0.6 + h / 2; body.castShadow = true; g.add(body)
    const top = ph + 0.6 + h
    const cap = new THREE.Mesh(new THREE.BoxGeometry(w + 2, 0.9, d + 2), M.trimWhite); cap.position.y = top + 0.35; g.add(cap)
    const roofDeck = new THREE.Mesh(new THREE.BoxGeometry(w - 2, 0.15, d - 2), M.wood); roofDeck.position.y = top + 0.86; g.add(roofDeck)
    const sign = this.signMesh('SORA BEACH HOTEL', 27, 5.0, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(9,20,32,0.92)', size: 135, sub: 'OCEANFRONT LUXURY', texW: 1300, texH: 250 })
    sign.position.set(0, top - 4.5, d / 2 + 0.4); g.add(sign)
    const sign2 = this.signMesh('SORA', 13, 4.0, { fg: '#ffffff', accent: '#f3c660', bg: 'rgba(9,20,32,0.92)', border: false, size: 160 }); sign2.position.set(w / 2 + 0.35, ph + 6.5, 0); sign2.rotation.y = Math.PI / 2; g.add(sign2)
    const can = new THREE.Mesh(new THREE.BoxGeometry(18, 0.4, 6.5), M.trimWhite); can.position.set(0, 5.1, pd / 2 + 3.8); g.add(can)
    for (const s of [-1, 1]) { const col = new THREE.Mesh(new THREE.CylinderGeometry(0.28, 0.38, 5.0, 10), M.trimWhite); col.position.set(s * 8, 2.6, pd / 2 + 6.4); g.add(col) }
    this.scene.add(g); this.addCollider(x, cz, pw, pd, 'hotel')
    // palms & pool terrace beside the hotel
    this.palms.push({ x: x - 21, z: cz + 18, s: 1.35 }, { x: x + 21, z: cz + 18, s: 1.25 }, { x: x - 23, z: cz + 2, s: 1.2 })
  }

  // =========================================================================
  // KOVAL MANSION — three-floor estate, creator studio, spa wing, gardens
  // =========================================================================
  makeMansionInteriorTexture(level) {
    return canvasTexture(1024, 192, (g, w, h) => {
      const r = rng(level * 131 + 9)
      const sky = g.createLinearGradient(0, 0, 0, h); sky.addColorStop(0, '#102436'); sky.addColorStop(0.55, '#173247'); sky.addColorStop(1, '#0c1a26'); g.fillStyle = sky; g.fillRect(0, 0, w, h)
      const rooms = 4, rw = w / rooms
      for (let i = 0; i < rooms; i++) {
        const x0 = i * rw
        // warm interior glow
        const glow = g.createRadialGradient(x0 + rw * 0.5, h * 0.48, 8, x0 + rw * 0.5, h * 0.55, rw * 0.68)
        glow.addColorStop(0, 'rgba(255,205,128,0.82)'); glow.addColorStop(0.5, 'rgba(240,160,80,0.42)'); glow.addColorStop(1, 'rgba(230,140,70,0)')
        g.fillStyle = glow; g.fillRect(x0, 0, rw, h)
        // floor and ceiling
        g.fillStyle = 'rgba(40,22,12,0.55)'; g.fillRect(x0, h - 28, rw, 28)
        g.fillStyle = 'rgba(255,238,205,0.35)'; g.fillRect(x0, 12, rw, 5)
        // window mullions
        g.fillStyle = '#0b1219'; g.fillRect(x0 - 4, 0, 8, h); g.fillRect(x0 + rw / 2 - 2, 0, 4, h)
        g.fillStyle = 'rgba(200,225,245,0.35)'; g.fillRect(x0 + rw / 2 - 12, 20, 3, h * 0.6); g.fillRect(x0 + 22, 20, 2, h * 0.5)
        // curtains
        for (const cx of [x0 + 8, x0 + rw - 44]) {
          g.fillStyle = 'rgba(240,232,220,0.5)'; g.fillRect(cx, 8, 34, h - 8)
          for (let k = 0; k < 5; k++) { g.fillStyle = 'rgba(110,90,70,0.18)'; g.fillRect(cx + 5 + k * 6, 8, 2, h - 8) }
        }
        // room silhouette
        const kind = (i + level) % 4
        g.fillStyle = 'rgba(36,22,14,0.78)'
        if (kind === 0) { // sofa & lamp
          g.fillRect(x0 + 62, h - 74, rw - 130, 44); g.fillRect(x0 + 56, h - 86, 24, 58); g.fillRect(x0 + rw - 76, h - 86, 24, 58)
          g.fillRect(x0 + 30, h - 108, 5, 80); g.beginPath(); g.moveTo(x0 + 16, h - 88); g.lineTo(x0 + 50, h - 88); g.lineTo(x0 + 40, h - 116); g.lineTo(x0 + 26, h - 116); g.fill()
          g.fillStyle = 'rgba(255,220,150,0.85)'; g.beginPath(); g.arc(x0 + 33, h - 92, 10, 0, TAU); g.fill()
        } else if (kind === 1) { // bed + pendant
          g.fillRect(x0 + 54, h - 62, rw - 112, 36); g.fillRect(x0 + 44, h - 92, 16, 66)
          g.fillStyle = 'rgba(230,215,195,0.62)'; g.fillRect(x0 + 64, h - 70, rw - 132, 18)
          g.fillStyle = 'rgba(255,226,160,0.95)'; g.beginPath(); g.arc(x0 + 68, h - 118, 9, 0, TAU); g.fill()
          g.beginPath(); g.arc(x0 + rw - 68, h - 118, 9, 0, TAU); g.fill()
        } else if (kind === 2) { // bookshelf + plants + chandelier
          for (let s = 0; s < 3; s++) { g.fillRect(x0 + 34, 44 + s * 34, 84, 26); g.fillStyle = 'rgba(255,200,120,0.35)'; for (let b = 0; b < 6; b++) g.fillRect(x0 + 40 + b * 12, 48 + s * 34, 7, 18); g.fillStyle = 'rgba(36,22,14,0.78)' }
          g.fillStyle = 'rgba(255,232,175,0.8)'; for (let k = 0; k < 5; k++) g.fillRect(x0 + rw * 0.45 + k * 13, 30, 8, 16)
          g.fillStyle = 'rgba(36,22,14,0.78)'; g.fillRect(x0 + rw * 0.45 - 14, 16, 96, 5)
          g.fillStyle = 'rgba(36,22,14,0.7)'; g.fillRect(x0 + rw - 82, h - 96, 34, 66); g.beginPath(); g.arc(x0 + rw - 65, h - 110, 34, 0, TAU); g.fill()
        } else { // dining table + art
          g.fillRect(x0 + 58, h - 62, rw - 116, 10); g.fillRect(x0 + 68, h - 54, 8, 30); g.fillRect(x0 + rw - 84, h - 54, 8, 30)
          g.fillStyle = 'rgba(255,230,180,0.85)'; for (let k = 0; k < 3; k++) { g.beginPath(); g.arc(x0 + rw * 0.3 + k * 44, 42, 8, 0, TAU); g.fill() }
          g.fillStyle = 'rgba(36,22,14,0.78)'; g.fillRect(x0 + 60, h - 104, 54, 34); g.fillRect(x0 + rw - 114, h - 104, 54, 34)
        }
        // plant
        g.fillStyle = 'rgba(24,58,38,0.8)'; g.beginPath(); g.arc(x0 + rw - 26, h - 62, 17, 0, TAU); g.fill(); g.fillRect(x0 + rw - 32, h - 54, 12, 28)
      }
      g.fillStyle = 'rgba(255,255,255,0.05)'; g.beginPath(); g.moveTo(0, 0); g.lineTo(w * 0.3, 0); g.lineTo(w * 0.12, h); g.lineTo(0, h); g.fill()
    }, false)
  }

  buildMansion() {
    this.trees = this.trees || []; this.palms = this.palms || []
    const white = new THREE.MeshStandardMaterial({ color: 0xefe9df, roughness: 0.58, metalness: 0.03 })
    const whiteWarm = new THREE.MeshStandardMaterial({ color: 0xe4dbcb, roughness: 0.66, metalness: 0.02 })
    const woodDark = new THREE.MeshStandardMaterial({ color: 0x4b3424, roughness: 0.6, metalness: 0.05 })
    const wood = new THREE.MeshStandardMaterial({ map: this.tex.wood.clone(), color: 0xe0b783, roughness: 0.58 }); wood.map.needsUpdate = true; wood.map.repeat.set(4, 2)
    const woodDeck = new THREE.MeshStandardMaterial({ map: this.tex.wood.clone(), color: 0xd8ad79, roughness: 0.62 }); woodDeck.map.needsUpdate = true; woodDeck.map.repeat.set(10, 2)
    const floorWood = new THREE.MeshStandardMaterial({ map: this.tex.wood.clone(), color: 0xe6c08a, roughness: 0.5 }); floorWood.map.needsUpdate = true; floorWood.map.repeat.set(8, 4)
    const floorDark = new THREE.MeshStandardMaterial({ map: this.tex.wood.clone(), color: 0x9b7651, roughness: 0.55 }); floorDark.map.needsUpdate = true; floorDark.map.repeat.set(5, 4)
    const marble = new THREE.MeshStandardMaterial({ color: 0xe8e3da, roughness: 0.24, metalness: 0.08 })
    const darkMarble = new THREE.MeshStandardMaterial({ color: 0x24272d, roughness: 0.28, metalness: 0.2 })
    const blackGloss = new THREE.MeshPhysicalMaterial({ color: 0x08090c, roughness: 0.08, metalness: 0.35, clearcoat: 1.0, clearcoatRoughness: 0.05, envMapIntensity: 1.5 })
    const gold = new THREE.MeshStandardMaterial({ color: 0xd2a64c, roughness: 0.26, metalness: 0.9, envMapIntensity: 1.4 })
    const cream = new THREE.MeshStandardMaterial({ color: 0xe9e0d1, roughness: 0.86 })
    const charcoal = new THREE.MeshStandardMaterial({ color: 0x262b33, roughness: 0.82 })
    const velvet = new THREE.MeshStandardMaterial({ color: 0x6f2937, roughness: 0.88 })
    const tealFabric = new THREE.MeshStandardMaterial({ color: 0x255c63, roughness: 0.86 })
    const green = new THREE.MeshStandardMaterial({ color: 0x3f7747, roughness: 0.88 })
    const glassPane = new THREE.MeshPhysicalMaterial({ color: 0x8fc4dc, roughness: 0.04, metalness: 0.25, transparent: true, opacity: 0.2, envMapIntensity: 1.8, side: THREE.DoubleSide, depthWrite: false })
    const glassRail = new THREE.MeshPhysicalMaterial({ color: 0xa9d6ea, roughness: 0.05, metalness: 0.2, transparent: true, opacity: 0.3, envMapIntensity: 1.4, side: THREE.DoubleSide, depthWrite: false })
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x1b2027, roughness: 0.4, metalness: 0.55 })
    const ceilingGlowMat = new THREE.MeshBasicMaterial({ color: 0xffe6bd, toneMapped: false })
    const wallGlowMat = new THREE.MeshBasicMaterial({ color: 0xffd591, toneMapped: false })
    const neonTeal = new THREE.MeshBasicMaterial({ color: 0x48e5d8, toneMapped: false })
    const neonPink = new THREE.MeshBasicMaterial({ color: 0xff5b9d, toneMapped: false })
    const neonWarm = new THREE.MeshBasicMaterial({ color: 0xffc46b, toneMapped: false })
    const MM = this.mansionMats = { white, whiteWarm, woodDark, wood, woodDeck, floorWood, floorDark, marble, darkMarble, blackGloss, gold, cream, charcoal, velvet, tealFabric, green, glassPane, glassRail, frameMat, ceilingGlowMat, wallGlowMat, neonTeal, neonPink, neonWarm }
    this.mansionWindowMats = []
    this.mansionLights = []
    this.ambientGardenMats = []

    const B = (w, h, d, mat, x, y, z, parent = this.scene, cast = true, recv = false) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat); m.position.set(x, y, z); if (cast) m.castShadow = true; if (recv) m.receiveShadow = true; parent.add(m); return m
    }
    this.mBox = B
    const col = (x, z, w, d, tag = 'mansion') => this.addCollider(x, z, w, d, tag)
    this.mansionBounds = { minX: -371, maxX: -237, minZ: 97, maxZ: 203 }

    // --- Foundations & floors ------------------------------------------------
    B(104, 0.16, 23.4, whiteWarm, -300, 0.05, 165.2, this.scene, false, true)
    B(44, 0.14, 22, floorWood, -300, 0.08, 165, this.scene, false, true)
    B(28, 0.14, 20, floorDark, -264, 0.08, 166, this.scene, false, true)
    B(28, 0.14, 20, floorWood, -336, 0.08, 166, this.scene, false, true)

    // --- Main house shell: ground floor --------------------------------------
    const mainX = -300, mainZ = 165, mainW = 44, mainD = 22
    // ground back glass + piers
    B(43.4, 5.25, 0.1, glassPane, mainX, 2.8, 154.12)
    B(0.7, 5.7, 0.5, white, -321.6, 2.97, 154.15); B(0.7, 5.7, 0.5, white, -278.4, 2.97, 154.15)
    for (let x = -318; x < -280; x += 4.2) B(0.16, 5.35, 0.22, frameMat, x, 2.8, 154.05)
    B(44, 0.5, 0.22, frameMat, mainX, 0.3, 154.08)
    // front glass left/right of door
    B(19, 5.25, 0.1, glassPane, -312.5, 2.8, 175.9)
    B(19, 5.25, 0.1, glassPane, -287.5, 2.8, 175.9)
    for (const x of [-321.2, -318, -314, -310, -306.4, -293.6, -290, -286, -282, -278.8]) B(0.16, 5.35, 0.22, frameMat, x, 2.8, 175.98)
    B(0.7, 5.9, 0.55, white, -321.6, 3.07, 175.85); B(0.7, 5.9, 0.55, white, -278.4, 3.07, 175.85)
    B(0.38, 5.6, 0.55, frameMat, -303, 2.95, 175.85); B(0.38, 5.6, 0.55, frameMat, -297, 2.95, 175.85)
    B(6.3, 0.45, 0.55, frameMat, -300, 5.5, 175.85)
    col(-312.5, 176, 19, 0.45); col(-287.5, 176, 19, 0.45); col(-300, 154, 44, 0.4)
    // side/shared walls ground with 8m archway between rooms
    col(-322, 159.2, 0.4, 9); col(-322, 173.4, 0.4, 5.2)
    col(-278, 159.2, 0.4, 9); col(-278, 173.4, 0.4, 5.2)
    // visual frames around archways
    for (const x of [-322, -278]) { B(0.3, 5.6, 0.9, white, x, 2.85, 163.4); B(0.3, 5.6, 0.9, white, x, 2.85, 170.9); B(0.32, 0.55, 7.2, white, x, 5.1, 167.3) }

    // --- Upper floors (2 & 3) with glowing interior window walls -------------
    const floorBases = [5.8, 11.4]
    const floorH = 5.6
    for (let lv = 0; lv < 2; lv++) {
      const y0 = floorBases[lv]
      // slabs / cornice
      B(44.9, 0.46, 22.9, white, mainX, y0 + 0.08, mainZ)
      const tex = this.makeMansionInteriorTexture(lv + 1)
      const mat = new THREE.MeshBasicMaterial({ map: tex, toneMapped: false, color: 0xd8d8d8 }); this.mansionWindowMats.push(mat)
      const back = new THREE.Mesh(new THREE.PlaneGeometry(42.6, 5.0), mat); back.position.set(mainX, y0 + 0.48 + 2.5, 175.7); this.scene.add(back)
      const matBack = mat.clone(); matBack.color.set(0xc8ccd2); this.mansionWindowMats.push(matBack)
      const front = new THREE.Mesh(new THREE.PlaneGeometry(42.6, 5.0), matBack); front.rotation.y = Math.PI; front.position.set(mainX, y0 + 0.48 + 2.5, 154.3); this.scene.add(front)
      // glass sheen + mullions
      B(43.4, 5.05, 0.06, glassPane, mainX, y0 + 0.48 + 2.5, 175.95, this.scene, false)
      B(43.4, 5.05, 0.06, glassPane, mainX, y0 + 0.48 + 2.5, 154.05, this.scene, false)
      for (let x = -320; x <= -280; x += 4.0) {
        B(0.2, 5.2, 0.3, white, x, y0 + 0.48 + 2.5, 175.85)
        B(0.2, 5.2, 0.3, white, x, y0 + 0.48 + 2.5, 154.15)
      }
      B(0.8, 5.65, 0.7, white, -321.7, y0 + 2.9, 175.7); B(0.8, 5.65, 0.7, white, -278.3, y0 + 2.9, 175.7)
      B(0.8, 5.65, 0.7, white, -321.7, y0 + 2.9, 154.3); B(0.8, 5.65, 0.7, white, -278.3, y0 + 2.9, 154.3)
      // end walls
      B(0.36, floorH, 22, white, -322.15, y0 + 2.8, 165)
      B(0.36, floorH, 22, white, -277.85, y0 + 2.8, 165)
      // wood slat feature on west upper wall
      for (let k = 0; k < 12; k++) B(0.1, 0.3, 12, wood, -322.38, y0 + 0.7 + k * 0.4, 165, this.scene, false)
      // balconies
      if (lv === 0) {
        B(22, 0.24, 2.4, white, -310, y0 - 0.08, 177.25)
        B(22, 0.95, 0.07, glassRail, -310, y0 + 0.55, 178.4, this.scene, false)
        B(0.07, 0.95, 2.4, glassRail, -321, y0 + 0.55, 177.25, this.scene, false); B(0.07, 0.95, 2.4, glassRail, -299, y0 + 0.55, 177.25, this.scene, false)
        B(22, 0.1, 0.14, gold, -310, y0 + 1.05, 178.42, this.scene, false)
        B(5.2, 0.08, 1.0, cream, -314, y0 + 0.75, 177.3); B(5.2, 0.08, 1.0, cream, -304, y0 + 0.75, 177.3)
      } else {
        B(16, 0.24, 2.1, white, -289, y0 - 0.08, 177.1)
        B(16, 0.95, 0.07, glassRail, -289, y0 + 0.55, 178.15, this.scene, false)
        B(0.07, 0.95, 2.1, glassRail, -297, y0 + 0.55, 177.1, this.scene, false); B(0.07, 0.95, 2.1, glassRail, -281, y0 + 0.55, 177.1, this.scene, false)
        B(16, 0.1, 0.14, gold, -289, y0 + 1.05, 178.17, this.scene, false)
        B(4.4, 0.08, 0.9, cream, -293, y0 + 0.75, 177.15); B(4.4, 0.08, 0.9, cream, -285, y0 + 0.75, 177.15)
      }
    }
    // interior ceilings for upper floors (not visible mostly) and roof
    B(44, 0.25, 22, white, mainX, 11.32, mainZ)
    // Front columns & entrance canopy
    B(14.6, 0.4, 5.2, white, -300, 5.95, 178.3)
    B(14.8, 0.14, 0.3, wood, -300, 5.72, 180.85)
    for (const x of [-305.6, -294.4]) { B(0.55, 5.7, 0.55, white, x, 2.95, 180.3); col(x, 180.3, 0.7, 0.7, 'porch') }
    // front steps (visual)
    for (let s = 0; s < 3; s++) B(11, 0.12, 3.2 - s * 0.8, marble, -300, 0.1 + (2 - s) * 0.06, 178.3 + s * 0.7, this.scene, false, true)

    // --- Front pivot doors ---------------------------------------------------
    const mkDoor = (pivotX, dir) => {
      const pivot = new THREE.Group(); pivot.position.set(pivotX, 0.14, 175.9)
      const w = 3.0
      const glass = new THREE.Mesh(new THREE.BoxGeometry(w - 0.2, 4.5, 0.08), glassPane); glass.position.set(dir * w / 2, 2.45, 0); pivot.add(glass)
      const fr = new THREE.Mesh(new THREE.BoxGeometry(w, 0.2, 0.16), frameMat); fr.position.set(dir * w / 2, 4.78, 0); pivot.add(fr)
      const fb = new THREE.Mesh(new THREE.BoxGeometry(w, 0.24, 0.16), frameMat); fb.position.set(dir * w / 2, 0.14, 0); pivot.add(fb)
      const fe = new THREE.Mesh(new THREE.BoxGeometry(0.16, 4.7, 0.16), frameMat); fe.position.set(dir * (w - 0.08), 2.45, 0); pivot.add(fe)
      const fi = new THREE.Mesh(new THREE.BoxGeometry(0.1, 4.6, 0.16), frameMat); fi.position.set(dir * 0.05, 2.45, 0); pivot.add(fi)
      const handle = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.3, 0.24), gold); handle.position.set(dir * (w - 0.38), 2.35, 0); pivot.add(handle)
      this.scene.add(pivot); return { pivot, dir }
    }
    this.frontDoor = { left: mkDoor(-303, 1), right: mkDoor(-297, -1), open: 0, target: 0 }

    // --- Main roof & rooftop terrace -----------------------------------------
    B(46.8, 0.55, 24.6, white, mainX, 17.3, 165)
    B(46.8, 0.14, 0.6, wood, mainX, 16.98, 177.1, this.scene, false)
    // glass railing around roof
    for (const [w, d, x, z] of [[46.2, 0.08, -300, 176.9], [46.2, 0.08, -300, 153.1], [0.08, 23.8, -322.9, 165], [0.08, 23.8, -277.1, 165]]) {
      B(w, 0.9, d, glassRail, x, 18.15, z, this.scene, false)
      B(w === 0.08 ? 0.12 : w, 0.08, w === 0.08 ? 0.12 : d, gold, x, 18.63, z, this.scene, false)
    }
    for (let x = -321; x <= -279; x += 4.2) { B(0.1, 1.0, 0.1, frameMat, x, 18.12, 176.9, this.scene, false); B(0.1, 1.0, 0.1, frameMat, x, 18.12, 153.1, this.scene, false) }
    // rooftop deck & pergola lounge
    B(30, 0.1, 9.5, woodDeck, -295, 17.62, 168.8, this.scene, false, true)
    for (const px of [-305, -289]) for (const pz of [165.2, 173.2]) B(0.25, 3.0, 0.25, frameMat, px, 19.1, pz)
    for (let k = 0; k < 11; k++) B(17, 0.12, 0.28, wood, -297, 20.65, 165.0 + k * 0.82, this.scene, false)
    B(17, 0.2, 0.25, frameMat, -297, 20.78, 165.2); B(17, 0.2, 0.25, frameMat, -297, 20.78, 173.2)
    // rooftop sofas & table
    this.mSofa(-301, 170.3, 0, cream, 4.6, 1.7, true); this.mSofa(-288.2, 169.2, -Math.PI / 2, charcoal, 4.2, 1.7, true)
    B(2.6, 0.35, 1.5, woodDark, -295.2, 17.98, 169.6); B(2.8, 0.1, 1.7, marble, -295.2, 18.2, 169.6)
    // fire bowl
    this.mCyl(80, 92, 0.8, 0.55, darkMarble, -294.2, 17.95, 170.0, true)
    this.mCyl(62, 74, 0.05, 0.08, new THREE.MeshBasicMaterial({ color: 0xff9c3a, toneMapped: false }), -294.2, 18.25, 170.0, false)
    // planters
    for (const px of [-319, -312, -283, -280.5]) { B(2.4, 0.9, 2.4, whiteWarm, px, 17.95, 159.2); B(2.0, 1.0, 2.0, green, px, 18.85, 159.2); this.trees.push({ x: px, z: 159.2, s: 0.9, kind: 'bush', y: 18.5 }) }

    // --- East wing: Koval Creator Studio -------------------------------------
    const ex = -264, ez = 166
    B(28.3, 5.6, 0.28, white, ex, 2.94, 156.15)
    B(0.3, 5.6, 20, white, -250.15, 2.94, ez)
    B(5, 5.6, 0.3, white, -275.5, 2.94, 176.0); B(9, 5.6, 0.3, white, -254.5, 2.94, 176.0)
    B(28, 0.55, 0.45, white, ex, 5.28, 176.0)
    B(0.28, 5.25, 0.42, frameMat, -273, 2.72, 176.02); B(0.28, 5.25, 0.42, frameMat, -259, 2.72, 176.02)
    for (const gx of [-265.3, -261, -278 + 1.5]) B(0.14, 5.1, 0.2, frameMat, gx, 2.8, 176.06)
    col(-275.5, 176, 5, 0.45); col(-254.5, 176, 9, 0.45); col(ex, 156, 28, 0.4); col(-250, ez, 0.4, 20)
    // roof with overhang, rooftop studio terrace & sign
    B(30.6, 0.42, 23.2, white, ex, 5.66, 165.4)
    B(29.6, 0.12, 0.5, wood, ex, 5.39, 177.0, this.scene, false)
    B(27.5, 0.1, 19, green, ex, 5.9, 165.8, this.scene, false, true)
    B(27.5, 0.85, 0.07, glassRail, ex, 6.42, 176.2, this.scene, false); B(27.5, 0.85, 0.07, glassRail, ex, 6.42, 155.2, this.scene, false)
    for (const px of [-275.5, -266, -256]) B(0.3, 0.3, 4.2, wood, px, 6.05, 163)
    this.trees.push({ x: -252.8, z: 172.2, s: 0.75, kind: 'bush', y: 6.05 }, { x: -274.8, z: 158.2, s: 0.8, kind: 'bush', y: 6.05 })
    // rooftop sign on posts
    for (const px of [-273, -264, -255]) B(0.26, 3.4, 0.26, frameMat, px, 7.45, 175.8)
    const studioSign = this.signMesh('KOVAL CREATOR STUDIO', 24, 4.0, { fg: '#ffffff', accent: '#4fe6da', bg: 'rgba(7,14,22,0.94)', size: 120, sub: 'FILM · STREAM · CREATE', texW: 1400, texH: 300 })
    studioSign.position.set(ex, 8.1, 175.95); this.scene.add(studioSign)

    // --- West wing: cinema & master suite ------------------------------------
    const wx = -336
    B(28.3, 5.6, 0.28, white, wx, 2.94, 156.15)
    B(0.3, 5.6, 20, white, -350.15, 2.94, ez)
    B(14, 5.6, 0.3, white, -343, 2.94, 176.0); B(3, 5.6, 0.3, white, -323.5, 2.94, 176.0)
    B(28, 0.55, 0.45, white, wx, 5.28, 176.0)
    // wood slat feature on left front
    for (let k = 0; k < 14; k++) B(0.3, 4.2, 0.12, wood, -349.3 + k * 0.86, 2.75, 176.22, this.scene, false)
    // glass sidelight
    B(3.2, 4.2, 0.08, glassPane, -331.2, 2.7, 176.06, this.scene, false)
    B(0.28, 5.25, 0.42, frameMat, -336, 2.72, 176.02); B(0.28, 5.25, 0.42, frameMat, -325, 2.72, 176.02)
    col(-343, 176, 14, 0.45); col(-323.5, 176, 3, 0.45); col(wx, 156, 28, 0.4); col(-350, ez, 0.4, 20)
    B(30.6, 0.42, 23.2, white, wx, 5.66, 165.4)
    B(29.6, 0.12, 0.5, wood, wx, 5.39, 177.0, this.scene, false)
    // rooftop skylight + railing
    B(28, 0.08, 20, whiteWarm, wx, 5.89, 166, this.scene, false)
    B(28.5, 0.85, 0.07, glassRail, wx, 6.38, 176.2, this.scene, false); B(28.5, 0.85, 0.07, glassRail, wx, 6.38, 155.2, this.scene, false)
    B(10, 0.3, 7, glassPane, -341, 6.15, 165, this.scene, false)
    this.trees.push({ x: -324.5, z: 159.0, s: 0.8, kind: 'bush', y: 6.0 }, { x: -346.8, z: 170.8, s: 0.75, kind: 'bush', y: 6.0 })
    // wing wall sconces
    for (const sx of [-341, -329, -263, -251]) B(0.22, 0.9, 0.08, wallGlowMat, sx, 3.6, 176.28, this.scene, false)

    // interior ceiling warm panels (main + wings)
    for (const [px, pz, pw, pd] of [[-313.5, 167, 10, 10], [-288, 166.5, 13, 12], [-300, 168.5, 4, 7], [-264, 165, 24, 16], [-343, 166, 9, 15], [-330, 165, 9, 15]]) {
      B(pw, 0.08, pd, ceilingGlowMat, px, 5.55, pz, this.scene, false)
    }
    // chandeliers & point lights
    const mkLight = (x, y, z, color = 0xffd49a, intensity = 32, dist = 18) => { const l = new THREE.PointLight(color, intensity, dist, 2); l.position.set(x, y, z); this.scene.add(l); this.mansionLights.push(l); return l }
    mkLight(-313, 4.4, 167.5, 0xffd8a6, 36, 16); mkLight(-288, 4.4, 165.5, 0xffd8a6, 36, 16); mkLight(-300, 4.6, 170, 0xffe2b8, 20, 11)
    mkLight(-263, 4.3, 165.5, 0xffd0c8, 32, 18); mkLight(-342, 4.3, 165, 0xffc986, 22, 14); mkLight(-328.5, 4.3, 166, 0xffd8a6, 25, 14)
    this.mCyl(24, 34, 0.9, 0.16, gold, -300, 4.95, 168.0, false, 0, 1.0)
    B(1.1, 0.6, 1.1, wallGlowMat, -300, 5.15, 168.0, this.scene, false)
    this.mCyl(16, 26, 0.6, 0.12, gold, -288, 4.25, 165.6, false, 0, 1.0)
    this.mCyl(16, 26, 0.6, 0.12, gold, -313, 4.25, 167.2, false, 0, 1.0)
  }

  mCyl(rTop, rBot, h, d, mat, x, y, z, cast = true, seg = 20, scaleX = 1, scaleZ = 1) {
    const m = new THREE.Mesh(new THREE.CylinderGeometry(rTop, rBot, h, seg), mat); m.position.set(x, y, z); m.scale.set(scaleX, 1, scaleZ); if (cast) m.castShadow = true; this.scene.add(m); return m
  }

  mSofa(x, z, rotY, fabric, w = 4.2, d = 1.6, small = false) {
    const g = new THREE.Group(); g.position.set(x, small ? 17.62 : 0.14, z); g.rotation.y = rotY
    const base = new THREE.Mesh(new THREE.BoxGeometry(w, 0.42, d), fabric); base.position.y = 0.25; base.castShadow = true; g.add(base)
    const back = new THREE.Mesh(new THREE.BoxGeometry(w, 0.72, 0.32), fabric); back.position.set(0, 0.68, -d / 2 + 0.16); back.castShadow = true; g.add(back)
    for (const s of [-1, 1]) { const arm = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.62, d), fabric); arm.position.set(s * (w / 2 - 0.16), 0.52, 0); g.add(arm) }
    const n = Math.max(2, Math.round(w / 1.15))
    for (let i = 0; i < n; i++) {
      const cush = new THREE.Mesh(new THREE.BoxGeometry(w / n - 0.08, 0.16, d - 0.42), new THREE.MeshStandardMaterial({ color: new THREE.Color(fabric.color).offsetHSL(0, 0, i % 2 ? 0.04 : -0.015), roughness: 0.9 }))
      cush.position.set(-w / 2 + (i + 0.5) * (w / n), 0.52, 0.1); g.add(cush)
      const pil = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.42, 0.16), new THREE.MeshStandardMaterial({ color: i % 2 ? 0xd2a64c : 0x2b3948, roughness: 0.85 })); pil.position.set(-w / 2 + (i + 0.5) * (w / n), 0.78, -d / 2 + 0.42); pil.rotation.x = -0.22; g.add(pil)
    }
    this.scene.add(g); return g
  }

  mChair(x, z, rotY, fabric, legs = 0.46, parent = this.scene, yBase = 0.14) {
    const g = new THREE.Group(); g.position.set(x, yBase, z); g.rotation.y = rotY
    const seat = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.14, 0.72), fabric); seat.position.y = legs; g.add(seat)
    const back = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.72, 0.12), fabric); back.position.set(0, legs + 0.42, -0.32); g.add(back)
    for (const sx of [-1, 1]) for (const sz of [-1, 1]) { const leg = new THREE.Mesh(new THREE.BoxGeometry(0.07, legs, 0.07), this.mansionMats.woodDark); leg.position.set(sx * 0.3, legs / 2, sz * 0.3); g.add(leg) }
    parent.add(g); return g
  }
}
