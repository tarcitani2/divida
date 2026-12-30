import type { Movimento } from './movimento.ts'
import { caiDoAlto } from './cai-do-alto.ts'
import { entraEsquerda } from './entra-esquerda.ts'
import { entraDireita } from './entra-direita.ts'
import { atravessa } from './atravessa.ts'
import { cresce } from './cresce.ts'
import { treme } from './treme.ts'
import { quica } from './quica.ts'
import { pendurado } from './pendurado.ts'
import { sobeDoChao } from './sobe-do-chao.ts'
import { desmonta } from './desmonta.ts'
import { explode } from './explode.ts'
import { persegueAtor } from './persegue-ator.ts'
import { grudaNaMao } from './gruda-na-mao.ts'
import { vaiEmbora } from './vai-embora.ts'

/** Nome usado em `conteudo/situacoes/`. */
export const movimentos: Record<string, Movimento> = {
  'cai-do-alto': caiDoAlto,
  'entra-esquerda': entraEsquerda,
  'entra-direita': entraDireita,
  atravessa: atravessa,
  cresce: cresce,
  treme: treme,
  quica: quica,
  pendurado: pendurado,
  'sobe-do-chao': sobeDoChao,
  desmonta: desmonta,
  explode: explode,
  'persegue-ator': persegueAtor,
  'gruda-na-mao': grudaNaMao,
  'vai-embora': vaiEmbora,
}
