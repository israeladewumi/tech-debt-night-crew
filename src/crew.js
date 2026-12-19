import { appendFile, mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { loadCheckpoint, saveCheckpoint } from './checkpoint.js';
import { scout } from './scout.js';
import { fix } from './fixer.js';
import { verify, prDecision } from './verifier.js';
import { morningReport } from './report.js';
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
export async function runCrew(opts={}){
  const {target='.',cycles=1,intervalMs=20*60*1000,allowFix=false,testCommand,sonarProject=process.env.SONAR_PROJECT,sonarToken=process.env.SONAR_TOKEN,runsDir='runs',runId=new Date().toISOString().replace(/[:.]/g,'-')}=opts;
  await mkdir(runsDir,{recursive:true});
  const checkpointPath=join(runsDir,`${runId}.checkpoint.json`);
  const state=await loadCheckpoint(checkpointPath,{runId,startedAt:new Date().toISOString(),cycles:[],seen:[],completedSteps:[]});
  const log=async(event)=>appendFile(join(runsDir,`${runId}.jsonl`),JSON.stringify({at:new Date().toISOString(),...event})+'\n');
  for(let cycle=state.cycles.length+1;cycle<=cycles;cycle++){
    const step=`cycle-${cycle}`;
    if(state.completedSteps.includes(step)) continue; // pull-the-plug: never redo finished work
    const findings=await scout({target,sonarProject,sonarToken});
    const fresh=findings.filter(f=>!state.seen.includes(f.fingerprint));
    const candidate=fresh.find(f=>f.classification==='safe-fix');
    let fixResult,verifyResult;
    try{fixResult=await fix({finding:candidate,target,allowFix});}catch(e){fixResult={status:'failed',reason:String(e.message)};}
    verifyResult=fixResult.status==='fixed-on-branch'?await verify({target,testCommand,sonarProject,sonarToken}):{status:'skipped',reason:'no branch fix to verify'};
    const record={cycle,at:new Date().toISOString(),findings:fresh,fix:fixResult,verify:verifyResult,prDecision:prDecision({fixResult,verifyResult})};
    state.cycles.push(record); state.seen.push(...fresh.map(f=>f.fingerprint)); state.completedSteps.push(step);
    await saveCheckpoint(checkpointPath,state); await log({event:'cycle-complete',cycle,findings:fresh.length,fix:fixResult.status,verify:verifyResult.status});
    if(cycle<cycles&&intervalMs>0) await sleep(intervalMs);
  }
  state.finishedAt=new Date().toISOString(); await saveCheckpoint(checkpointPath,state);
  const report=morningReport(state); await writeFile(join(runsDir,`${runId}.md`),report);
  return {state,report,checkpointPath};
}
