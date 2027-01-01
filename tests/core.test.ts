import {test} from 'node:test';
import assert from 'node:assert/strict';
import {questions,allQuestions,knowledge,questionById} from '../src/bank';
import {interval,chord,scale,sumDuration,tokens,pitch} from '../src/theory';
import {draw,initialState,startPaper,record,finish,stats,resumePaper} from '../src/engine';
import {commonKnowledge,commonQuestions} from '../src/data/common';
import {exportBackup,importBackup,migrate} from '../src/storage';
import {validateQuestion} from '../src/validator';
test('duplicate options are rejected and old duplicate-option selections migrate safely',()=>{
 const q=questionById['TH-3-3'];assert.equal(q.options.length,3);assert.equal(q.answer,2);
 assert(validateQuestion({...q,options:[...q.options,q.options[0]],reasons:[...q.reasons,q.reasons[0]]}).errors.includes('duplicate-options'));
 const s=initialState();const p=draw(s,'theory','practice');p.answers['TH-3-3']=3;s.active=p;
 const restored=importBackup(exportBackup(s));assert.equal(restored.active?.answers['TH-3-3'],0);assert.equal(restored.attempts.length,0);
});
test('switching modes preserves drafts, answers and independent paper identity',()=>{
 const s=initialState(),p=draw(s,'theory','practice');startPaper(s,p);p.answers[p.ids[0]]=0;p.index=2;
 const e=draw(s,'theory','exam');assert.notEqual(e.ids[0],p.ids[0]);startPaper(s,e);
 assert.equal(s.active?.mode,'exam');assert.equal(s.drafts?.[0].id,p.id);
 const usage={...s.usage};resumePaper(s,s.drafts![0]);assert.equal(s.active?.index,2);assert.equal(s.active?.answers[p.ids[0]],0);assert.deepEqual(s.usage,usage);
 assert.equal(s.drafts?.[0].id,e.id);assert.equal(importBackup(exportBackup(s)).drafts?.[0].id,e.id);
});
test('independent validator checks every eligible calculation family',()=>{for(const q of questions)assert.deepEqual(validateQuestion(q).errors,[],q.question_id);});
test('100 source theory records; verified questions contain full explanation and unique answer index',()=>{
 assert.equal(allQuestions.filter(q=>q.module==='theory').length,100);
 assert.equal(new Set(allQuestions.map(q=>q.question_id)).size,allQuestions.length);
 for(const q of questions){assert(q.options.length>=2,q.question_id);assert(q.answer>=0&&q.answer<q.options.length,q.question_id);assert(q.steps.length>=2,q.question_id);assert(q.rule&&q.confusion&&q.mnemonic&&q.source_reference,q.question_id);assert.equal(q.reasons.length,q.options.length);assert(q.reasons.every(Boolean));assert(knowledge.some(k=>k.id===q.knowledge_id));for(const score of [q.score,...q.options.map(o=>o.score)].filter(Boolean)){for(const t of tokens(score!.notes)){sumDuration(t);for(const n of t.split(':')[0].split('+'))pitch(n);}}}
});
test('100% of active common facts have three genuinely different question forms',()=>{
 for(const k of commonKnowledge.filter(k=>k.status==='verified')){const qs=commonQuestions.filter(q=>q.knowledge_id===k.id);assert.equal(qs.length,3,k.id);assert.equal(new Set(qs.map(q=>q.template_id)).size,3);}
});
test('spelling-aware music logic independently distinguishes enharmonic intervals',()=>{
 assert.deepEqual(interval('C4','D#4'),{degree:2,semitones:3,name:'增二度'});
 assert.equal(interval('C4','Eb4').name,'小三度');assert.equal(interval('B4','F5').name,'减五度');assert.equal(interval('F4','B4').name,'增四度');assert.equal(interval('E4','Eb5').name,'减八度');
 assert.equal(chord(['C4','E4','G4']),'大三和弦');assert.equal(chord(['D4','F4','A4']),'小三和弦');assert.equal(chord(['Ab4','C5','E5']),'增三和弦');assert.equal(chord(['F#4','A4','C5']),'减三和弦');assert.equal(chord(['C4','Fb4','G4']),'不是三度叠置');
 assert.deepEqual(scale('G4','major'),['G4','A4','B4','C5','D5','E5','F#5']);assert.deepEqual(scale('E4','harmonic'),['E4','F#4','G4','A4','B4','C5','D#5']);assert.deepEqual(scale('D4','harmonic'),['D4','E4','F4','G4','A4','Bb4','C#5']);assert.equal(sumDuration('B4:q. B4:8'),2);assert.equal(sumDuration('B4:8. B4:16',8),2);assert.equal(sumDuration('B4:wr B4:hr'),6);
});
test('source answers agree with independent interval/chord/duration calculation',()=>{
 const expected:Record<string,[string,string]>={'TH-2-1':['interval','增四度'],'TH-2-3':['chord','增三和弦'],'TH-3-3':['stem','小六度'],'TH-4-8':['chord','减三和弦'],'TH-6-3':['stem','大二度'],'TH-7-5':['stem','减八度'],'TH-8-1':['interval','纯四度'],'TH-8-9':['interval','小六度'],'TH-9-2':['interval','大六度'],'TH-9-4':['stem','小二度'],'TH-10-9':['chord','大三和弦'],'TH-10-10':['stem','小二度']};
 for(const [id,[type,target]]of Object.entries(expected)){const q=questionById[id];assert.equal(q.status,'verified');const score=type==='stem'?q.score:q.options[q.answer].score;const ns=score!.notes.split(':')[0].split('+');assert.equal(type==='chord'?chord(ns):interval(ns[0],ns[1]).name,target,id);}
 assert.equal(sumDuration(questionById['TH-10-3'].score!.notes),3);
});
test('each module generates 100 valid stratified 50-question / 100-point papers without in-paper duplicates',()=>{
 for(const module of ['common','theory']as const){const s=initialState();for(let i=0;i<100;i++){const p=draw(s,module,'exam');assert.equal(p.ids.length,50);assert.equal(p.ids.length*2,100);assert.equal(new Set(p.ids).size,50);assert.equal(new Set(p.ids.map(id=>questionById[id].semantic_fingerprint)).size,50);assert(p.ids.every(id=>questionById[id].status==='verified'));startPaper(s,p);for(const id of p.ids)record(s,p,id,questionById[id].answer);finish(s,p);assert.equal(p.score,100);}assert.equal(stats(s,module).coverage,100);}
});
test('wrong answers deduplicate; three independent correct practices plus a variant required',()=>{
 const s=initialState(),q=questions.find(q=>q.module==='common')!,v=questions.find(v=>v.knowledge_id===q.knowledge_id&&v.question_id!==q.question_id)!;
 function attempt(id:string,right:boolean){const p={...draw(s,'common','topic',q.knowledge_id),ids:[id]};startPaper(s,p);record(s,p,id,right?questionById[id].answer:(questionById[id].answer+1)%questionById[id].options.length);finish(s,p);}
 attempt(q.question_id,false);attempt(q.question_id,false);assert.equal(Object.keys(s.mistakes).length,1);assert.equal(s.mistakes[q.question_id].errors,2);attempt(q.question_id,true);attempt(q.question_id,true);attempt(q.question_id,true);assert.equal(s.mistakes[q.question_id].mastered,false);attempt(v.question_id,true);assert.equal(s.mistakes[q.question_id].mastered,true);attempt(q.question_id,false);assert.equal(s.mistakes[q.question_id].mastered,false);assert.equal(stats(s,'common').firstAccuracy,50);
 const restored=importBackup(exportBackup(s));assert.deepEqual(restored.mistakes,s.mistakes);assert.equal(migrate({...s,version:1}).version,2);assert.throws(()=>importBackup('{"format":"wrong"}'));
});
test('unanswered questions are scored wrong and source quarantine is excluded',()=>{const s=initialState(),p=draw(s,'theory','exam');startPaper(s,p);finish(s,p);assert.equal(p.score,0);assert.equal(s.attempts.length,50);assert.equal(Object.keys(s.mistakes).length,50);assert(!p.ids.includes('TH-8-10'));});
