import { join } from 'node:path'
import { afterEach, beforeEach, describe, expect, test, vi } from 'vitest'
import type { Aberta, Pedido } from '../contratos/mensagens.ts'
import { TEMPOS } from '../contratos/tempos.ts'
import { leConteudo } from './conteudo.ts'
import type { Salvo } from './guarda.ts'
import { criaSala } from './sala.ts'

const conteudo = leConteudo(join(import.meta.dirname, '../..'))
const ABERTA: Aberta = { nome: 'Sala', temSenha: true, enderecos: [], link: { estado: 'nao' } }

const abre = (salva: Salvo | null = null, online = true) => {
  const gravadas: Salvo[] = []
  const sala = criaSala(conteudo, { salva, alerta: null, grava: (s) => gravadas.push(structuredClone(s)) })
  if (online) sala.abre(ABERTA)
  const entra = (chave: string, dono = false) => {
    const recebidos: any[] = []
    const fechou = vi.fn()
    const p = sala.entra({ avisa: (a) => recebidos.push(a), fecha: fechou }, { chave, apelido: `nome-${chave}`, dono })
    return { pede: (x: Pedido) => p.recebe(x), sai: () => p.sai(), fechou, recebidos, ultimo: () => recebidos.at(-1), sala: () => recebidos.findLast((m) => m.tipo === 'sala') }
  }
  return { sala, entra, gravadas }
}
type Gente = ReturnType<ReturnType<typeof abre>['entra']>
const girar = (turno: number): Pedido => ({ tipo: 'jogar', turno, acao: { tipo: 'girar' } })
const comeca = (m = abre()) => {
  const dono = m.entra('dono', true)
  const ana = m.entra('ana')
  dono.pede({ tipo: 'pegar', personagem: 'azul' })
  ana.pede({ tipo: 'pegar', personagem: 'verde' })
  dono.pede({ tipo: 'comecar' })
  const vezDoDono = dono.sala().partida.vez === 'azul'
  return { m, dono, ana, daVez: vezDoDono ? dono : ana, fora: vezDoDono ? ana : dono }
}
beforeEach(() => { vi.useFakeTimers() })
afterEach(() => { vi.useRealTimers() })

describe('escolha', () => {
  test('todos veem quem olha e quem pegou; ocupado é recusado com o nome do dono dele', () => {
    const m = abre()
    const [dono, ana] = [m.entra('dono', true), m.entra('ana')]
    ana.pede({ tipo: 'olhar', personagem: 'roxo' })
    dono.pede({ tipo: 'pegar', personagem: 'azul' })
    expect(dono.sala().pessoas).toMatchObject([
      { apelido: 'nome-dono', dono: true, pegou: ['azul'] },
      { apelido: 'nome-ana', dono: false, pegou: [], olhando: 'roxo' },
    ])
    ana.pede({ tipo: 'pegar', personagem: 'azul' })
    expect(ana.ultimo()).toEqual({ tipo: 'recusa', motivo: 'Esse já é de nome-dono.' })
  })
  test('convidado que pega outro solta o anterior; a tela do dono leva até quatro', () => {
    const m = abre()
    const [dono, ana] = [m.entra('dono', true), m.entra('ana')]
    for (const personagem of ['azul', 'verde']) ana.pede({ tipo: 'pegar', personagem })
    expect(ana.sala().pessoas[1].pegou).toEqual(['verde'])
    for (const personagem of ['azul', 'roxo', 'rosa', 'lima', 'vinho']) dono.pede({ tipo: 'pegar', personagem })
    expect(dono.ultimo().tipo).toBe('recusa')
    expect(dono.sala().pessoas[0].pegou).toHaveLength(4)
  })
  test('só o dono começa, e só quando todos pegaram', () => {
    const m = abre()
    const [dono, ana] = [m.entra('dono', true), m.entra('ana')]
    for (const personagem of ['azul', 'roxo']) dono.pede({ tipo: 'pegar', personagem })
    dono.pede({ tipo: 'comecar' })
    expect(dono.ultimo().motivo).toContain('nome-ana')
    ana.pede({ tipo: 'pegar', personagem: 'verde' })
    ana.pede({ tipo: 'comecar' })
    expect(ana.ultimo().motivo).toContain('dono da sala')
    dono.pede({ tipo: 'comecar' })
    expect(ana.sala()).toMatchObject({ momento: 'partida', meus: ['verde'] })
  })
  test('quem sai solta o que pegou, e o dono pode tirar alguém', () => {
    const m = abre()
    const [dono, ana, bia] = [m.entra('dono', true), m.entra('ana'), m.entra('bia')]
    ana.pede({ tipo: 'pegar', personagem: 'azul' })
    ana.sai()
    expect(dono.sala().pessoas.flatMap((p: any) => p.pegou)).toEqual([])
    dono.pede({ tipo: 'tirar', pessoa: dono.sala().pessoas[1].id })
    expect(bia.fechou).toHaveBeenCalledWith('tirado')
    expect(dono.sala().pessoas).toHaveLength(1)
  })
})

