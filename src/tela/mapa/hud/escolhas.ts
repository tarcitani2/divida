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
const PERGUNTA: Partial<Record<Visao['etapa'], string>> = { caminho: 'Por onde?', aposta: 'Aposta', mista: 'Quanto de coragem?' }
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
        el('p', { textContent: PERGUNTA[p.etapa] ?? '' }),
        ...p.opcoes.map(({ id, dobro, valores }, i) => {
          const texto = valores.length ? valores.map(comSinal).join(p.etapa === 'mista' ? ' a ' : ' ou ') : NOMES[id]?.[1]
          return el(
            'button',
            { className: `placa lado-${i}`, onclick: () => aoEscolher(id) },
            el('strong', { textContent: nomeDaOpcao(id) }),
            el('span', { textContent: `${texto ?? ''}${dobro && valores.length ? ', em dobro' : ''}` }),
            el('kbd', { textContent: TECLAS[i] ?? '' }),
          )
        }),
      )
    },
  }
}
