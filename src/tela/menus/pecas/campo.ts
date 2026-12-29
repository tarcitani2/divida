import { el } from '../../nucleo/elementos.ts'

/** Campo com rótulo. Devolve o conjunto e a entrada. */
export function campo(rotulo: string, opcoes: Partial<HTMLInputElement>) {
  const entrada = el('input', opcoes)
  return { raiz: el('label', { className: 'campo' }, rotulo, entrada), entrada }
}
