export function clampMagnitude(value: number, maxMagnitude: number) {
    return Math.min(Math.abs(value), maxMagnitude) * Math.sign(value)
}

/** Map v from the range [s0, s1] to the range [e0, e1] */
export const map = (v: number, s0: number, s1: number, e0: number, e1: number) =>
    e0 + ((v - s0) / (s1 - s0)) * (e1 - e0)
/** Like map, but the result stays within [e0, e1] */
export const mapClamped = (v: number, s0: number, s1: number, e0: number, e1: number) =>
    clamp(
        e0 + ((v - s0) / (s1 - s0)) * (e1 - e0),
        Math.min(e0, e1),
        Math.max(e0, e1)
    )

export const lenSq = (x: number, y: number) => x * x + y * y
export const len = (x: number, y: number) => Math.sqrt(x * x + y * y)
export const dist = (x1: number, y1: number, x2: number, y2: number) => len(x1 - x2, y1 - y2)
export const distSq = (x1: number, y1: number, x2: number, y2: number) => lenSq(x1 - x2, y1 - y2)

export const lerp = (v1: number, v2: number, t: number) => v1 + (v2 - v1) * t

export const lerpClamped = (v1: number, v2: number, t: number) =>
    clamp(lerp(v1, v2, t), Math.min(v1, v2), Math.max(v1, v2))
export const invLerp = (v1: number, v2: number, t: number) => (t - v1) / (v2 - v1)
export const invLerpClamped = (v1: number, v2: number, t: number) =>
    Math.min(1, Math.max((t - v1) / (v2 - v1), 0))
export const clamp = (v: number, min: number, max: number) => Math.min(max, Math.max(v, min))
export const clamp01 = (x: number) => clamp(x, 0, 1)
/** Modulo that is always positive, e.g. mod(-1, 3) === 2 */
export const mod = (n: number, m: number) => ((n % m) + m) % m

export const lerpAngleRad = (v1: number, v2: number, t: number) => {
    let diff = mod(v2 - v1, Math.PI * 2)
    if (diff > Math.PI) diff -= Math.PI * 2
    return v1 + diff * t
}
export const lerpAngleDeg = (v1: number, v2: number, t: number) => {
    let diff = mod(v2 - v1, 360)
    if (diff > 180) diff -= 360
    return v1 + diff * t
}
export function wrap(angle: number, period: number) {
    angle = mod(angle, period)
    if (angle > period / 2) angle -= period
    return angle
}
export function repeat(value: number, length: number) {
    return value - Math.floor(value / length) * length
}
/** Move angle a1 towards a2 (in degrees) by at most maxChange */
export const moveTowardsAngle = (a1: number, a2: number, maxChange: number) => {
    return a1 + clamp(deltaAngleDeg(a1, a2), -maxChange, maxChange)
}
export const moveTowards = (a1: number, a2: number, maxChange: number) => {
    return a1 + clamp(a2 - a1, -maxChange, maxChange)
}

export const deltaAngleRad = (a1: number, a2: number) => {
    let diff = mod(a2 - a1, Math.PI * 2)
    if (diff > Math.PI) diff -= Math.PI * 2
    return diff
}
export const deltaAngleDeg = (a1: number, a2: number) => {
    let diff = mod(a2 - a1, 360)
    if (diff > 180) diff -= 360
    return diff
}
export function toRadian(a: number) {
    return a * (Math.PI / 180)
}

export function toDegrees(a: number) {
    return a / Math.PI * 180
}
