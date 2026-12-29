import type { Visao } from '../../../contratos/partida.ts'
import { el } from '../../nucleo/elementos.ts'
import { comSinal } from '../../nucleo/texto.ts'

const NOMES: Record<string, [nome: string, explica: string]> = {
  passarela: ['Passarela', 'mais curta, tudo em dobro'],
  rua: ['Rua de baixo', 'mais longa, com pagamentos'],
  seguro: ['Seguro', ''],
  arriscado: ['Arriscado', ''],
  cauteloso: ['Cauteloso', ''],
  ousado: ['Ousado', ''],
}
const TECLAS = ['←', '→']

export const nomeDaOpcao = (id: string) => NOMES[id]?.[0] ?? id

/** Placas do centro: caminho, aposta e mista. */
export function criaEscolhas(aoEscolher: (opcao: string) => void) {
  const raiz = el('div', { className: 'escolhas', hidden: true })
  return {
    raiz,
    mostra(p: Visao | null) {
      raiz.hidden = !p?.opcoes.length
      if (!p?.opcoes.length) return
      raiz.replaceChildren(
        p.pergunta ? el('div', { className: 'pergunta' }, el('h2', { textContent: p.pergunta.titulo }), el('p', { textContent: p.pergunta.texto })) : el('div', { className: 'pergunta' }, el('h2', { textContent: 'Por onde?' })),
        ...p.opcoes.map(({ id, dobro, valores, texto: nome }, i) => {
          const texto = valores.length ? valores.map(comSinal).join(p.etapa === 'mista' ? ' a ' : ' ou ') : NOMES[id]?.[1]
          return el(
            'button',
            { className: `placa lado-${i}`, onclick: () => aoEscolher(id) },
            el('strong', { textContent: nome ?? nomeDaOpcao(id) }),
            el('span', { textContent: `${texto ?? ''}${dobro && valores.length ? ', em dobro' : ''}` }),
            el('kbd', { textContent: TECLAS[i] ?? '' }),
          )
        }),
      )
    },
  }
}
