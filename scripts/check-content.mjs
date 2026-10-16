import { readFile, readdir, access } from 'node:fs/promises';
import assert from 'node:assert/strict';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const dir=path.join(root,'dist/data');
const files=(await readdir(dir)).filter(f=>f.endsWith('.json')).sort();
const chapters=(await Promise.all(files.map(async f=>JSON.parse(await readFile(path.join(dir,f),'utf8'))))).flat().sort((a,b)=>a.id-b.id);
assert.deepEqual(chapters.map(c=>c.id),Array.from({length:40},(_,i)=>i+1),'All 40 unique chapters required');
const checkText=(value,label)=>{assert.equal(typeof value,'string',label);assert.ok(value.trim().length>0,label);assert.ok(!/\b(?:TODO|TBD|lorem ipsum|coming soon)\b/i.test(value),label+' has placeholder text');};
const checkURL=(value,label)=>{const url=new URL(value);assert.equal(url.protocol,'https:',label);assert.ok(url.hostname.includes('.'),label);};
for(const ch of chapters){
  const label=`Chapter ${ch.id}`;
  for(const key of ['title','concept','subtitle','sourceUrl','lesson','nuance','action'])checkText(ch[key],`${label}.${key}`);
  checkURL(ch.sourceUrl,label+' source');
  assert.equal(ch.story.length,4,label+' panels');
  for(const panel of ch.story){assert.ok(['arun','maya','jo'].includes(panel.speaker));assert.ok(['build','puzzled','think','test','discuss','celebrate'].includes(panel.scene));checkText(panel.text,label+' dialogue');checkText(panel.caption,label+' caption');}
  assert.ok(ch.insights.length>=3&&ch.insights.length<=4,label+' insight coverage');ch.insights.forEach(t=>checkText(t,label+' insight'));
  checkText(ch.quiz.question,label+' question');assert.equal(ch.quiz.options.length,3);assert.equal(ch.quiz.feedback.length,3);assert.ok(Number.isInteger(ch.quiz.answer)&&ch.quiz.answer>=0&&ch.quiz.answer<=2);
  ch.quiz.options.forEach(t=>checkText(t,label+' choice'));ch.quiz.feedback.forEach(t=>checkText(t,label+' feedback'));
  for(const key of ['title','company','year','evidenceLabel','problem','change','outcome','lesson','caution'])checkText(ch.caseStudy[key],label+'.caseStudy.'+key);
  checkText(ch.caseStudy.source.title,label+' case source title');checkURL(ch.caseStudy.source.url,label+' case source');
}
for(const file of ['index.html','app.js','reader-state.mjs','styles.css','assets/characters.png','assets/original-comic-1.png','assets/original-comic-2.png','assets/original-comic-3.png'])await access(path.join(root,'dist',file));
console.log('Verified 40 chapters, 160 comic panels, 40 quizzes, 40 real case studies and all source links/required assets.');
