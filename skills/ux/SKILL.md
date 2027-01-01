---
name: ux
description: 'Princípios de UX/interação, com código pronto e testes, para apps e páginas que o usuário pede (sites locais, painéis, mods). Organizada por partes; cada parte tem princípios, a implementação em lib/ e testes em testes/. Use ao invocar /ux ou /ux e o nome da parte, ao começar a interface de um projeto novo, e sempre que for implementar o que uma parte cobre, mesmo sem o /ux: arrastar para reordenar ("permita arrastar", "quero reordenar", "mudar a ordem", drag and drop) e ícones em botões, checkboxes e selos.'
---

# UX

`<pasta-da-skill>` é a pasta deste arquivo.

A skill não é só texto: cada parte tem os princípios, o código que já os cumpre e o teste que prova. Num projeto,
use o código da lib em vez de reescrever, e rode o teste antes de entregar.

| Parte | Quando | Princípios | Código | Teste |
|---|---|---|---|---|
| `/ux arrastar` | arrastar, reordenar, mudar a ordem | [arrastar.md](arrastar.md) | `lib/arrastar.js` | `testes/arrastar.test.js` |
| `/ux icones` | ícone em botão, checkbox, selo | [icones.md](icones.md) | `lib/icone.js` | `testes/icones.test.js` |

## Num projeto novo, comece por aqui

1. **Carregue a lib, não copie o código.** Página estática gerada por script: o gerador lê
   `<pasta-da-skill>/lib/*.js` e põe num `<script>` antes do código do site. Assim um conserto na skill chega a todos os projetos na próxima geração.
   Projeto com bundler (vite, nuxt): importe os arquivos pelo caminho absoluto ou copie-os num passo do build
   que os lê da skill, nunca à mão.
2. **Use as marcações do contrato.** Os testes só enxergam o que está marcado:
   - `data-ux-lista="<chave>"` no contêiner de uma lista reordenável; os itens são filhos diretos;
   - `UX.arrastavel(no, { id, aoMudar: ids => … })` em cada item (põe `data-ux-item`);
   - `data-ux-pos` no elemento que mostra a posição ("3."); nunca o número no texto do item;
   - `UX.icone(nome)` para todo ícone de controle (põe `data-ux-icone`);
   - `data-ux-fixo` em cabeçalhos e atalhos que precisam sobreviver a qualquer reordenação.
3. **Declare as cenas.** `window.uxCenas = [{ nome, abrir: async () => {…}, escopo: () => elemento }]`: cada
   estado da interface que tem listas ou ícones (início, painel aberto, detalhe). Sem cenas, o teste só vê a
   página como ela abre.
4. **Rode o teste antes de entregar:** `python3 <pasta-da-skill>/testar.py <página.html>`. Ele não instala
   nada (usa o Chrome ou Chromium da máquina; `CHROME_BIN` escolhe outro), sai com código 1 se algo falhar e diz a semente e os passos para repetir. Diga
   ao usuário o resultado, com o número de passos e de ícones medidos.

Limite atual: `testar.py` roda em HTML estático aberto por `file://`. Para um app servido (`pnpm dev`), o caminho
é a página carregar `testes/*.js` quando abre com `?ux-teste`; faça isso no primeiro projeto que precisar.

## Ao corrigir ou criar uma parte

- Correção do usuário numa interação vira, nesta ordem: conserto na `lib/`, checagem em `testes/` que falha no
  erro real (rode antes e depois e mostre), e só então uma linha no `.md` da parte com a data e o caso.
- Parte nova: `<parte>.md` com princípios (o que fazer e por quê, com valores escritos: px, ms) e "Como testar";
  o código em `lib/<parte>.js`; o teste em `testes/<parte>.test.js`; uma linha na tabela acima.
