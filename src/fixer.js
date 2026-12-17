import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run=promisify(execFile);
export function branchName(f){return `nightcrew/${f.fingerprint}`;}
export function tirionPrompt(f){return `Fix only this one safe tech-debt issue. Rule: ${f.rule}. File: ${f.file}:${f.line}. Issue: ${f.message}. Do not change auth, crypto, secrets, CI, or dependencies. Keep the change minimal and run relevant tests.`;}
export async function fix({finding,target='.',allowFix=false,exec=run}={}){
  if(!finding) return {status:'no-safe-fix'};
  if(finding.classification!=='safe-fix') return {status:'refused',reason:'not safe-fix',fingerprint:finding.fingerprint};
  const branch=branchName(finding);
  if(!allowFix) return {status:'dry-run',branch,prompt:tirionPrompt(finding),fingerprint:finding.fingerprint};
  await exec('git',['-C',target,'checkout','-B',branch]);
  await exec('tirion',['--prompt',tirionPrompt(finding)],{cwd:target,timeout:30*60*1000});
  return {status:'fixed-on-branch',branch,fingerprint:finding.fingerprint};
}
