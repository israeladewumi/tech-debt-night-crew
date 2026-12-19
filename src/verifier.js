import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
const run=promisify(execFile);
export async function sonarQualityGate({project,token,fetchFn=fetch}={}){
  if(!project||!token) return {status:'skipped',reason:'Sonar project/token not configured'};
  try{
    const url=`https://sonarcloud.io/api/qualitygates/project_status?projectKey=${encodeURIComponent(project)}`;
    const res=await fetchFn(url,{headers:{Authorization:`Basic ${Buffer.from(token+':').toString('base64')}`}});
    if(!res.ok) return {status:'failed',reason:`SonarQube ${res.status}`};
    const data=await res.json();
    const status=data.projectStatus?.status;
    return status==='OK'?{status:'passed',gate:status}:{status:'failed',gate:status||'unknown'};
  }catch(e){return {status:'failed',reason:String(e.message)};}
}
export async function verify({target='.',testCommand,sonarProject,sonarToken,exec=run,fetchFn=fetch}={}){
  let tests={status:'skipped',reason:'no test command configured'};
  if(testCommand){
    const [cmd,...args]=testCommand.split(' ');
    try{const {stdout,stderr}=await exec(cmd,args,{cwd:target,timeout:10*60*1000});tests={status:'passed',output:(stdout+stderr).slice(-2000)};}
    catch(e){tests={status:'failed',output:String(e.stdout||e.stderr||e.message).slice(-2000)};}
  }
  const sonar=await sonarQualityGate({project:sonarProject,token:sonarToken,fetchFn});
  const status=tests.status==='failed'||sonar.status==='failed'?'failed':tests.status==='passed'&&sonar.status!=='failed'?'passed':'skipped';
  return {status,tests,sonar};
}
export function prDecision({fixResult,verifyResult}){
  if(fixResult?.status==='fixed-on-branch'&&verifyResult?.status==='passed') return 'ready-for-pr';
  if(fixResult?.status==='dry-run') return 'dry-run-no-pr';
  return 'no-pr';
}
