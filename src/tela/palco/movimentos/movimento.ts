/** Onde a peça descansa e o que mais o movimento precisa saber. */
interface Lugar {
  x: number
  y: number
  /** bordas do palco: em tela larga, a peça vem de mais longe */
  esquerda: number
  direita: number
  /** energia da última pancada, de 0 a 1, já vibrando */
  tranco: number
  /** segundos da cena */
  t: number
  /** mão da frente do ator */
  mao: { x: number; y: number }
}
interface Posto {
  x: number
  y: number
  giro?: number
  sx?: number
  sy?: number
  alfa?: number
}
/** `p` vai de 0 a 1 até a virada e fica em 1 depois dela. Devolve posição e deformação; não desenha nem conhece a situação. */
export type Movimento = (p: number, lugar: Lugar) => Posto

/** Achata e alarga na pancada, com volume constante. */
export const amassado = (tranco: number) => {
  const sy = Math.max(0.6, 1 - tranco * 0.35)
  return { sx: sy ** -0.52, sy }
}