describe('partida', () => {
  test('só quem está na vez joga, e clique repetido não vale para o turno seguinte', () => {
    const { m, daVez, fora } = comeca()
    fora.pede(girar(1))
    expect(fora.ultimo()).toEqual({ tipo: 'recusa', motivo: 'Agora não é a sua vez.' })
    daVez.pede(girar(1))
    expect(daVez.sala().partida.turno).toBe(2)
    const antes = fora.recebidos.length
    fora.pede(girar(1))
    expect(fora.recebidos).toHaveLength(antes)
    expect(m.gravadas).toHaveLength(2)
  })
  test('ninguém vota pelo lugar de outro', () => {
    const { ana } = comeca()
    ana.pede({ tipo: 'jogar', turno: 1, acao: { tipo: 'votar', jogador: 'azul', encerrar: true } })
    expect(ana.ultimo()).toEqual({ tipo: 'recusa', motivo: 'Esse jogador não é seu.' })
  })
  test('quem cai aparece como desconectado e volta com a chave no mesmo personagem', () => {
    const { m, dono, ana } = comeca()
    ana.sai()
    expect(dono.sala().lugares.find((l: any) => l.jogador === 'verde').conectado).toBe(false)
    expect(m.entra('ana').sala().meus).toEqual(['verde'])
  })
  test('a mesma chave em outra janela derruba a antiga, sem tirar o lugar', () => {
    const { m, dono, ana } = comeca()
    const nova = m.entra('ana')
    expect(ana.fechou).toHaveBeenCalledWith('outraJanela')
    ana.sai()
    expect(nova.sala().meus).toEqual(['verde'])
    expect(dono.sala().lugares.every((l: any) => l.conectado)).toBe(true)
  })
  test('quem perdeu a chave pede o lugar, e só o dono confirma', () => {
    const { m, dono, ana } = comeca()
    ana.sai()
    const outra = m.entra('ana-de-novo')
    expect(outra.sala().meus).toEqual([])
    outra.pede({ tipo: 'reivindicar', jogador: 'azul' })
    expect(outra.ultimo().motivo).toContain('conectado')
    outra.pede({ tipo: 'reivindicar', jogador: 'verde' })
    expect(outra.sala().pedidos).toEqual([])
    const [pedido] = dono.sala().pedidos
    expect(pedido).toMatchObject({ apelido: 'nome-ana-de-novo', jogador: 'verde' })
    outra.pede({ tipo: 'responder', pessoa: pedido.pessoa, aceita: true })
    expect(outra.sala().meus).toEqual([])
    dono.pede({ tipo: 'responder', pessoa: pedido.pessoa, aceita: true })
    expect(outra.sala().meus).toEqual(['verde'])
    expect(m.entra('ana').sala().meus).toEqual([])
  })
  test('partida salva reabre com os mesmos donos de lugar', () => {
    const { m } = comeca()
    const de_novo = abre(m.gravadas[0])
    expect(de_novo.entra('ana').sala()).toMatchObject({ momento: 'partida', meus: ['verde'] })
  })
  test('sem sala aberta, o dono joga pelos lugares vagos deste PC', () => {
    const { m } = comeca()
    const local = abre(m.gravadas[0], false).entra('outra-chave', true)
    expect(local.sala().meus).toHaveLength(2)
  })
  test('dono volta todo mundo para a escolha com partida nova', () => {
    const { dono, ana } = comeca()
    ana.pede({ tipo: 'nova' })
    expect(ana.ultimo().tipo).toBe('recusa')
    dono.pede({ tipo: 'nova' })
    expect(ana.sala().momento).toBe('escolha')
  })
})

