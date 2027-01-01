# agent-skills

[English](README.md)

As skills que uso todo dia com agentes de código. Uma skill é uma pasta de instruções, às
vezes com scripts, que o agente lê quando a tarefa pede.

Funcionam no Claude Code, no Cursor, no Codex e nos outros agentes que a
[CLI `skills`](https://skills.sh) aceita.

## Instalar

Para escolher numa lista:

```bash
npx skills add MichaelBarney/agent-skills
```

Para instalar uma pelo nome:

```bash
npx skills add MichaelBarney/agent-skills --skill free-audio
```

Acrescente `-g` para a skill valer em todos os seus projetos. Para usar no Claude Code,
digite o nome dela, como `/free-audio`.

## Skills

### Áudio

| Skill | O que faz | Idioma |
|---|---|---|
| [`free-audio`](skills/free-audio/SKILL.md) | Acha e baixa efeitos sonoros e músicas Creative Commons, e escreve o arquivo de créditos que as licenças exigem. Não precisa de chave de API. | Inglês |

### Criar apps

Comece pela `app-dev`: ela dá a ordem do trabalho e manda o agente ler as outras, então
instale este grupo junto.

| Skill | O que faz | Idioma |
|---|---|---|
| [`app-dev`](skills/app-dev/SKILL.md) | Define a ordem do trabalho para criar ou mudar um app, e mostra como testar um app de Mac sem som, janela ou roubo de foco. | Português |
| [`requisitos`](skills/requisitos/SKILL.md) | Mapeia as features como requisitos antes do código, com um script que falha quando o código muda e o mapa não. | Português |
| [`my-code-is-slop`](skills/my-code-is-slop/SKILL.md) | Aplica a palestra [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g), da Lauren Tan: correção vira checagem, não mais uma regra. | Português |
| [`ui`](skills/ui/SKILL.md) | Regras visuais de espaço e alinhamento, e os testes de UI que as provam. | Português |
| [`ux`](skills/ux/SKILL.md) | Arrastar para reordenar e ícones centrados na web, com código pronto e testes. | Português |

```bash
npx skills add MichaelBarney/agent-skills --skill app-dev requisitos my-code-is-slop ui ux
```

### Melhorar skills

| Skill | O que faz | Idioma |
|---|---|---|
| [`iterate-skill`](skills/iterate-skill/SKILL.md) | Revisa a conversa atual e propõe melhorias nas skills usadas. | Português e inglês |

Algumas skills citam outras minhas que não estão aqui, como a `/firestore` e a
`/prompting`. As publicadas funcionam sem elas.

## Organização do repositório

- `skills/<nome>/` guarda cada skill: um `SKILL.md` e, quando há, scripts e outros documentos.
- `.claude/skills/` tem links para essas pastas, para o Claude Code carregá-las ao abrir este repositório.

## Licença

[MIT](LICENSE). O áudio baixado com a `free-audio` mantém a licença dele.
