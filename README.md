# Tech Debt Night Crew

A local, checkpointed tech-debt runner. Scout reads README script drift and optional SonarQube issues; Fixer handles one allowlisted safe finding; Verifier runs configured tests and the SonarQube quality gate; Reporter writes a report from real results. Omega provides portable agent/workflow policy and validation—it does not execute or impersonate these Node implementations. Tirion is invoked by Fixer only when `--allow-fix` is explicitly enabled; it edits an isolated branch. Nothing is merged or published automatically.

## Install

```bash
npm install
```



## Run

```bash
npm install
npm test
npm run typecheck
npm run night-crew -- --target=. --cycles=1 --interval-ms=0 --run-id=night-001
```

The runner is dry-run by default. To permit Tirion to edit a safe finding on its own branch, set
`NIGHT_ALLOW_FIX=1` or pass `--allow-fix`. Configure `NIGHT_TEST_COMMAND='npm test'` (or pass
`--test-command='npm test'`) to run tests. `--run-id` selects the checkpoint identity; use the same
id to resume. Sonar scanning requires both `SONAR_PROJECT` and `SONAR_TOKEN`; without them no
Sonar findings or quality-gate result is reported. When configured, the Sonar quality gate is queried and must pass alongside the configured test command before a fix is PR-ready. Missing credentials are reported as skipped, not passed. Findings are not equivalent to a gate result.

Validate the Omega definitions with:

```bash
npm run validate
npx omega workflow validate omega.workflow.json --json
```

`npm start` runs the SDK quickstart, not the Night Crew worker. Omega definitions are governance
and documentation; `npm run night-crew` calls the concrete implementations in `src/`. No synthetic run logs are generated. To pull the plug during a run, stop the process; restart with
exactly the same `--run-id`. Completed cycles are loaded from `runs/<run-id>.checkpoint.json` and
will not be repeated. A different run id starts a separate run.

## What Was Created

- `omega.agent.json`: portable agent spec for `tech-debt-night-crew`.
- `omega.capabilities.json`: declares the tools and skills the spec references, so `omega run` can execute this project. The tools are stubs; they return a receipt marked `stubbed` and never do real work.
- `omega.workflow.json`: executable workflow graph.
- `omega.blueprint.json`: visual Builder graph.
- `omega.eval.json`: first deterministic eval suite.
- `omega.simulation.json`: first operator rehearsal.
- `.omega/first-run.json`: generated first-run proof posture for the model credential and the sandbox.
- `.omega/first-run-evidence.json`: local evidence packet for credential availability and trace/eval/simulation/release receipt refs.
- `.omega/framework/tech-debt-night-crew/omega.framework.json`: portable framework bundle with release command plan.
- `quickstart.ts`: runnable local app entrypoint.
- `tools.ts`: generated tool stubs with evidence and approval annotations.
- `skills.ts`: generated skill manifests for every skill the spec declares.
- `scripts/check-scaffold.ts`: release guard that fails while generated tool stubs remain.

The scaffold is generated from the brief, so tools, skills, memory policy, approval flow, sandbox posture, tool contracts, and first proof cases are already shaped around the intended job.

## Release

Needed only before you deploy, not to try the agent. Check what is still missing:

```bash
omega first-run status --json
omega framework check .omega/framework/tech-debt-night-crew/omega.framework.json --json
omega framework commands .omega/framework/tech-debt-night-crew/omega.framework.json --script
```

After a workflow run, an eval and a simulation, record their ids. Replace `trace_id`, `eval_id`, `simulation_id` and `release_id` with yours; never pass a credential as an id:

```bash
omega first-run evidence --workflow-run trace_id --eval-result eval_id --simulation-result simulation_id --release release_id --json
```

`omega first-run status` lists each deploy check and what is still missing.

## First Run Posture

Score: 91%

- Model Credential: ready. Set the model secret before switching from the echo model to a hosted one.
- Sandbox Posture: ready. Review network, command allowlist, and secret refs before enabling external tools. A local sandbox's shell commands can read files outside the workspace: only macOS shell confinement denies the home directory's credential stores (~/.ssh, ~/.aws, ~/.gnupg, ~/.config/gcloud, ~/.kube, ~/.docker/config.json, ~/.netrc, ~/.git-credentials, ~/.config/gh, ~/.npmrc, ~/.pypirc, ~/.cargo/credentials, ~/.cargo/credentials.toml, ~/.azure, ~/.terraform.d, ~/.config/op, ~/Library/Keychains, ~/.omega, ~/.config/omega, ~/.codex/auth.json, ~/.claude/.credentials.json, ~/.config/anthropic, ~/.config/openai, ~/.vault-token, ~/.pgpass, ~/.config/configstore).
- Trace Path: ready. Run the workflow with streaming enabled and keep the emitted run id for review.
- Proof Gates: ready. Run eval, simulation, and workflow checks before release promotion.
- Release Packet: needs_review. Create a development release only after first-run evidence is captured and .omega/framework/tech-debt-night-crew/omega.framework.json passes.

## Lifecycle Workplan

- Create: ready. Spec and workflow validate without blocking first-run issues
- Connect: ready. Credentials, sandbox, and capability authority are reviewable
- Prove: ready. Proof receipts exist or carry reviewed disposition
- Operate: ready. Workflow/run trace receipt exists
- Learn: ready. Learning signals remain supervised or explicitly disabled
- Ship: needs_review. Development release record exists and production promotion remains gated
