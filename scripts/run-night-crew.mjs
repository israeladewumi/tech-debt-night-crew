#!/usr/bin/env node
import { runCrew } from '../src/crew.js';
const args=Object.fromEntries(process.argv.slice(2).map(a=>{const [k,v]=a.replace(/^--/,'').split('=');return [k,v??true];}));
const result=await runCrew({
  target:args.target||process.env.NIGHT_TARGET||'.',
  cycles:Number(args.cycles||1),
  intervalMs:Number(args['interval-ms']||20*60*1000),
  allowFix:args['allow-fix']===true||process.env.NIGHT_ALLOW_FIX==='1',
  testCommand:args['test-command']||process.env.NIGHT_TEST_COMMAND,
  runId:args['run-id']||undefined,
});
console.log(result.report);
