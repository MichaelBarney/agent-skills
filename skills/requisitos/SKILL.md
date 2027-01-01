---
name: requisitos
description: Mapear as features de um app em requisitos e restrições, num feature-list.md com um .md por feature grande, e manter esse mapa sincronizado com o código. Use ao invocar /requisitos, sempre no começo de um app novo ou de uma feature (antes de escrever código), ao mudar o comportamento de um app que já tem feature-list.md, e quando o usuário pedir para mapear, listar ou detalhar features, requisitos, restrições ou o que falta em relação a outro app.
---

# Requisitos

O mapa vem antes do código, e os dois mudam na mesma tarefa.

## Quando

| Situação | O que fazer |
|---|---|
| App novo | mapear, mostrar ao usuário e só então programar |
| Feature nova | escrever os requisitos dela (🎯) antes do código |
| Mudança ou conserto | atualizar a linha do requisito na mesma tarefa |
| App pronto sem mapa | levantar do código o que existe |

## Arquivos

- `feature-list.md`, na raiz: legenda, tabela das features grandes com link, features pequenas por inteiro, fora do
  escopo, o que falta conferir à mão e as decisões para o usuário.
- `docs/features/<feature>.md`: um por feature grande. Vira arquivo próprio quando passa de uns 8 requisitos.
- `docs/<referência>.md`: o que foi visto em outro app, com as fontes.
- `docs/requisitos.json`: gravado pelo script, nunca à mão.

## Requisito

Uma linha de tabela: código, o que a pessoa consegue fazer, situação.

`| BLO-04 | Redimensionar arrastando por cada beirada e cada canto | 🎯 |`

- **Código:** três letras da feature e um número. Não se repete nem se reaproveita.
- **Um comportamento por linha**, do ponto de vista de quem usa; nada de nome de classe ou função.
- **Texto conforme o ASD-STE100 em português** (português simplificado): frases de até 25 palavras, voz ativa, uma ideia por frase, um
  só significado para cada palavra. Termo do domínio ganha definição no começo do arquivo.
- **Situação:** ✅ feito · 🟡 em parte, dizendo o que falta · 🎯 decidido ou pedido pelo usuário, ainda não feito ·
  ⬜ candidato, não decidido · ➖ fora do escopo, com as palavras dele e a data.
- ⬜ só vira 🎯 com decisão do usuário. Ideia do Claude ou coisa de outro app entra como ⬜.

## Perguntas para não esquecer nada

Passe cada feature por esta lista. O que não existe também se escreve, como ⬜.

1. **Criar:** por quais caminhos? Com que tamanho, cor e texto iniciais?
2. **Mover e redimensionar:** por onde se pega? Encaixa em grade? Cancela com Esc?
3. **Aparência:** quais cores? Personalizada? E no modo escuro?
4. **Texto:** aparece em tempo real? Muda fonte, tamanho, cor, alinhamento? Tem negrito e lista? E se não couber?
5. **Relações:** entra em quê? O que aceita dentro? O que acontece com o que está ligado a ele?
6. **Apagar e desfazer:** vai para onde? Volta inteiro?
7. **Vários de uma vez, teclado, copiar e colar.**
8. **Falhas:** sem internet, arquivo sumido, disco cheio, vazio.

## Restrições

Tabela própria em cada feature, com valor e unidade: mínimo, máximo, tamanho inicial, passo, quantidade, formatos aceitos,
o que é recusado. Sem limite no código, escreva "sem limite". Número sai do código ou de medição, nunca de memória.

## Como mapear

1. **O que existe:** leia o código e os testes. ✅ exige ter achado o código que faz; o que ninguém experimentou de
   verdade vai em "Falta conferir à mão". Defeito achado na leitura entra como 🟡 e é contado ao usuário.
2. **O app de referência, se houver:** olhe sem criar nem alterar nada na conta dele. Separe **[app]** (vi na tela) de
   **[ajuda]** (a página diz, com link). O que não deu para descobrir se escreve.
3. **Escreva**, rode o script e mostre: quantos há em cada situação, as respostas ao que ele perguntou e as decisões que
   são dele, com a sua recomendação.
4. Se o pedido for só o mapa, não toque no app.
5. **Pergunta dele sobre um trecho** mostra que o texto não está claro: corrija o trecho no documento, com definição e
   exemplo, e resuma no chat.

## Testes

App nativo: antes de dizer que a tela funciona, prove com uma imagem composta como a tela compõe, digitando de verdade.
Foto de uma view isolada não é prova.

Teste de painel usa o painel: digita, escolhe e confere o que mudou e onde ele abriu. Quem cobra é uma conferência no
comando de testes, que falha quando um painel não tem esse teste.

Teste não usa a Lixeira, a área de transferência, o ponteiro nem os menus de verdade. O app recebe essas partes de fora,
sem valor padrão, e uma conferência recusa o uso direto.

Teste com ações ao acaso roda em vários processos ao mesmo tempo, cada um com um sorteio diferente, e cada rodada
termina em cerca de 1 minuto. O comando de testes do projeto faz essa divisão sozinho. Se um caso falha, repita só o
sorteio dele.

## Sincronizado

O script guarda uma impressão digital do código e dos documentos, e falha se o código mudar sem o mapa ser revisto.

```bash
S=<pasta-da-skill>/conferir.py             # a pasta deste SKILL.md
python3 $S <projeto> --iniciar Sources       # uma vez, com as pastas do código (sem os testes)
python3 $S <projeto>                         # confere; sai com 1 se algo estiver errado
python3 $S <projeto> --registrar             # depois de atualizar os documentos
python3 $S <projeto> --registrar --sem-mudanca "refatoração, nada muda para quem usa"
```

- Ele confere também links quebrados, códigos repetidos e requisito sem situação.
- Ao iniciar, ponha a conferência no comando de testes do projeto e uma linha no `AGENTS.md`. Sem isso ela depende de
  alguém lembrar.
- `--registrar` diz "revi o mapa contra esta mudança". Releia as linhas afetadas antes; não o use só para passar.
- O script vê que algo mudou, não se a frase está certa. Isso é julgamento de quem edita.
