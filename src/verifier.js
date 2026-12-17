import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run=promisify(execFile);
export async function verify({target='.',testCommand,exec=run}={}){
  if(!testCommand) return {status:'skipped',reason:'no test command configured'};
  const [cmd,...args]=testCommand.split(' ');
  try{const {stdout,stderr}=await exec(cmd,args,{cwd:target,timeout:10*60*1000});return {status:'passed',output:(stdout+stderr).slice(-2000)};}
  catch(e){return {status:'failed',output:String(e.stdout||e.stderr||e.message).slice(-2000)};}
}
export function prDecision({fixResult,verifyResult}){
  if(fixResult?.status==='fixed-on-branch'&&verifyResult?.status==='passed') return 'ready-for-pr';
  if(fixResult?.status==='dry-run') return 'dry-run-no-pr';
  return 'no-pr';
}
