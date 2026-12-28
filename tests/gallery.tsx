import React from 'react';
import {createRoot} from 'react-dom/client';
import {Score} from '../src/Score';
import {questions} from '../src/bank';
export function mountGallery(){const host=document.createElement('div');host.id='all-scores';document.body.replaceChildren(host);const scores=questions.flatMap(q=>[q.score,...q.options.map(o=>o.score)].filter(Boolean).map(data=>({id:q.question_id,data:data!})));createRoot(host).render(<>{scores.map((s,i)=><section key={i}><h2>{s.id}</h2><Score data={s.data}/></section>)}</>);return scores.length;}
