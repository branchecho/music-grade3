import {allQuestions} from '../src/bank';
import {writeFileSync} from 'node:fs';
export const normalized=(x:unknown):string=>{if(Array.isArray(x))return '['+x.map(normalized).join(',')+']';if(x&&typeof x==='object')return '{'+Object.entries(x).sort(([a],[b])=>a.localeCompare(b)).map(([k,v])=>k+':'+normalized(v)).join(',')+'}';return typeof x==='string'?x.replace(/\s+/g,'').normalize('NFKC'):String(x);};
const options=allQuestions.filter(q=>q.status==='verified').flatMap(q=>{const seen=new Map<string,number>();return q.options.flatMap((o,i)=>{const key=normalized(o),previous=seen.get(key);seen.set(key,i);return previous===undefined?[]:[{id:q.question_id,options:[previous,i],correctDuplicated:previous===q.answer||i===q.answer}];});});
const groups=new Map<string,string[]>();for(const q of allQuestions.filter(q=>q.status==='verified')){const k=normalized({stem:q.stem,score:q.score,options:q.options.map(normalized).sort()});groups.set(k,[...(groups.get(k)||[]),q.question_id]);}
const repeated=[...groups.values()].filter(g=>g.length>1);writeFileSync('reports/DUPLICATE_AUDIT.json',JSON.stringify({duplicateOptions:options,repeatedQuestions:repeated},null,2));console.log(JSON.stringify({duplicateOptions:options,repeatedQuestions:repeated},null,2));
if(options.length||repeated.length)throw Error('Duplicate question or option detected');
