import { randomUUID } from 'node:crypto'
import { existsSync, readFileSync, writeFileSync } from 'node:fs'
import { createServer, type RequestListener, type Server } from 'node:http'
import type { AddressInfo } from 'node:net'
import { join } from 'node:path'
import { PROTOCOLO, type Aberta, type Pedido } from '../contratos/mensagens.ts'
import { criaAmigos } from './amigos.ts'
import { anuncia, enderecosDaRede } from './anuncio.ts'
import { entrega } from './arquivos.ts'
import { leConteudo } from './conteudo.ts'
import { deCasa, recebeConexoes } from './entrada.ts'
import { abreGuarda } from './guarda.ts'
import { criaSala } from './sala.ts'
import { criaTentativas } from './tentativas.ts'
import { abreTunel } from './tunel.ts'
import { leTurma } from './turma.ts'

interface Opcoes {
  /** onde estão `conteudo/`, `turma/`, `dist/tela/` e `package.json` */
  raiz: string
  /** onde ficam as partidas e o programa do túnel */
  dados: string
  /** preferidas; ocupada ou zero, o Windows escolhe */
  portas: { particular: number; aberta: number }
}

/** Liga o jogo neste PC. A sala só recebe gente de fora depois de o dono abrir. */
export async function ligaServidor({ raiz, dados, portas }: Opcoes) {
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

  /** este PC já fez o código secreto da tela inicial */
  const marca = join(dados, 'amigos-liberados')
  const { elenco, libera } = criaAmigos(conteudo, leTurma(raiz), existsSync(marca))
  const liberar = () => {
    if (!libera()) return
    sala.trocaElenco(elenco())
    try {
      writeFileSync(marca, '')
    } catch (erro) {
      console.error(`Não deu para lembrar dos amigos: ${erro}`) // valem até fechar o jogo
    }
  }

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

  const daRede = (p: Pedido): string | void | false => {
    if (p.tipo === 'liberar') return liberar()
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
