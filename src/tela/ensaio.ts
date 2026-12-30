import type { Ensaio } from '../contratos/ensaio.ts'
import { TRECHOS } from './mapa/relato.ts'
import { JOGOS } from './minigames/index.ts'
import { el } from './nucleo/elementos.ts'
import { comSinal } from './nucleo/texto.ts'
import type { Contexto } from './nucleo/tela.ts'

type Item = [texto: string, ensaio: Ensaio]
const GRUPOS: Record<string, string> = { sorte: 'Sorte', aposta: 'Aposta', mista: 'Mista', reviravolta: 'Reviravolta' }

/** Painel do modo teste: escolhe qualquer coisa do jogo e ela acontece na hora, com quem está na vez. */
export function criaPainelDeTeste(ctx: Contexto) {
  const linha = (rotulo: string, grupos: Record<string, Item[]>) => {
    const itens = Object.values(grupos).flat()
    const opcoes = Object.entries(grupos).map(([nome, lista]) => {
      const dentro = lista.map(([texto]) => el('option', { textContent: texto }))
      return nome ? [el('optgroup', { label: nome }, ...dentro)] : dentro
    })
    const lista = el('select', { ariaLabel: rotulo }, ...opcoes.flat())
    const vai = () => {
      janela.close()
      ctx.pede({ tipo: 'ensaiar', ensaio: itens[lista.selectedIndex]![1] })
    }
    return el('div', { className: 'teste' }, el('span', { textContent: rotulo }), lista, el('button', { textContent: 'Vai', ariaLabel: `${rotulo}: vai`, onclick: vai }))
  }
  const monta = () => {
    const situacoes = Object.entries(GRUPOS).map(([tipo, nome]) => [
      nome,
      ctx.repertorio.filter((s) => s.tipo === tipo).flatMap(({ id, titulos }) => titulos.map((t, versao): Item => [t, { tipo: 'situacao', id, versao }])),
    ])
    return [
      linha('Situação', Object.fromEntries(situacoes)),
      linha('Profissão', { '': ctx.jogo.profissoes.map(({ id, nome }) => [nome, { tipo: 'profissao', id }]) }),
      linha('Minigame', { '': Object.values(JOGOS).map(({ id, nome }) => [nome, { tipo: 'minigame', qual: id }]) }),
      linha('Roleta', { '': Array.from({ length: 10 }, (_, i): Item => [`Parar no ${i + 1}`, { tipo: 'andar', casas: i + 1 }]) }),
      linha('Lugar', { '': ctx.jogo.mapa.trechos.map(({ id }) => [`Fim de: ${TRECHOS[id] ?? id}`, { tipo: 'ir', trecho: id }]) }),
      linha('Dinheiro', { '': [1000, -1000, 5000, -5000].map((valor) => [comSinal(valor), { tipo: 'dinheiro', valor }]) }),
      linha('Partida', {
        '': [
          ['Votação aberta', { tipo: 'votacao' }],
          ['Cerimônia final', { tipo: 'fim' }],
          ...[2, 3, 4, 6, 8, 12].map((quantos): Item => [`Recomeçar com ${quantos}`, { tipo: 'comecar', quantos }]),
        ],
      }),
    ]
  }
  const corpo = el('div', { className: 'testes' })
  const janela = el(
    'dialog',
    { className: 'pausa' },
    el('h2', { textContent: 'Modo teste' }),
    el('p', { textContent: 'Acontece com quem está na vez. A partida salva não muda.' }),
    corpo,
    el(
      'div',
      { className: 'botoes' },
      el('button', { textContent: 'Ver um loading', onclick: () => (janela.close(), void ctx.loading()) }),
      el('button', { textContent: 'Fechar', autofocus: true, onclick: () => janela.close() }),
      el('button', { textContent: 'Sair do teste', onclick: () => (janela.close(), ctx.sai()) }),
    ),
  )
  const abre = () => {
    if (!corpo.children.length) corpo.append(...monta())
    janela.showModal()
  }
  return { janela, botao: el('button', { className: 'abre-teste', textContent: 'Teste', hidden: !ctx.sala.ensaio, onclick: abre }) }
}
