---
name: app-dev
description: Porta de entrada para criar ou mudar um app (Mac, iPhone, web, painel). Começa pelos requisitos (/requisitos), mantém o design system do app e aponta qual skill ler em cada camada — código e testes (/my-code-is-slop), aparência (/ui), interação (/ux) e dados no Firestore (/firestore). Use ao invocar /app-dev, ao começar um app novo, ou ao acrescentar ou mudar uma feature num app que já existe.
---

# App dev

Este arquivo é só o mapa: as regras moram nas skills citadas, cada uma carregada pelo nome. Leia a da camada em que vai mexer, antes de
escrever código. App novo: siga a ordem da tabela.

**Sempre comece pelos requisitos.** Nenhum código antes de o `feature-list.md` dizer o que vai mudar; e nenhuma tarefa
termina com ele fora de dia. Projeto sem mapa: crie-o primeiro.

| Camada | Leia quando | Skill |
|---|---|---|
| 0. Requisitos | sempre, antes de tudo e de novo no fim | `/requisitos` |
| 1. Código e testes | sempre | `/my-code-is-slop` |
| 2. Dados | o app lê ou grava no Firestore | `/firestore` |
| 3. Aparência | há tela | `/ui` |
| 4. Interação | há tela | `/ux` |

**Use o mesmo design system em todo o app.** Antes de criar ou mudar uma tela, procure onde o app já mostra
o mesmo conteúdo ou oferece a mesma ação. Reuse os componentes, os estilos e o comportamento de referência.
Se duas telas precisam de implementações diferentes, extraia as regras comuns para um só lugar.

- Em app novo, defina juntos os estilos e estados dos primeiros componentes. Reuse essas definições nas telas seguintes.
- Ao corrigir uma diferença, confira todos os lugares que usam o componente. Teste o mesmo conteúdo e as mesmas
  ações em cada um. Compare a tela composta, inclusive com texto longo, na menor largura e nos temas claro e escuro.

**Mudou tela, tem teste de UI**, na mesma tarefa: "Testes de UI" na `/ui`.

**Teste não atrapalha quem usa o Mac:** sem som, janela, menu na tela nem roubo de foco. Em app de Mac, leia
[testes-silenciosos.md](testes-silenciosos.md) antes de escrever o primeiro teste de tela.

**Na nuvem:** a `/firestore` pode não estar na conta; se o app usar Firestore, avise o usuário. Compilar e testar app de Mac
exige o Mac dele.

## Onde ir direto

**0. Requisitos:** `/requisitos`
- App ou feature nova: "Como mapear" e "Perguntas para não esquecer nada"
- Antes de entregar: "Sincronizado"

**1. Código e testes:** `/my-code-is-slop`
- Onde gastar o esforço, pastas, lint: "Os princípios"
- Levar isso para um projeto: "Como aplicar"
- Testar com sequências geradas: "Teste de propriedade"
- Testes que bipam ou abrem janela: [testes-silenciosos.md](testes-silenciosos.md)

**2. Dados:** `/firestore`
- Antes de criar algo que lê: "Antes de criar algo que lê"
- Escolher entre escuta, cópia local e consulta: "As práticas, da mais barata para a mais cara"
- As leituras subiram: "Medir: sempre antes e depois"

**3. Aparência:** `/ui`
- Botão, barra, menu com ícone: "Ícone com texto"
- Antes de entregar: "Testes de UI"

**4. Interação:** `/ux`
- Projeto novo: "Num projeto novo, comece por aqui"
- Arrastar e reordenar: `arrastar.md`, na pasta da `/ux`
- Ícones: `icones.md`, na pasta da `/ux`
- O código e os testes são para web; em app nativo, valem só os princípios.
