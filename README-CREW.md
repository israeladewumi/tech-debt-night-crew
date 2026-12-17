# Tech Debt Night Crew

While you sleep, an Omega crew reads SonarQube Cloud issues on a target repo, triages the safe ones, hands each fix to Tirion headlessly on its own branch, verifies with tests, and leaves an honest morning report. Nothing auto-merges.

## Agents
- **Scout** (`src/scout.js`) — SonarQube issues (token from `SONAR_TOKEN` env only) + README/docs drift vs `package.json` scripts. Classifies every finding `safe-fix` / `report-only` / `blocked` with a strict allowlist (`src/classify.js`): unused imports/variables, simple smells, docs drift. Security, auth, crypto, CI and dependency upgrades are always blocked. Stable fingerprints dedupe findings.
- **Fixer** (`src/fixer.js`) — at most one safe-fix per cycle, isolated `nightcrew/<fingerprint>` branch, narrow `tirion --prompt`. Dry-run by default; real fixes need `--allow-fix` / `NIGHT_ALLOW_FIX=1`.
- **Verifier/Reporter** (`src/verifier.js`, `src/report.js`) — runs the target tests, PR only when fix + tests (+ SonarQube gate) pass, writes the morning report.

## Durability (pull-the-plug)
Checkpoint after every cycle, written atomically (temp file + rename) to `runs/<run-id>.checkpoint.json`. Restart with the same `--run-id` and completed cycles are never redone; seen fingerprints persist. Timestamped JSONL log + Markdown report per run in `runs/`.

## Run
```bash
node --test test/*.test.js
node scripts/run-night-crew.mjs --cycles=1 --interval-ms=0            # one dry-run cycle
NIGHT_TARGET=/path/to/target SONAR_PROJECT=<key> SONAR_TOKEN=<token> \
  node scripts/run-night-crew.mjs --cycles=18 --interval-ms=1200000  # ~6h, pass every 20 min
```
Omega model: local Ollama `qwen2.5:3b` (`NIGHT_MODEL=ollama:qwen2.5:3b`), configured via `omega setup`. Deterministic checks run even if the model call fails.

## AI tools disclosure
Built during Night Shift (WeMakeDevs) with **Tirion as the main coding tool** and **Omega** as the agent framework (scaffold via `omega init`, local Ollama model). Additional AI assistance: Muse (planning, code review and this core implementation support). No employer code or data. Secrets via environment variables only; `.env` is gitignored.
