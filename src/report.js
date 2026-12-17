export function morningReport(state){
  const lines=[`# Tech Debt Night Crew — Morning Report`,`Run: ${state.runId}`,`Started: ${state.startedAt}`,`Cycles completed: ${state.cycles.length}`,''];
  for(const c of state.cycles){
    lines.push(`## Cycle ${c.cycle} — ${c.at}`);
    lines.push(`Findings: ${c.findings.length} (${c.findings.filter(f=>f.classification==='safe-fix').length} safe-fix, ${c.findings.filter(f=>f.classification==='blocked').length} blocked)`);
    for(const f of c.findings) lines.push(`- [${f.classification}] ${f.fingerprint} ${f.rule} ${f.file}:${f.line} — ${f.message}`);
    lines.push(`Fixer: ${c.fix?.status||'not run'}${c.fix?.branch?` (${c.fix.branch})`:''}`);
    lines.push(`Verifier: ${c.verify?.status||'not run'} · PR decision: ${c.prDecision||'no-pr'}`,'');
  }
  lines.push('## Needs a human');
  const human=state.cycles.flatMap(c=>c.findings.filter(f=>f.classification!=='safe-fix'));
  lines.push(human.length?human.map(f=>`- ${f.fingerprint} ${f.message}`).join('\n'):'- Nothing flagged.');
  lines.push('','Nothing was auto-merged. PRs are opened only after tests and the SonarQube quality gate pass.');
  return lines.join('\n');
}
