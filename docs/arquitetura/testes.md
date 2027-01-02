# Testes

| O quê | Como |
|---|---|
| Regra | Um teste por regra, com semente fixa |
| Partida inteira | Mil partidas simuladas; nenhuma trava e o dinheiro fecha |
| Equilíbrio | As mesmas partidas, medindo quem vence por profissão |
| Conteúdo | Todo JSON passa no esquema; toda situação aponta para cena que existe |
| Dependências | Ninguém importa de pasta proibida |
| Tela | Abre cada menu, cena e loading e acusa erro no console |
| No navegador | `npm run navegador`, no Edge escondido: código secreto e festa, com teclado e com o dedo; nada tapa nada na partida, em PC e celular; convidado que recarrega a página |
| Espaçamento | `npm run espacamento`: mede respiro, centro, sobreposição, tamanho e hierarquia de cada peça, em 46 momentos e 8 telas. Fotos e números saem em `dist/espacamento/`. Não vê o que é pintado no canvas |
| Aparência | Foto de cada cena; compare com os olhos, não pixel a pixel |
| Rede | Dois navegadores: um cai e volta na própria vez |

Para abrir uma cena, um minigame ou o final direto: `docs/arquitetura/modo-teste.md`.

Teste na mesma máquina não vale como teste em duas redes. Relate o que não foi testado.
