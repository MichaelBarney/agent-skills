# Ícones

Nasceu de um site de estudos, em 15/12/2026: o ✓ da caixinha, escrito como caractere dentro de um botão, saiu fora do centro.
O padding padrão do botão e o desenho do caractere em cada fonte decidem onde ele cai, e isso muda de navegador
para navegador.

## Princípios

1. **Ícone dentro de controle é SVG, nunca caractere.** Checkbox, botão redondo, selo, fechar: use
   `UX.icone(nome)` (`lib/icone.js`). Caracteres como ✓ ↓ ⋯ ✕ → × só em texto corrido, nunca sozinhos num botão.
2. **O centro vem da geometria.** O SVG tem `viewBox` 24×24 com o desenho centrado; o botão que só contém o ícone
   vira grid com `place-items: center` e `padding: 0` (a lib já põe essa regra). Nada de `margin-top: 1px` para
   acertar no olho.
3. **Cor pela cor do texto.** O ícone usa `currentColor`; hover e estado mudam o `color` do botão, não o ícone.
4. **Ícone novo entra na lib.** Faltou um desenho? Acrescente em `DESENHOS` no `lib/icone.js` (24×24, traço
   arredondado), e ele passa a valer para todos os projetos.
5. **Botão só com ícone tem nome.** `title` ou `aria-label` dizendo a ação ("Estudado", "Fechar").

## Como testar

`python3 <pasta-da-skill>/testar.py <página.html> --so icones` mede, em cada cena, o centro de cada
`[data-ux-icone]` em relação ao botão (tolerância 0,5 px) e falha em botão com caractere solto como ícone.
