const CODIGO = ['cima', 'cima', 'baixo', 'baixo', 'esquerda', 'direita', 'esquerda', 'direita', 'b', 'a']
/** O A é esquerda no WASD e também a última tecla do código: o lugar na sequência decide. */
const TECLAS: Record<string, string[]> = {
  arrowup: ['cima'], w: ['cima'],
  arrowdown: ['baixo'], s: ['baixo'],
  arrowleft: ['esquerda'], a: ['esquerda', 'a'],
  arrowright: ['direita'], d: ['direita'],
  b: ['b'],
}
export const PASSOS = CODIGO.length

/** Acompanha o código secreto. Cada tecla devolve quantos passos seguidos já estão certos. */
export function criaCodigo() {
  let feitos: string[][] = []
  return {
    aperta(tecla: string) {
      feitos = [...feitos, TECLAS[tecla.toLowerCase()] ?? []].slice(-PASSOS)
      // errou? o fim do que já foi apertado ainda pode ser um começo
      while (!feitos.every((t, i) => t.includes(CODIGO[i]!))) feitos.shift()
      const certos = feitos.length
      if (certos === PASSOS) feitos = []
      return certos
    },
  }
}
