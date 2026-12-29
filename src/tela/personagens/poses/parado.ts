import type { Pose } from './pose.ts'

const s = Math.sin

export const parado: Pose = (t) => ({ bra: [0.2 + s(t * 2) * 0.03, 0.2 - s(t * 2) * 0.03], cot: [-0.25, -0.25] })
