// Synced from Evergreen (packages/tokens/src/native/color.ts) by pnpm evergreen:sync at the ref in evergreen.lock.json. Proprietary, see src/evergreen/LICENSE. Do not edit: change Evergreen and re-sync.
/**
 * Color math for the native exports: turns every color form @evergreen/tokens resolves to
 * ("#rrggbb", "#rrggbbaa", "rgb(r g b / a)", "transparent", "black", "white" and
 * "color-mix(in oklab, A p%, B)") into one sRGB value, so Swift and Kotlin get literals.
 *
 * color-mix follows CSS Color 5: both colors go to OKLab, the second percentage is 100 - p, the
 * mix is premultiplied by alpha, and the result comes back to sRGB, rounded to 8 bits.
 */

export interface Rgba {
  r: number
  g: number
  b: number
  /** 0 to 1. */
  a: number
}

const NAMED: Record<string, Rgba> = {
  black: { r: 0, g: 0, b: 0, a: 1 },
  white: { r: 255, g: 255, b: 255, a: 1 },
  transparent: { r: 0, g: 0, b: 0, a: 0 },
}

/** Splits "a, b, c" at top-level commas (not inside parentheses). */
function splitTop(s: string): string[] {
  const out: string[] = []
  let depth = 0
  let start = 0
  for (let i = 0; i < s.length; i++) {
    const ch = s[i]
    if (ch === '(') depth++
    else if (ch === ')') depth--
    else if (ch === ',' && depth === 0) {
      out.push(s.slice(start, i).trim())
      start = i + 1
    }
  }
  out.push(s.slice(start).trim())
  return out
}

/** "#178563 86%" -> ["#178563", 0.86]; "black" -> ["black", undefined]. */
function colorStop(s: string): [string, number | undefined] {
  const m = /^(.*?)\s+(\d+(?:\.\d+)?)%$/.exec(s)
  return m ? [m[1]!.trim(), Number(m[2]) / 100] : [s.trim(), undefined]
}

const toLinear = (c: number) => {
  const v = c / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const fromLinear = (v: number) => {
  const c = v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055
  return Math.min(255, Math.max(0, Math.round(c * 255)))
}

/** sRGB (0-255) to OKLab (Björn Ottosson's matrices). */
export function toOklab({ r, g, b }: Rgba): [number, number, number] {
  const R = toLinear(r)
  const G = toLinear(g)
  const B = toLinear(b)
  const l = Math.cbrt(0.4122214708 * R + 0.5363325363 * G + 0.0514459929 * B)
  const m = Math.cbrt(0.2119034982 * R + 0.6806995451 * G + 0.1073969566 * B)
  const s = Math.cbrt(0.0883024619 * R + 0.2817188376 * G + 0.6299787005 * B)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

/** OKLab to sRGB (0-255, clamped). */
export function fromOklab([L, A, B]: [number, number, number], a = 1): Rgba {
  const l = (L + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const m = (L - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const s = (L - 0.0894841775 * A - 1.291485548 * B) ** 3
  return {
    r: fromLinear(4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s),
    g: fromLinear(-1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s),
    b: fromLinear(-0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s),
    a,
  }
}

/** Parses one resolved Evergreen color. Throws on anything else, so a new form is never exported wrong. */
export function parseColor(value: string): Rgba {
  const v = value.trim()
  const named = NAMED[v.toLowerCase()]
  if (named) return { ...named }
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/i.exec(v)
  if (hex) {
    let h = hex[1]!
    if (h.length === 3) h = [...h].map((c) => c + c).join('')
    return {
      r: parseInt(h.slice(0, 2), 16),
      g: parseInt(h.slice(2, 4), 16),
      b: parseInt(h.slice(4, 6), 16),
      a: h.length === 8 ? parseInt(h.slice(6, 8), 16) / 255 : 1,
    }
  }
  const fn = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)\s*(?:[/,]\s*([\d.]+%?)\s*)?\)$/i.exec(v)
  if (fn) {
    const raw = fn[4]
    const a = raw === undefined ? 1 : raw.endsWith('%') ? Number(raw.slice(0, -1)) / 100 : Number(raw)
    return { r: Number(fn[1]), g: Number(fn[2]), b: Number(fn[3]), a }
  }
  const mix = /^color-mix\(\s*in\s+oklab\s*,(.*)\)$/i.exec(v)
  if (mix) {
    const [first, second] = splitTop(mix[1]!)
    if (!first || !second) throw new Error(`color-mix needs two colors: ${value}`)
    const [c1, p1] = colorStop(first)
    const [c2, p2] = colorStop(second)
    const w1 = p1 ?? (p2 === undefined ? 0.5 : 1 - p2)
    const w2 = p2 ?? 1 - w1
    const a1 = parseColor(c1)
    const a2 = parseColor(c2)
    const alpha = a1.a * w1 + a2.a * w2
    const l1 = toOklab(a1)
    const l2 = toOklab(a2)
    const mixed = [0, 1, 2].map((i) => (alpha === 0 ? 0 : (l1[i]! * a1.a * w1 + l2[i]! * a2.a * w2) / alpha)) as [number, number, number]
    return fromOklab(mixed, Math.round(alpha * 1000) / 1000)
  }
  throw new Error(`Not a color the native export understands: ${value}`)
}

const h2 = (n: number) => n.toString(16).toUpperCase().padStart(2, '0')

/** Opaque: "#RRGGBB". Translucent: "rgba(r, g, b, a)" (the comma form Honedly's build parses). */
export function authored(c: Rgba): string {
  if (c.a >= 1) return `#${h2(c.r)}${h2(c.g)}${h2(c.b)}`
  return `rgba(${c.r}, ${c.g}, ${c.b}, ${Number(c.a.toFixed(2))})`
}

/** Swift "#RRGGBB" or "#RRGGBBAA" (alpha last), as Honedly's HonedColor takes it. */
export function swiftHex(c: Rgba): string {
  const a = Math.round(c.a * 255)
  return `#${h2(c.r)}${h2(c.g)}${h2(c.b)}${a === 255 ? '' : h2(a)}`
}

/** Compose 0xAARRGGBB (alpha first). */
export function composeHex(c: Rgba): string {
  return `0x${h2(Math.round(c.a * 255))}${h2(c.r)}${h2(c.g)}${h2(c.b)}`
}

/** The same color at another alpha. */
export function withAlpha(c: Rgba, a: number): Rgba {
  return { ...c, a }
}
