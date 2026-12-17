import { mkdir, readFile, rename, writeFile } from 'node:fs/promises';
import { dirname } from 'node:path';
export async function loadCheckpoint(path,fallback){try{return JSON.parse(await readFile(path,'utf8'));}catch{return structuredClone(fallback);}}
export async function saveCheckpoint(path,state){await mkdir(dirname(path),{recursive:true});const tmp=`${path}.tmp-${process.pid}`;await writeFile(tmp,JSON.stringify(state,null,2));await rename(tmp,path);}
