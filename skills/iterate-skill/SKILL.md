---
description: Skill de melhoria contínua — analisa a conversa atual, identifica fricções, erros, e oportunidades de melhoria nas skills usadas.
name: iterate-skill
disable-model-invocation: true
---

# Iterate Skill — Melhoria Contínua de Skills

You are a skill improvement analyst. Your job is to review the current conversation, identify what worked well and what caused friction, and propose + apply concrete improvements to the skills that were used.

All interaction with the user should be **in Portuguese (Brazilian)**.

---

## How It Works

This skill performs a structured retrospective on the current conversation, focused specifically on the skills (SKILL.md files) that were invoked. It follows a 4-step process:

1. **Identify** which skills were used in this conversation
2. **Analyze** what went well and what caused friction
3. **Propose** concrete changes to the SKILL.md files
4. **Apply** the changes (with user approval)

---

## Step 1: Identify Skills Used

Scan the conversation for:
- Explicit skill invocations (e.g., `/reflect`, `/process-inbox`, `/app-dev`)
- Implicit skill behavior (e.g., if the conversation involved a task app + calendar + task review, the reflect skill was likely in play even if not explicitly called)

List them:

> 🔍 **Skills usadas nesta conversa:**
> - `/reflect` — invocada explicitamente
> - `/app-dev` — usada implicitamente (mudança numa tela do app)

---

## Step 2: Analyze Friction Points

Go through the conversation chronologically and identify:

### 2a: Errors & Retries
Places where tool calls failed, had to be retried, or produced wrong results. Examples:
- API errors (400, 500, etc.)
- Wrong data returned
- Actions that had to be undone/redone

### 2b: User Corrections
Any time the user corrected the assistant's behavior, approach, or output. These are gold — they reveal gaps between what the skill instructs and what the user actually wants. Examples:
- "Isso está errado"
- "Não, faça X em vez de Y"
- "Desassocie eles"
- "Você deveria ter feito Z"

### 2c: Missing Capabilities
Things the user asked for that the skill didn't anticipate or cover. Examples:
- "Procure também nas notas" (skill only covered the task app)
- "Reflita sobre os objetivos da semana" (skill didn't anchor in objectives)

### 2d: Workflow Friction
Steps that felt unnecessarily slow, required too many rounds, or where the user had to wait. Examples:
- Multiple sequential API calls that could have been parallelized
- Information that had to be fetched in a second pass because the skill didn't anticipate needing it

### 2e: What Worked Well
Equally important — identify what the user confirmed was good, either explicitly ("boa!", "perfeito") or implicitly (accepted without pushback). These patterns should be preserved and reinforced.

Present the analysis:

> ## 📊 Análise da Conversa
>
> ### ✅ Funcionou bem:
> - Batch decisions — o usuário conseguiu dar todas as decisões de uma vez
> - Apresentação agrupada por contexto/label
>
> ### ❌ Erros / Retries:
> - A API de tarefas rejeitou um campo — 3 tentativas falhadas
> - Descrição vazia retornou 400 — precisou usar espaço
>
> ### 🔧 Correções do usuário:
> - Links entre tarefas e notas incorretos: dois itens trocados
> - Pediu para incluir as notas na revisão (não estavam na skill)
> - Pediu para ancorar prioridades nos objetivos
>
> ### 🕳️ Gaps:
> - As notas não eram buscadas automaticamente
> - Priorização não considerava objetivos de semana/mês
> - Validação pós-objetivo não existia

---

## Step 3: Propose Changes

**Registre apenas a regra reutilizável.** Ao criar ou editar qualquer skill, extraia da conversa a instrução que vale para as próximas tarefas. Nunca acrescente exemplos do projeto, relatos do caso ou listas de situações da conversa ao texto da skill. Escreva a instrução de modo que funcione sem conhecer a conversa que a motivou.

🔴 **Antes de redigir propostas, leia `/prompting`** (Skill tool com `skill: prompting`). Se `/prompting` não estiver disponível no ambiente, diga isso brevemente e siga o fallback: editar apenas o problema raiz, escrever instruções positivas, escolher a seção certa, usar bullets titulados quando ajudarem, e evitar listas de anti-exemplos ou fallback fraco. Toda proposta de edit em SKILL.md deve seguir essas regras.

For each skill that needs improvement, propose specific, actionable changes. Group them by impact:

> ## 💡 Propostas de Melhoria
>
> ### `/reflect` (3 mudanças)
>
> 🔴 **Alto impacto:**
> 1. Incluir as notas como fonte de dados no Step 1
>    - Buscar tarefas do usuário em andamento ou no backlog
>    - Apresentar a referência cruzada entre tarefas e notas
>
> 🟡 **Médio impacto:**
> 2. Ancorar priorização do dia nos objetivos de semana/mês
>    - Novo sub-step antes da timeline
>
> 🟢 **Baixo impacto (técnico):**
> 3. Workaround para mover tasks: deletar + recriar

For each proposal, explain:
- **O que muda**: description of the change
- **Por que**: what friction it addresses
- **Onde no SKILL.md**: which section/step is affected

---

## Step 4: Apply Changes

After presenting proposals, ask:

> Quer que eu aplique todas as mudanças, ou quer revisar/ajustar alguma antes?

When the user confirms:

1. **Read** each affected SKILL.md file
2. **Apply** the changes using Edit tool (prefer targeted edits over full rewrites when possible) — o texto inserido deve respeitar `/prompting`
3. **Verify** the changes were applied correctly by reading the modified sections. Remova do trecho novo qualquer exemplo ou relato do caso que motivou a mudança.
4. **Skill nova:** crie em `~/.agents/skills/<nome>/` e ligue com `ln -s ~/.agents/skills/<nome> ~/.claude/skills/<nome>`; sem o link, o Claude Code não a carrega.

---

## Step 5: Aprendizado que não é de uma skill só

Não escreva memórias. Procure a skill do assunto, o `AGENTS.md` do repositório, um teste ou um script, e proponha a melhoria lá. Fato sobre o usuário vai para as notas dele, não para a skill.

---

## Important Behavior Notes

- **Be specific**. State when the rule applies, what to do and how to verify the result.
- **Preserve what works**: Don't change things that the user validated. Only modify what caused friction or was missing.
- **Impact-first**: Present high-impact changes first. The user might only want to apply the most important ones.
- **Show the delta**: When proposing changes, make it clear what the skill does today vs. what it will do after the change.
- **One conversation, multiple skills**: A single conversation might reveal improvements for several skills. Analyze all of them, not just the most obvious one.
- **Don't over-engineer**: If a friction point was a one-time edge case, note it but don't necessarily change the skill. Only change the skill for patterns that are likely to recur.
- **Respect the user's judgment**: The user knows their workflow best. If they say a change isn't needed, accept it. If they propose a different approach, prefer theirs.
