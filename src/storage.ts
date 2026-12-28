import {openDB} from 'idb';
import type {State} from './types';
import {initialState} from './engine';
import {BANK_VERSION,questionById} from './bank';
const db=()=>openDB('music-grade3-learning',2,{upgrade(db){if(!db.objectStoreNames.contains('records'))db.createObjectStore('records');}});
export async function readState(){return migrate((await (await db()).get('records','state'))||initialState());}
export async function saveState(state:State){await (await db()).put('records',structuredClone(state),'state');}
export function migrate(input:unknown):State {const s=input as State;if(!s||typeof s!=='object')throw Error('����ѧϰ����');if((s.version as number)>2)throw Error('���ݰ汾���£����ȸ�����վ');if(s.version!==2&&s.version!==1 as number)throw Error('��֧�ֵ����ݰ汾');const initial=initialState();return {...initial,...s,version:2,bankVersion:BANK_VERSION,attempts:s.attempts||[],mistakes:s.mistakes||{},papers:s.papers||[],usage:s.usage||{},knowledgeUsage:s.knowledgeUsage||{}};}
export function exportBackup(s:State){return JSON.stringify({format:'music-grade3-backup',version:2,exportedAt:new Date().toISOString(),state:s},null,2);}
export function importBackup(text:string){if(text.length>25_000_000)throw Error('�����ļ�����');const data=JSON.parse(text);if(data.format!=='music-grade3-backup')throw Error('���Ǳ�ϵͳ��JSON����');const s=migrate(data.state);if(!Array.isArray(s.attempts)||!Array.isArray(s.papers)||typeof s.mistakes!=='object'||!s.mistakes)throw Error('���ݽṹ��');for(const a of s.attempts){if(typeof a.question!=='string'||typeof a.correct!=='boolean'||typeof a.selected!=='number'||!Number.isFinite(Date.parse(a.at)))throw Error('�����¼��');}for(const [id,m] of Object.entries(s.mistakes)){if(m.question!==id||!Number.isInteger(m.errors)||m.errors<1||!Array.isArray(m.successSessions))throw Error('�����¼��');}if(s.active){if(!Array.isArray(s.active.ids)||!s.active.ids.every(id=>questionById[id]?.status==='verified'))throw Error('�����е��Ծ��������ٿ����⣬�����ھ���վ����Ծ��󱸷�');}return s;}
// Future optional cloud adapter; no cloud client / secrets bundled in phase one.
export interface SyncAdapter {pull():Promise<State|undefined>;push(state:State):Promise<void>}
