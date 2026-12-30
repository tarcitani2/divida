import type { Pose } from './pose.ts'

const s = Math.sin

export const pensa: Pose = (t) => ({ bra: [1.5, 0.75], cot: [2.4 + s(t * 3) * 0.08, -1.25], tomba: -0.03 + s(t * 2) * 0.02 })
