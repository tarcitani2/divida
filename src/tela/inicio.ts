import './nucleo/validacao.ts'
import type { Contexto } from './nucleo/tela.ts'
import { conecta } from './nucleo/conexao.ts'
import { tela as final } from './final/index.ts'
import { tela as partida } from './mapa/index.ts'
import { menus } from './menus/index.ts'
import { criaNavegador } from './menus/navegador.ts'

const recado = document.querySelector<HTMLElement>('#recado')!
const navegador = criaNavegador(document.querySelector<HTMLElement>('#jogo')!, [...menus, partida, final])
const ctx = {
  navega: (id) => navegador.vai(id, ctx),
  nome: (id) => ctx.jogo.personagens.find((p) => p.id === id)?.nome ?? id,
} as Contexto

ctx.pede = conecta({
  aoEntrar: (jogo) => (ctx.jogo = jogo),
  aoMudar(sala) {
    const primeira = !ctx.sala
    ctx.sala = sala
    recado.textContent = ''
    if (primeira) ctx.navega('titulo')
    else navegador.atualiza()
  },
  aoRecado: (texto) => (recado.textContent = texto),
})
