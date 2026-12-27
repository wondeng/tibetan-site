'use client'
import { useEffect, useRef } from 'react'
import { LETTERS } from '@/data/letters'

/**
 * Prayer flags drawn as cloth in WebGL, each carrying one letter of the alphabet.
 * The moment the visitor scrolls or enters the site, a gust tears them off their strings and
 * carries them across the screen. Flight runs on the clock, not on scroll position, so it never lags.
 * Further gusts blow through as the visitor moves down the page. With reduced motion they hang still.
 */

export type Scene = 'wait' | 'entrance' | 'home' | 'strip' | 'none'

const VERT = `#version 300 es
in vec2 a;
in vec4 ends; in vec4 info; in vec4 tint;
uniform vec2 view; uniform float time; uniform float gust;
out vec2 uv; out vec4 col; out float shade; out float fly; flat out float cell; flat out float seed;
void main(){
  float h=info.x; cell=info.y; seed=info.z; fly=info.w;
  uv=a; col=tint;
  float loose=smoothstep(0.,.06,fly);
  float wind=1.+gust*.9;
  float amp=mix(a.y,.6+.5*a.y,loose)*mix(wind,1.7,loose);
  float ph=a.x*3.6+a.y*2.4-time*3.+seed*6.28;
  float ph2=a.x*6.5-a.y*1.8-time*4.3+seed*11.;
  float z=(sin(ph)+.38*sin(ph2))*amp;
  shade=(cos(ph)+.38*cos(ph2))*min(amp,1.5);
  vec2 top=mix(ends.xy,ends.zw,a.x);
  float lift=min(gust,1.6)*(1.-loose);
  vec2 p=top+vec2(a.y*a.y*h*(.2+lift*.5)+z*h*.055, a.y*h*(.93-lift*.26)+z*h*.05);
  vec2 mid=(ends.xy+ends.zw)*.5+vec2(0.,h*.5);
  float turn=fly*(seed-.4)*7.;
  float tumble=cos(fly*(5.+seed*6.));
  tumble=sign(tumble+.0001)*max(abs(tumble),.38);
  vec2 q=p-mid; q.x*=mix(1.,tumble,loose);
  q*=1.+fly*.9*fract(seed*3.7);
  q=mat2(cos(turn),sin(turn),-sin(turn),cos(turn))*q;
  float go=fly*fly*.55+fly*.45;
  float swoop=sin(fly*5.+seed*6.28)-sin(seed*6.28);
  vec2 drift=vec2(go*view.x*(1.15+.55*seed), view.y*(swoop*.13*loose+go*(fract(seed*7.3)-.35)*.6));
  p=mid+q+drift;
  gl_Position=vec4(p.x/view.x*2.-1., 1.-p.y/view.y*2., 0., 1.);
}`

const FRAG = `#version 300 es
precision highp float;
in vec2 uv; in vec4 col; in float shade; in float fly; flat in float cell; flat in float seed;
uniform sampler2D atlas; out vec4 o;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
  return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);}
void main(){
  float n=noise(uv*vec2(9.,11.)+seed*40.)*.65+noise(uv*vec2(38.,30.)+seed*9.)*.35;
  if(uv.y>.965+noise(vec2(uv.x*26.,seed*30.))*.05) discard;
  float edge=min(min(uv.x,1.-uv.x),1.-uv.y)*.5;
  float keep=n+edge*.6-smoothstep(.5,1.,fly)*1.25;
  if(keep<-.02) discard;
  vec2 c=vec2(mod(cell,6.),floor(cell/6.));
  float ink=texture(atlas,(c+uv)/vec2(6.,5.)).r;
  float weave=.97+.03*sin(uv.x*260.)*sin(uv.y*300.);
  vec3 rgb=col.rgb*(1.+shade*.17)*weave;
  rgb*=mix(1.,.86,smoothstep(.07,.0,uv.y));
  rgb=mix(rgb,vec3(.17,.05,.09)*(1.+shade*.1),ink*.82);
  float al=.98*col.a*smoothstep(-.02,.06,keep)*(1.-smoothstep(.9,1.,fly));
  o=vec4(rgb*al,al);
}`

const LINE_VERT = `#version 300 es
in vec2 a; uniform vec2 view; void main(){gl_Position=vec4(a.x/view.x*2.-1.,1.-a.y/view.y*2.,0.,1.);}`
const LINE_FRAG = `#version 300 es
precision mediump float; uniform vec4 ink; out vec4 o; void main(){o=vec4(ink.rgb*ink.a,ink.a);}`

// Sky, air, fire, water, earth: the traditional order, left to right.
const COLORS = [[0.13, 0.4, 0.78], [0.97, 0.96, 0.93], [0.83, 0.17, 0.18], [0.12, 0.56, 0.31], [0.98, 0.75, 0.13]]

