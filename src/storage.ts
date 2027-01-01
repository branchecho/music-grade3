import {openDB} from 'idb';
import type {State} from './types';
import {initialState} from './engine';
import {BANK_VERSION,questionById} from './bank';
const db=()=>openDB('music-grade3-learning',2,{upgrade(db){if(!db.objectStoreNames.contains('records'))db.createObjectStore('records');}});
export async function readState(){return migrate((await (await db()).get('records','state'))||initialState());}
export async function saveState(state:State){await (await db()).put('records',structuredClone(state),'state');}
export function migrate(input:unknown):State {const s=input as State;if(!s||typeof s!=='object')throw Error('不是学习数据');if((s.version as number)>2)throw Error('备份版本较新，请先更新网站');if(s.version!==2&&s.version!==1 as number)throw Error('不支持的数据版本');const initial=initialState();return {...initial,...s,version:2,bankVersion:BANK_VERSION,attempts:s.attempts||[],mistakes:s.mistakes||{},papers:s.papers||[],usage:s.usage||{},knowledgeUsage:s.knowledgeUsage||{}};}
export function exportBackup(s:State){return JSON.stringify({format:'music-grade3-backup',version:2,exportedAt:new Date().toISOString(),state:s},null,2);}
export function importBackup(text:string){if(text.length>25_000_000)throw Error('备份文件过大');const data=JSON.parse(text);if(data.format!=='music-grade3-backup')throw Error('不是本系统的JSON备份');const s=migrate(data.state);if(!Array.isArray(s.attempts)||!Array.isArray(s.papers)||typeof s.mistakes!=='object'||!s.mistakes)throw Error('备份结构损坏');for(const a of s.attempts){if(typeof a.question!=='string'||typeof a.correct!=='boolean'||typeof a.selected!=='number'||!Number.isFinite(Date.parse(a.at)))throw Error('答题记录损坏');}for(const [id,m] of Object.entries(s.mistakes)){if(m.question!==id||!Number.isInteger(m.errors)||m.errors<1||!Array.isArray(m.successSessions))throw Error('错题记录损坏');}if(s.drafts!==undefined&&!Array.isArray(s.drafts))throw Error("Invalid saved practices");for(const paper of [s.active,...(s.drafts||[])].filter((p):p is NonNullable<typeof p>=>!!p)){if(!Array.isArray(paper.ids)||!paper.ids.every(id=>questionById[id]?.status==='verified'))throw Error('进行中的试卷包含不再可用题，请先在旧网站完成试卷后备份');}return s;}
// Future optional cloud adapter; no cloud client / secrets bundled in phase one.
export interface SyncAdapter {pull():Promise<State|undefined>;push(state:State):Promise<void>}
