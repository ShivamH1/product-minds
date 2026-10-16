import { readState, saveState, movePage, toggleBookmark, filterChapters, pageRange } from './reader-state.mjs';

const $ = id => document.getElementById(id);
const escape = value => String(value ?? '').replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
const safeURL = value => { try { const url = new URL(value); return url.protocol === 'https:' ? escape(url.href) : '#'; } catch { return '#'; } };
const parts = ["The designer's mind", 'Minding the design', "The user's mind", "The organization's mind"];
const labels = ['The story', 'The idea', 'Try a decision', 'A real example'];
const icons = {
  contents:'<path d="M4 5h16M4 12h16M4 19h16"/>',
  bookmark:'<path d="M6 3h12v18l-6-4-6 4z"/>',
  info:'<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7h.01"/>',
  'arrow-left':'<path d="m10 5-7 7 7 7M3 12h18"/>',
  'arrow-right':'<path d="m14 5 7 7-7 7M21 12H3"/>',
  'chevron-down':'<path d="m6 9 6 6 6-6"/>',
  close:'<path d="m6 6 12 12M18 6 6 18"/>',
  search:'<circle cx="10.5" cy="10.5" r="6.5"/><path d="m16 16 5 5"/>',
  check:'<path d="m5 12 4 4L19 6"/>',
  external:'<path d="M14 3h7v7M21 3l-11 11M10 3H4v17h17v-6"/>'
};
const icon = name => `<span data-icon="${name}"><svg viewBox="0 0 24 24" aria-hidden="true">${icons[name] || ''}</svg></span>`;
function fillIcons(root=document) { root.querySelectorAll('span[data-icon]').forEach(el => { if (!el.children.length) el.innerHTML=`<svg viewBox="0 0 24 24" aria-hidden="true">${icons[el.dataset.icon] || ''}</svg>`; }); }
let storage; try { storage=window.localStorage; } catch { storage=null; }
let state = readState(storage);
let chapters=[];
let showCover=!state.started;
let turning=false;
let turnTimer;
let toastTimer;
let storageNoticeShown=false;
const wide=window.matchMedia('(min-width: 761px)');
const reducedMotion=window.matchMedia('(prefers-reduced-motion: reduce)');

