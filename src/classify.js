import { createHash } from 'node:crypto';
export const SAFE_RULES = [/unused-(import|variable)/i,/no-unused-vars/,/S1481/,/S1128/,/docs-drift/,/readme-drift/,/simple-code-smell/i];
export const BLOCKED = [/security/i,/auth/i,/crypto/i,/password|secret|token/i,/dependency.*(major|upgrade)/i,/hotspot/i,/\.github\/workflows/];
export function fingerprint(f){return createHash('sha256').update([f.source,f.rule,f.file,f.line,f.message].join('|')).digest('hex').slice(0,12);}
export function classify(f){
  const hay=`${f.rule} ${f.file} ${f.message}`;
  if(BLOCKED.some(r=>r.test(hay))) return {...f,classification:'blocked',reason:'blocklist: security/auth/crypto/CI/dependency'};
  if(SAFE_RULES.some(r=>r.test(hay))) return {...f,classification:'safe-fix',reason:'allowlist match'};
  return {...f,classification:'report-only',reason:'not on safe-fix allowlist'};
}
export function withFingerprint(f){const c=classify(f);return {...c,fingerprint:fingerprint(c)};}
