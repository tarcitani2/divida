/** Notas do tema, sem áudio nenhum. Ré menor, 100 batidas por minuto, 16 compassos de quatro colcheias. */
const SEMITOM: Record<string, number> = { C: 0, 'C#': 1, D: 2, E: 4, F: 5, 'F#': 6, G: 7, 'G#': 8, A: 9, Bb: 10, B: 11 }
export const hz = (nota: string) => {
  const [, nome, oitava] = nota.match(/^([A-G][#b]?)(\d)$/)!
  return 440 * 2 ** ((SEMITOM[nome!]! + (Number(oitava) + 1) * 12 - 69) / 12)
}
interface Acorde {
  baixo: [string, string]
  notas: [string, string, string]
}
const A = (a: string, b: string, ...notas: [string, string, string]): Acorde => ({ baixo: [a, b], notas })
const ACORDES = {
  Dm: A('D2', 'A2', 'D4', 'F4', 'A4'),
  D7: A('D2', 'A2', 'C4', 'F#4', 'A4'),
  Gm: A('G2', 'D2', 'D4', 'G4', 'Bb4'),
  E7: A('E2', 'B2', 'D4', 'G#4', 'B4'),
  A7: A('A2', 'E2', 'C#4', 'G4', 'A4'),
}
const HARMONIA: (keyof typeof ACORDES)[] = ['Dm', 'Dm', 'Gm', 'Dm', 'E7', 'A7', 'Dm', 'A7', 'Dm', 'D7', 'Gm', 'Gm', 'Dm', 'A7', 'Dm', 'Dm']
export const COMPASSOS = HARMONIA.length
export const acordeDo = (compasso: number) => ACORDES[HARMONIA[compasso % COMPASSOS]!]

type Trecho = [inicio: number, nota: string, dura: number]
/** Uma linha por compasso. O motivo é o primeiro: ré, fá, lá, sol sustenido, lá. */
export const MELODIA: Trecho[][] = [
  [[0, 'D5', 1], [1, 'F5', 1], [2, 'A5', 1], [3, 'G#5', 1]],
  [[0, 'A5', 2.6]],
  [[0, 'Bb5', 1], [1, 'A5', 1], [2, 'G5', 1], [3, 'Bb5', 1]],
  [[0, 'A5', 2.8]],
  [[0, 'E5', 1], [1, 'G#5', 1], [2, 'B5', 1.5], [3.5, 'G#5', 0.5]],
  [[0, 'A5', 1.8], [2, 'G5', 1], [3, 'E5', 1]],
  [[0, 'F5', 1], [1, 'E5', 1], [2, 'D5', 1], [3, 'C#5', 1]],
  [[0, 'E5', 2.4]],
  [[0, 'D5', 1], [1, 'F5', 1], [2, 'A5', 1], [3, 'G#5', 1]],
  [[0, 'A5', 1], [1, 'C6', 1], [2, 'A5', 1], [3, 'F#5', 1]],
  [[0, 'G5', 1], [1, 'Bb5', 1], [2, 'D6', 2]],
  [[0, 'Bb5', 1], [1, 'A5', 1], [2, 'G5', 1.6]],
  [[0, 'A5', 1], [1, 'F5', 1], [2, 'D5', 1], [3, 'F5', 1]],
  [[0, 'E5', 1], [1, 'G5', 1], [2, 'C#5', 1], [3, 'E5', 1]],
  [[0, 'D5', 2]],
  [[1, 'A5', 0.5], [2, 'D5', 1.2]],
]
