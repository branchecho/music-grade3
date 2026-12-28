import type {Question,Score} from './types';
import {interval,chord,sumDuration,tokens,pitch} from './theory';
const ns=(s?:Score)=>s?tokens(s.notes).flatMap(t=>t.split(':')[0].split('+')):[];
const equivalent=(a:string[],b:string[])=>JSON.stringify(a.map(pitch).map(p=>p.midi))===JSON.stringify(b.map(pitch).map(p=>p.midi));
const optionInterval=(q:Question,target:string,upper?:string,lower?:string)=>q.options.map((o,i)=>{const a=ns(o.score);return a.length===2&&interval(a[0],a[1]).name===target&&(!upper||a[1]===upper)&&(!lower||a[0]===lower)?i:-1;}).filter(i=>i>=0);
const optionChord=(q:Question,target:string,member?:[number,string])=>q.options.map((o,i)=>{const a=ns(o.score);return a.length===3&&chord(a)===target&&(!member||a[member[0]]===member[1])?i:-1;}).filter(i=>i>=0);
const exact=(q:Question,target:string[])=>q.options.map((o,i)=>equivalent(ns(o.score),target)?i:-1).filter(i=>i>=0);
const durations=(q:Question,target:number)=>q.options.map((o,i)=>o.score&&Math.abs(sumDuration(o.score.notes)-target)<1e-9?i:-1).filter(i=>i>=0);
export function computedAnswers(q:Question):number[]|undefined {
 const intervals:Record<string,[string,string?,string?]>={'TH-1-4':['���Ķ�','C5'],'TH-1-6':['���߶�',undefined,'D4'],'TH-2-1':['���Ķ�'],'TH-2-5':['������','E5'],'TH-6-7':['���߶�',undefined,'G4'],'TH-8-1':['���Ķ�'],'TH-8-9':['С����',undefined,'D4'],'TH-9-2':['������'],'TH-10-8':['������']};if(intervals[q.question_id])return optionInterval(q,...intervals[q.question_id]);
 const chords:Record<string,[string,[number,string]?]>={'TH-1-5':['��������',[0,'E4']],'TH-2-3':['��������'],'TH-2-6':['С������',[1,'F4']],'TH-3-2':['��������',[0,'A4']],'TH-3-5':['��������'],'TH-4-1':['��������'],'TH-4-8':['��������',[0,'F#4']],'TH-7-1':['��������',[0,'G4']],'TH-10-6':['��������',[0,'C4']],'TH-10-9':['��������',[1,'C5']]};if(chords[q.question_id])return optionChord(q,...chords[q.question_id]);
 const scales:Record<string,string[]>={'TH-2-10':['G4','A4','C5','D5','E5','G5'],'TH-4-4':['A4','C5','D5','E5','G5','A5'],'TH-5-4':['E4','F#4','G4','A4','B4','C5','D#5','E5'],'TH-6-2':['D4','E4','F4','G4','A4','Bb4','C#5','D5'],'TH-6-9':['E4','G4','A4','C5','D5','E5']};if(scales[q.question_id])return exact(q,scales[q.question_id]);
 if(q.question_id==='TH-1-2'||q.question_id==='TH-5-5')return durations(q,sumDuration(q.score!.notes));
 if(q.question_id==='TH-7-4')return durations(q,4);
 if(q.question_id==='TH-10-7')return durations(q,1);
 if(q.question_id==='TH-1-1')return q.options.map((o,i)=>{const s=o.score!;const n=sumDuration(s.notes)*(s.tuplets?.length?2/3:1);return n===1?i:-1;}).filter(i=>i>=0);
 if(q.question_id==='TH-5-10')return q.options.map((o,i)=>{const a=ns(o.score);return pitch(a[0]).midi!==pitch(a[1]).midi?i:-1;}).filter(i=>i>=0);
 const stemTargets:Record<string,string>={'TH-3-3':'С����','TH-6-3':'�����','TH-7-5':'���˶�','TH-9-4':'С����','TH-10-10':'С����'};if(stemTargets[q.question_id]){const a=ns(q.score),name=interval(a[0],a[1]).name;return q.options.map((o,i)=>o.text===name?i:-1).filter(i=>i>=0);}
 if(q.question_id==='TH-2-9')return q.options.map((o,i)=>{const a=ns(o.score);return interval(a[0],a[1]).name===o.text?i:-1;}).filter(i=>i>=0);
 if(q.question_id==='TH-6-8')return q.options.map((o,i)=>{const a=ns(o.score);const name=interval(a[0],a[1]).name;return name.includes('��')||name.includes('��')||['�����','С����','���߶�','С�߶�'].includes(name)?i:-1;}).filter(i=>i>=0);
 return undefined;
}
export function validateQuestion(q:Question){const errors:string[]=[];if(q.status!=='verified')return {id:q.question_id,status:'quarantined',errors:[]};if(!q.rule||q.steps.length<2||q.reasons.length!==q.options.length)errors.push('incomplete-explanation');if(q.answer<0||q.answer>=q.options.length)errors.push('invalid-answer-index');const computed=computedAnswers(q);if(computed&&(computed.length!==1||computed[0]!==q.answer))errors.push('source-answer-conflicts-with-computation:'+computed.join(','));return {id:q.question_id,status:computed?'independently-computed':'source-reviewed',errors};}
