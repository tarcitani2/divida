import type { Pose } from './pose.ts'

const s = Math.sin

export const soco: Pose = (t) => ({ bra: [2.35 + Math.max(0, s(t * 9)) * 0.35, 0.7], cot: [0.25, -1.2], cara: 'riso', tomba: 0.05, pulo: Math.max(0, s(t * 9)) * 5 })