function persist() {
  if (!saveState(storage,state) && !storageNoticeShown) { toast('Reading works, but this browser cannot save your place.'); storageNoticeShown=true; }
}
function toast(text) { $('toast').textContent=text; $('toast').classList.add('visible'); clearTimeout(toastTimer); toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),3100); }
function character(speaker, scene='') {
  const pose=speaker==='arun' && ['think','test','discuss'].includes(scene)?'thoughtful':speaker==='maya' && scene!=='puzzled'?'explaining':speaker==='jo' && ['celebrate','test'].includes(scene)?'happy':'';
  return `<span class="character ${speaker} ${pose}" role="img" aria-label="${speaker==='arun'?'Arun, developer':speaker==='maya'?'Maya, product designer':'Jo, first-time user'}"></span>`;
}
function footer(ch,leaf) { return `<footer class="page-footer"><span>${escape(labels[leaf])}</span><a href="${safeURL(ch.sourceUrl)}" target="_blank" rel="noopener noreferrer">Original chapter ${icon('external')}</a><span>${(ch.id-1)*4+leaf+1}</span></footer>`; }
function page(ch,leaf) {
  let content=''; let extra='';
  if (leaf===0) {
    extra='story-page';
    content=`<div class="page-label">Chapter ${String(ch.id).padStart(2,'0')} / The story</div><h1>${escape(ch.title)}</h1><p class="subtitle">${escape(ch.subtitle)}</p><div class="comic-grid">${ch.story.map((panel,i)=>`<section class="comic-panel" aria-label="Panel ${i+1}: ${escape(panel.speaker)}"><p class="speech">${escape(panel.text)}</p><div class="comic-scene scene-${escape(panel.scene)}">${character(panel.speaker,panel.scene)}<span class="scene-prop" aria-hidden="true"><i></i><i></i><i></i></span></div><p class="comic-caption">${escape(panel.caption)}</p></section>`).join('')}</div><p class="comic-footnote">An original fictional scene.${ch.id===1?' <button data-action="original-comic">See the full illustrated pilot</button>':''}</p>`;
  } else if(leaf===1) {
    extra='lesson-page';
    content=`<div class="page-label">In plain language</div><h2 class="lesson-heading">${escape(ch.concept)}</h2><span class="concept-tag">The idea behind the story</span><div class="lesson-box">${escape(ch.lesson)}</div><ol class="insight-list">${ch.insights.map((text,i)=>`<li><span class="insight-number" aria-hidden="true">${i+1}.</span><span>${escape(text)}</span></li>`).join('')}</ol><aside class="nuance"><strong>Keep this in mind</strong><p>${escape(ch.nuance)}</p></aside>`;
  } else if(leaf===2) {
    extra='practice-page'; const answer=state.answers[ch.id]; const answered=Number.isInteger(answer);
    content=`<div class="page-label">Make the idea yours</div><h2>What would you do?</h2><div class="quiz-setup">${character('maya','think')}<p class="quiz-question">${escape(ch.quiz.question)}</p></div><div class="quiz-options" role="group" aria-label="Choose a response">${ch.quiz.options.map((text,i)=>`<button class="quiz-option ${answer===i?'chosen '+(i!==ch.quiz.answer?'reconsider':''):''}" data-answer="${i}" aria-pressed="${answer===i}"><span class="option-letter" aria-hidden="true">${String.fromCharCode(65+i)}</span><span>${escape(text)}</span></button>`).join('')}</div><div class="quiz-feedback" id="quiz-feedback" aria-live="polite">${answered?`<strong>${answer===ch.quiz.answer?'A useful next move.':'Think about this.'}</strong>${escape(ch.quiz.feedback[answer])}`:'Choose an option to explore the reasoning. You can change your answer.'}</div><aside class="exercise"><h3>A small experiment</h3><p>${escape(ch.action)}</p></aside>`;
  } else {
    extra='case-page'; const c=ch.caseStudy; const complete=state.completed.includes(ch.id);
    content=`<div class="page-label">See it in the real world</div><h2>${escape(c.title)}</h2><div class="case-badge"><span class="company">${escape(c.company)}</span><span>${escape(c.year)}</span><span>${escape(c.evidenceLabel)}</span></div><div class="case-flow"><section class="case-step"><h3>The situation</h3><p>${escape(c.problem)}</p></section><section class="case-step"><h3>What they did</h3><p>${escape(c.change)}</p></section><section class="case-step"><h3>What happened</h3><p>${escape(c.outcome)}</p></section></div><p class="case-takeaway">${escape(c.lesson)}</p><p class="case-caution">${escape(c.caution)}</p><p class="case-source"><a href="${safeURL(c.source.url)}" target="_blank" rel="noopener noreferrer">${escape(c.source.title)} ${icon('external')}</a></p><button class="finish-button ${complete?'finished':''}" data-action="complete" aria-pressed="${complete}">${icon('check')}${complete?'Chapter read':'Mark chapter read'}</button>`;
  }
  return `<article class="page ${extra}" data-leaf="${leaf}" aria-label="Chapter ${ch.id}, ${labels[leaf]}">${content}${footer(ch,leaf)}</article>`;
}
function cover() {
  return `<article class="page cover-front"><div class="cover-edition">A field guide for curious builders</div><h1>Product<br>Minds.</h1><p class="cover-description">Big ideas in product psychology.<br>Small stories that make them stick.</p><div class="cover-art" aria-label="Meet Arun, Maya and Jo">${character('arun')}${character('maya','discuss')}${character('jo','celebrate')}</div><div class="cover-bottom"><span>40 chapters to explore</span><span>Read. Notice. Try.</span></div></article><article class="page cover-intro"><div class="page-label">Welcome to a different kind of book</div><h2>See the people<br>behind the pixels.</h2><p class="intro-copy">Follow a developer, a designer and a first-time user through the everyday decisions that shape a product.</p><ol class="guide-path"><li><span class="path-icon">1</span><div><strong>Start with a little story</strong><small>A familiar problem, seen through fresh eyes.</small></div></li><li><span class="path-icon">2</span><div><strong>Understand the idea</strong><small>Simple words, useful details, no jargon.</small></div></li><li><span class="path-icon">3</span><div><strong>Make a decision</strong><small>Try an answer and see the reasoning.</small></div></li><li><span class="path-icon">4</span><div><strong>See a real example</strong><small>What happened, what it teaches, and the source.</small></div></li></ol><button class="start-button" data-action="start"><span>${state.started?`Continue chapter ${state.chapter}`:'Open the book'}</span>${icon('arrow-right')}</button><div class="cover-secondary"><button data-action="contents">Browse all 40 chapters</button><span>Your place is saved</span></div><p class="cover-note">An original learning companion to <a href="https://productdesignpsychology.com/" target="_blank" rel="noopener noreferrer">Product Design Psychology</a> by Wouter de Bres.</p></article>`;
}
function updateChrome() {
  $('reader-toolbar').hidden=showCover; $('reader-controls').hidden=showCover;
  $('saved-count').textContent=state.bookmarks.length;
  $('progress-label').textContent=state.completed.length?`${state.completed.length} of 40 chapters read. Keep your curiosity close.`:'40 chapters. One new way to see your work.';
  if(showCover) { document.title='Product Minds — A comic field guide'; return; }
  const ch=chapters[state.chapter-1];
  $('part-label').textContent=parts[Math.ceil(ch.id/10)-1];
  $('chapter-label').textContent=`${String(ch.id).padStart(2,'0')}  ${ch.title}`;
  $('chapter-read-status').textContent=state.completed.includes(ch.id)?'Read':'';
  $('bookmark-button').setAttribute('aria-pressed',String(state.bookmarks.includes(ch.id)));
  $('bookmark-button').setAttribute('aria-label',state.bookmarks.includes(ch.id)?'Remove chapter bookmark':'Bookmark chapter');
  const range=pageRange(state.leaf,wide.matches);
  $('page-position').textContent=`Chapter ${ch.id} of 40 · ${wide.matches?`Pages ${range[0]+1}–${range[1]+1}`:`Page ${state.leaf+1}`} of 4`;
  $('page-steps').innerHTML=labels.map((label,i)=>`<button class="${range.includes(i)?'active':''}" data-leaf-jump="${i}" aria-label="Go to ${label.toLowerCase()}" ${range.includes(i)?'aria-current="step"':''}></button>`).join('');
  $('previous-button').disabled=ch.id===1 && range[0]===0;
  $('next-button').disabled=ch.id===40 && range.at(-1)===3;
  $('next-label').textContent=range.at(-1)===3?'Next chapter':wide.matches?'Next pages':'Next page';
  document.title=`${ch.id}. ${ch.title} — Product Minds`;
}
function renderBook() {
  const book=$('book'); book.classList.toggle('cover',showCover);
  book.innerHTML=showCover?cover():pageRange(state.leaf,wide.matches).map(leaf=>page(chapters[state.chapter-1],leaf)).join('');
  updateChrome();
}
function setHash() { if(!showCover) history.replaceState(null,'',`#chapter-${state.chapter}-${state.leaf+1}`); else history.replaceState(null,'',location.pathname+location.search); }
function announcePosition() { const ch=chapters[state.chapter-1];$('announcer').textContent=`Chapter ${ch.id}: ${ch.title}. ${pageRange(state.leaf,wide.matches).map(i=>labels[i]).join(' and ')}.`; }
function showReading(target, animate=false, direction=1) {
  const oldPages=$('book').querySelectorAll(':scope > .page');
  const outgoing=animate&&!reducedMotion.matches&&!showCover?(direction>0?oldPages[oldPages.length-1]:oldPages[0])?.cloneNode(true):null;
  clearTimeout(turnTimer); $('book').querySelector('.turn-sheet')?.remove();
  state={...state,...target,started:true};showCover=false;renderBook();persist();setHash();announcePosition();
  if($('book').getBoundingClientRect().top<0) $('reader-toolbar').scrollIntoView({block:'start',behavior:'instant'});
  if(outgoing) {
    outgoing.querySelectorAll('[id]').forEach(el=>el.removeAttribute('id'));
    const sheet=document.createElement('div');sheet.className=`turn-sheet ${direction>0?'forward':'backward'}`;sheet.setAttribute('aria-hidden','true');sheet.inert=true;sheet.append(outgoing);$('book').append(sheet);turning=true;
    turnTimer=setTimeout(()=>{sheet.remove();turning=false;},580);
  } else turning=false;
}
function navigate(direction) {
  if(turning||showCover||!chapters.length)return;
  const target=movePage(state,direction,wide.matches);
  if(target.chapter===state.chapter&&target.leaf===state.leaf)return;
  showReading(target,true,direction);
  if(!wide.matches) $('book').scrollIntoView({block:'start',behavior:'instant'});
}
function openContents(saved=false) {
  if(!chapters.length)return;
  $('saved-filter').checked=saved;$('chapter-search').value='';$('part-select').value='0';renderContents();$('contents-dialog').showModal();$('chapter-search').focus();
}
function renderContents() {
  const filtered=filterChapters(chapters,$('chapter-search').value,Number($('part-select').value),$('saved-filter').checked,state.bookmarks);
  $('search-status').textContent=`${filtered.length} ${filtered.length===1?'chapter':'chapters'}${$('saved-filter').checked?' bookmarked':''}`;
  let previousPart=0;
  $('chapter-list').innerHTML=filtered.length?filtered.map(ch=>{
    const part=Math.ceil(ch.id/10);const heading=part!==previousPart?`<h3 class="contents-part">${part}. ${escape(parts[part-1])}</h3>`:'';previousPart=part;
    return `${heading}<button class="chapter-row ${state.started&&state.chapter===ch.id?'current':''}" data-chapter="${ch.id}"><span class="row-number">${String(ch.id).padStart(2,'0')}</span><span class="row-text"><strong>${escape(ch.title)}</strong><small>${escape(ch.concept)}</small></span><span class="row-status">${state.completed.includes(ch.id)?icon('check'):''}${state.bookmarks.includes(ch.id)?icon('bookmark'):''}</span></button>`;
  }).join(''):`<div class="empty-state"><h3>${$('saved-filter').checked?'No matching bookmarks yet.':'No chapters found.'}</h3><p>${$('saved-filter').checked?'Bookmark a chapter using the ribbon beside its title.':'Try a different idea, chapter number or company name.'}</p><button data-action="clear-search">Show all chapters</button></div>`;
}
function markRead() {
  if(!state.completed.includes(state.chapter)) { state.completed=[...state.completed,state.chapter];persist();renderBook();$('book').querySelector('[data-action="complete"]').focus({preventScroll:true});toast(state.completed.length===40?'All 40 chapters read. Now take the ideas into your work.':'Chapter marked read.'); }
}
function answerQuestion(value) {
  if(!Number.isInteger(value)||value<0||value>2)return;
  state.answers[state.chapter]=value;persist();
  const ch=chapters[state.chapter-1];
  $('book').querySelectorAll('[data-answer]').forEach(button=>{
    const chosen=Number(button.dataset.answer)===value;button.setAttribute('aria-pressed',String(chosen));button.classList.toggle('chosen',chosen);button.classList.toggle('reconsider',chosen&&value!==ch.quiz.answer);
  });
  $('quiz-feedback').innerHTML=`<strong>${value===ch.quiz.answer?'A useful next move.':'Think about this.'}</strong>${escape(ch.quiz.feedback[value])}`;
}
function parseHash() { const m=location.hash.match(/^#chapter-(\d+)-([1-4])$/);if(m&&Number(m[1])>=1&&Number(m[1])<=40)return{chapter:Number(m[1]),leaf:Number(m[2])-1};return null; }

fillIcons();
$('contents-button').addEventListener('click',()=>openContents());
$('chapter-picker').addEventListener('click',()=>openContents());
$('saved-button').addEventListener('click',()=>openContents(true));
for(const id of ['about-button','credits-button']) $(id).addEventListener('click',()=>$('about-dialog').showModal());
$('home-button').addEventListener('click',()=>{if(!chapters.length)return;clearTimeout(turnTimer);turning=false;showCover=true;renderBook();setHash();window.scrollTo({top:0,behavior:'instant'});});
$('previous-button').addEventListener('click',()=>navigate(-1));
$('next-button').addEventListener('click',()=>navigate(1));
$('bookmark-button').addEventListener('click',()=>{state.bookmarks=toggleBookmark(state.bookmarks,state.chapter);persist();updateChrome();toast(state.bookmarks.includes(state.chapter)?'Chapter bookmarked.':'Bookmark removed.');});
$('chapter-search').addEventListener('input',renderContents);
$('part-select').addEventListener('change',renderContents);
$('saved-filter').addEventListener('change',renderContents);
document.addEventListener('click',event=>{
  const button=event.target.closest('button');if(!button)return;
  if(button.dataset.close) {$(button.dataset.close).close();return;}
  if(button.dataset.chapter) { $('contents-dialog').close();showReading({chapter:Number(button.dataset.chapter),leaf:0});$('book').focus({preventScroll:true});return; }
  if(button.dataset.leafJump!==undefined) {const leaf=Number(button.dataset.leafJump);showReading({chapter:state.chapter,leaf});$('page-steps').querySelector(`[data-leaf-jump="${leaf}"]`).focus({preventScroll:true});return;}
  if(button.dataset.answer!==undefined) {answerQuestion(Number(button.dataset.answer));return;}
  switch(button.dataset.action) {
    case 'start':showReading({chapter:state.chapter,leaf:state.leaf});$('book').classList.add('entering');$('book').focus({preventScroll:true});if(!wide.matches)$('reader-toolbar').scrollIntoView({block:'start',behavior:'instant'});break;
    case 'contents':openContents();break;
    case 'complete':markRead();break;
    case 'original-comic':$('art-dialog').showModal();break;
    case 'clear-search':$('chapter-search').value='';$('part-select').value='0';$('saved-filter').checked=false;renderContents();break;
    case 'reload':location.reload();break;
  }
});
document.querySelectorAll('dialog').forEach(dialog=>dialog.addEventListener('click',event=>{if(event.target===dialog){const rect=dialog.getBoundingClientRect();if(event.clientX<rect.left||event.clientX>rect.right||event.clientY<rect.top||event.clientY>rect.bottom)dialog.close();}}));
document.addEventListener('keydown',event=>{
  if(event.altKey||event.ctrlKey||event.metaKey||document.querySelector('dialog[open]')||event.target.closest('input, textarea, select, [contenteditable=true]'))return;
  if(event.key==='ArrowRight'){event.preventDefault();navigate(1);}else if(event.key==='ArrowLeft'){event.preventDefault();navigate(-1);}
});
let touchStart=null;
$('book').addEventListener('touchstart',event=>{if(event.target.closest('button,a')||event.touches.length!==1){touchStart=null;return;}touchStart={x:event.touches[0].clientX,y:event.touches[0].clientY};},{passive:true});
$('book').addEventListener('touchend',event=>{if(!touchStart)return;const dx=event.changedTouches[0].clientX-touchStart.x,dy=event.changedTouches[0].clientY-touchStart.y;if(Math.abs(dx)>75&&Math.abs(dy)<40)navigate(dx<0?1:-1);touchStart=null;},{passive:true});
wide.addEventListener('change',()=>{if(!chapters.length)return;clearTimeout(turnTimer);turning=false;renderBook();});
window.addEventListener('hashchange',()=>{const target=parseHash();if(target&&chapters.length)showReading(target);});

async function init() {
  try {
    const files=['chapters-01.json','chapters-02-14.json','chapters-15-27.json','chapters-28-40.json'];
    const batches=await Promise.all(files.map(async file=>{const res=await fetch(`./data/${file}`);if(!res.ok)throw new Error(`Chapter request failed: ${res.status}`);return res.json();}));
    chapters=batches.flat().sort((a,b)=>a.id-b.id);
    if(chapters.length!==40||chapters.some((ch,i)=>ch.id!==i+1))throw new Error('Incomplete chapter data');
    const target=parseHash();if(target){state={...state,...target,started:true};showCover=false;persist();}
    renderBook();if(!showCover)setHash();
  } catch(error) {
    console.error('Book could not load',error);
    $('book').innerHTML='<article class="page error-page"><h1>The book could not open.</h1><p>Check your connection and try again. Your saved reading progress has not been changed.</p><button data-action="reload">Try opening again</button></article>';
  }
}
init();
