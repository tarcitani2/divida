import type { Pose } from './pose.ts'

const s = Math.sin

export const dirige: Pose = (t) => ({ bra: [-0.6, 0.75], cot: [-0.75 + s(t * 5) * 0.05, 0.35 + s(t * 5) * 0.05] })
