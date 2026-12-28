import type {State,Paper,Module,Mode,Question,Mistake} from './types';
import {questions,questionById,BANK_VERSION,knowledge} from './bank';
export const initialState=():State=>({version:2,bankVersion:BANK_VERSION,attempts:[],mistakes:{},papers:[],usage:{},knowledgeUsage:{}});
export const uid=()=>crypto.randomUUID();
export function draw(state:State,module:Module,mode:Mode,topic?:string):Paper{
 let pool=questions.filter(q=>q.module===module);let size=50;const notices:string[]=[];
 if(mode==='topic'){pool=pool.filter(q=>q.knowledge_id===topic);size=Math.min(20,pool.length);}
 if(mode==='weak'){const weakness=new Map(weakest(state,module).map((x,i)=>[x.id,i]));pool=pool.filter(q=>weakness.has(q.knowledge_id));size=Math.min(20,pool.length);}
 if(mode==='review'){pool=pool.filter(q=>state.mistakes[q.question_id]&&!state.mistakes[q.question_id].mastered);size=Math.min(20,pool.length);}
 if(!size)throw Error('���޿���ϰ��Ŀ���������ۺ���ϰ����ѡ������֪ʶ�㡣');
 const fingerprints=new Set(pool.map(q=>q.semantic_fingerprint));
 if(fingerprints.size<size){if(mode==='practice'||mode==='exam')throw Error(`ֻ��${fingerprints.size}��������Ч�⣬�޷����50�⡣���Ḵ�ƴ�����`);size=fingerprints.size;}
 const selected:Question[]=[],used=new Set<string>(),ks:Record<string,number>={},ts:Record<string,number>={},ds:Record<string,number>={};
 const random=new Map(pool.map(q=>[q.question_id,Math.random()]));
 const templateLimit=Math.max(3,Math.ceil(size/Math.min(new Set(pool.map(q=>q.template_id)).size,12)));
 const total=pool.length;const ratios=Object.fromEntries([1,2,3].map(d=>[d,pool.filter(q=>q.difficulty===d).length/total]));
 const recent=new Set(state.papers.filter(p=>p.module===module).slice(-2).flatMap(p=>p.ids));
 while(selected.length<size){let candidates=pool.filter(q=>!used.has(q.semantic_fingerprint));if(module==='common'){const min=Math.min(...candidates.map(q=>(state.knowledgeUsage[q.knowledge_id]||0)+(ks[q.knowledge_id]||0)));candidates=candidates.filter(q=>(state.knowledgeUsage[q.knowledge_id]||0)+(ks[q.knowledge_id]||0)===min);}let capped=candidates.filter(q=>(ts[q.template_id]||0)<templateLimit);if(capped.length)candidates=capped;else if(!notices.includes('Ϊ��֤֪ʶ�㸲�ǲ���������⣬�ѷſ�ģ����û�и�����Ŀ��'))notices.push('Ϊ��֤֪ʶ�㸲�ǲ���������⣬�ѷſ�ģ����û�и�����Ŀ��');
  candidates.sort((a,b)=>{
   const score=(q:Question)=>{
    const ku=(state.knowledgeUsage[q.knowledge_id]||0)+(ks[q.knowledge_id]||0);
    const seen=state.usage[q.question_id]||0;
    const diff=(ds[q.difficulty]||0)-ratios[q.difficulty]*size;
    return module==='common'?ku*10000+seen*100+(recent.has(q.question_id)?10:0)+(ts[q.template_id]||0)*2+random.get(q.question_id)!:seen*10000+ku*50+diff*20+(ts[q.template_id]||0)*15+(recent.has(q.question_id)?5:0)+random.get(q.question_id)!;
   };return score(a)-score(b);
  });const q=candidates[0];selected.push(q);used.add(q.semantic_fingerprint);ks[q.knowledge_id]=(ks[q.knowledge_id]||0)+1;ts[q.template_id]=(ts[q.template_id]||0)+1;ds[q.difficulty]=(ds[q.difficulty]||0)+1;
 }
 if(selected.some(q=>state.usage[q.question_id]))notices.push('�������������⣺��ǰ�����븴ϰ���ǡ���Ŀ�������ޣ�����޷�һֱ���ظ���');
 return {id:uid(),module,mode,ids:selected.map(q=>q.question_id),answers:{},submitted:[],flags:[],index:0,paused:false,created:new Date().toISOString(),notices};
}
export function startPaper(state:State,p:Paper){for(const id of p.ids){const q=questionById[id];state.usage[id]=(state.usage[id]||0)+1;state.knowledgeUsage[q.knowledge_id]=(state.knowledgeUsage[q.knowledge_id]||0)+1;}state.active=p;}
export function record(state:State,p:Paper,id:string,selected:number){if(p.submitted.includes(id))return;const q=questionById[id];if(!q||selected< -1||selected>=q.options.length)throw Error('����Ч');const at=new Date().toISOString(),correct=selected===q.answer;const first=!state.attempts.some(a=>a.question===id);state.attempts.push({id:uid(),session:p.id,question:id,knowledge:q.knowledge_id,module:q.module,selected,correct,at,first});p.answers[id]=selected;p.submitted.push(id);
 const existing=state.mistakes[id];
 if(!correct){const m: Mistake=existing||{question:id,selected,firstAt:at,lastAt:at,errors:0,practices:0,streak:0,variant:false,successSessions:[],mastered:false,due:at};m.errors++;m.practices++;m.selected=selected;m.lastAt=at;m.streak=0;m.variant=false;m.successSessions=[];m.mastered=false;m.due=at;state.mistakes[id]=m;}
 else if(existing)advance(existing,p.id,false,at);
 // A different source item / genuinely different question form of the same fact counts as a variant.
 if(correct)for(const m of Object.values(state.mistakes)){const oq=questionById[m.question];if(m.question!==id&&oq?.knowledge_id===q.knowledge_id&&oq.semantic_fingerprint!==q.semantic_fingerprint){advance(m,p.id,true,at);}}
}
function advance(m:Mistake,session:string,variant:boolean,at:string){m.practices++;m.variant ||=variant;if(!m.successSessions.includes(session)){m.successSessions.push(session);m.streak++;}m.mastered=m.streak>=3&&m.variant;const days=[1,3,7][Math.min(m.streak-1,2)];m.due=new Date(Math.max(Date.parse(at),Date.parse(m.lastAt)+days*86400000)).toISOString();}
export function finish(state:State,p:Paper){if(p.finished)return;p.ids.forEach(id=>{if(!p.submitted.includes(id)){record(state,p,id,p.answers[id]??-1);}});p.score=p.ids.reduce((n,id)=>n+(p.answers[id]===questionById[id].answer?2:0),0);p.finished=new Date().toISOString();state.papers.push(structuredClone(p));delete state.active;}
export function stats(state:State,module:Module){const ks=knowledge.filter(k=>k.module===module&&k.status==='verified'),as=state.attempts.filter(a=>a.module===module),first=as.filter(a=>a.first),ms=Object.values(state.mistakes).filter(m=>questionById[m.question]?.module===module);const practiced=new Set(as.map(a=>a.knowledge));const mastered=ks.filter(k=>{const a=as.filter(a=>a.knowledge===k.id);return a.length>=3&&a.slice(-3).every(x=>x.correct)&&!ms.some(m=>questionById[m.question]?.knowledge_id===k.id&&!m.mastered);}).length;const scored=state.papers.filter(p=>p.module===module&&p.mode==='exam'&&p.finished);return {total:ks.length,practiced:practiced.size,unpracticed:ks.filter(k=>!practiced.has(k.id)),mastered,coverage:ks.length?Math.round(practiced.size/ks.length*100):0,round:1+Math.min(...ks.map(k=>state.knowledgeUsage[k.id]||0)),attempts:as.length,firstAccuracy:first.length?Math.round(first.filter(a=>a.correct).length/first.length*100):0,wrong:ms.length,consolidating:ms.filter(m=>!m.mastered).length,archived:ms.filter(m=>m.mastered).length,exams:scored,average:scored.length?Math.round(scored.reduce((s,p)=>s+(p.score||0),0)/scored.length):0,best:Math.max(0,...scored.map(p=>p.score||0)),bankUsage:Math.round(questions.filter(q=>q.module===module&&state.usage[q.question_id]).length/questions.filter(q=>q.module===module).length*100)};}
export function weakest(state:State,module:Module){return knowledge.filter(k=>k.module===module&&k.status==='verified').map(k=>{const a=state.attempts.filter(a=>a.knowledge===k.id&&a.first);return {...k,total:a.length,rate:a.length?a.filter(a=>a.correct).length/a.length:0};}).filter(k=>k.total).sort((a,b)=>a.rate-b.rate||b.total-a.total).slice(0,5);}
