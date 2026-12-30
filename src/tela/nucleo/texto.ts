const formato = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL', maximumFractionDigits: 0 })

export const reais = (valor: number) => formato.format(valor)
export const comSinal = (valor: number) => (valor > 0 ? `+${reais(valor)}` : reais(valor))
