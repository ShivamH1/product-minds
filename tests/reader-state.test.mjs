import test from 'node:test';
import assert from 'node:assert/strict';
import { normalizeState, movePage, toggleBookmark, filterChapters, readState, saveState, pageRange } from '../dist/reader-state.mjs';

test('corrupt or hostile saved state restores a readable starting point', () => {
  for (const value of ['not json', 'null', '[]', '{"chapter":999,"leaf":-2,"bookmarks":"bad","answers":null}', '{}']) {
    const s = normalizeState(value);
    assert.equal(s.chapter, 1); assert.equal(s.leaf, 0); assert.deepEqual(s.bookmarks, []);
  }
});
test('valid reading position and only valid answers and bookmarks survive restoration', () => {
  const s = normalizeState(JSON.stringify({chapter:13,leaf:3,started:true,bookmarks:[4,4,0,41,'2'],completed:[3,3,999],answers:{'1':2,'4':0,'50':1,'3':9,'__proto__':2}}));
  assert.equal(s.chapter,13); assert.equal(s.leaf,3); assert.equal(s.started,true);
  assert.deepEqual(s.bookmarks,[4]); assert.deepEqual(s.completed,[3]); assert.deepEqual(s.answers,{'1':2,'4':0});
});
test('single page navigation crosses chapter boundaries and clamps book edges', () => {
  assert.deepEqual(movePage({chapter:1,leaf:0},-1,false),{chapter:1,leaf:0});
  assert.deepEqual(movePage({chapter:1,leaf:3},1,false),{chapter:2,leaf:0});
  assert.deepEqual(movePage({chapter:2,leaf:0},-1,false),{chapter:1,leaf:3});
  assert.deepEqual(movePage({chapter:40,leaf:3},1,false),{chapter:40,leaf:3});
});
test('two-page navigation stays on complete spreads after viewport changes', () => {
  assert.deepEqual(movePage({chapter:1,leaf:1},1,true),{chapter:1,leaf:2});
  assert.deepEqual(movePage({chapter:1,leaf:2},1,true),{chapter:2,leaf:0});
  assert.deepEqual(movePage({chapter:2,leaf:0},-1,true),{chapter:1,leaf:2});
  assert.deepEqual(movePage({chapter:40,leaf:3},1,true),{chapter:40,leaf:2});
  assert.deepEqual(pageRange(3,true),[2,3]); assert.deepEqual(pageRange(3,false),[3]);
});
test('bookmark toggles do not mutate existing state', () => {
  const original=[1,3]; assert.deepEqual(toggleBookmark(original,1),[3]);
  assert.deepEqual(toggleBookmark(original,4),[1,3,4]); assert.deepEqual(original,[1,3]);
});
test('search matches chapter title, concept and case study while respecting saved filter', () => {
  const c=[{id:1,title:'Nobody Thinks Like You',concept:'False consensus',caseStudy:{company:'Color'}},{id:11,title:'Pass the Vibe Check First',concept:'Aesthetic usability',caseStudy:{company:'ATM study'}}];
  assert.deepEqual(filterChapters(c,' COLOR ',0,false,[]).map(x=>x.id),[1]);
  assert.deepEqual(filterChapters(c,'',2,false,[]).map(x=>x.id),[11]);
  assert.deepEqual(filterChapters(c,'',0,true,[11]).map(x=>x.id),[11]);
  assert.deepEqual(filterChapters(c,'unfindable',0,false,[]),[]);
});
test('blocked browser storage never prevents reading or local interaction', () => {
  const blocked={getItem(){throw new Error('blocked')},setItem(){throw new Error('blocked')}};
  assert.equal(readState(blocked).chapter,1); assert.equal(saveState(blocked,{chapter:3}),false);
});
test('saved quiz response and reading position round-trip through real serialization', () => {
  const entries=new Map(); const storage={getItem:k=>entries.get(k),setItem:(k,v)=>entries.set(k,v)};
  assert.equal(saveState(storage,{chapter:8,leaf:2,answers:{8:1},started:true}),true);
  const s=readState(storage); assert.equal(s.chapter,8);assert.equal(s.leaf,2);assert.equal(s.answers[8],1);
});
