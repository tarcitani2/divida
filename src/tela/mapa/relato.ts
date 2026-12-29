import type { Acontecimento, Motivo } from '../../contratos/partida.ts'
import type { Contexto } from '../nucleo/tela.ts'
import { comSinal, reais } from '../nucleo/texto.ts'

export const TRECHOS: Record<string, string> = { inicio: 'Início', passarela: 'Passarela, vale em dobro', rua: 'Rua de baixo', final: 'Trecho final' }

export const OPCOES: Record<string, string> = {
  passarela: 'Passarela: mais curta e sem pagamento',
  rua: 'Rua de baixo: mais longa e tranquila',
  seguro: 'Seguro',
  arriscado: 'Arriscado',
  cauteloso: 'Cauteloso',
  ousado: 'Ousado',
}

const MOTIVOS: Record<Motivo, string> = {
  inicio: 'Dinheiro inicial',
  sorte: 'Sorte',
  aposta: 'Aposta',
  mista: 'Mista',
  reviravolta: 'Reviravolta',
  pagamento: 'Dia de Pagamento',
  chegada: 'Bônus de chegada',
  emprestimo: 'Empréstimo',
}

/** Conta em palavras o que aconteceu. Nas próximas fases, vira cena. */
export function relata(a: Acontecimento, nome: Contexto['nome']): string {
  switch (a.tipo) {
    case 'ordem':
      return `Ordem sorteada: ${a.ordem.map(nome).join(', ')}.`
    case 'girou':
      return `${nome(a.jogador)} girou ${a.valor}.`
    case 'andou':
      return `${nome(a.jogador)} parou na casa ${a.posicao.casa + 1} (${TRECHOS[a.posicao.trecho] ?? a.posicao.trecho}).`
    case 'escolheu':
      return `${nome(a.jogador)} escolheu: ${OPCOES[a.opcao] ?? a.opcao}.`
    case 'situacao':
      return `${a.titulo}. “${a.fala}”`
    case 'dinheiro':
      return `${MOTIVOS[a.motivo]}: ${nome(a.jogador)} ${comSinal(a.valor)}.`
    case 'emprestimo':
      return `Faltou dinheiro: ${nome(a.jogador)} pegou ${reais(a.valor)} e deve ${reais(a.divida)}.`
    case 'profissao':
      return `${nome(a.jogador)} caiu em Profissão. Ela ainda não faz nada.`
    case 'chegou':
      return `${nome(a.jogador)} chegou em ${a.lugar}º. Os totais ficam cobertos até o final.`
    case 'ausente':
      return `${nome(a.jogador)} sumiu, e o jogo jogou na opção segura.`
    case 'votacao':
      return 'Três já chegaram: a votação para encerrar está aberta.'
    case 'fim':
      return a.porVoto ? 'A maioria votou: a partida acabou.' : 'Todos chegaram: a partida acabou.'
  }
}