type Str = { x0: number; y0: number; x1: number; y1: number; sag: number; scale: number }
type Look = { h: number; cell: number; color: number[]; seed: number }
type Hung = Look & { s: Str; u0: number; u1: number; show: number } // show: below 0 is a delay, 0 to 1 fades in
type Loose = Look & { ends: number[]; t: number; dur: number } // t: seconds since release, negative while waiting

const rnd = Math.random
const at = (s: Str, u: number, t: number): [number, number] => [
  s.x0 + (s.x1 - s.x0) * u,
  s.y0 + (s.y1 - s.y0) * u + s.sag * 4 * u * (1 - u) + Math.sin(t * 0.9 + u * 5 + s.scale * 9) * 4 * Math.sin(Math.PI * u),
]
const flagWidth = (W: number) => Math.min(124, Math.max(60, W * 0.085))

function hang(W: number, H: number, scene: Scene, delay: number): Hung[] {
  const top = document.querySelector<HTMLElement>('.nav')?.offsetHeight ?? 56
  const [l, r] = [-30, W + 30]
  const strings: Str[] =
    scene === 'entrance' && W < 700 ? [
      { x0: l, y0: H * 0.1, x1: r, y1: -H * 0.02, sag: H * 0.03, scale: 0.8 },
      { x0: l, y0: -H * 0.03, x1: r, y1: H * 0.12, sag: H * 0.05, scale: 1 },
      { x0: l, y0: H * 0.8, x1: r, y1: H * 0.76, sag: H * 0.07, scale: 1.1 },
    ] : scene === 'entrance' ? [
      { x0: l, y0: H * 0.36, x1: r, y1: H * 0.0, sag: H * 0.05, scale: 0.72 },
      { x0: l, y0: -H * 0.02, x1: r, y1: H * 0.26, sag: H * 0.09, scale: 1.1 },
      { x0: l, y0: H * 0.6, x1: r, y1: H * 0.72, sag: H * 0.12, scale: 1.05 },
    ] : scene === 'home' ? [
      { x0: l, y0: top + H * 0.15, x1: r, y1: top + 2, sag: H * 0.03, scale: 0.62 },
      { x0: l, y0: top - 10, x1: r, y1: top + H * 0.13, sag: H * 0.06, scale: 1 },
    ] : scene === 'strip' ? [{ x0: l, y0: top + 4, x1: r, y1: top - 8, sag: 26, scale: 0.6 }] : []
  const out: Hung[] = []
  let k = 0
  for (const s of strings) {
    const w = flagWidth(W) * s.scale
    const n = Math.max(5, Math.floor((s.x1 - s.x0) / (w * 1.1)))
    for (let i = 0; i < n; i++, k++) {
      out.push({ s, u0: (i + 0.05) / n, u1: (i + 0.95) / n, h: w * 1.22, cell: k % 30, color: COLORS[k % 5], seed: rnd(), show: -delay - (i / n) * 0.25 })
    }
  }
  return out
}

function drawAtlas(font: string) {
  const S = 256
  const c = document.createElement('canvas')
  c.width = S * 6
  c.height = S * 5
  const g = c.getContext('2d')!
  g.fillStyle = '#000'
  g.fillRect(0, 0, c.width, c.height)
  g.fillStyle = g.strokeStyle = '#fff'
  g.textAlign = 'center'
  LETTERS.forEach((l, i) => {
    const x = (i % 6) * S
    const y = Math.floor(i / 6) * S
    g.lineWidth = 3
    g.strokeRect(x + 22, y + 26, S - 44, S - 52)
    g.lineWidth = 1.5
    g.strokeRect(x + 29, y + 33, S - 58, S - 66)
    const row = Array.from({ length: 9 }, (_, j) => LETTERS[(i + j) % 30].bo).join('་')
    g.font = `500 16px ${font}`
    g.fillText(row, x + S / 2, y + 54, S - 72)
    g.fillText(row, x + S / 2, y + S - 48, S - 72)
    g.font = `700 118px ${font}`
    const m = g.measureText(l.bo)
    g.fillText(l.bo, x + S / 2, y + S / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2)
  })
  return c
}

