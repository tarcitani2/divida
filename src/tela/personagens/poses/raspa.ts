import type { Pose } from './pose.ts'

const s = Math.sin

export const raspa: Pose = (t) => ({ bra: [0.25, 1.2 + s(t * 14) * 0.08], cot: [-0.3, 0.25 + s(t * 14) * 0.12], tomba: 0.05 })
