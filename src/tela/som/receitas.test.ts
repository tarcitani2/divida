import { expect, test } from 'vitest'
import eventos from '../../../conteudo/som/eventos.json' with { type: 'json' }
import { menu } from './receitas/menu.ts'
import { palco } from './receitas/palco.ts'
import { plateia } from './receitas/plateia.ts'
import { tabuleiro } from './receitas/tabuleiro.ts'
import { vinhetas } from './receitas/vinhetas.ts'
import { vozes } from './receitas/vozes.ts'

test('toda receita é de um evento catalogado, com o estado certo', () => {
  const estado = new Map(eventos.map((e) => [e.id, e.estado]))
  for (const id of Object.keys({ ...menu, ...palco, ...plateia, ...tabuleiro, ...vinhetas, ...vozes })) expect([id, estado.get(id)]).toEqual([id, 'rascunho'])
})
