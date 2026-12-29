import './nucleo/validacao.ts'
import { criaLoading } from './loading/index.ts'
import { criaAbertura } from './loading/interruptor.ts'
import { abreVoo, type Enquadramento } from './mapa/voo.ts'
import { criaFocinho } from './menus/focinho.ts'
import { menus } from './menus/index.ts'
import { criaNavegador } from './menus/navegador.ts'
import { conecta } from './nucleo/conexao.ts'
import { formata } from './nucleo/formato.ts'
import { lembraApelido, meuApelido, minhaChave } from './nucleo/memoria.ts'
import type { Contexto } from './nucleo/tela.ts'
import { tela as partida } from './partida.ts'
import { corDe, nomeDe, usaElenco } from './personagens/elenco.ts'
import { som } from './som/index.ts'
import { tela as final } from './final/index.ts'

const DAQUI = new URL('ws', location.href.replace(/^http/, 'ws').replace(/#.*/, '')).href
// nestas telas, quem manda é o momento da sala
const DA_SALA = ['escolha', 'partida', 'final']
/** Nestas, a ilha não aparece atrás. */
const SEM_VOO = ['partida', 'final']
const VISTAS: Record<string, Enquadramento> = {
  titulo: { longe: 1420, alto: 330, desvio: 0 },
  principal: { longe: 1320, alto: 300, desvio: 0.34 },
}
const VISTA_COMUM: Enquadramento = { longe: 1450, alto: 460, desvio: 0.42 }

const pega = <E extends HTMLElement>(seletor: string) => document.querySelector<E>(seletor)!
const raiz = pega('#jogo')
const recado = pega('#recado')
const fundo = pega('#voo')
const telaPreta = pega<HTMLCanvasElement>('#carregando')

let voo: ReturnType<typeof abreVoo> | undefined
/** O drone liga nos menus e desliga na partida, para não gastar placa à toa. */
function voa(id: string) {
  if (SEM_VOO.includes(id)) {
    void voo?.then((v) => v.desmonta())
    voo = undefined
    return
  }
  voo ??= abreVoo(fundo)
  void voo.then((v) => v.enquadra(VISTAS[id] ?? VISTA_COMUM), (erro) => console.error(`Sem voo: ${erro}`))
}

let toques = 0
let enviando: ReturnType<typeof setTimeout> | undefined
const loading = criaLoading(telaPreta, () => {
  toques++
  if (ctx.sala?.aberta)
    enviando ??= setTimeout(() => {
      enviando = undefined
      ctx.pede({ tipo: 'embala', toques: Math.min(20, toques) })
      toques = 0
    }, 100)
})
/** A final cuida da própria música. */
const faixaDe = (id: string) => ({ partida: 'mapa', final: 'final-suspense' })[id] ?? 'tema-titulo'
const comMusica = {
  async espera(semente?: number) {
    await loading.espera(semente)
    som.musica(faixaDe(raiz.dataset.tela!))
  },
}
const troca = (id: string) => {
  voa(id)
  som.musica(faixaDe(id))
}
const navegador = criaNavegador(raiz, [...menus, partida, final], comMusica, troca)
let conexao: ReturnType<typeof conecta> | undefined
/** como se apresentar de novo se a conexão cair */
let credencial: { apelido: string; senha: string } | null = null
let dentro = false

/** Mesma mesa, mesma piada no loading. */
const semente = () => (ctx.sala?.aberta ? [...(ctx.sala.partida?.jogadores.map((j) => j.id).join('') ?? ctx.sala.aberta.nome)].reduce((n, c) => n + c.charCodeAt(0), 0) : undefined)

const ctx: Contexto = Object.assign({} as Contexto, {
  pede: (p) => conexao!.pede(p),
  navega: (id) => void navegador.vai(id, ctx, semente()),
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
    ctx.navega('principal')
  },
  async abertura() {
    som.musica(null)
    await loading.abertura()
    som.musica(faixaDe(raiz.dataset.tela!))
  },
  formata,
} satisfies Partial<Contexto>)

/** Sai da sala dos outros: no app, volta para a deste PC; no navegador, não há outra. */
function volta(motivo: string) {
  if (window.app) liga(DAQUI, 'principal')
  else {
    conexao!.fecha()
    ctx.navega('fora')
  }
  ctx.recado(motivo)
}

function liga(url: string, primeiraTela = 'titulo') {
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
      // mudou quem existe: o menu se refaz com a turma
      if (!dentro || raiz.dataset.tela !== 'principal') return
      ctx.recado('')
      ctx.navega('principal')
    },
    aoMudar(sala) {
      const antes = ctx.sala?.momento
      ctx.sala = sala
      const primeira = !dentro
      dentro = true
      if (primeira) ctx.navega(ctx.jogo.dono ? primeiraTela : sala.momento)
      else if (sala.momento !== antes && DA_SALA.includes(raiz.dataset.tela!)) ctx.navega(sala.momento)
      else navegador.atualiza()
    },
    aoGritar: navegador.plateia,
    aoEmbalar: loading.embala,
    aoBrincar: navegador.brinca,
    aoRecado: ctx.recado,
    aoEncerrar: volta,
  })
}

// o recado some quando a pessoa segue em frente
raiz.addEventListener('click', () => ctx.recado(''), true)
// todo botão de menu soa; na partida, quem soa é a ação
raiz.addEventListener('click', ({ target }) => {
  const b = (target as Element).closest<HTMLElement>('button')
  if (b && raiz.dataset.tela !== 'partida') som.toca(b.dataset.volta === undefined ? 'menu-escolhe' : 'menu-volta')
})
formata()
criaFocinho(raiz)
// terminou em #direto? Pula a abertura, para testar mais rápido
const direto = location.hash === '#direto'
if (!direto) await criaAbertura(loading.abertura)
liga(DAQUI, direto ? 'principal' : 'titulo')
