import './nucleo/validacao.ts'
import { conecta } from './nucleo/conexao.ts'
import { lembraApelido, meuApelido, minhaChave } from './nucleo/memoria.ts'
import type { Contexto } from './nucleo/tela.ts'
import { tela as final } from './final/index.ts'
import { tela as partida } from './partida.ts'
import { menus } from './menus/index.ts'
import { corDe, nomeDe, usaElenco } from './personagens/elenco.ts'
import { som } from './som/index.ts'
import { criaNavegador } from './menus/navegador.ts'

const DAQUI = new URL('ws', location.href.replace(/^http/, 'ws')).href
// nestas telas, quem manda é o momento da sala
const DA_SALA = ['escolha', 'partida', 'final']

const raiz = document.querySelector<HTMLElement>('#jogo')!
const recado = document.querySelector<HTMLElement>('#recado')!
const navegador = criaNavegador(raiz, [...menus, partida, final])
let conexao: ReturnType<typeof conecta> | undefined
/** como se apresentar de novo se a conexão cair */
let credencial: { apelido: string; senha: string } | null = null
let dentro = false

const ctx: Contexto = Object.assign({} as Contexto, {
  pede: (p) => conexao!.pede(p),
  navega: (id) => navegador.vai(id, ctx),
  recado: (texto) => (recado.textContent = texto),
  nome: nomeDe,
  cor: corDe,
  entraNaSala: (url) => liga(url),
  apresenta(apelido, senha) {
    credencial = { apelido, senha }
    lembraApelido(apelido)
    ctx.pede({ tipo: 'ola', chave: minhaChave(), ...credencial })
  },
  sai() {
    if (!ctx.jogo.dono) return volta('')
    if (ctx.sala.aberta) {
      if (!confirm('Isso fecha a sala para todos. A partida fica salva. Fechar?')) return
      ctx.pede({ tipo: 'fechar' })
    }
    ctx.navega('titulo')
  },
} satisfies Partial<Contexto>)

/** Sai da sala dos outros: no app, volta para a deste PC; no navegador, não há outra. */
function volta(motivo: string) {
  if (window.app) liga(DAQUI)
  else {
    conexao!.fecha()
    ctx.navega('fora')
  }
  ctx.recado(motivo)
}

function liga(url: string) {
  conexao?.fecha()
  credencial = null
  dentro = false
  conexao = conecta(url, {
    aoEntrar(jogo) {
      ctx.jogo = jogo
      ctx.turma = jogo.turma
      if (dentro) ctx.recado('') // era só uma queda, e já voltou
      if (jogo.dono) ctx.pede({ tipo: 'ola', chave: minhaChave(), apelido: meuApelido() || 'Dono', senha: '' })
      else if (credencial) ctx.pede({ tipo: 'ola', chave: minhaChave(), ...credencial })
      else ctx.navega('entrar')
    },
    aoEscalar(e) {
      usaElenco(e)
      if (e.turma) ctx.turma = 'aberta'
      // mudou quem existe: a tela de título se refaz com a turma
      if (!dentro || raiz.dataset.tela !== 'titulo') return
      ctx.recado('')
      ctx.navega('titulo')
    },
    aoMudar(sala) {
      const antes = ctx.sala?.momento
      ctx.sala = sala
      const primeira = !dentro
      dentro = true
      if (primeira) ctx.navega(ctx.jogo.dono ? 'titulo' : sala.momento)
      else if (sala.momento !== antes && DA_SALA.includes(raiz.dataset.tela!)) ctx.navega(sala.momento)
      else navegador.atualiza()
    },
    aoGritar: navegador.plateia,
    aoRecado: ctx.recado,
    aoEncerrar: volta,
  })
}

// o recado some quando a pessoa segue em frente
raiz.addEventListener('click', () => ctx.recado(''), true)
// todo botão de menu soa; na partida, quem soa é a ação
addEventListener('click', ({ target }) => {
  if (target instanceof Element && target.closest('button') && raiz.dataset.tela !== 'partida') som.toca(/^(Voltar|Sair|Agora não|Depois)/.test(target.closest('button')!.textContent) ? 'menu-volta' : 'menu-escolhe')
})
liga(DAQUI)
