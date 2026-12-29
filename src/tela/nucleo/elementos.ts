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
