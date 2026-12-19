'use strict';
const $ = id => document.getElementById(id);
const publicURL = document.querySelector('link[rel="canonical"]').href;
const paths = {
  play:'<path d="M7 4L20 12L7 20Z" fill="currentColor" stroke-width="1.3"/>',
  pause:'<path d="M6 5H10V19H6ZM14 5H18V19H14Z" fill="currentColor" stroke="none"/>',
  read:'<path d="M12 6C9 3.5 6 3.5 2.5 4.5V19C6 18 9 18 12 20.5C15 18 18 18 21.5 19V4.5C18 3.5 15 3.5 12 6V20"/>',
  pen:'<path d="M15.5 5.5L18 3a2.2 2.2 0 013 3L8 19l-5 2 2-5zM15 6l3 3M12 21h9"/>',
  bookmark:'<path d="M5.5 5a2 2 0 012-2h9a2 2 0 012 2v16L12 16l-6.5 5Z"/>',
  share:'<path d="M12 15V2.8m-4.5 4.5L12 2.8l4.5 4.5M7 10H4v9a2 2 0 002 2h12a2 2 0 002-2v-9h-3"/>',
  stack:'<path d="M3 8l9-5 9 5-9 5L3 8Zm0 4 9 5 9-5M3 16l9 5 9-5"/>',
  chevron:'<path d="M6.5 9l5.5 5.5L17.5 9"/>',
  pointer:'<path d="M8.3 8.4l12.6 5.1-5 1.6 4.6 4.6-1.8 1.8-4.6-4.6-1.8 4.7zM3 3l2.2 2.2M10 1v3M1 10h3M15 5l2-2M3 17l2-2"/>',
  translate:'<path d="M2 5h12M8 2v3m3.5 0Q11 13 3 17M5 9q1.5 4 6 6M12 21l4.8-12 4.8 12m-8-4h6.2"/>',
  cards:'<path d="M4 16H3a1 1 0 01-1-1V5a1 1 0 011-1h13a1 1 0 011 1v1"/><rect x="6" y="8" width="16" height="12" rx="2"/><path d="M10 12h8M10 16h5"/>',
  copy:'<rect x="8" y="8" width="12" height="13" rx="2"/><path d="M5 16H4a1 1 0 01-1-1V5a2 2 0 012-2h9a1 1 0 011 1v1"/>',
  close:'<path d="M6 6l12 12M18 6L6 18"/>',
  sound:'<path d="M3 9h4l5-4v14l-5-4H3ZM16 8a6 6 0 010 8M19 5a10 10 0 010 14"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 15v5h16v-5"/>',
  lock:'<rect x="5" y="10" width="14" height="11" rx="2"/><path d="M8 10V7a4 4 0 118 0v3M12 14v3"/>',
  check:'<path d="M4 12l5 5L20 6"/>',
  delete:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4v7m4-7v7"/>',
  moon:'<path d="M19 15a8 8 0 01-10-11A8.8 8.8 0 1019 15Z"/><path d="M17.5 3v5M15 5.5h5"/>',
  train:'<rect x="5" y="3" width="14" height="15" rx="4"/><path d="M5 11h14M12 4v7M7 21l3-3m7 3-3-3M9 14h.5M15 14h.5"/>',
  home:'<path d="M2 11l10-8 10 8M5 9v12h14V9M10 21v-8h4v8"/>'
};
function svg(name){return '<svg viewBox="0 0 24 24" aria-hidden="true">'+paths[name]+'</svg>';}
function icon(el,name){el.dataset.icon=name;el.innerHTML=svg(name);}
function elem(tag,cls,content){
  const el=document.createElement(tag);
  if(cls)el.className=cls;
  if(content!=null)el.textContent=content;
  return el;
}
function glyph(name){const s=elem('span');icon(s,name);return s;}
function action(name,text,handler,cls='link'){
  const button=elem('button',cls);
  button.type='button';
  button.append(glyph(name));
  if(text)button.append(document.createTextNode(text));
  button.onclick=handler;
  return button;
}
document.querySelectorAll('[data-icon]').forEach(el=>icon(el,el.dataset.icon));
const isNarrow=matchMedia('(max-width:850px)');
const memory=new Map();
const prefix='shiju-sample-v1:';
let persistent=true,toastTimer;
function temporary(){
  persistent=false;
  $('privacy').textContent='当前浏览器限制了存储，关闭本页前请导出笔记';
}
function load(key,fallback) {
  if(!persistent)return memory.get(key)??fallback;
  try {
    const value=JSON.parse(localStorage.getItem(prefix+key));
    if(value==null)return fallback;
    memory.set(key,value);
    return value;
  } catch{temporary();return fallback;}
}
function store(key,value) {
  memory.set(key,value);
  if(!persistent)return;
  try {localStorage.setItem(prefix+key,JSON.stringify(value));}
  catch{temporary();}
}
function toast(text,undo){
  clearTimeout(toastTimer);
  const root=document.querySelector('dialog[open]')||document.body;
  root.append($('toast'));
  $('message').textContent=text;
  $('undo').hidden=!undo;
  $('undo').onclick=undo?()=>{undo();toast('已恢复');}:null;
  $('toast').hidden=false;
  toastTimer=setTimeout(()=>{$('toast').hidden=true;},undo?5000:2300);
}
function dismiss(d){
  if(d.contains($('toast')))document.body.append($('toast'));
  if(d.open)d.close();
}
document.querySelectorAll('dialog').forEach(dialog=>{
  dialog.addEventListener('click',e=>{
    if(e.target.closest('[data-dismiss]'))dismiss(dialog);
    if(e.target!==dialog)return;
    const r=dialog.getBoundingClientRect();
    if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)dismiss(dialog);
  });
  dialog.addEventListener('close',()=>{if(dialog.contains($('toast')))document.body.append($('toast'));});
});
let t=lessons[0], row=0, wordIndex=0, picked='', pickMeaning='', view='read', mode='imitate', translations=false;
let notes=load('notes',[]);
if(!Array.isArray(notes))notes=[];
const audio=$('audio');
const tokens=/[A-Za-z]+(?:[’'][A-Za-z]+)*/g;
const wordsOf=text=>[...text.matchAll(tokens)];
const lower=word=>word.toLowerCase().replaceAll("'",'’');
const selected=()=>t.lines[row];
const locationKey=()=>[t.id,row,wordIndex].join('.');
const formatTime=sec=>'0:'+String(Math.floor(sec||0)).padStart(2,'0');
const length=()=>t.times.at(-1);
const audioURL=id=>window.storyAudio?.[id]||id+'.mp3';
let activeRow=-1,onlyRow=null,playTick=0,resetOnPlay=false,handlePlay=0;
let blocks=[],wordButtons=[],waveBars=[];
function highlight(index) {
  if(activeRow===index)return;
  blocks[activeRow]?.classList.remove('speaking');
  activeRow=index;
  if(index>=0)blocks[index]?.classList.add('speaking');
}
function syncPlayer(){
  const playing=!audio.paused&&!audio.ended;
  const snippet=playing&&onlyRow!==null;
  icon($('play').firstElementChild,playing?'pause':'play');
  $('play').setAttribute('aria-label',playing?'暂停朗读':'播放美音朗读');
  $('play-state').textContent=playing?'暂停朗读':audio.currentTime>0&&!resetOnPlay?'继续朗读':'美音朗读';
  icon($('hear').firstElementChild,snippet?'pause':'sound');
  $('hear').lastElementChild.textContent=snippet?'暂停原句':'听原句';
}
function drawProgress(){
  const sec=Math.min(length(),Math.max(0,audio.currentTime||0));
  if($('elapsed').textContent!==formatTime(sec))$('elapsed').textContent=formatTime(sec);
  $('seek').value=sec;
  $('seek').setAttribute('aria-valuetext',formatTime(sec)+'，总时长 '+formatTime(length()));
  const played=Math.round(waveBars.length*sec/length());
  waveBars.forEach((el,i)=>el.classList.toggle('filled',i<played));
  if(!audio.paused)highlight(Math.min(t.lines.length-1,Math.max(0,t.times.findLastIndex(time=>sec>=time))));
}
function stopAudio(reset=true) {
  ++handlePlay;
  cancelAnimationFrame(playTick);
  audio.pause();onlyRow=null;
  if(reset){resetOnPlay=false;audio.currentTime=0;}
  highlight(-1);drawProgress();syncPlayer();
}
function tick(){
  if(audio.paused||audio.ended)return;
  if(onlyRow!==null&&audio.currentTime>=t.times[onlyRow+1]-.014){stopAudio();return;}
  drawProgress();
  playTick=requestAnimationFrame(tick);
}
function loadAudio(){
  stopAudio();audio.src=audioURL(t.id);audio.preload='auto';
  audio.playbackRate=Number($('speed').value);
  $('seek').max=length();
  $('total').textContent=' / '+formatTime(length());
  $('wave').replaceChildren();
  waveBars=t.wave.map(h=>{
    const bar=elem('i');
    bar.style.height=h+'px';
    $('wave').append(bar);return bar;
  });
  drawProgress();
}
async function startAudio(line=null){
  if(!audio.paused&&(line===null||onlyRow===line)){
    if(onlyRow!==null)stopAudio();
    else {audio.pause();syncPlayer();}
    return;
  }
  const token=++handlePlay;
  if(resetOnPlay||audio.ended||audio.currentTime>=length()-.02)audio.currentTime=0;
  resetOnPlay=false;
  onlyRow=line;
  if(line!==null)audio.currentTime=t.times[line];
  audio.playbackRate=Number($('speed').value);
  try{
    await audio.play();
    if(token!==handlePlay)return;
    cancelAnimationFrame(playTick);
    syncPlayer();tick();
  }catch(err){
    if(token===handlePlay&&err.name!=='AbortError'){
      stopAudio();toast('声音没能加载，请检查网络后再试。');
    }
  }
}
audio.addEventListener('pause',()=>{cancelAnimationFrame(playTick);syncPlayer();});
audio.addEventListener('ended',()=>{onlyRow=null;resetOnPlay=true;highlight(-1);drawProgress();syncPlayer();});
audio.addEventListener('timeupdate',()=>{
  if(onlyRow!==null&&!audio.paused&&audio.currentTime>=t.times[onlyRow+1])stopAudio();
});
$('play').onclick=()=>startAudio();
$('hear').onclick=()=>startAudio(row);
$('speed').onchange=()=>{audio.playbackRate=Number($('speed').value);};
$('seek').oninput=()=>{
  resetOnPlay=false;onlyRow=null;
  audio.currentTime=Number($('seek').value);
  if(audio.paused)highlight(-1);
  drawProgress();syncPlayer();
};
function highlightText(parent,text,n){
  const word=wordsOf(text)[n];if(!word){parent.textContent=text;return;}
  parent.replaceChildren(text.slice(0,word.index),elem('mark',null,word[0]),text.slice(word.index+word[0].length));
}
function savedState(){
  const added=notes.some(note=>note.id===locationKey()&&note.kind==='word');
  icon($('save').firstElementChild,added?'check':'bookmark');
  $('save').lastElementChild.textContent=added?'已收藏，查看表达本':'收藏词义和原句';
  $('save').setAttribute('aria-pressed',String(added));
  $('book-count').textContent=notes.length>99?'99+':notes.length;
  $('book-count').hidden=!notes.length;
}
function returnCard(){
  if($('card').parentElement!==$('aside'))$('aside').append($('card'));
}
$('sheet').addEventListener('close',returnCard);
$('close-word').onclick=()=>dismiss($('sheet'));
isNarrow.addEventListener('change',()=>{if(!isNarrow.matches&&$('sheet').open){dismiss($('sheet'));returnCard();}});
function selectWord(r,w,open=false) {
  if(onlyRow!==null&&onlyRow!==r)stopAudio();
  row=r;wordIndex=w;
  const line=selected();
  picked=lower(wordsOf(line.en)[w][0]);
  const display=picked==='i'?'I':picked;
  const description=line.positions?.[w]||line.words[picked]||t.glossary[picked];
  const split=description.indexOf(' ');
  pickMeaning=description.slice(split+1);
  $('term').textContent=display;
  $('ipa').textContent=t.focus===picked?t.ipa:'';
  $('pos').textContent=description.slice(0,split);
  $('gloss').textContent=pickMeaning;
  highlightText($('original'),line.en,w);
  $('translation').textContent=line.zh;
  wordButtons.forEach((buttons,i)=>buttons.forEach((b,k)=>b.setAttribute('aria-pressed',String(i===r&&k===w))));
  savedState();
  if(open&&isNarrow.matches){
    $('sheet').append($('card'));
    $('sheet').showModal();
    $('close-word').focus({preventScroll:true});
  }
}
function selectStory(story,r,w){
  t=story;
  $('title').textContent=t.title;
  $('subtitle').textContent=t.zh;
  $('art').innerHTML=landscape(t.id);
  $('passage').replaceChildren();
  blocks=[];wordButtons=[];
  let group;
  t.lines.forEach((line,i)=>{
    if(translations||i%2===0){group=elem('p');$('passage').append(group);}
    else group.append(' ');
    const wrap=elem('span','sentence');
    wordButtons[i]=[];
    let past=0;
    wordsOf(line.en).forEach((m,j)=>{
      wrap.append(line.en.slice(past,m.index));
      const button=elem('button','word',m[0]);
      button.type='button';button.onclick=()=>selectWord(i,j,true);
      wrap.append(button);wordButtons[i].push(button);past=m.index+m[0].length;
    });
    wrap.append(line.en.slice(past));blocks.push(wrap);group.append(wrap);
    if(translations){const zh=elem('span','line-zh',line.zh);zh.lang='zh-CN';group.append(zh);}
  });
  if(r==null){r=t.lines.findIndex(line=>wordsOf(line.en).some(m=>lower(m[0])===t.focus));w=wordsOf(t.lines[r].en).findIndex(m=>lower(m[0])===t.focus);}
  selectWord(r,w);
}
function changeStory(story,r,w){
  stopAudio();selectStory(story,r,w);loadAudio();
}
$('show-zh').onclick=()=>{
  translations=!translations;
  $('show-zh').lastElementChild.textContent=translations?'隐藏译文':'显示译文';
  $('show-zh').setAttribute('aria-pressed',String(translations));
  const active=activeRow;
  selectStory(t,row,wordIndex);
  activeRow=-1;highlight(active);
};
function showMenu(sourceOnly=false) {
  $('menu-title').textContent=sourceOnly?'选择练习原句':'换一篇短文';
  $('menu-items').replaceChildren();
  const options=sourceOnly?t.lines:lessons;
  options.forEach((entry,i)=>{
    const b=elem('button');
    const current=sourceOnly?row===i:t.id===entry.id;
    const label=elem('span');
    const en=elem('b',null,sourceOnly?entry.en:entry.title);en.lang='en';
    label.append(en,elem('small',null,sourceOnly?entry.zh:entry.zh+' · '+Math.round(entry.times.at(-1))+' 秒'));
    if(!sourceOnly){const badge=elem('span','chip '+entry.id);badge.append(glyph(entry.id));b.append(badge);}
    b.append(label);
    if(current){b.setAttribute('aria-current','true');b.append(glyph('check'));}
    b.onclick=()=>{
      dismiss($('menu'));
      if(sourceOnly){selectWord(i,current?wordIndex:0);displayWriting();}
      else if(!current)changeStory(entry);
    };
    $('menu-items').append(b);
  });
  $('menu').showModal();
}
$('switch').onclick=()=>showMenu();
$('choose-source').onclick=()=>showMenu(true);
$('about').onclick=()=>$('info').showModal();
async function copyText(text,isURL=false){
  try{await navigator.clipboard.writeText(text);toast(isURL?'已复制体验链接，可发给朋友':'已复制英文原句');}
  catch{
    if(isURL){$('share-url').value=publicURL;$('share-fallback').showModal();$('share-url').select();}
    else{const selection=getSelection();selection.selectAllChildren($('original'));toast('已选中原句，请使用系统复制。');}
  }
}
$('share').onclick=()=>copyText(publicURL,true);
$('copy-sentence').onclick=()=>copyText(selected().en);

const titles={imitate:'我的仿写',logic:'逻辑笔记',review:'我的改写'};
function draftID(){return [t.id,row,mode].join('.');}
function draftKey(){return 'draft.'+draftID();}
function displayWriting(){
  const current=selected();
  $('source-name').textContent=t.title;
  $('source-line').textContent=mode==='logic'?t.lines.map(line=>line.en).join(' '):current.en;
  $('source-zh').textContent=mode==='logic'?t.zh:current.zh;
  $('choose-source').hidden=mode==='logic';
  for(const m of Object.keys(titles))$(m).setAttribute('aria-pressed',String(m===mode));
  const imitate=mode==='imitate',logic=mode==='logic';
  $('prompt').textContent=imitate?'借一个句型，换成你的故事':logic?t.topic:'换到读者的角度';
  $('hint').textContent=imitate?current.pattern:logic?t.question:'写下你的想法，看看读者可能会在哪个细节上追问。';
  $('hint').lang=$('answer').lang=imitate?'en':'zh-CN';
  $('answer-wrap').hidden=mode==='review';$('answer-wrap').open=false;
  $('answer-label').textContent=logic?'看参考拆解':'看仿写示例';
  $('answer').textContent=logic?t.answer:current.example;
  $('draft-label').textContent=titles[mode];
  $('draft').placeholder=imitate?'换个场景，用这个句型写一句话。':logic?'用自己的话写出你的判断和依据。':'写几句中文或英文，再点「追问一句」。';
  const stored=notes.find(n=>n.id===draftID()&&n.kind===mode);
  const previous=mode==='review'?load('draft.'+[t.id,row,'imitate'].join('.'),''):'';
  $('draft').value=load(draftKey(),stored?.text||previous);
  $('ask').hidden=mode!=='review';
  $('question').hidden=true;
  $('question').textContent='';
}
$('draft').oninput=()=>{store(draftKey(),$('draft').value);$('question').hidden=true;};
for(const m of Object.keys(titles))$(m).onclick=()=>{mode=m;displayWriting();};
$('ask').onclick=()=>{
  const text=$('draft').value.trim();
  const feedback=LinekeeperWriting.review(text);
  $('question').textContent=feedback.question;
  $('question').hidden=false;
  if(!text)$('draft').focus();
};
function saveNote(kind){
  const word=kind==='word';
  const id=word?locationKey():draftID();
  const text=word?'':$('draft').value.trim();
  if(!word&&!text){toast('先写一点自己的想法再保存。');$('draft').focus();return;}
  const note={id,kind,story:t.id,row,wordIndex,term:$('term').textContent,meaning:pickMeaning,text};
  notes=load('notes',notes);
  if(!Array.isArray(notes))notes=[];
  if(word&&notes.some(n=>n.id===id&&n.kind===kind)){goTo('book');return;}
  notes=[note,...notes.filter(n=>n.kind!==kind||n.id!==id)];
  store('notes',notes);savedState();
  toast(persistent?(word?'词义和原句已一起收藏':'已存入表达本'):'已暂存在本页，请在关闭前导出。');
}
$('save').onclick=()=>saveNote('word');
$('save-draft').onclick=()=>saveNote(mode);
$('write-from-card').onclick=()=>{mode='imitate';goTo('write');};
$('back-source').onclick=()=>goTo('read');
function dataFor(note){
  const story=lessons.find(item=>item.id===note?.story);
  const line=story?.lines[note?.row];
  return {story,line};
}
function removeNote(note){
  notes=notes.filter(n=>n.id!==note.id||n.kind!==note.kind);
  store('notes',notes);drawNotes();savedState();
  toast('已从表达本移除',()=>{
    if(!notes.some(n=>n.id===note.id&&n.kind===note.kind))notes.unshift(note);
    store('notes',notes);drawNotes();savedState();
  });
}
function drawNotes(){
  $('notes').replaceChildren();
  $('empty').hidden=Boolean(notes.length);$('export').disabled=!notes.length;
  for(const note of notes){
    const {story,line}=dataFor(note);if(!line)continue;
    const word=note.kind==='word';
    const noteBox=elem('article','surface note');
    const head=elem('div','note-heading');
    const h=elem('h2',null,word?note.term:'');
    h.append(elem('span',null,word?'　'+note.meaning:titles[note.kind]+' · '+story.title));
    const del=action('delete','',()=>removeNote(note),'icon-only');
    del.setAttribute('aria-label','移除'+(word?note.term:'笔记'));del.title='移除笔记';
    head.append(h,del);
    const english=elem('p','note-line',line.en);english.lang='en';
    if(word)highlightText(english,line.en,note.wordIndex);
    if(note.kind==='logic')english.textContent=story.lines.map(l=>l.en).join(' ');
    noteBox.append(head,english,elem('p','note-zh',note.kind==='logic'?story.zh:line.zh));
    if(!word){const written=elem('div','note-draft');written.append(elem('b',null,titles[note.kind]),document.createTextNode(note.text));noteBox.append(written);}
    const acts=elem('div','note-actions');
    acts.append(action('read','回到原文',()=>{changeStory(story,note.row,note.wordIndex);goTo('read');}),
      action('pen',word?'用这句练笔':'继续练习',()=>{
        changeStory(story,note.row,note.wordIndex);
        mode=word?'imitate':note.kind;goTo('write');
      }));
    noteBox.append(acts);$('notes').append(noteBox);
  }
}
$('export').onclick=()=>{
  if(!notes.length)return;
  const copy=notes.map(n=>{
    const {story,line}=dataFor(n);if(!line)return '';
    const originals=n.kind==='logic'?story.lines:[line];
    return [story.title+' · '+story.zh,n.kind==='word'?n.term+'　'+n.meaning:titles[n.kind],...originals.flatMap(s=>[s.en,s.zh]),n.text].filter(Boolean).join('\n');
  }).join('\n\n');
  const file=new Blob(['\ufeff拾句 · 我的表达本\n\n',copy],{type:'text/plain;charset=utf-8'});
  const link=elem('a');
  link.href=URL.createObjectURL(file);link.download='拾句-我的表达本.txt';
  document.body.append(link);link.click();link.remove();
  setTimeout(()=>URL.revokeObjectURL(link.href),30000);
};
function setView(next){
  if($('sheet').open){dismiss($('sheet'));returnCard();}
  if(next!==view)stopAudio();
  view=next;
  for(const v of ['read','write','book']){
    $(v).hidden=v!==view;
    if(v===view)$('nav-'+v).setAttribute('aria-current','page');
    else $('nav-'+v).removeAttribute('aria-current');
  }
  if(view==='book')drawNotes();
  if(view==='write')displayWriting();
  window.scrollTo(0,0);
}
function goTo(next){
  if(view!==next)history.pushState(null,'','#'+next);
  setView(next);
}
document.querySelectorAll('a[href^="#"]').forEach(link=>{
  link.onclick=e=>{if(e.ctrlKey||e.metaKey||e.shiftKey)return;e.preventDefault();goTo(link.hash.slice(1));};
});
const route=()=>setView(['#write','#book'].includes(location.hash)?location.hash.slice(1):'read');
window.addEventListener('popstate',route);
window.addEventListener('storage',e=>{
  if(e.key===prefix+'notes'||e.key===null){
    notes=load('notes',[]);if(!Array.isArray(notes))notes=[];
    savedState();if(view==='book')drawNotes();
  }
});
window.addEventListener('pagehide',()=>{stopAudio();});
selectStory(t);loadAudio();route();
