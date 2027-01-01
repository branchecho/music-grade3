import {commonKnowledge,commonQuestions} from './data/common';
import {theoryKnowledge} from './data/knowledge';
import {theoryQuestions} from './data/theory-questions';
export const knowledge=[...commonKnowledge,...theoryKnowledge];
export const allQuestions=[...commonQuestions,...theoryQuestions];
export const questions=allQuestions.filter(q=>q.status==='verified');
export const questionById=Object.fromEntries(allQuestions.map(q=>[q.question_id,q]));
export const BANK_VERSION='2026.12.29-source-ten-papers-2';
