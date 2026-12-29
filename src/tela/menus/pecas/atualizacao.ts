import { el } from '../../nucleo/elementos.ts'
import type { Ponte } from '../../../contratos/ponte.ts'

/** Janela de versão nova. Nada baixa sem a pessoa aceitar. */
export function janelaDeAtualizacao(app: Ponte, nova: { versao: string; novidades: string }) {
  const barra = el('progress', { max: 100, value: 0, hidden: true, ariaLabel: 'Baixando a atualização' })
  const recado = el('p')
  const depois = el('button', { textContent: 'Depois', onclick: () => janela.close() })
  const agora = el('button', {
    textContent: 'Atualizar agora',
    autofocus: true,
    async onclick() {
      agora.disabled = depois.disabled = true
      barra.hidden = false
      recado.textContent = 'Baixando. O jogo reabre sozinho.'
      try {
        await app.atualiza((n) => (barra.value = n))
      } catch {
        recado.textContent = 'Não deu para atualizar agora. O jogo continua funcionando nesta versão.'
        barra.hidden = true
        depois.disabled = false
      }
    },
  })
  const janela = el(
    'dialog',
    { onclose: () => (app.adiaAtualizacao(), janela.remove()), oncancel: (e) => depois.disabled && e.preventDefault() },
    el('h2', { textContent: `Versão ${nova.versao}` }),
    el('pre', { textContent: nova.novidades }),
    barra,
    recado,
    el('div', { className: 'botoes' }, agora, depois),
  )
  document.body.append(janela)
  janela.showModal()
}
