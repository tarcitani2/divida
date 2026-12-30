/** Dá ao elemento a cor de um personagem, em `--cor`. */
export const comCor = <E extends HTMLElement>(e: E, cor: string): E => (e.style.setProperty('--cor', cor), e)

/** Cria um elemento. Texto entra sempre como texto, nunca como HTML. */
export function el<K extends keyof HTMLElementTagNameMap>(
  tag: K,
  campos: Partial<HTMLElementTagNameMap[K]> = {},
  ...filhos: (Node | string)[]
): HTMLElementTagNameMap[K] {
  const e = Object.assign(document.createElement(tag), campos)
  e.append(...filhos)
  return e
}