describe('quem some', () => {
  const ORDEM_NA_TELA = TEMPOS.loading + 2 * TEMPOS.nomeDaOrdem + TEMPOS.cartaz
  const some = (g: { daVez: Gente; fora: Gente }) => g.fora.sala()
  test('45 segundos sem agir: o jogo joga e conta que foi ele', () => {
    const g = comeca()
    const { prazo } = some(g)
    expect(prazo).toBe(45_000 + ORDEM_NA_TELA)
    vi.advanceTimersByTime(prazo - 1)
    expect(some(g).partida.turno).toBe(1)
    vi.advanceTimersByTime(1)
    expect(some(g).partida.turno).toBe(2)
    expect(some(g).acontecimentos[0].tipo).toBe('ausente')
  })
  test('votar ou entrar gente não renova o prazo; jogar renova', () => {
    const g = comeca()
    vi.advanceTimersByTime(30_000)
    g.m.entra('bia')
    expect(some(g).prazo).toBe(15_000 + ORDEM_NA_TELA)
    g.daVez.pede(girar(1))
    // quem joga não perde o tempo da animação
    expect(some(g).prazo).toBeGreaterThan(45_000 + TEMPOS.giro)
  })
  test('no mesmo PC, sem sala aberta, não há prazo', () => {
    const m = abre(null, false)
    const dono = m.entra('dono', true)
    for (const personagem of ['azul', 'verde']) dono.pede({ tipo: 'pegar', personagem })
    dono.pede({ tipo: 'comecar' })
    vi.advanceTimersByTime(600_000)
    expect(dono.sala()).toMatchObject({ prazo: null, partida: { turno: 1 } })
  })
  test('sem ninguém conectado, a partida espera', () => {
    const { dono, ana, m } = comeca()
    dono.sai()
    ana.sai()
    vi.advanceTimersByTime(600_000)
    expect(m.gravadas).toHaveLength(1)
  })
})

describe('plateia', () => {
  /** Joga até alguém cair numa casa com cena. */
  const ateACena = () => {
    const g = comeca()
    for (let turno = 1; ; turno++) {
      const { partida, acontecimentos } = g.dono.sala()
      const cena = acontecimentos.find((a: any) => a.cena)
      if (cena) return { ...g, quem: cena.jogador }
      const joga = partida.vez === 'azul' ? g.dono : g.ana
      joga.pede({ tipo: 'jogar', turno: partida.turno, acao: partida.opcoes.length ? { tipo: 'escolher', opcao: partida.opcoes[0].id } : { tipo: 'girar' } })
    }
  }
  const finais = (g: Gente) => g.recebidos.filter((m) => m.tipo === 'plateia' && m.final)

  test('quem está em cena não vota no próprio show; os outros decidem o final', () => {
    const { dono, ana, quem } = ateACena()
    const [ator, publico] = quem === 'azul' ? [dono, ana] : [ana, dono]
    vi.advanceTimersByTime(2 * TEMPOS.giro + 6 * TEMPOS.passo)
    const abre = () => vi.advanceTimersByTime(300)
    for (let i = 0; i < 40 && !finais(ana).length; i++) {
      ator.pede({ tipo: 'grita', qual: 'ajudar' })
      publico.pede({ tipo: 'grita', qual: 'zoar' })
      abre()
    }
    expect(finais(ana)).toHaveLength(1)
    expect(finais(ana)[0]).toMatchObject({ final: 'zoado', ajuda: 0 })
    expect(finais(dono)).toEqual(finais(ana))
  })
  test('só quem está em cena pula', () => {
    const { dono, ana, quem } = ateACena()
    const [ator, publico] = quem === 'azul' ? [dono, ana] : [ana, dono]
    publico.pede({ tipo: 'pular' })
    expect(finais(ator)).toHaveLength(0)
    ator.pede({ tipo: 'pular' })
    expect(finais(ator)).toHaveLength(1)
  })
})

