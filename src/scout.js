import { readFile } from 'node:fs/promises';
import { join } from 'node:path';
import { withFingerprint } from './classify.js';
export async function docsDrift(target){
  try{
    const pkg=JSON.parse(await readFile(join(target,'package.json'),'utf8'));
    const readme=await readFile(join(target,'README.md'),'utf8').catch(()=>'');
    const scripts=Object.keys(pkg.scripts||{});
    return scripts.filter(s=>!readme.includes(`npm run ${s}`)&&s!=='test').map(s=>withFingerprint({source:'docs',rule:'docs-drift',file:'README.md',line:0,message:`README does not document npm run ${s}`}));
  }catch{return [];}
}
export async function sonarIssues({project,token,fetchFn=fetch}={}){
  if(!project||!token) return [];
  const url=`https://sonarcloud.io/api/issues/search?componentKeys=${encodeURIComponent(project)}&resolved=false&ps=100`;
  const res=await fetchFn(url,{headers:{Authorization:`Basic ${Buffer.from(token+':').toString('base64')}`}});
  if(!res.ok) throw new Error(`SonarQube ${res.status}`);
  const data=await res.json();
  return (data.issues||[]).map(i=>withFingerprint({source:'sonarqube',rule:i.rule,file:i.component,line:i.line||0,message:i.message,severity:i.severity}));
}
export async function scout({target='.',sonarProject,sonarToken}={}){
  const findings=[...(await docsDrift(target))];
  try{findings.push(...await sonarIssues({project:sonarProject,token:sonarToken}));}
  catch(e){findings.push(withFingerprint({source:'sonarqube',rule:'fetch-error',file:'',line:0,message:String(e.message)}));}
  const seen=new Map(); for(const f of findings) seen.set(f.fingerprint,f);
  return [...seen.values()];
}
