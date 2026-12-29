import { el } from './elementos.ts'
import type { Contexto } from './tela.ts'

const copia = (rotulo: string, texto: string, ctx: Contexto) =>
  el('button', {
    textContent: rotulo,
    title: texto,
    onclick: () => navigator.clipboard.writeText(texto).then(() => ctx.recado('Copiado.'), () => ctx.recado(texto)),
  })

/** Como chamar gente: endereços da rede e link da internet. Só o dono vê. */
export function convite(ctx: Contexto): HTMLElement[] {
  const { aberta } = ctx.sala
  if (!aberta || !ctx.jogo.dono) return []
  const { link } = aberta
  const daInternet = {
    nao: () => el('button', { textContent: 'Criar link da internet', disabled: !aberta.temSenha, onclick: () => ctx.pede({ tipo: 'link' }) }),
    preparando: () => el('p', { textContent: 'Preparando o link. Costuma levar de 3 a 11 minutos; dá para jogar enquanto isso.' }),
    pronto: () => copia('Copiar link da internet', link.estado === 'pronto' ? link.url : '', ctx),
    falhou: () => el('button', { textContent: 'O link falhou. Tentar de novo', onclick: () => ctx.pede({ tipo: 'link' }) }),
  }[link.estado]()
  return [
    el(
      'details',
      { className: 'convite', open: ctx.sala.momento === 'escolha' },
      el('summary', { textContent: `Chamar gente para “${aberta.nome}”` }),
      el('p', { textContent: 'Na mesma rede, a sala aparece em Procurar sala. Quem não tem o app abre o endereço no navegador.' }),
      el('div', { className: 'botoes' }, ...aberta.enderecos.map((e) => copia(`Copiar ${e}`, `http://${e}`, ctx)), daInternet),
      ...(aberta.temSenha ? [] : [el('p', { textContent: 'Para usar a internet, crie a sala com senha.' })]),
    ),
  ]
}