describe('minigame', () => {
  const noMinigame = () => {
    const { m, dono, ana } = comeca()
    const salva = structuredClone(m.gravadas.at(-1)!)
    salva.partida.etapa = { tipo: 'minigame', numero: 1 }
    dono.sai()
    ana.sai()
    const novo = abre(salva)
    return { m: novo, dono: novo.entra('dono', true), ana: novo.entra('ana') }
  }
  const visto = (g: Gente) => g.recebidos.findLast((a) => a.tipo === 'minigame')

  test('todos jogam ao mesmo tempo, cada um só com o seu, e a vez passa com os prêmios', () => {
    const { dono, ana } = noMinigame()
    expect(visto(ana)).toMatchObject({ fase: 'explica' })
    vi.advanceTimersByTime(TEMPOS.explica + 200)
    ana.pede({ tipo: 'gesto', jogador: 'verde', gesto: 'aperta' })
    ana.pede({ tipo: 'gesto', jogador: 'azul', gesto: 'aperta' })
    vi.advanceTimersByTime(500)
    const corre = Object.fromEntries(visto(dono).vista.corredores.map((c: any) => [c.id, c.corre]))
    expect(corre).toEqual({ verde: true, azul: false })
    const { turno } = dono.sala().partida
    vi.advanceTimersByTime(20_000)
    expect(dono.sala().partida.turno).toBe(turno + 1)
    expect(dono.sala().acontecimentos.some((a: any) => a.motivo === 'minigame')).toBe(true)
  })
  test('sem ninguém conectado o minigame espera; quem volta recomeça da explicação', () => {
    const { m, dono, ana } = noMinigame()
    vi.advanceTimersByTime(TEMPOS.explica + 3000)
    dono.sai()
    ana.sai()
    vi.advanceTimersByTime(60_000)
    expect(m.gravadas).toHaveLength(0)
    const [d, a] = [m.entra('dono', true), m.entra('ana')]
    expect(visto(a)).toMatchObject({ fase: 'explica' })
    vi.advanceTimersByTime(TEMPOS.explica + 25_000)
    expect(d.sala().partida.etapa).not.toBe('minigame')
  })
  test('tela sozinha na sala aberta não ganha prêmio de graça', () => {
    const { m, dono, ana } = noMinigame()
    ana.sai()
    vi.advanceTimersByTime(TEMPOS.explica + 25_000)
    // a rodada começou com os dois; numa nova, com um só, ninguém leva nada
    const salva = structuredClone(m.gravadas.at(-1)!)
    salva.partida.etapa = { tipo: 'minigame', numero: 2 }
    dono.sai()
    const outro = abre(salva)
    const so = outro.entra('dono', true)
    vi.advanceTimersByTime(TEMPOS.explica + 25_000)
    expect(so.sala().partida.etapa).not.toBe('minigame')
    expect(so.recebidos.flatMap((a: any) => a.acontecimentos ?? []).some((a: any) => a.motivo === 'minigame')).toBe(false)
  })
})

describe('modo teste', () => {
  const comecar: Pedido = { tipo: 'ensaiar', ensaio: { tipo: 'comecar', quantos: 5 } }
  const salva = () => {
    const { m } = comeca()
    return m.gravadas.at(-1)!
  }
  test('a tela do dono joga por todos, recebe a lista de situações, e nada é gravado', () => {
    const m = abre(null, false)
    const dono = m.entra('dono', true)
    dono.pede(comecar)
    expect(dono.sala()).toMatchObject({ ensaio: true, momento: 'partida' })
    expect(dono.sala().meus).toHaveLength(5)
    expect(dono.recebidos.find((x) => x.tipo === 'repertorio').situacoes).toHaveLength(conteudo.situacoes.length)
    dono.pede({ tipo: 'ensaiar', ensaio: { tipo: 'situacao', id: 'boleto', versao: 0 } })
    expect(dono.sala().acontecimentos[0].tipo).toBe('situacao')
    expect(m.gravadas).toEqual([])
  })
  test('a partida salva volta inteira: ao sair, ao continuar, ao abrir a sala e quando a tela cai', () => {
    const antes = salva()
    const voltas: ((d: Gente, m: ReturnType<typeof abre>) => void)[] = [
      (d) => d.pede({ tipo: 'ensaiar', ensaio: null }),
      (d) => d.pede({ tipo: 'retomar' }),
      (_, m) => m.sala.abre(ABERTA),
      (d, m) => (d.sai(), m.entra('dono', true)),
    ]
    for (const volta of voltas) {
      const m = abre(antes, false)
      const dono = m.entra('dono', true)
      const original = dono.sala().partida
      dono.pede(comecar)
      expect(dono.sala().partida).not.toEqual(original)
      volta(dono, m)
      const outra = m.entra('dono', true)
      expect(outra.sala()).toMatchObject({ ensaio: false, partida: original })
    }
  })
  test('o minigame pedido é o que abre, mesmo com a tela dividida', () => {
    const dono = abre(null, false).entra('dono', true)
    dono.pede(comecar)
    dono.pede({ tipo: 'ensaiar', ensaio: { tipo: 'minigame', qual: 'racha' } })
    expect(dono.ultimo()).toMatchObject({ tipo: 'minigame', qual: 'racha', fase: 'explica' })
  })
  test('não funciona com a sala aberta, nem para convidado, nem antes de começar', () => {
    const m = abre()
    const [dono, ana] = [m.entra('dono', true), m.entra('ana')]
    dono.pede(comecar)
    expect(dono.ultimo().motivo).toContain('sala fechada')
    ana.pede(comecar)
    expect(ana.ultimo().motivo).toContain('Só o dono')
    const so = abre(null, false).entra('dono', true)
    so.pede({ tipo: 'ensaiar', ensaio: { tipo: 'fim' } })
    expect(so.ultimo().tipo).toBe('recusa')
  })
})
