# agent-skills

[Português](README.pt-BR.md)

The skills I use every day with coding agents. A skill is a folder of instructions, and
sometimes scripts, that an agent reads when a task calls for it.

They work with Claude Code, Cursor, Codex and the other agents that the
[`skills` CLI](https://skills.sh) supports.

## Install

Choose from a list:

```bash
npx skills add MichaelBarney/agent-skills
```

Or install one by name:

```bash
npx skills add MichaelBarney/agent-skills --skill free-audio
```

Add `-g` to make a skill available in all your projects. To use one in Claude Code, type
its name, such as `/free-audio`.

## Skills

### Audio

| Skill | What it does | Language |
|---|---|---|
| [`free-audio`](skills/free-audio/SKILL.md) | Finds and downloads Creative Commons sound effects and music, and writes the credits file their licenses require. No API key needed. | English |

### Building apps

Start with `app-dev`: it gives the order of work and sends the agent to the others, so
install this group together.

| Skill | What it does | Language |
|---|---|---|
| [`app-dev`](skills/app-dev/SKILL.md) | Sets the order of work for creating or changing an app, and shows how to test a Mac app without sounds, windows or stolen focus. | Portuguese |
| [`requisitos`](skills/requisitos/SKILL.md) | Maps an app's features as requirements before any code, with a script that fails when the code changes and the map doesn't. | Portuguese |
| [`my-code-is-slop`](skills/my-code-is-slop/SKILL.md) | Applies Lauren Tan's talk [All Code Is Slop (Except Mine)](https://www.youtube.com/watch?v=O_zcc6Xl12g): turn corrections into checks, not more rules. | Portuguese |
| [`ui`](skills/ui/SKILL.md) | Visual rules for spacing and alignment, and the UI tests that prove them. | Portuguese |
| [`ux`](skills/ux/SKILL.md) | Drag to reorder and centered icons for the web, with ready code and tests. | Portuguese |

```bash
npx skills add MichaelBarney/agent-skills --skill app-dev requisitos my-code-is-slop ui ux
```

### Improving skills

| Skill | What it does | Language |
|---|---|---|
| [`iterate-skill`](skills/iterate-skill/SKILL.md) | Reviews the current conversation and proposes improvements to the skills it used. | Portuguese and English |

Some skills mention others of mine that aren't published here, such as `/firestore` and
`/prompting`. The published ones work without them.

## Repository layout

- `skills/<name>/` holds each skill: a `SKILL.md`, plus any scripts and extra documents.
- `.claude/skills/` links to those folders, so Claude Code loads them when you open this repository.

## License

[MIT](LICENSE). Audio you download with `free-audio` keeps its own license.
