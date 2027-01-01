---
name: ui
description: Regras visuais das interfaces que o usuário pede (espaço entre ícone e texto, alinhamento, agrupamento, tamanhos) e os testes de UI que as provam, em qualquer plataforma. Use ao invocar /ui, ao criar ou mudar qualquer tela, barra, botão ou cartão, e quando o usuário apontar algo torto, apertado, cortado, desalinhado ou com espaço errado.
---

# UI

Como a tela **se parece**. Como ela **responde** (arrastar, reordenar, trocar de ícone) é da `/ux`.

## Ícone com texto

1. **O ícone mora numa caixa de altura fixa**, centrado nela. Cada símbolo tem altura e margem próprias; sem a caixa, o
   texto sobe e desce de um botão para o outro.
2. **A distância se mede da caixa ao texto**, e é a mesma em todos os botões do grupo (exemplo: caixa de 20 pt, 4 pt até o
   nome).
3. **O maior ícone do grupo cabe na caixa.** Não cabe: diminua o símbolo de todos, nunca só o dele.
4. **O nome fica mais perto do seu ícone que do vizinho**, pelo menos o dobro. Senão não se sabe de quem ele é.
5. **Empilhador centralizado não garante distância.** No Mac, o `NSImageView` se alinha pelo miolo do símbolo, não pela
   moldura: ponha-o dentro de uma view comum de tamanho fixo.

Caso (27/12/2026, barra de um app de Mac): "O padding entre o texto e icone nao ta funcionando direito". O código pedia 3 pt; a
distância real variava de botão para botão.

## Testes de UI

Obrigatórios em toda tela nova ou mudada, na mesma tarefa. Conferir no olho não conta como teste.

1. **Meça o que foi desenhado**, não a constante do código: posição real de cada elemento depois do layout, em **todos**
   os botões do grupo, em cada estado da tela.
2. **Confira pelo menos:** mesma distância ícone-texto; centro alinhado; nada cortado nem fora do contêiner; tudo cabe na
   menor janela; claro e escuro.
3. **O desenho também conta:** os pontos pintados do ícone ficam dentro da caixa e no meio dela.
4. **O teste falha no erro real.** Rode-o antes do conserto e veja falhar.
5. **Olhe a imagem composta da tela** antes de entregar. Um teste que passa não vê o que ele não mede.
   Recorte e examine cada componente (alinhamento, altura, espaçamento, texto cortado ou quebrado) e escreva uma linha
   sobre cada um. O dado aparecer não aprova a tela.

Na web, a mesma conta
sai de `getBoundingClientRect()`; para os ícones de controle, já existe o teste da `/ux` (`icones.md`).

## Quando o usuário corrigir

Teste que falha no caso dele, conserto, e só então uma regra aqui, com a data e a frase.
