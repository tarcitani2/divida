import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync } from 'node:fs'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { PROTOCOLO, type Aberta, type Pedido } from '../contratos/mensagens.ts'
import type { Turma } from '../contratos/turma.ts'
import { anuncia, enderecosDaRede } from './anuncio.ts'
import { entrega } from './arquivos.ts'
import { leConteudo, preparaInternas } from './conteudo.ts'
import { deCasa, recebeConexoes } from './entrada.ts'
import { abreGuarda } from './guarda.ts'
import { abrePacote } from './pacote.ts'
import { criaSala } from './sala.ts'
import { criaTentativas } from './tentativas.ts'
import { abreTunel } from './tunel.ts'

interface Opcoes {
  /** onde estão `conteudo/`, `dist/tela/` e `package.json` */
  raiz: string
  /** onde ficam as partidas e o programa do túnel */
  dados: string
  /** preferidas; ocupada ou zero, o Windows escolhe */
  portas: { particular: number; aberta: number }
  /** onde a senha da turma fica lembrada neste PC */
  cofre?: { le(): string | null; guarda(senha: string): void }
}

const ELENCO = 12

/** Liga o jogo neste PC. A sala só recebe gente de fora depois de o dono abrir. */
export async function ligaServidor({ raiz, dados, portas, cofre }: Opcoes) {
  const conteudo = leConteudo(raiz)
  const guarda = abreGuarda(join(dados, 'partidas'), conteudo)
  const { version } = JSON.parse(readFileSync(join(raiz, 'package.json'), 'utf8')) as { version: string }
  const pagina = join(raiz, 'dist', 'tela')
  const sala = criaSala(conteudo, guarda)
  const id = randomUUID()
  const tentativas = criaTentativas()

  let publica: { http: Server; nome: string; senha: string; link: Aberta['link']; desliga(): void } | null = null
  let fechaTunel: (() => void) | undefined
  let abrindo = false

  const pacote = join(raiz, 'turma.pacote')
  const genericos = conteudo.personagens
  const publicas = conteudo.situacoes
  let turma: Turma | null = null
  const elenco = () => ({ tipo: 'elenco', personagens: conteudo.personagens, turma: turma && { folha: turma.folha, imagem: turma.imagem } }) as const
  const destranca = async (senha: string) => {
    turma = await abrePacote(readFileSync(pacote), senha)
    if (!turma) return false
    const amigos = turma.personagens
    conteudo.personagens = [...amigos, ...genericos.filter((g) => !amigos.some((a) => a.id === g.id))].slice(0, ELENCO)
    try {
      conteudo.situacoes = [...publicas, ...preparaInternas(raiz, turma.situacoes)]
    } catch (erro) {
      console.error(`Sem as piadas internas: ${erro}`)
    }
    cofre?.guarda(senha)
    sala.trocaElenco(elenco())
    return true
  }
  const lembrada = existsSync(pacote) && cofre?.le()
  // pacote que não serve não impede o jogo de abrir: entram os genéricos
  if (lembrada) await destranca(lembrada).catch((erro) => console.error(erro))

  const conta = () => {
    const { http, nome, senha, link } = publica!
    const porta = portaDe(http)
    sala.abre({ nome, temSenha: !!senha, enderecos: enderecosDaRede().map((ip) => `${ip}:${porta}`), link })
  }
  const boasVindas = (dono: boolean) => () =>
    ({
      tipo: 'bem-vindo',
      protocolo: PROTOCOLO,
      versao: version,
      dono,
      sala: publica?.nome ?? null,
      temSenha: !!publica?.senha,
      mapa: conteudo.mapa,
      profissoes: conteudo.profissoes.map(({ cena: _, ...p }) => p),
      turma: turma ? 'aberta' : existsSync(pacote) ? 'trancada' : 'sem',
      alerta: dono ? guarda.alerta : null,
    }) as const

  async function abre(nome: string, senha: string) {
    const http = await escuta((req, res) => (req.url === '/saude' ? void res.end(id) : void entrega(req, res, pagina)), portas.aberta, '0.0.0.0')
    const paraConexoes = recebeConexoes(http, { sala, tentativas, dono: false, senha: () => publica?.senha ?? '', boasVindas: boasVindas(false), elenco, daRede: () => false })
    const calaAnuncio = anuncia(() => ({ sala: id, porta: portaDe(http), nome: publica!.nome, temSenha: !!publica!.senha, ...sala.resumo() }))
    publica = {
      http, nome, senha, link: { estado: 'nao' },
      desliga() {
        fechaTunel?.()
        fechaTunel = undefined
        calaAnuncio()
        paraConexoes()
        http.close()
      },
    }
    conta()
  }
  const fecha = () => {
    if (!publica) return
    const { desliga } = publica
    publica = null
    sala.fecha()
    desliga()
  }

  const daRede = (p: Pedido, recusa: (motivo: string) => void): string | void | false => {
    if (p.tipo === 'destrancar') {
      if (!existsSync(pacote)) return 'Este jogo veio sem o pacote da turma.'
      return void destranca(p.senha).then((abriu) => abriu || recusa('Essa senha não abre o pacote da turma.'), (erro: Error) => recusa(erro.message))
    }
    if (p.tipo === 'fechar') return fecha()
    if (p.tipo === 'abrir') {
      if (publica) {
        Object.assign(publica, { nome: p.nome, senha: p.senha })
        return conta()
      }
      if (abrindo) return
      abrindo = true
      return void abre(p.nome, p.senha)
        .catch((erro) => console.error(`Não abriu a sala: ${erro}`))
        .finally(() => (abrindo = false))
    }
    if (p.tipo === 'link') {
      if (!publica) return 'Abra a sala antes.'
      if (!publica.senha) return 'Para a internet, a sala precisa de senha.'
      fechaTunel?.()
      fechaTunel = abreTunel({
        pasta: join(dados, 'ferramentas'),
        porta: portaDe(publica.http),
        sala: id,
        aoMudar(link) {
          if (!publica) return
          publica.link = link
          conta()
        },
      })
      return
    }
    return false
  }

  const particular = await escuta(
    (req, res) => (deCasa(`http://${req.headers.host}`) ? void entrega(req, res, pagina) : void res.writeHead(403).end()),
    portas.particular,
    '127.0.0.1',
  )
  const paraParticular = recebeConexoes(particular, { sala, tentativas, dono: true, senha: () => '', boasVindas: boasVindas(true), elenco, daRede })
  return {
    porta: portaDe(particular),
    portaAberta: () => publica && portaDe(publica.http),
    desliga() {
      fecha()
      paraParticular()
      particular.close()
    },
  }
}

const portaDe = (http: Server) => (http.address() as AddressInfo).port

/** Tenta a porta preferida; ocupada, aceita qualquer uma livre. */
async function escuta(aoPedir: RequestListener, porta: number, endereco: string): Promise<Server> {
  const http = createServer(aoPedir)
  try {
    await new Promise<void>((ok, erro) => http.once('error', erro).listen(porta, endereco, ok))
    return http
  } catch (erro) {
    if (!porta) throw erro
    return escuta(aoPedir, 0, endereco)
  }
}
