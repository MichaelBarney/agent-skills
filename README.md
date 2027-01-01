# agent-skills

Agent skills I use day to day, packaged for the [open agent skills ecosystem](https://skills.sh).

Works with Claude Code, Cursor, Codex, Copilot, Windsurf, Gemini CLI and the other
agents the `skills` CLI supports.

## Skills

### `free-audio`

Find and download free, CC-licensed **sound effects and music**, and auto-generate the
attribution file those licenses require.

```bash
npx skills add MichaelBarney/agent-skills@free-audio
```

Searches Freesound (591K sound effects), Jamendo (645K music tracks) and Wikimedia
Commons (3.9M files) through the [Openverse](https://openverse.org) API. **No API key,
no account, no per-generation cost** — it finds existing licensed recordings rather than
generating audio with a paid model.

```bash
node skills/free-audio/scripts/audio.mjs search "sword swing" --sfx --cc0
node skills/free-audio/scripts/audio.mjs get 1 3 --out ./assets/audio
```

`get` writes the audio plus a `CREDITS.md` and a manifest into the output folder,
classifying every file as *attribution required*, *public domain* or *usage restricted*.
CC BY is not free-as-in-do-whatever — it obligates you, and shipping the credits file is
the part people forget. Re-running skips files already downloaded, so it is idempotent.

Why it exists: the audio skills already in the directory are all AI generators wrapping a
paid API. Nothing covered the free, human-recorded, CC-licensed libraries.

### App development (in Portuguese)

My own rules for building apps. `app-dev` is the entry point and points to the others.

| Skill | What it covers |
|---|---|
| `app-dev` | The order of work, and how to test a Mac app without sound, windows or stolen focus |
| `requisitos` | Mapping features as requirements before coding, with a script that checks the map against the code |
| `my-code-is-slop` | Code, tests and verification, after Lauren Tan's talk "All Code Is Slop (Except Mine)" |
| `iterate-skill` | Reviewing a conversation and improving the skills it used |
| `ui` | Visual rules and the UI tests that prove them |
| `ux` | Drag to reorder and icons, with ready code and tests for the web |

## Layout

Skills live in `skills/`. `.claude/skills/` holds links to them, so Claude Code loads them when it opens this repository.

## License

MIT
