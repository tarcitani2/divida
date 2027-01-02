import './nucleo/validacao.ts'
import { Ensaio } from '../contratos/ensaio.ts'
import { criaLoading } from './loading/index.ts'
import { criaAbertura } from './loading/interruptor.ts'
import { abreVoo, type Enquadramento } from './mapa/voo.ts'
import { criaFocinho } from './menus/focinho.ts'
import { menus } from './menus/index.ts'
import { criaNavegador } from './menus/navegador.ts'
import { conecta } from './nucleo/conexao.ts'
import { formata } from './nucleo/formato.ts'
import { entradaDaAba, guardaEntrada, lembraApelido, meuApelido, minhaChave, type Entrada } from './nucleo/memoria.ts'
import type { Contexto } from './nucleo/tela.ts'
import { tela as partida } from './partida.ts'
import { corDe, nomeDe, osAmigos, usaElenco } from './personagens/elenco.ts'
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
/** Atalhos no endereço: `#direto` pula a abertura; `#teste` abre o modo teste. Ver docs/arquitetura/testes.md */
const atalho = new URLSearchParams(location.hash.slice(1))
const testando = atalho.has('teste')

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
    if (!testando) await loading.espera(semente)
    som.musica(faixaDe(raiz.dataset.tela!))
  },
}
const troca = (id: string) => {
  voa(id)
  som.musica(faixaDe(id))
}
const navegador = criaNavegador(raiz, [...menus, partida, final], comMusica, troca)
let conexao: ReturnType<typeof conecta> | undefined
/** como se apresentar de novo se a conexão cair ou, no navegador, se a página recarregar */
let credencial: Entrada | null = null
let dentro = false
let chegaram = () => {}

/** Mesma mesa, mesma piada no loading. */
const semente = () => (ctx.sala?.aberta ? [...(ctx.sala.partida?.jogadores.map((j) => j.id).join('') ?? ctx.sala.aberta.nome)].reduce((n, c) => n + c.charCodeAt(0), 0) : undefined)

const ctx: Contexto = Object.assign({} as Contexto, {
  pede: (p) => conexao!.pede(p),
  navega: (id) => void navegador.vai(id, ctx, semente()),
  repertorio: [],
  recado: (texto) => (recado.textContent = texto),
  nome: nomeDe,
  cor: corDe,
  entraNaSala: (url) => liga(url),
  libera: () =>
    new Promise((ok) => {
      if (osAmigos().length) return ok()
      chegaram = ok
      ctx.pede({ tipo: 'liberar' })
    }),
  apresenta(apelido, senha) {
    credencial = { apelido, senha }
    guardaEntrada(credencial)
    lembraApelido(apelido)
    ctx.pede({ tipo: 'ola', chave: minhaChave(), ...credencial })
  },
  sai() {
    if (!ctx.jogo.dono) return volta('')
    if (ctx.sala.ensaio) return ctx.pede({ tipo: 'ensaiar', ensaio: null })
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
  async loading() {
    await loading.espera()
    som.musica(faixaDe(raiz.dataset.tela!))
  },
  formata,
} satisfies Partial<Contexto>)

/** Abre a partida de teste e, se o endereço pediu uma cena, já manda acontecer. */
async function estreiaTeste() {
  await navegador.vai('partida', ctx)
  if (!atalho.has('tipo')) return
  const pedido = Ensaio.safeParse(Object.fromEntries(atalho))
  for (const nome of [...atalho.keys()]) atalho.delete(nome) // vale uma vez: recomeçar pelo painel não repete
  if (!pedido.success) ctx.recado('Não entendi o teste que está no endereço.')
  else if (pedido.data.tipo !== 'comecar') ctx.pede({ tipo: 'ensaiar', ensaio: pedido.data })
}

/** Sai da sala dos outros: no app, volta para a deste PC; no navegador, não há outra. */
function volta(motivo: string) {
  guardaEntrada(null)
  if (window.app) liga(DAQUI, 'principal')
  else {
    conexao!.fecha()
    ctx.navega('fora')
  }
  ctx.recado(motivo)
}

function liga(url: string, primeiraTela = 'titulo') {
  conexao?.fecha()
  credencial = url === DAQUI ? entradaDaAba() : null
  dentro = false
  conexao = conecta(url, {
    aoEntrar(jogo) {
      ctx.jogo = jogo
      if (dentro) ctx.recado('') // era só uma queda, e já voltou
      if (jogo.dono) ctx.pede({ tipo: 'ola', chave: minhaChave(), apelido: meuApelido() || 'Dono', senha: '' })
      else if (credencial) ctx.pede({ tipo: 'ola', chave: minhaChave(), ...credencial })
      else ctx.navega('entrar')
    },
    aoEscalar(e) {
      usaElenco(e)
      if (osAmigos().length) chegaram()
    },
    aoMudar(sala) {
      const antes = ctx.sala
      ctx.sala = sala
      const primeira = !dentro
      dentro = true
      if (primeira && testando && ctx.jogo.dono) ctx.pede({ tipo: 'ensaiar', ensaio: Ensaio.parse({ tipo: 'comecar', quantos: atalho.get('quantos') ?? undefined }) })
      else if (sala.ensaio && sala.acontecimentos.some((a) => a.tipo === 'ordem')) void estreiaTeste()
      else if (antes?.ensaio && !sala.ensaio) ctx.navega('principal')
      else if (primeira) ctx.navega(ctx.jogo.dono ? primeiraTela : sala.momento)
      else if (sala.momento !== antes?.momento && DA_SALA.includes(raiz.dataset.tela!)) ctx.navega(sala.momento)
      else navegador.atualiza()
    },
    aoGritar: navegador.plateia,
    aoEmbalar: loading.embala,
    aoBrincar: navegador.brinca,
    aoListar: ({ situacoes }) => (ctx.repertorio = situacoes),
    aoRecado(motivo) {
      // a entrada guardada não serve mais: volta para a porta
      if (credencial && !raiz.dataset.tela) {
        guardaEntrada((credencial = null))
        ctx.navega('entrar')
      }
      ctx.recado(motivo)
    },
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
const direto = testando || atalho.has('direto')
if (!direto && !entradaDaAba()) await criaAbertura(loading.abertura)
liga(DAQUI, direto ? 'principal' : 'titulo')
