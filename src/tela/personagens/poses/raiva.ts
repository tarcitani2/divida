import type { Pose } from './pose.ts'

const s = Math.sin

export const raiva: Pose = (t) => ({ bra: [0.75, 0.75], cot: [-1.1, -1.1], cara: 'triste', tomba: s(t * 24) * 0.015 })
