import type { Pose } from './pose.ts'

const s = Math.sin

export const comemora: Pose = (t) => ({ bra: [2.45 + s(t * 9) * 0.15, 2.45 - s(t * 9) * 0.15], cot: [0.35, 0.35], cara: 'riso', tomba: s(t * 9) * 0.05, pulo: Math.abs(s(t * 9)) * 7 })
