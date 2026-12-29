import type { Pose } from './pose.ts'

const s = Math.sin

export const anda: Pose = (t) => ({ bra: [0.3 + s(t * 7.5) * 0.6, 0.3 - s(t * 7.5) * 0.6], cot: [-0.35, -0.35], tomba: s(t * 7.5) * 0.05, passo: t * 7.5 })
