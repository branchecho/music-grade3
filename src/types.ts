export type Module = 'common'|'theory';
export type Mode='practice'|'exam'|'topic'|'weak'|'review';
export interface Score { notes:string; clef?:'treble'|'bass'; key?:string; time?:string; beams?:number[][]; ties?:number[][]; tuplets?:number[][]; labels?:Record<number,string>; ottava?:string; grace?:string; multiRest?:number; mark?:number; tremolo?:number; articulations?:string; }
export interface Option { text?:string; score?:Score }
export interface Knowledge { id:string; module:Module; title:string; group:string; source:string; fact?:string; answer?:string; status:'verified'|'pending'; issue?:string; }
export interface Question { question_id:string; knowledge_id:string; template_id:string; semantic_fingerprint:string; difficulty:1|2|3; source_reference:string; module:Module; stem:string; options:Option[]; answer:number; score?:Score; rule:string; steps:string[]; reasons:string[]; confusion:string; mnemonic:string; status:'verified'|'pending'; issue?:string; set?:number; number?:number; check?:Check; }
export type Check={type:'interval';target:string}|{type:'chord';target:string}|{type:'duration';target:number}|{type:'scale';target:string[]};
export interface Attempt {id:string;session:string;question:string;knowledge:string;module:Module;selected:number;correct:boolean;at:string;first:boolean;}
export interface Mistake {question:string;selected:number;firstAt:string;lastAt:string;errors:number;practices:number;streak:number;variant:boolean;successSessions:string[];mastered:boolean;due:string;}
export interface Paper {topic?:string;id:string;module:Module;mode:Mode;ids:string[];answers:Record<string,number>;submitted:string[];flags:string[];index:number;paused:boolean;created:string;finished?:string;score?:number; notices:string[];}
export interface State {version:2;bankVersion:string;attempts:Attempt[];mistakes:Record<string,Mistake>;papers:Paper[];active?:Paper;drafts?:Paper[];usage:Record<string,number>;knowledgeUsage:Record<string,number>;}
