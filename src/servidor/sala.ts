import { randomInt, randomUUID } from 'node:crypto'
import type { Conteudo } from '../contratos/conteudo.ts'
import type { Ensaio } from '../contratos/ensaio.ts'
import type { Aberta, Aviso, Pedido } from '../contratos/mensagens.ts'
import type { Acontecimento } from '../contratos/partida.ts'
import { TEMPOS } from '../contratos/tempos.ts'
import { ensaia } from '../regras/ensaio.ts'
import { qualMinigame } from '../regras/minigames/index.ts'
import { acaoSegura, aplica, criaPartida } from '../regras/partida.ts'
import { acontecimentosVisiveis, visaoDe } from '../regras/visao.ts'
import { ateACena, duracao } from './duracao.ts'
import { criaEmbalo } from './embalo.ts'
import type { Guarda, Salvo } from './guarda.ts'
import type { Pessoa, Tela } from './pessoa.ts'
import { criaPlateia } from './plateia.ts'
import { criaPrazo } from './prazo.ts'
import { criaRodada } from './rodada.ts'

const POR_TELA = 4

/** A sala: quem está, quem é quem, e a partida. Não conhece rede nem senha. */
export function criaSala(conteudo: Conteudo, guarda: Guarda) {
  const pessoas = new Map<string, Pessoa>() // conectadas, por chave
  const escolhas = new Map<string, Pessoa>()
  const pedidos = new Map<Pessoa, string>()
  let partida = guarda.salva?.partida ?? null
  let lugares: Salvo['lugares'] = guarda.salva?.lugares ?? {}
  let momento: 'escolha' | 'partida' = partida ? 'partida' : 'escolha'
  let aberta: Aberta | null = null
  /** a partida de verdade, intacta, enquanto a do modo teste usa a sala */
  let guardada: { partida: typeof partida; lugares: typeof lugares; momento: typeof momento } | null = null
  /** quem está no palco agora */
  let emCena: string | null = null
  const plateia = criaPlateia((a) => pessoas.forEach((p) => p.tela.avisa(a)))
  const embalo = criaEmbalo((v) => pessoas.forEach((p) => p.tela.avisa({ tipo: 'embalo', v })))

  const rodada = criaRodada(
    conteudo.economia.minigame,
    (a) => pessoas.forEach((p) => p.tela.avisa(a)),
    (premios) => {
      const r = aplica(partida!, { tipo: 'premiar', premios }, conteudo, conectados())
      if (r.ok) muda(r)
    },
  )

  const prazo = criaPrazo(() => {
    const r = aplica(partida!, acaoSegura(partida!, conteudo), conteudo, conectados())
    if (r.ok) muda({ ...r, acontecimentos: [{ tipo: 'ausente', jogador: partida!.vez }, ...r.acontecimentos] })
  })
  const conectado = (jogador: string) => pessoas.has(lugares[jogador]?.chave ?? '')
  const mexe = (p: Pessoa, jogador: string) =>
    lugares[jogador]?.chave === p.chave || (p.dono && !aberta && !conectado(jogador))
  const pegou = (p: Pessoa) => [...escolhas].filter(([, quem]) => quem === p).map(([id]) => id)

  const conta = (p: Pessoa, aconteceu: Acontecimento[]) => {
    const meus = partida?.ordem.filter((id) => mexe(p, id)) ?? []
    p.tela.avisa({
      tipo: 'sala',
      momento,
      eu: p.id,
      aberta,
      ensaio: !!guardada,
      pessoas: [...pessoas.values()].map((x) => ({ id: x.id, apelido: x.apelido, dono: x.dono, pegou: pegou(x), olhando: x.olhando })),
      meus,
      lugares: (partida?.ordem ?? []).map((id) => ({ jogador: id, apelido: lugares[id]?.apelido ?? '', conectado: conectado(id) })),
      pedidos: p.dono ? [...pedidos].map(([x, jogador]) => ({ pessoa: x.id, apelido: x.apelido, jogador })) : [],
      prazo: prazo.falta(),
      partida: partida && visaoDe(partida, meus, conteudo),
      acontecimentos: partida ? acontecimentosVisiveis(aconteceu, partida, meus) : [],
    })
  }
  const contaTodas = (aconteceu: Acontecimento[] = []) => pessoas.forEach((p) => conta(p, aconteceu))

  /** Quem some por 45 segundos não trava a mesa. Só com a sala aberta e alguém para ver. */
  const marcaPrazo = (aconteceu: Acontecimento[] = []) => {
    const ninguem = !aberta || momento !== 'partida' || !partida || ['fim', 'minigame'].includes(partida.etapa.tipo) || !pessoas.size
    prazo.marca(ninguem ? null : duracao(aconteceu))
  }
  const conectados = () => (partida?.ordem ?? []).filter((id) => conectado(id) || !aberta)
  const muda = (r: Extract<ReturnType<typeof aplica>, { ok: true }>) => {
    const outraEtapa = r.partida.turno !== partida?.turno || r.partida.etapa !== partida.etapa
    partida = r.partida
    if (outraEtapa) sobeAoPalco(r.acontecimentos)
    if (outraEtapa) marcaPrazo(r.acontecimentos)
    grava()
    contaTodas(r.acontecimentos)
    if (outraEtapa) cuidaDoMinigame(ateACena(r.acontecimentos))
  }
  /** O minigame só anda com alguém olhando. Interrompido, recomeça da explicação. */
  const cuidaDoMinigame = (atraso = 0) => {
    rodada.para()
    if (momento !== 'partida' || partida?.etapa.tipo !== 'minigame' || !pessoas.size) return
    const dividida = [...pessoas.values()].some((p) => partida!.ordem.filter((id) => mexe(p, id)).length > 1)
    rodada.comeca(partida.etapa.qual ?? qualMinigame(partida.etapa.numero, dividida), conectados, atraso + TEMPOS.explica)
  }
  const sobeAoPalco = (aconteceu: Acontecimento[]) => {
    plateia.encerra()
    emCena = aconteceu.find((a) => a.tipo === 'situacao' || a.tipo === 'profissao')?.jogador ?? null
    if (emCena) plateia.marca(ateACena(aconteceu) + TEMPOS.fecha + TEMPOS.monta)
  }
  const grava = () => {
    if (guardada) return
    try {
      guarda.grava({ partida: partida!, lugares })
    } catch (erro) {
      console.error(`Não gravou a partida: ${erro}`)
      pessoas.forEach((p) => p.dono && p.tela.avisa({ tipo: 'recusa', motivo: 'Não deu para salvar no disco. O jogo segue, mas não feche o app.' }))
    }
  }
  /** Estreia uma partida nova, com cada personagem na mão de alguém. */
  const estreia = (r: Extract<ReturnType<typeof criaPartida>, { ok: true }>, donos: [string, Pessoa][]) => {
    lugares = Object.fromEntries(donos.map(([id, x]) => [id, { chave: x.chave, apelido: x.apelido }]))
    pedidos.clear()
    plateia.estreia()
    momento = 'partida'
    partida = null // zera a comparação de etapa: o prazo começa agora
    muda(r)
  }
  const ensaiar = (p: Pessoa, e: Ensaio): string | void => {
    if (aberta) return 'O modo teste só funciona com a sala fechada.'
    if (e.tipo !== 'comecar') {
      if (!guardada) return 'Comece o teste antes.'
      const r = ensaia(partida!, e, conteudo)
      return r.ok ? muda(r) : r.motivo
    }
    const r = criaPartida(conteudo.personagens.slice(0, e.quantos).map((x) => x.id), randomInt(2 ** 31), conteudo)
    if (!r.ok) return r.motivo
    guardada ??= { partida, lugares, momento }
    p.tela.avisa({ tipo: 'repertorio', situacoes: conteudo.situacoes.map(({ id, tipo, versoes }) => ({ id, tipo, titulos: versoes.map((v) => v.titulo) })) })
    estreia(r, r.partida.ordem.map((id) => [id, p]))
  }
  const paraEnsaio = () => {
    if (!guardada) return
    ;({ partida, lugares, momento } = guardada)
    guardada = null
    rodada.para()
    sobeAoPalco([])
  }
  const solta = (p: Pessoa) => pegou(p).forEach((id) => escolhas.delete(id))
  const doId = (id: string) => [...pessoas.values()].find((p) => p.id === id)

  const sai = (p: Pessoa) => {
    if (pessoas.get(p.chave) !== p) return // já foi trocada por outra janela
    solta(p)
    pedidos.delete(p)
    pessoas.delete(p.chave)
    if (!pessoas.size) marcaPrazo(), rodada.para(), paraEnsaio()
    contaTodas()
  }

  /** Trata um pedido. Devolve o motivo quando recusa. */
  const trata = (p: Pessoa, pedido: Pedido): string | void => {
    switch (pedido.tipo) {
      case 'olhar':
        return (p.olhando = pedido.personagem), contaTodas()
      case 'pegar': {
        const { personagem } = pedido
        const quem = escolhas.get(personagem)
        if (quem === p) return
        if (quem) return `Esse já é de ${quem.apelido}.`
        if (!conteudo.personagens.some((x) => x.id === personagem)) return 'Esse personagem não existe.'
        if (!p.dono) solta(p)
        else if (pegou(p).length >= POR_TELA) return `No mesmo PC, até ${POR_TELA}.`
        escolhas.set(personagem, p)
        return contaTodas()
      }
      case 'soltar':
        if (escolhas.get(pedido.personagem) === p) escolhas.delete(pedido.personagem)
        return contaTodas()
      case 'jogar': {
        if (!partida || momento !== 'partida') return 'Não há partida em andamento.'
        const { acao } = pedido
        if (acao.tipo === 'votar') {
          if (!mexe(p, acao.jogador)) return 'Esse jogador não é seu.'
        } else {
          if (pedido.turno !== partida.turno) return
          if (!mexe(p, partida.vez)) return 'Agora não é a sua vez.'
        }
        const r = aplica(partida, acao, conteudo, conectados())
        return r.ok ? muda(r) : r.motivo
      }
      case 'grita': {
        // quem está no palco não vota no próprio show; na tela dividida, aperta quem estiver perto
        const outro = partida?.ordem.find((id) => id !== emCena && mexe(p, id))
        if (emCena && outro) plateia.grita(p.id, outro, pedido.qual)
        return
      }
      case 'pular':
        if (partida?.etapa.tipo === 'fim') return plateia.pulaFinal(p.id, [...pessoas.values()].map((x) => x.id))
        if (emCena && mexe(p, emCena)) plateia.encerra()
        return
      case 'gesto':
        if (mexe(p, pedido.jogador)) rodada.gesto(pedido.jogador, pedido.gesto)
        return
      case 'embala':
        return embalo.soma(pedido.toques, pessoas.size)
      case 'reivindicar': {
        const { jogador } = pedido
        if (!partida?.ordem.includes(jogador)) return 'Esse lugar não existe nesta partida.'
        if (conectado(jogador)) return 'Quem joga com esse está conectado.'
        pedidos.set(p, jogador)
        return p.dono ? trata(p, { tipo: 'responder', pessoa: p.id, aceita: true }) : contaTodas()
      }
    }
    if (!p.dono) return 'Só o dono da sala pode fazer isso.'
    // quem pede a partida de verdade já saiu do teste
    if (['nova', 'retomar', 'comecar'].includes(pedido.tipo)) paraEnsaio()
    switch (pedido.tipo) {
      case 'ensaiar':
        return pedido.ensaio ? ensaiar(p, pedido.ensaio) : (paraEnsaio(), contaTodas())
      case 'nova':
      case 'retomar':
        if (pedido.tipo === 'retomar' && !partida) return 'Não há partida salva.'
        momento = pedido.tipo === 'nova' ? 'escolha' : 'partida'
        marcaPrazo()
        contaTodas()
        return cuidaDoMinigame()
      case 'comecar': {
        const falta = [...pessoas.values()].filter((x) => !pegou(x).length).map((x) => x.apelido)
        if (falta.length) return `Falta escolher: ${falta.join(', ')}.`
        const r = criaPartida([...escolhas.keys()], randomInt(2 ** 31), conteudo)
        if (!r.ok) return r.motivo
        const donos = [...escolhas]
        escolhas.clear()
        return estreia(r, donos)
      }
      case 'tirar': {
        const quem = doId(pedido.pessoa)
        if (!quem || quem.dono) return 'Essa pessoa não está na sala.'
        quem.tela.fecha('tirado')
        return sai(quem)
      }
      case 'responder': {
        const quem = doId(pedido.pessoa)
        const jogador = quem && pedidos.get(quem)
        if (!jogador) return 'Esse pedido não existe mais.'
        pedidos.delete(quem)
        if (pedido.aceita && !conectado(jogador)) {
          lugares = { ...lugares, [jogador]: { chave: quem.chave, apelido: quem.apelido } }
          grava()
        }
        return contaTodas()
      }
    }
  }

  return {
    entra(tela: Tela, { chave, apelido, dono }: Pick<Pessoa, 'chave' | 'apelido' | 'dono'>) {
      const antiga = pessoas.get(chave)
      const p: Pessoa = { id: antiga?.id ?? randomUUID().slice(0, 8), chave, apelido, dono, tela, olhando: null }
      if (antiga) {
        antiga.tela.fecha('outraJanela')
        pegou(antiga).forEach((id) => escolhas.set(id, p))
        pedidos.delete(antiga)
      }
      pessoas.set(chave, p)
      if (pessoas.size === 1) marcaPrazo()
      contaTodas()
      const emJogo = rodada.atual()
      if (emJogo) tela.avisa(emJogo)
      else if (pessoas.size === 1) cuidaDoMinigame()
      return {
        sai: () => sai(p),
        renomeia(nome: string) {
          p.apelido = nome
          contaTodas()
        },
        recebe(pedido: Pedido) {
          const motivo = trata(p, pedido)
          if (motivo) tela.avisa({ tipo: 'recusa', motivo })
        },
      }
    },
    /** A sala passou a aceitar gente de fora, ou mudou de endereço. */
    abre(a: Aberta) {
      paraEnsaio()
      const abriu = !aberta
      aberta = a
      if (abriu) marcaPrazo(), cuidaDoMinigame()
      contaTodas()
    },
    fecha() {
      aberta = null
      for (const p of [...pessoas.values()]) if (!p.dono) p.tela.fecha('salaFechada'), sai(p)
      marcaPrazo()
      contaTodas()
    },
    /** Mudou quem pode ser escolhido: solta todo mundo e conta para quem está aqui. */
    trocaElenco(elenco: Aviso) {
      escolhas.clear()
      pessoas.forEach((p) => p.tela.avisa(elenco))
      contaTodas()
    },
    resumo: () => ({
      quantos: pessoas.size,
      dono: [...pessoas.values()].find((p) => p.dono)?.apelido ?? '',
      comecou: momento === 'partida',
    }),
  }
}
