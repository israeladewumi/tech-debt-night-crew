import test from 'node:test'; import assert from 'node:assert/strict';
import { mkdtemp, writeFile, readFile } from 'node:fs/promises'; import { tmpdir } from 'node:os'; import { join } from 'node:path';
import { classify, fingerprint } from '../src/classify.js';
import { fix } from '../src/fixer.js';
import { runCrew } from '../src/crew.js';
import { sonarQualityGate } from '../src/verifier.js';
test('allowlist and blocklist',()=>{
  assert.equal(classify({rule:'no-unused-vars',file:'a.js',message:'x unused'}).classification,'safe-fix');
  assert.equal(classify({rule:'security',file:'auth.js',message:'token'}).classification,'blocked');
  assert.equal(classify({rule:'complexity',file:'a.js',message:'too complex'}).classification,'report-only');
});
test('fingerprint stable',()=>{const f={source:'s',rule:'r',file:'a',line:1,message:'m'};assert.equal(fingerprint(f),fingerprint({...f}));});
test('fixer refuses non-safe and dry-runs safe',async()=>{
  assert.equal((await fix({finding:{classification:'blocked',fingerprint:'x'}})).status,'refused');
  const d=await fix({finding:{classification:'safe-fix',fingerprint:'abc',rule:'no-unused-vars',file:'a.js',line:1,message:'unused'}});
  assert.equal(d.status,'dry-run'); assert.equal(d.branch,'nightcrew/abc');
});
test('Sonar quality gate reports skipped, pass, and failure honestly',async()=>{
  assert.equal((await sonarQualityGate({})).status,'skipped');
  const good=await sonarQualityGate({project:'p',token:'t',fetchFn:async()=>({ok:true,json:async()=>({projectStatus:{status:'OK'}})})});
  assert.deepEqual(good,{status:'passed',gate:'OK'});
  const bad=await sonarQualityGate({project:'p',token:'t',fetchFn:async()=>({ok:true,json:async()=>({projectStatus:{status:'ERROR'}})})});
  assert.deepEqual(bad,{status:'failed',gate:'ERROR'});
});
test('checkpoint resume does not redo cycles',async()=>{
  const dir=await mkdtemp(join(tmpdir(),'nightcrew-'));
  await writeFile(join(dir,'package.json'),JSON.stringify({scripts:{build:'echo ok'}}));
  await writeFile(join(dir,'README.md'),'# hi');
  const first=await runCrew({target:dir,cycles:1,intervalMs:0,runsDir:join(dir,'runs'),runId:'test-run'});
  assert.equal(first.state.cycles.length,1);
  const second=await runCrew({target:dir,cycles:1,intervalMs:0,runsDir:join(dir,'runs'),runId:'test-run'});
  assert.equal(second.state.cycles.length,1);
  assert.match(await readFile(join(dir,'runs','test-run.md'),'utf8'),/Morning Report/);
});
