import type { Pose } from './pose.ts'

const s = Math.sin

export const torce: Pose = (t) => ({ bra: [2.3 + s(t * 8) * 0.35, 0.3], cot: [0.3, -1.6], cara: 'riso', tomba: s(t * 8) * 0.04 })
