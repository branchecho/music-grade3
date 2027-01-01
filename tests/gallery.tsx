import React from 'react';
import {createRoot} from 'react-dom/client';
import {Score} from '../src/Score';
import {questions} from '../src/bank';
export function mountBeamFixture(){const host=document.createElement('div');host.id='beam-fixture';document.body.replaceChildren(host);createRoot(host).render(<Score data={{key:'G',notes:'B5:8 A5:8 G5:8 F#5:8 E5:8 D5:8 | C5:8 D5:8 E5:8 F#5:q G5:8 | F#5:8 D5:8 B4:8 C5:8 D5:8 C5:8 | B4:q. B4:q.',beams:[[0,1,2],[3,4,5],[6,7,8],[11,12,13],[14,15,16]],ties:[[17,18]]}}/>);}
export function mountGallery(){const host=document.createElement('div');host.id='all-scores';document.body.replaceChildren(host);const scores=questions.flatMap(q=>[q.score,...q.options.map(o=>o.score)].filter(Boolean).map(data=>({id:q.question_id,data:data!})));createRoot(host).render(<>{scores.map((s,i)=><section key={i}><h2>{s.id}</h2><Score data={s.data}/></section>)}</>);return scores.length;}
