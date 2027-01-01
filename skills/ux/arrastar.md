# Arrastar para reordenar

Nasceu de um site de estudos, em 15/12/2026; o código hoje mora em `lib/arrastar.js`, depois de duas versões rejeitadas:

- o drag and drop nativo do HTML5: imagem fantasma, nada se mexe até soltar, o clique disputa com o arrasto;
- um modo "Organizar" com botão: um passo a mais para uma ação que deveria ser direta.

## Princípios

1. **Arrastar é direto, sem modo nem botão.** O item que se reordena pega no próprio cartão. Botão "Organizar"/"Editar ordem" só quando arrastar for raro e destrutivo.
2. **Clique e arrasto convivem pela distância.**
   - Mouse/trackpad: vira arrasto depois de **6 px** com o botão apertado. Sem isso é clique e o item abre normalmente.
   - O clique que vem depois de um arrasto é engolido, para não abrir o item ao soltar.
3. **No toque, segurar antes de arrastar.** Segure **350 ms** com o dedo parado: o cartão encolhe um pouco enquanto carrega e vibra (10 ms) ao pegar. Dedo que mexe mais de **8 px** antes disso é rolagem: o arrasto desiste e a página rola. Durante o arrasto, `touchmove` não passivo com `preventDefault` trava a rolagem. Bloqueie o menu de toque longo (`contextmenu`, `-webkit-touch-callout: none`).
4. **Use Pointer Events, nunca o `draggable` nativo.** Tire `draggable` de `img` e `a` dentro do item (`-webkit-user-drag: none`). No mouse, dê `preventDefault` no `pointerdown` para não selecionar texto. Botões e campos dentro do cartão não iniciam arrasto.
5. **O item segue o ponteiro.** Uma cópia flutuante (`position: fixed`), com sombra forte, `scale 1.03` e `rotate 1deg`, segura no mesmo ponto onde foi pega (guarde o deslocamento do ponteiro dentro do cartão).
6. **A ordem muda ao vivo, antes de soltar.** Quando o ponteiro entra noutro item, o espaço vago pula para lá e os vizinhos deslizam (FLIP, **220 ms**, `cubic-bezier(.2,.8,.2,1)`). O lugar vago aparece como contorno tracejado, nunca como buraco invisível.
7. **Teste o alvo pela posição final, não pela animada.** Desconte o `transform` em curso (`DOMMatrix`) e não mova de novo um vizinho que ainda está animando. Sem isso o item pisca de um lado para outro.
8. **Soltar assenta, Esc desfaz.** Ao soltar, a cópia desliza até o lugar (**180 ms**) e some. Esc ou `pointercancel` no meio do arrasto devolve a ordem de antes, sem salvar.
9. **Rolagem automática na borda.** A menos de **80 px** do topo ou do rodapé da janela, a página rola (12 px por quadro) enquanto o item está seguro.
10. **Descoberta sem poluir.**
    - No hover, uma alça discreta (⠿) aparece no topo do cartão, só em `@media (hover: hover)`.
    - O `title` diz "Arraste para reordenar · Alt + setas pelo teclado".
    - Nada de texto fixo de instrução na tela.
    - Durante o arrasto, cursor `grabbing` na página toda e efeitos de hover desligados.
11. **Teclado também reordena.** Com o item em foco, **Alt + setas** movem uma posição, com a mesma animação. Setas sem Alt continuam navegando a página.
12. **A ordem é do usuário e se desfaz.**
    - Salve como lista de ids por seção, não como posições. Itens novos entram depois, na ordem padrão; itens que somem continuam guardados no fim da lista.
    - Com ordem própria, o cabeçalho mostra "sua ordem · voltar à <ordem padrão>". Sem ela, mostra só o nome da ordem padrão, quando existe (ex.: "ordem alfabética").
13. **Cada lista se reordena só por dentro.** Um item não cai noutra seção. Mover entre listas é outra interação, com outra regra.
14. **Nada que descreve posição fica no conteúdo.** Número de ordem ("1.", "7."), "primeiro", "próximo" ou "passo 3" sai da posição atual na lista, calculado na hora de desenhar, nunca escrito no título ou no dado. Durante o arrasto, renumere ao vivo junto com o FLIP (o mesmo laço que move o vizinho atualiza o número). Se a ordem faz parte do sentido (uma trilha com passos que dependem um do outro), ou o usuário pode reordenar e a numeração acompanha, ou a lista não é arrastável; nunca as duas coisas ao mesmo tempo. Ao migrar um catálogo que já tem números no texto, tire os números do dado. (15/12/2026: "7. Programar com agentes" arrastado para o topo deixou a lista 7, 1, 2…)
15. **Arrastar não desfaz a estrutura.** Ordem própria não esconde cabeçalhos, grupos, atalhos ou numeração. Se a lista tem divisões, cada divisão é uma lista própria (regra 13), e as divisões continuam visíveis com qualquer ordem salva. (15/12/2026: a ordem salva sumia com os grupos e os atalhos.)

## Código pronto

`lib/arrastar.js` cumpre os princípios acima. Use `UX.arrastavel(no, { id, aoMudar })` em cada item, com o
contêiner marcado `data-ux-lista` e a posição em `data-ux-pos` (contrato no SKILL.md). Ajuste de comportamento
vai na lib, para valer em todos os projetos.

## Como testar

`python3 <pasta-da-skill>/testar.py <página.html> --so arrastar [--rodadas 25] [--semente 1]`. Em cada
lista marcada de cada cena, ele confere:

1. Clique sem mover chega ao item.
2. Sequências sorteadas de arrastar, Esc no meio do arrasto e Alt+setas, comparadas com a ordem esperada:
   o item cai onde foi solto, Esc devolve a ordem, Alt+seta move uma posição.
3. O clique depois de um arrasto não chega ao item.
4. Depois de cada passo: numeração em `data-ux-pos` é 1, 2, 3…; nenhuma cópia flutuante sobrou; a página não
   ficou presa arrastando; títulos, listas e `data-ux-fixo` continuam iguais.
5. Nenhum item tem a posição escrita no texto ("7. …") fora de `data-ux-pos`.

Falha mostra a semente e os passos; repita com `--semente N`. Rode com duas sementes antes de entregar.

O gesto real (velocidade, peso da sombra, toque no celular) só o usuário sente: entregue dizendo o que o teste
cobriu e pergunte o que incomodou, se algo incomodar.