export default function PrayerFlags({ scene }: { scene: Scene }) {
  const ref = useRef<HTMLCanvasElement>(null)
  const change = useRef<((s: Scene) => void) | null>(null)
  const latest = useRef(scene)
  latest.current = scene

  useEffect(() => {
    const canvas = ref.current
    const gl = canvas?.getContext('webgl2', { alpha: true, antialias: true, premultipliedAlpha: true })
    if (!canvas || !gl) return
    const still = matchMedia('(prefers-reduced-motion: reduce)')

    const program = (v: string, f: string) => {
      const p = gl.createProgram()!
      for (const [type, src] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]] as [number, string][]) {
        const s = gl.createShader(type)!
        gl.shaderSource(s, src)
        gl.compileShader(s)
        if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
        gl.attachShader(p, s)
      }
      gl.linkProgram(p)
      return p
    }
    const cloth = program(VERT, FRAG)
    const line = program(LINE_VERT, LINE_FRAG)
    const U = (p: WebGLProgram, n: string) => gl.getUniformLocation(p, n)
    const uCloth = { view: U(cloth, 'view'), time: U(cloth, 'time'), gust: U(cloth, 'gust') }
    const uLine = { view: U(line, 'view'), ink: U(line, 'ink') }

    const NX = 14, NY = 16
    const grid: number[] = []
    for (let y = 0; y < NY; y++) for (let x = 0; x < NX; x++) {
      const [a, b, c, d] = [x / NX, (x + 1) / NX, y / NY, (y + 1) / NY]
      grid.push(a, c, b, c, a, d, b, c, b, d, a, d)
    }
    const vao = gl.createVertexArray()
    gl.bindVertexArray(vao)
    gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(grid), gl.STATIC_DRAW)
    const la = gl.getAttribLocation(cloth, 'a')
    gl.enableVertexAttribArray(la)
    gl.vertexAttribPointer(la, 2, gl.FLOAT, false, 0, 0)
    const inst = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, inst)
    ;['ends', 'info', 'tint'].forEach((n, i) => {
      const loc = gl.getAttribLocation(cloth, n)
      gl.enableVertexAttribArray(loc)
      gl.vertexAttribPointer(loc, 4, gl.FLOAT, false, 48, i * 16)
      gl.vertexAttribDivisor(loc, 1)
    })
    const lineVao = gl.createVertexArray()
    gl.bindVertexArray(lineVao)
    const lineBuf = gl.createBuffer()
    gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf)
    const ll = gl.getAttribLocation(line, 'a')
    gl.enableVertexAttribArray(ll)
    gl.vertexAttribPointer(ll, 2, gl.FLOAT, false, 0, 0)
    gl.enable(gl.BLEND)
    gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA)

    let W = canvas.clientWidth, H = canvas.clientHeight
    let current: Scene = 'wait'
    let hung: Hung[] = [], loose: Loose[] = [], strings: Str[] = []
    let rope = 0, up = false // up: the strings are hanging
    let clock = rnd() * 50, gust = 0, last = 0, frame = 0, dead = false, ready = false
    let gustAt = 0, gustTime = 0, freed = 0

    const raise = (delay = 0) => {
      hung = hang(W, H, current, delay)
      strings = Array.from(new Set(hung.map(f => f.s)))
      up = true
      rope = -delay
    }
    const release = (spread: number, slow = 1) => {
      for (const f of hung) {
        if (f.show <= 0) continue
        const u = (f.u0 + f.u1) / 2
        loose.push({ ...f, ends: [...at(f.s, f.u0, clock), ...at(f.s, f.u1, clock)], t: -(u * 0.55 + rnd() * 0.45) * spread, dur: (1.5 + rnd() * 1.1) * slow })
      }
      hung = []
      up = false
      freed = performance.now()
      gust = 1.8
    }
    /** Flags arriving on the wind from beyond the left edge. */
    const blowIn = (n: number, spread: number) => {
      for (let i = 0; i < n; i++) {
        const w = flagWidth(W) * (0.55 + rnd() * 0.6), y = H * (0.08 + rnd() * 0.7), x = -w * 1.4 - rnd() * 60, k = Math.floor(rnd() * 30)
        loose.push({ ends: [x, y, x + w * 0.9, y], h: w * 1.22, cell: k, color: COLORS[k % 5], seed: rnd(), t: -rnd() * spread, dur: 2 + rnd() * 1.3 })
      }
    }

    change.current = next => {
      if (next === current) return
      const before = current
      current = next
      if (next === 'wait') return
      const calm = still.matches
      if (before === 'entrance' && !calm) {
        // Entering: everything lets go at once and sweeps over the page as it appears.
        release(0.7, 1.15)
        blowIn(16, 1)
        canvas.classList.add('over')
        setTimeout(() => canvas.classList.remove('over'), 2600)
        raise(1.3)
      } else raise()
      gustAt = window.scrollY
      if (!calm && window.scrollY > 8) { hung = []; up = false; rope = 0; freed = performance.now() }
      kick()
    }

    const onScroll = () => {
      if (still.matches || current === 'wait' || current === 'entrance') return kick()
      const y = window.scrollY, now = performance.now()
      if (up && y > 4) { release(0.38); gustAt = y; gustTime = now }
      else if (!up && y <= 4 && now - freed > 500) raise(0.15)
      else if (Math.abs(y - gustAt) > H * 0.75 && now - gustTime > 900) {
        gustAt = y
        gustTime = now
        if (loose.length < 12) blowIn(W < 700 ? 5 : 8, 0.7)
      }
      kick()
    }

    const resize = () => {
      W = canvas.clientWidth
      H = canvas.clientHeight
      const dpr = Math.min(2, devicePixelRatio || 1)
      canvas.width = Math.round(W * dpr)
      canvas.height = Math.round(H * dpr)
      if (up) { raise(); hung.forEach(f => { f.show = 1 }); rope = 1 }
      kick()
    }

    const draw = (now: number) => {
      frame = 0
      if (dead || !ready) return
      const calm = still.matches
      const dt = last ? Math.min(0.05, (now - last) / 1000) : 0.016
      last = now
      gust *= Math.exp(-dt * 1.1)
      if (!calm) clock += dt * (1 + gust * 0.9)
      rope = up ? Math.min(1, rope + dt * 3) : Math.max(0, rope - dt * 3)

      const data: number[] = []
      const add = (f: Look, ends: number[], fly: number, alpha: number) => data.push(...ends, f.h, f.cell, f.seed, fly, ...f.color, alpha)
      for (const f of hung) {
        f.show = Math.min(1, f.show + dt * 2.6)
        if (calm) f.show = 1
        const y = calm ? -window.scrollY : 0
        const a = at(f.s, f.u0, clock), b = at(f.s, f.u1, clock)
        if (f.show > 0) add(f, [a[0], a[1] + y, b[0], b[1] + y], 0, f.show)
      }
      for (const f of loose) { f.t += dt; add(f, f.ends, Math.min(1, Math.max(0, f.t / f.dur)), 1) }
      loose = loose.filter(f => f.t < f.dur)

      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.clearColor(0, 0, 0, 0)
      gl.clear(gl.COLOR_BUFFER_BIT)
      if (rope > 0) {
        gl.useProgram(line)
        gl.uniform2f(uLine.view, W, H)
        gl.uniform4f(uLine.ink, ...(current === 'entrance' ? [0.93, 0.82, 0.72] : [0.24, 0.09, 0.12]) as [number, number, number], rope * 0.75)
        gl.bindVertexArray(lineVao)
        gl.bindBuffer(gl.ARRAY_BUFFER, lineBuf)
        for (const s of strings) {
          const pts: number[] = []
          for (let i = 0; i <= 80; i++) {
            const [x, y0] = at(s, i / 80, clock)
            const y = calm ? y0 - window.scrollY : y0
            pts.push(x, y - 0.9, x, y + 0.9)
          }
          gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(pts), gl.DYNAMIC_DRAW)
          gl.drawArrays(gl.TRIANGLE_STRIP, 0, pts.length / 2)
        }
      }
      if (data.length) {
        gl.useProgram(cloth)
        gl.uniform2f(uCloth.view, W, H)
        gl.uniform1f(uCloth.time, clock)
        gl.uniform1f(uCloth.gust, gust)
        gl.bindVertexArray(vao)
        gl.bindBuffer(gl.ARRAY_BUFFER, inst)
        gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(data), gl.DYNAMIC_DRAW)
        gl.drawArraysInstanced(gl.TRIANGLES, 0, grid.length / 2, data.length / 12)
      }
      // Sleep when nothing is moving; scrolling wakes it.
      if (!calm && (hung.length || loose.length || rope > 0)) kick()
      else last = 0
    }
    const kick = () => { if (!frame && !dead) frame = requestAnimationFrame(draw) }

    const font = getComputedStyle(document.documentElement).getPropertyValue('--font-bo') || 'serif'
    const sample = LETTERS.map(l => l.bo).join('')
    Promise.all([document.fonts.load(`700 118px ${font}`, sample), document.fonts.load(`500 16px ${font}`, sample)])
      .catch(() => {})
      .then(() => {
        if (dead) return
        gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawAtlas(font))
        gl.generateMipmap(gl.TEXTURE_2D)
        gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
        ready = true
        kick()
      })

    const ro = new ResizeObserver(resize)
    ro.observe(canvas)
    window.addEventListener('scroll', onScroll, { passive: true })
    still.addEventListener('change', kick)
    change.current(latest.current)
    return () => {
      dead = true
      change.current = null
      cancelAnimationFrame(frame)
      ro.disconnect()
      window.removeEventListener('scroll', onScroll)
      still.removeEventListener('change', kick)
    }
  }, [])

  useEffect(() => { change.current?.(scene) }, [scene])

  return <canvas ref={ref} className="flags" aria-hidden="true" />
}
