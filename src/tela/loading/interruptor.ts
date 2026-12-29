import { el } from '../nucleo/elementos.ts'
import { grava, le } from '../nucleo/memoria.ts'
import { som } from '../som/index.ts'

const HOJE = 'abertura-vista'

/**
 * Antes da abertura, tela preta e um interruptor: o clique acende a luz e libera o som, que o navegador só deixa tocar depois de um toque.
 * Quem recarregou a página no meio do jogo não vê de novo.
 */
export async function criaAbertura(vinhetas: () => Promise<void>) {
  const agora = Date.now()
  const antes = Number(le(HOJE) ?? 0)
  grava(HOJE, String(agora))
  if (agora - antes < 30 * 60_000) return
  await new Promise<void>((ok) => {
    const chave = el('button', { className: 'chave', ariaLabel: 'Acender a luz', autofocus: true }, el('i'))
    const escuro = el('div', { className: 'escuro' }, chave, el('p', { textContent: 'acenda a luz para começar' }))
    const acende = () => {
      removeEventListener('keydown', acende)
      escuro.classList.add('aceso')
      // o som acorda neste mesmo toque; espera um quadro para ele existir
      requestAnimationFrame(() => som.toca('luz-acende'))
      setTimeout(() => (escuro.remove(), ok()), 450)
    }
    chave.onclick = acende
    addEventListener('keydown', acende, { once: true })
    document.body.append(escuro)
    chave.focus()
  })
  await vinhetas()
}
