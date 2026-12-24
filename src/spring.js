// The same paper crease drives the campus and the opened castle.
export const foldDuration = .88
export function foldAngle(seconds, from = -Math.PI / 2) {
  if (seconds <= 0) return from
  if (seconds >= foldDuration) return 0
  const p = seconds / foldDuration
  return from * ((1-p)**3 * (1+3*p) - .12 * Math.sin(Math.PI*p)**2 * Math.sin(2*Math.PI*(p-.42)))
}

// Analytical underdamped spring and pop-up hinge kinematics (pure JS, metre units).
export function springAngle(u, from, omega, zeta) {
  if (u <= 0) return from
  const d = Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const wd = omega * d
  const decay = Math.exp(-zeta * omega * u)
  return from * decay * (Math.cos(wd * u) + (zeta / d) * Math.sin(wd * u))
}

export function springVelocity(u, from, omega, zeta) {
  if (u <= 0) return 0
  const d = Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  const wd = omega * d
  return -from * (omega / d) * Math.exp(-zeta * omega * u) * Math.sin(wd * u)
}

export function springSettled(u, from, omega, zeta, angleEps = 1.4e-3, velEps = 1.5e-2) {
  if (u <= 0) return false
  const envelope = Math.abs(from) * Math.exp(-zeta * omega * u) / Math.sqrt(Math.max(1e-6, 1 - zeta * zeta))
  return envelope < angleEps && envelope * omega < velEps
}

export function setIdentity(out) {
  out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 0
  out[4] = 0; out[5] = 1; out[6] = 0; out[7] = 0
  out[8] = 0; out[9] = 0; out[10] = 1; out[11] = 0
  out[12] = 0; out[13] = 0; out[14] = 0; out[15] = 1
  return out
}

// Column-major 4x4 local fold transform in castle-section metre coordinates.
// 'box': parallelogram pop-up book linkage keeping horizontal floors level
//        while vertical planes swing up from y = hy along direction (sx, sz).
// 'card': rigid rotation around the horizontal crease line through (hx, hy, hz)
//         perpendicular to (sx, sz), for cut-paper trees and silhouettes.
export function hingeMatrix(out, h, angle) {
  if (angle === 0) return setIdentity(out)
  const c = Math.cos(angle), s = Math.sin(angle)
  const sx = h.sx ?? 0, sz = h.sz ?? 1
  const hy = h.hy ?? -17
  if (h.kind === 'card') {
    const ux = sz, uz = -sx, omc = 1 - c
    const r00 = c + ux * ux * omc, r01 = -uz * s, r02 = ux * uz * omc
    const r10 = uz * s,            r11 = c,       r12 = -ux * s
    const r20 = ux * uz * omc,     r21 = ux * s,  r22 = c + uz * uz * omc
    const hx = h.hx ?? 0, hz = h.hz ?? 0
    out[0] = r00; out[1] = r10; out[2] = r20; out[3] = 0
    out[4] = r01; out[5] = r11; out[6] = r21; out[7] = 0
    out[8] = r02; out[9] = r12; out[10] = r22; out[11] = 0
    out[12] = hx - (r00 * hx + r01 * hy + r02 * hz)
    out[13] = hy - (r10 * hx + r11 * hy + r12 * hz)
    out[14] = hz - (r20 * hx + r21 * hy + r22 * hz)
    out[15] = 1
    return out
  }
  out[0] = 1; out[1] = 0; out[2] = 0; out[3] = 0
  out[4] = sx * s; out[5] = c; out[6] = sz * s; out[7] = 0
  out[8] = 0; out[9] = 0; out[10] = 1; out[11] = 0
  out[12] = -hy * sx * s
  out[13] = hy * (1 - c)
  out[14] = -hy * sz * s
  out[15] = 1
  return out
}

// Affine column-major 4x4 multiply: out = a * b (out must not alias a or b).
export function mulAffine(out, oOff, a, b, bOff) {
  const a0 = a[0], a1 = a[1], a2 = a[2]
  const a4 = a[4], a5 = a[5], a6 = a[6]
  const a8 = a[8], a9 = a[9], a10 = a[10]
  const b0 = b[bOff], b1 = b[bOff + 1], b2 = b[bOff + 2]
  out[oOff] = a0 * b0 + a4 * b1 + a8 * b2
  out[oOff + 1] = a1 * b0 + a5 * b1 + a9 * b2
  out[oOff + 2] = a2 * b0 + a6 * b1 + a10 * b2
  out[oOff + 3] = 0
  const b4 = b[bOff + 4], b5 = b[bOff + 5], b6 = b[bOff + 6]
  out[oOff + 4] = a0 * b4 + a4 * b5 + a8 * b6
  out[oOff + 5] = a1 * b4 + a5 * b5 + a9 * b6
  out[oOff + 6] = a2 * b4 + a6 * b5 + a10 * b6
  out[oOff + 7] = 0
  const b8 = b[bOff + 8], b9 = b[bOff + 9], b10 = b[bOff + 10]
  out[oOff + 8] = a0 * b8 + a4 * b9 + a8 * b10
  out[oOff + 9] = a1 * b8 + a5 * b9 + a9 * b10
  out[oOff + 10] = a2 * b8 + a6 * b9 + a10 * b10
  out[oOff + 11] = 0
  const b12 = b[bOff + 12], b13 = b[bOff + 13], b14 = b[bOff + 14]
  out[oOff + 12] = a0 * b12 + a4 * b13 + a8 * b14 + a[12]
  out[oOff + 13] = a1 * b12 + a5 * b13 + a9 * b14 + a[13]
  out[oOff + 14] = a2 * b12 + a6 * b13 + a10 * b14 + a[14]
  out[oOff + 15] = 1
}

// Compute hierarchical world fold matrices for a list of hinge specs (index 0 = static page).
export function evaluateHinges(specs, elapsedSec, worldMats, localTmp) {
  let allSettled = true
  for (let i = 1; i < specs.length; i++) {
    const h = specs[i]
    const u = elapsedSec - h.delay
    const settled = springSettled(u, h.from, h.omega, h.zeta)
    if (!settled) allSettled = false
    const angle = settled ? 0 : springAngle(u, h.from, h.omega, h.zeta)
    const dst = worldMats[i]
    if (h.parent) {
      hingeMatrix(localTmp, h, angle)
      mulAffine(dst, 0, worldMats[h.parent], localTmp, 0)
    } else {
      hingeMatrix(dst, h, angle)
    }
  }
  return allSettled
}
