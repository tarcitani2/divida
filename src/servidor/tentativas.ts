const LIMITE = 5
const CASTIGO = 60_000

/** Conta senhas erradas por origem. Cinco seguidas bloqueiam por um minuto. */
export function criaTentativas() {
  const origens = new Map<string, { erros: number; ate: number }>()
  return {
    bloqueada: (origem: string, agora: number) => (origens.get(origem)?.ate ?? 0) > agora,
    errou(origem: string, agora: number) {
      const erros = (origens.get(origem)?.erros ?? 0) + 1
      origens.set(origem, erros < LIMITE ? { erros, ate: 0 } : { erros: 0, ate: agora + CASTIGO })
    },
    acertou: (origem: string) => void origens.delete(origem),
  }
}
