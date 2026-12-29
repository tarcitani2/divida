# Receita: situação nova

1. Escreva em `conteudo/situacoes/<id>.json`. Um arquivo por situação:

```json
{
  "id": "boleto",
  "titulo": "Boleto vencido",
  "fala": "Vencido desde quando?",
  "tipo": "sorte",
  "efeito": { "dinheiro": -300 },
  "variacoes": [{ "titulo": "Boleto do vizinho", "fala": "E você pagou?", "efeito": { "dinheiro": -200 } }],
  "montagem": { }
}
```

2. Monte com o que já existe, como em `docs/animacao/cenas.md`. Procure as peças: `node ferramentas/arte/procura.mjs <palavras>`.
3. Falta alguma? No máximo uma peça nova: `docs/receitas/novo-asset.md`. Som: `docs/receitas/novo-som.md`.
4. Confira texto e limites em `docs/game-design/situacoes.md`.
5. Rode `node ferramentas/confere-acervo.mjs` e veja os três finais.

Aposta, mista e reviravolta têm outros campos: copie um arquivo do mesmo tipo, como `primo.json`, `reforma.json` ou `golpe.json`. Sem `ator.depois`, cada um reage do seu jeito ao resultado.
