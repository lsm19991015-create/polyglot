(function () {
  'use strict';
  /* Polyglot studio: Japanese (built in) plus Korean, English and Chinese packs loaded on demand. */
  const jaLessons = [];
  /* The Japanese word list (1.3 MB) loads with the word book, not with the site; the files build on each other in this order. */
  const JA_WORDS = ['studio-vocabulary.js','studio-extra-vocabulary.js','studio-third-vocabulary.js'], NO_WORDS=[];
  const art = globalThis.KotobaScene || (() => '');
  const semantic = (args,free) => globalThis.KotobaSemanticArt?.pick?.(args,free)||null;
  const common = {travel:'여행',daily:'일상',business:'비즈니스',career:'직무'};
  const commonDesc = {travel:'교통·숙박·주문, 현지에서 바로 쓰는 표현',daily:'약속·쇼핑·일상 대화',business:'메일·회의·협상과 예절',career:'해외영업·물류·접객·IT·제조'};
  const LANGS = {
    ja:{name:'일본어',attr:'ja',voice:'ja-JP',voiceRe:/^ja[-_]/i,trans:'한국어',gloss:'한국어 풀이',toggle:'요미가나 표시',
      tracks:{jlpt:'JLPT',...common},levels:['N5','N4','N3','N2','N1'],wordLevels:['N5','N4','N3','N2','N1','ungraded'],dictionary:'사전 단어',
      hero:['그림으로 만나고, 일본어로 말해요.','여행부터 실무까지. 지금 필요한 장면을 골라 읽고, 듣고, 직접 말해 보세요.'],
      trackDesc:{jlpt:'N5부터 N1까지 단계별 학습',...commonDesc,business:'메일·회의·협상과 경어'},
      readDesc:'일본어 지문을 읽고 한국어 풀이로 확인한 뒤 문제에 답해 보세요.',readHint:'먼저 일본어로 읽고, 막히는 부분에서만 풀이를 열어 보세요.',
      search:'예: 환승, 면접, 납기',wordSearch:'일본어, 읽는 법 또는 한국어로 검색',wordHead:'단어장',
      credits:[['studio-vocabulary-sources.html','위키낱말사전 출처 및 라이선스'],['studio-wave2-vocabulary-sources.html','국립국어원 사전 출처 및 라이선스']]},
    ko:{name:'한국어',attr:'ko',voice:'ko-KR',voiceRe:/^ko[-_]/i,trans:'영어',gloss:'영어 번역',toggle:'',
      tracks:{topik:'TOPIK',...common},levels:['1급','2급','3급','4급','5급','6급'],wordLevels:['초급','중급','고급'],dictionary:'기초 사전',
      hero:['그림으로 만나고, 한국어로 말해요.','외국인 학습자를 위한 한국어. TOPIK 1~6급부터 여행·일상·회사 생활까지 쉬운 설명과 영어 번역으로 익혀요.'],
      trackDesc:{topik:'1급부터 6급까지 단계별 학습',...commonDesc,business:'보고·회의·협상과 존댓말'},
      readDesc:'한국어 지문을 읽고 영어 번역으로 확인한 뒤 문제에 답해 보세요.',readHint:'먼저 한국어로 읽고, 막히는 부분에서만 번역을 열어 보세요.',
      search:'예: 지하철, 회의, 병원',wordSearch:'한국어, 로마자 또는 영어 뜻으로 검색',wordHead:'단어장',
      credits:[['studio-ko-sources.html','국립국어원 한국어기초사전 출처 및 라이선스']]},
    en:{name:'영어',attr:'en',voice:'en-US',voiceRe:/^en[-_]/i,trans:'한국어',gloss:'한국어 번역',toggle:'',
      tracks:{cefr:'CEFR',...common},levels:['A1','A2','B1','B2','C1'],wordLevels:['A1','A2','B1','B2','C1'],dictionary:'빈도 단어',
      hero:['그림으로 만나고, 영어로 말해요.','CEFR A1부터 C1까지. 여행, 일상, 비즈니스, 직무 영어를 장면으로 읽고 듣고 말해 보세요.'],
      trackDesc:{cefr:'A1부터 C1까지 단계별 학습',...commonDesc},
      readDesc:'영어 지문을 읽고 한국어 번역으로 확인한 뒤 문제에 답해 보세요.',readHint:'먼저 영어로 읽고, 막히는 부분에서만 번역을 열어 보세요.',
      search:'예: 호텔, 회의, 견적',wordSearch:'영어 단어나 한국어 뜻으로 검색',wordHead:'단어장',
      levelNote:'단어 등급은 사용 빈도를 바탕으로 한 추정 등급입니다.',
      credits:[['studio-en-sources.html','영어 단어 목록 출처 및 라이선스']]},
    zh:{name:'중국어',attr:'zh-CN',voice:'zh-CN',voiceRe:/^zh[-_](CN|Hans)/i,trans:'한국어',gloss:'한국어 번역',toggle:'병음 표시',
      tracks:{hsk:'HSK',...common},levels:['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6'],wordLevels:['HSK1','HSK2','HSK3','HSK4','HSK5','HSK6','HSK7-9'],dictionary:'HSK 단어',
      hero:['그림으로 만나고, 중국어로 말해요.','HSK 1급부터 6급까지. 병음과 함께 여행, 일상, 비즈니스, 직무 중국어를 익혀요.'],
      trackDesc:{hsk:'HSK 1급부터 6급까지 단계별 학습',...commonDesc},
      readDesc:'중국어 지문을 읽고 한국어 번역으로 확인한 뒤 문제에 답해 보세요.',readHint:'먼저 중국어로 읽고, 막히는 부분에서만 번역을 열어 보세요.',
      search:'예: 지하철, 회의, 납기',wordSearch:'중국어, 병음 또는 한국어 뜻으로 검색',wordHead:'단어장',
      credits:[['studio-zh-sources.html','HSK 단어 출처 및 라이선스']]}
  };
  const langOrder=['ja','ko','en','zh'];
  const packs = globalThis.KotobaStudioPacks ??= {};
  let lang='ja', L=LANGS.ja;
  const cache={ja:{lessons:jaLessons,byKey:null}};
  PolyglotPacks.on('ja',()=>{jaLessons.push(...globalThis.KotobaCurriculum?.lessons||[]);});
  function lessonsOf(code){return code==='ja'?jaLessons:(packs[code]?.lessons||[]);}
  function parseWords(code){
    const p=packs[code];if(!p?.words||!p?.lessons)return null;
    const extra=code==='en'&&globalThis.KotobaStudioExtra?.en||'';
    if(cache[code]?.words&&cache[code].extra===extra)return cache[code].words;
    const tracksOf=LANGS[code].tracks;
    const list=[];
    for(const line of p.words.split('\n')){
      if(!line)continue;
      const [id,ja,reading,level,track,ko,def,example,pron]=line.split('\t');
      list.push({id,ja,reading,level,track:track||'dictionary',ko,definitionKo:def||'',exampleJa:example||'',exampleKo:'',pron:pron||'',source:code==='ko'&&/^\d+$/.test(id)?'krdict':'',sourceId:id});
    }
    // lesson key expressions become words of their own track, unless the dictionary already has them
    const seen=new Set(list.map(w=>w.ja));
    const wl=LANGS[code].wordLevels;
    for(const l of lessonsOf(code))for(const [i,x] of (l.points||[]).entries()){
      if(seen.has(x.ja)||!tracksOf[l.track])continue;seen.add(x.ja);
      const lv=code==='ko'?(['1급','2급'].includes(l.level)?'초급':['3급','4급'].includes(l.level)?'중급':'고급'):wl.includes(l.level)?l.level:wl[0];
      list.push({id:l.id+'.'+i,ja:x.ja,reading:x.reading,level:lv,track:l.track,ko:x.ko,definitionKo:x.note||'',exampleJa:'',exampleKo:'',pron:''});
    }
    // TOEIC words (studio-en-toeic.js): a track of their own, by target score. Those the frequency list has too show only in it.
    for(const line of extra.split('\n')){
      if(!line)continue;const [ja,reading,level,ko,example,exampleKo]=line.split('\t');
      list.push({id:'t.'+ja,ja,reading,level,track:'toeic',ko,definitionKo:'',exampleJa:example||'',exampleKo:exampleKo||'',pron:'',dup:seen.has(ja)||seen.has(ja.toLowerCase())});
    }
    cache[code]={...cache[code],words:list,extra};
    return list;
  }
  function wordsOf(code){return code==='ja'?(JA_WORDS.every(f=>loading.get(f)==='done')?globalThis.KotobaVocabulary||NO_WORDS:NO_WORDS):(parseWords(code)||[]);}
  const loading=new Map();
  document.addEventListener('polyglot:retry',()=>{for(const [f,s] of loading)if(s==='error')loading.delete(f);});
  function load(file){
    if(loading.has(file))return loading.get(file);
    const s=document.createElement('script');s.src=file;s.async=false;
    s.onload=()=>{loading.set(file,'done');render();document.dispatchEvent(new CustomEvent('polyglot:pack',{detail:file}));};
    s.onerror=()=>{loading.set(file,'error');render();document.dispatchEvent(new CustomEvent('polyglot:pack',{detail:file}));};
    loading.set(file,'pending');document.head.append(s);
    return 'pending';
  }
  function need(code,part){
    if(code==='ja'){if(part==='lessons')return 'done';const st=JA_WORDS.map(load);return st.includes('error')?'error':st.every(x=>x==='done')?'done':'pending';}
    if(part==='lessons'){if(packs[code]?.lessons)return 'done';return load('studio-'+code+'.js');}
    const a=packs[code]?.lessons?'done':load('studio-'+code+'.js'), b=packs[code]?.words?'done':load('studio-'+code+'-words.js'), t=code==='en'?load('studio-en-toeic.js'):'done';
    return a==='error'||b==='error'?'error':a==='done'&&b==='done'&&t!=='pending'?'done':'pending';
  }
  /* Meaning pictures. A picture is shown only when it really depicts the word (or a thing the sentence names);
     there is no generic fallback. One page never shows the same picture twice: `artPool` is reset at the start
     of every page render, word pictures may claim their picture first (claimArt), later repeats get nothing. */
  let artPool={claims:new Map(),shown:new Set()};
  function artReset(){artPool={claims:new Map(),shown:new Set()};}
  function homonym(text){
    if(lang!=='ko')return false;
    const c=cache[lang]||(cache[lang]={});
    if(!c.hom||c.homFor!==words){c.hom=new Map();for(const w of words)c.hom.set(w.ja,(c.hom.get(w.ja)||0)+1);c.homFor=words;}
    return (c.hom.get(text)||0)>1;
  }
  function artQuery(text,meaning,kind){
    const ja=lang==='ja'?text:'', ko=lang==='ja'?meaning:lang==='ko'?text:meaning;
    return {ja,ko,kind,lang,text,meaning,homonym:kind==='word'&&homonym(text)};
  }
  const artOwner=(text,meaning,kind)=>kind+'\u0001'+text+'\u0001'+meaning;
  function claimArt(text,meaning,kind,pool=artPool){
    const owner=artOwner(text,meaning,kind);
    const a=semantic(artQuery(text,meaning,kind),key=>!pool.claims.has(key));
    if(a&&!pool.claims.has(a.key))pool.claims.set(a.key,owner);
  }
  function artPick(text,meaning,kind,pool,shape){
    const owner=artOwner(text,meaning,kind);
    const free=key=>!pool.shown.has(key)&&(!pool.claims.has(key)||pool.claims.get(key)===owner);
    const a=semantic({...artQuery(text,meaning,kind),shape},free);
    if(!a?.svg)return null;
    pool.shown.add(a.key);pool.claims.set(a.key,owner);
    return a;
  }
  /* compact square beside a word (word cards, key-word rows): no caption, the label is for screen readers */
  function artThumb(text,meaning,kind='word',pool=artPool){
    if(!text)return '';
    const a=artPick(text,meaning,kind,pool,'square');
    if(!a)return '';
    const label=kind==='word'?'뜻을 보여주는 그림':(kind==='passage'?'지문':'문장')+' 속 ‘'+a.term+'’ 그림';
    return '<figure class="ks-art ks-art-thumb" data-art-key="'+safe(a.key)+'"><div role="img" aria-label="'+safe(label)+'">'+a.svg+'</div></figure>';
  }
  function studyArt(text,meaning,kind,context,hint,pool=artPool){
    if(!text)return '';
    const a=artPick(text,meaning,kind,pool,'');
    if(!a)return '';
    const caption=kind==='word'?'뜻을 보여주는 그림':(kind==='passage'?'지문':'문장')+' 속 ‘'+a.term+'’';
    return '<figure class="ks-art ks-art-'+kind+'" data-art-key="'+safe(a.key)+'"><div role="img" aria-label="'+safe(kind==='word'?'뜻을 보여주는 그림':caption+' 그림')+'">'+a.svg+'</div><figcaption>'+safe(caption)+'</figcaption></figure>';
  }
  const id = 'kotoba-studio';
  const standalone = !!document.getElementById('studio-standalone');
  const safe = x => String(x ?? '').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const href = (route,code=lang) => '#studio'+(code!=='ja'?'/'+code:'')+(route?'/'+route:'');
  const sync=()=>globalThis.KotobaStudioSync;
  let synced=false, showRuby=true, showPinyin=true;
  const ungradedName='난이도 미지정';
  const levelName=l=>l==='ungraded'?ungradedName:wordTrack==='toeic'&&globalThis.PolyglotBook?'TOEIC '+PolyglotBook.label('en',l):l;
  const tracks=()=>L.tracks;
  const wordTracks=()=>({...(lang==='en'?{toeic:'토익 단어'}:{}),...L.tracks,dictionary:L.dictionary});
  /* TOEIC words go by target score (A1 = TOEIC 300 …), the others by CEFR level. */
  const wordLevelsNow=()=>wordTrack==='toeic'?(globalThis.PolyglotBook?.levels('en')||L.wordLevels):L.wordLevels;
  const drafts = new Map();
  const viewAnswers = new Set();
  const shownLines = new Set();
  function withRuby(value){
    const text=String(value??'');
    if(lang!=='ja'||!showRuby)return safe(text);
    const annotated=globalThis.KotobaAnnotations||{};
    if(!Object.hasOwn(annotated,text))return typeof furigana==='function'?furigana(text):safe(text);
    const spans=annotated[text];
    let at=0,out='';
    for(const [start,len,reading] of spans){
      out+=safe(text.slice(at,start))+'<ruby lang="ja">'+safe(text.slice(start,start+len))+'<rt>'+safe(reading)+'</rt></ruby>';
      at=start+len;
    }
    return out+safe(text.slice(at));
  }
  /* A target-language line: Japanese gets ruby, Chinese an optional pinyin line, others plain text. */
  function line(text,pron,tag='p',cls=''){
    const c=cls?' class="'+cls+'"':'';
    return '<'+tag+' lang="'+L.attr+'"'+c+'>'+withRuby(text)+'</'+tag+'>'+(lang==='zh'&&showPinyin&&pron?'<p class="ks-pron">'+safe(pron)+'</p>':'');
  }
  function wordMarkup(w){
    if(lang!=='ja'||!showRuby)return safe(w.ja);
    if(w.level==='ungraded'){
      const toHira=x=>x.replace(/[ァ-ヶ]/g,k=>String.fromCharCode(k.charCodeAt(0)-96));
      const runs=[...w.ja.matchAll(/[\p{Script=Han}々]+/gu)];
      const reQuote=x=>x.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');
      let at=0, pattern='';
      for(const run of runs){pattern+=reQuote(toHira(w.ja.slice(at,run.index)))+'([ぁ-ゖー]+?)';at=run.index+run[0].length;}
      pattern+=reQuote(toHira(w.ja.slice(at)));
      const reading=runs.length&&toHira(w.reading).match(new RegExp('^'+pattern+'$'));
      if(reading){
        let i=0,out='';
        for(const [n,run] of runs.entries()){
          out+=safe(w.ja.slice(i,run.index))+'<ruby lang="ja">'+safe(run[0])+'<rt>'+safe(reading[n+1])+'</rt></ruby>';
          i=run.index+run[0].length;
        }
        return out+safe(w.ja.slice(i));
      }
      return safe(w.ja);
    }
    if(/^[\p{Script=Han}々]+$/u.test(w.ja)&&/^[ぁ-ゖァ-ヺー]+$/u.test(w.reading))
      return '<ruby lang="ja">'+safe(w.ja)+'<rt>'+safe(w.reading)+'</rt></ruby>';
    return withRuby(w.ja);
  }
  function readingLine(w){
    if(lang==='ko'&&w.pron&&w.pron!==w.ja)return '['+w.pron+'] · '+w.reading;
    return w.reading;
  }
  function bootstrapSync(){
    if(standalone||synced||!sync())return;
    synced=true;
    for(const [key,v] of Object.entries(sync().get()||{})){
      if(key==='pref:ruby'){showRuby=v!==false;continue;}
      if(key==='pref:pinyin'){showPinyin=v!==false;continue;}
      const i=key.indexOf(':');if(i<1)continue;
      const k=key.slice(0,i), item=key.slice(i+1);
      if(['done','known','favorites'].includes(k)&&item&&!['__proto__','prototype','constructor'].includes(item))saved[k][item]=v;
    }
  }
  const account = globalThis.KotobaStudioOwner;
  const storage = standalone ? 'kotoba-practice-preview-v1' : account != null && String(account).length ? 'kotoba-practice-studio-v1:'+encodeURIComponent(String(account)) : null;
  const wordKey = w=>lang==='ja'?w.ja+'|'+w.reading:lang+':'+w.id;
  function load_(){try {return Object.assign({done:{},known:{},favorites:{}},JSON.parse((storage&&localStorage.getItem(storage))||'{}'));}catch{return {done:{},known:{},favorites:{}};}}
  let saved = load_();
  function write(group,key){try{
    if(!standalone&&sync()){sync().write(group+':'+key,saved[group][key]);return;}
    if(storage)localStorage.setItem(storage,JSON.stringify(saved));
  }catch{}}
  /* A word saved here goes into the review notes like any other word of the site, and one saved elsewhere shows as saved here. */
  const notes=()=>!standalone&&typeof state!=='undefined'&&typeof viewer!=='undefined'&&viewer?state.cards:null;
  const isSaved=w=>!!saved.favorites[encodeURIComponent(wordKey(w))]||!!notes()?.[wordKeyOf(w.ja,lang)];
  function toNotes(w){const c=notes(),k=c&&wordKeyOf(w.ja,lang);if(!c||c[k])return;c[k]={type:'word',front:w.ja,reading:w.reading||'',back:w.ko,stage:0,due:todayKey(),...(lang!=='ja'?{lang}:{})};persist();showSaved(k);}
  function saveWord(key){
    const w=wordByKey(key),c=notes(),k=c&&w&&wordKeyOf(w.ja,lang),on=!(w?isSaved(w):saved.favorites[key]),old=k&&c[k];
    const put=v=>{if(v)saved.favorites[key]=true;else delete saved.favorites[key];write('favorites',key);};
    put(on);if(!k)return;
    if(on){toNotes(w);toast('복습 노트에 저장했습니다.');return;}
    if(old){delete c[k];persist();showSaved(k);}
    toast('복습 노트에서 뺐습니다.',()=>{if(old)c[k]=old;put(true);persist();showSaved(k);render();});
  }
  let mode='all', level='all', track='all', wordMode='today', term='', limit=40, wordTrack='all',wordLevel='',dialogLevel='all', role='', active=-1;
  let vocabQuiz=null, lessonLimit=24, lessonTerm='', courseSub='';
  let sessionToken=0, answers={}, current='', revealed = new Set(), showTranslations=false;
  let lessons=jaLessons, words=NO_WORDS;
  function wordByKey(key){
    const c=cache[lang]||(cache[lang]={});
    if(!c.byKey||c.byKeyFor!==words){c.byKey=new Map(words.map(w=>[encodeURIComponent(wordKey(w)),w]));c.byKeyFor=words;}
    return c.byKey.get(key);
  }
  function setLang(code){
    if(code===lang)return;
    lang=code;L=LANGS[code];
    mode='all';level='all';track='all';wordMode='today';term='';limit=40;wordTrack='all';wordLevel='';dialogLevel='all';
    vocabQuiz=null;lessonLimit=24;lessonTerm='';revealed=new Set();
  }
  const dateNo=()=>Math.floor((Date.now()+9*60*60*1000)/86400000);
  function dayScroll(list, len){
    if(!list.length) return [];
    const step = Math.min(len,list.length);
    /* The lists are in dictionary order: a stride without a common factor mixes them, and every word still comes once
       before any comes again. */
    const n=list.length,gcd=(a,b)=>b?gcd(b,a%b):a;let stride=Math.max(1,Math.round(n*.381966));while(gcd(stride,n)>1)stride++;
    return Array.from({length:step},(_,i)=>list[(((dateNo()*step+i)%n)*stride)%n]);
  }
  /* The word level nearest to where the learner is: the textbook in use, else the highest level open to them. */
  function myWordLevel(){
    const W=L.wordLevels,B=globalThis.PolyglotBook;if(standalone||!B||!globalThis.PolyglotLock||typeof state==='undefined'||!viewer)return 'all';
    const all=B.levels(lang),rec=all.indexOf(state.place?.[lang]?.l),i=Math.max(0,all.indexOf(state.bookLast?.[lang]?.l)>=0?all.indexOf(state.bookLast[lang].l):viewer.role==='member'?Math.min(PolyglotLock.open(lang),rec>=0?rec:9):Math.max(0,rec));
    return lang==='ko'?W[Math.floor(i/2)]:W[Math.min(i,W.length-1)];
  }
  const levelScene={jlpt:'jlpt',topik:'jlpt',cefr:'jlpt',hsk:'jlpt',travel:'station',daily:'home',business:'office',career:'factory'};
  function scene(l) {
    if (l.scene) return l.scene;
    const t=l.title.toLowerCase();
    const groups=[['station',/환승|역에서|기차|전철|철도|지하철|승차|버스|시간표|고속철|교통 카드|교통카드/],['airport',/공항|수하물|항공|입국/],['hotel',/호텔|체크인|숙박|객실/],['restaurant',/식당|카페|식사|메뉴|알레르기|주문|빵 가게|베이커리|식재료|분식|국숫집|면 요리/],['shopping',/쇼핑|편의점|계산|반품|교환|장보기|장바구니|시장/],['phone',/전화|통화|음성 안내/],['shipping',/출하|선적|선박|포장|인보이스|견적|납기|물류|통관|배송/],['factory',/공장|품질|검사|제조|생산|불량/],['clinic',/병원|약국|진료|의료|환자|건강 검진|증상/],['code',/소프트웨어|개발|로그|장애|보안|배포|서버|버그|시스템/],['email',/메일|회신|답장|사진을 보내/],['meeting',/회의|면접|발표/],['support',/고객|상담|접수|불만/]];
    return groups.find(([,r])=>r.test(t))?.[0] || levelScene[l.track] || 'home';
  }
  function sceneMarkup(code,key){const own=globalThis.PolyglotScene?.byKey?.(key);return '<div class="ks-scene" aria-hidden="true">'+(own||art(code))+'</div>';}
  const uiKey=part=>'ui:'+lang+':'+part, lessonKey=l=>'studio:'+lang+':'+l.id;
  function tag(x){return '<span class="ks-pill">'+safe(x)+'</span>';}
  function featureHeading(label,title,desc,extra=''){return '<header class="ks-header"><p class="ks-kicker">'+safe(label)+'</p><h1>'+safe(title)+'</h1><p>'+safe(desc)+'</p>'+extra+'</header>';}
  function filters(items,selected,kind,allLabel){
    return '<div class="ks-filters" aria-label="'+(kind.toLowerCase().includes('level')?'난이도':'주제')+'">'+[...(allLabel?[['all',allLabel]]:[]),...items].map(([k,v])=>'<button type="button" data-ks-action="'+kind+'" data-value="'+safe(k)+'" aria-pressed="'+(selected===k)+'">'+safe(v)+'</button>').join('')+'</div>';
  }
  /* Finer choices as small menus in one row: [items, selected, kind, all, name]. */
  function picks(list){
    return '<div class="ks-picks">'+list.map(([items,selected,kind,allLabel,name])=>'<label><span>'+name+'</span><select data-ks-pick="'+kind+'">'+[['all',allLabel],...items].map(([k,v])=>'<option value="'+safe(k)+'"'+(selected===k?' selected':'')+'>'+safe(v)+'</option>').join('')+'</select></label>').join('')+'</div>';
  }
  function langTabs(route){
    const keep=/^(courses|dialogues|reading|words)$/.test(route.split('/')[0])?route.split('/')[0]:'';
    return '<nav class="ks-langs" aria-label="학습 언어">'+langOrder.map(c=>'<a href="'+href(keep,c)+'" '+(c===lang?'aria-current="true"':'')+'>'+LANGS[c].name+'</a>').join('')+'</nav>';
  }
  function nav(route){
    const toggle=lang==='ja'?'<label class="ks-ruby"><input id="ks-ruby" type="checkbox" '+(showRuby?'checked':'')+'> '+L.toggle+'</label>':lang==='zh'?'<label class="ks-ruby"><input id="ks-pinyin" type="checkbox" '+(showPinyin?'checked':'')+'> '+L.toggle+'</label>':'';
    return langTabs(route)+'<div class="ks-nav-area">'+toggle+'<nav class="ks-tabs" aria-label="'+L.name+' 레슨 메뉴">'+[['',L.name+' 홈'],['courses','장면 레슨'],['dialogues','대화 재생'],['reading','긴 지문'],['words','매일 단어장']].map(([d,caption])=>'<a href="'+(d?href(d):'#'+lang)+'" '+((route===d||d==='courses'&&route.startsWith('lesson/'))?'aria-current="page"':'')+'>'+caption+'</a>').join('')+'</nav></div>';
  }
  function wordOfDay(){
    if(lang!=='ja'&&!(packs[lang]?.words&&packs[lang]?.lessons))return '';   // the word file is large: only show it once the word page loaded it
    const w=dayScroll(words.filter(w=>w.level!=='ungraded'&&w.track==='dictionary'||lang==='ja'&&w.level!=='ungraded'),10)[0]; if(!w)return '';
    return '<a class="ks-today" href="'+href('words')+'"><div><span>오늘의 한 단어</span><strong lang="'+L.attr+'">'+wordMarkup(w)+'</strong><small>'+safe(readingLine(w))+' · '+safe(w.ko)+'</small></div>'+artThumb(w.ja,w.ko,'word')+'</a>';
  }
  function home(){
    const total=lessons.reduce((a,x)=>a+(x.questions||[]).length,0);
    const reading=lessons.filter(x=>x.reading?.length).length;
    const dialogue=lessons.filter(x=>x.dialogue?.length).length;
    const count=lang==='ja'?words.length:(packs[lang]?.wordCount||words.length);
    return '<section class="ks-hero"><div>'+featureHeading(L.name+' · 장면 레슨',L.hero[0],L.hero[1])+
    '<div class="ks-row"><a class="ks-primary" href="'+href('courses')+'">맞춤 코스 찾기 →</a><a class="ks-button" href="'+href('dialogues')+'">대화 시작</a></div></div>'+sceneMarkup(lang==='ja'?'station':'airport',uiKey('studio-hero'))+'</section>'+
    '<div class="ks-metrics" aria-label="학습 자료 수">'+[['레슨',lessons.length],['문제',total],['대화',dialogue],['긴 지문',reading],['단어',count]].map(([n,c])=>'<div><strong>'+c.toLocaleString('ko-KR')+'</strong><span>'+n+'</span></div>').join('')+'</div>'+
    '<section class="ks-grid ks-categories" aria-label="학습 주제">'+Object.entries(tracks()).map(([k,v])=>'<a class="ks-card" href="'+href('courses/'+k)+'">'+sceneMarkup({jlpt:'jlpt',topik:'jlpt',cefr:'jlpt',hsk:'jlpt',travel:'airport',daily:'home',business:'meeting',career:'shipping'}[k],uiKey('track:'+k))+'<div><h2>'+v+'</h2><p>'+safe(L.trackDesc[k]||'')+'</p></div></a>').join('')+wordOfDay()+'</section>';
  }
  function lessonCard(l,destination=''){
    return '<a class="ks-card ks-lesson-card" href="'+href('lesson/'+encodeURIComponent(l.id)+(destination?'/'+destination:''))+'">'+sceneMarkup(scene(l),lessonKey(l))+'<div><div class="ks-tags">'+tag(l.level)+tag(tracks()[l.track]||l.track)+(saved.done[l.id]?tag('완료'):'')+'</div><h2>'+safe(l.title)+'</h2><p>'+safe(l.description)+'</p><small>'+[l.dialogue?.length?'대화':null,l.reading?.length?'긴 지문':null,l.questions?.length?l.questions.length+'문제':null].filter(Boolean).map(x=>'<span>'+x+'</span>').join(' · ')+'</small></div></a>';
  }
  function coursePage(sub){
    const tr=tracks()[sub]?sub:track;
    const shown=lessons.filter(l=>(!lessonTerm||(l.title+' '+l.description).toLowerCase().includes(lessonTerm))&&(tr==='all'||l.track===tr)&&(level==='all'||l.level===level)&&(mode==='all'||(mode==='reading'?l.reading?.length:l.dialogue?.length)));
    return featureHeading('상황별 코스','장면 레슨','주제와 난이도를 조합해서 나에게 맞는 레슨을 찾으세요.')+
      picks([[Object.entries(tracks()),tr,'track','전체 주제','주제'],[L.levels.map(v=>[v,v]),level,'level','전체 단계','단계'],[[['reading','긴 지문'],['dialogue','대화']],mode,'mode','모든 형식','형식']])+
      '<label class="ks-search">레슨 검색<input type="search" id="ks-lesson-search" placeholder="'+safe(L.search)+'" value="'+safe(lessonTerm)+'"></label><div id="ks-lesson-results">'+lessonResults(shown)+'</div>';
  }
  function lessonResults(shown,destination=''){
    return '<p class="ks-count">'+shown.length+'개 '+(destination==='reading'?'지문':destination==='dialogue'?'대화':'레슨')+'</p><div class="ks-grid">'+(shown.slice(0,lessonLimit).map(l=>lessonCard(l,destination)).join('')||'<p>조건에 맞는 자료가 없어요. 다른 단계나 주제를 선택해 보세요.</p>')+'</div>'+
      (shown.length>lessonLimit?'<button type="button" class="ks-button ks-more" data-ks-action="moreLessons">24개 더 보기</button>':'');
  }
  function practiceList(kind){
    const reading=kind==='reading';
    const filtered=lessons.filter(l=>(dialogLevel==='all'||l.level===dialogLevel)&&(reading?l.reading?.length:l.dialogue?.length));
    return featureHeading(reading?'천천히 읽기':'상황 속 역할극',reading?'긴 지문':'대화 재생',reading?L.readDesc:'전체 대화를 듣거나 한 역할을 맡아 직접 말해 보세요.')+
      filters(L.levels.map(v=>[v,v]),dialogLevel,'dialogLevel','전체 단계')+
      lessonResults(filtered,reading?'reading':'dialogue');
  }
  const speakCap=typeof window.speechSynthesis!=='undefined' && typeof SpeechSynthesisUtterance!=='undefined';
  function stop(){sessionToken++;active=-1;if(speakCap)window.speechSynthesis.cancel();if(document.getElementById(id))highlight();}
  function highlight(){
    const box=document.getElementById(id); if(!box)return;
    box.querySelectorAll('[data-dialog-line]').forEach((el,i)=>{el.classList.toggle('ks-speaking',i===active);if(i===active)el.setAttribute('aria-current','true');else el.removeAttribute('aria-current');});
  }
  function say(str,rate=speechRate(),who=""){
    return new Promise(ok=>{
      if(!speakCap||!str)return ok(false);
      const u=new SpeechSynthesisUtterance(str);
      u.lang=L.voice;u.rate=rate;
      const voice=PolyglotVoice.pick(L.voice.slice(0,2),who);
      if(voice)u.voice=voice;
      let timeout; const end=done=>{clearTimeout(timeout);ok(done);};
      u.onend=()=>end(true);u.onerror=()=>end(false);
      timeout=setTimeout(()=>end(false),Math.max(12000,str.length*230));
      try{speechSynthesis.speak(u);}catch{end(false);}
    });
  }
  function status(str){const el=document.querySelector('#ks-play-status');if(el)el.textContent=str;}
  const sleep=t=>new Promise(r=>setTimeout(r,t));
  async function play(l,start=0,one=false){
    stop();
    const token=sessionToken;
    const rate=speechRate();
    const rows=l.dialogue||[],who=PolyglotVoice.roles(rows.map(r=>({s:r.speaker})));
    for(let i=start;i<Math.min(rows.length,one?start+1:rows.length);i++){
      if(token!==sessionToken)return;
      const r=rows[i];active=i;highlight();
      if(!one&&role===r.speaker){
        status(r.speaker+' 차례예요. 문장을 직접 말해 보세요.');
        await sleep(Math.max(3200,Math.min(7500,r.ja.length*(lang==='ja'||lang==='zh'?190:75))));
      }else{
        status(r.speaker+' 대사 재생 중');
        const ok=await say(r.ja,rate,who.get(r.speaker));
        if(token!==sessionToken)return;
        if(!ok){status(L.name+' 음성을 재생할 수 없어요. 기기의 '+L.name+' 음성 설정을 확인해 주세요.');active=-1;highlight();return;}
        if(!one) await sleep(320);
      }
    }
    if(token===sessionToken){active=-1;highlight();status(one?'한 줄 재생 완료':'대화 재생 완료');}
  }
  function readSection(l){
    if(!l.reading?.length)return '';
    return '<section class="ks-panel" id="ks-reading"><h2>긴 지문 읽기</h2><p class="ks-muted">'+safe(L.readHint)+'</p>'+
    l.reading.map((p,i)=>'<div class="ks-paragraph">'+line(p.ja,p.pron)+'<details><summary>'+String(i+1)+'문단 '+L.gloss+'</summary><p'+(lang==='ko'?' lang="en"':'')+'>'+safe(p.ko)+'</p></details>'+studyArt(p.ja,p.ko,'passage',{id:l.id,title:l.title},p.scene||scene(l))+'</div>').join('')+'</section>';
  }
  const idxKey=(l,i)=>l.id+':'+i;
  function dialogueSection(l){
    if(!l.dialogue?.length)return '';
    const roles=[...new Set(l.dialogue.map(x=>x.speaker))];
    return '<section class="ks-panel" id="ks-dialogue"><h2>역할별 대화</h2><p class="ks-muted">역할을 맡으면 내 차례는 음성 대신 잠시 멈춰요. 각 줄만 들을 수도 있어요.</p>'+
      '<div class="ks-row ks-controls"><button class="ks-primary" type="button" data-ks-action="play">▶ 대화 재생</button><button class="ks-button" type="button" data-ks-action="stop">정지</button>'+
      '<label>내 역할 <select id="ks-role"><option value="">전체 듣기</option>'+roles.map(x=>'<option '+(role===x?'selected':'')+' value="'+safe(x)+'">'+safe(x)+'</option>').join('')+'</select></label>'+
      ''+speedControl(true)+''+
      '<label><input id="ks-translate" type="checkbox" '+(showTranslations?'checked':'')+'> '+L.trans+' 보기</label></div>'+
      '<p id="ks-play-status" class="ks-muted" role="status">'+(!speakCap?'이 브라우저는 음성 재생을 지원하지 않아요.':'재생을 누르면 첫 대사부터 들을 수 있어요.')+'</p>'+
      '<ol class="ks-dialogue">'+l.dialogue.map((x,i)=>{
        const hidden=role===x.speaker&&!shownLines.has(idxKey(l,i));
        return '<li data-dialog-line><div><b>'+safe(x.speaker)+'</b>'+(hidden?'<p>내 역할 · 먼저 말해 보세요.</p>':line(x.ja,x.pron))+'<p class="ks-translation" '+(lang==='ko'?'lang="en" ':'')+(showTranslations&&!hidden?'':'hidden')+'>'+safe(x.ko)+'</p>'+(!hidden?studyArt(x.ja,x.ko,'sentence',{id:l.id,title:l.title},x.scene||scene(l)):'')+'</div><button type="button" class="ks-button" data-ks-action="'+(hidden?'revealLine':'line')+'" data-value="'+i+'" aria-label="'+(i+1)+'번째 대사 '+(hidden?'보기">모범 대사 보기':'듣기">▷ 듣기')+'</button></li>';
      }).join('')+'</ol></section>';
  }
  function quizSection(l){
    if(!l.questions?.length)return '';
    return '<section class="ks-panel" id="ks-questions"><h2>이해 확인</h2><p class="ks-muted">정답과 해설을 확인해 보세요. 모든 문제를 맞히면 완료로 기록됩니다.</p>'+
    l.questions.map((q,i)=>{
      const answer=answers[l.id]?.[i];
      const chosen=Number.isInteger(answer);
      const readingTest=lang!=='ja'||q.testsReading||/독음|음독|훈독|읽는 법|읽는 방법|読み方/.test(q.prompt);
      const cue=q.source==='reading'?'[독해] ':q.source==='dialogue'?'[대화] ':'';
      return '<fieldset class="ks-quiz"><legend>'+String(i+1)+'. '+(readingTest?safe(cue+q.prompt):safe(cue)+withRuby(q.prompt))+'</legend><div class="ks-choices">'+
      q.choices.map((c,j)=>'<button type="button" aria-pressed="'+(chosen&&answer===j)+'" class="'+(chosen&&j===q.answer?'ks-right':chosen&&answer===j?'ks-wrong':'')+'" data-ks-action="answer" data-value="'+i+':'+j+'">'+(readingTest?safe(c):withRuby(c))+'</button>').join('')+
      '</div><p class="ks-feedback" aria-live="polite">'+(chosen?(answer===q.answer?'정답이에요. ':'다시 도전해 보세요. ')+(globalThis.PolyglotWhy&&answer!==q.answer?quizWhy('',q.prompt,q.choices,q.answer,q.explanation,answer,'s/'+lang):safe(q.explanation)):'')+'</p>'+(chosen?globalThis.PolyglotReport?.button({q:q.prompt,options:q.choices,answer:q.answer,explain:q.explanation},answer)||'':'')+'</fieldset>';
    }).join('')+'<p id="ks-quiz-finished" role="status">'+(saved.done[l.id]?'✓ 학습 완료':'')+'</p></section>';
  }
  function writingSection(l){
    const w=l.writing;
    if(!w)return '';
    const open=viewAnswers.has(l.id);
    return '<section class="ks-panel ks-writing" aria-label="직접 써 보기"><h2>'+safe(w.title||'직접 써 보기')+'</h2>'+
     '<div class="ks-writing-source">'+(lang==='ja'?withRuby(w.source):safe(w.source))+'</div><p>'+safe(w.prompt)+'</p>'+
     '<label for="ks-writing-draft">내 '+L.name+' 답안</label><textarea id="ks-writing-draft" rows="5" maxlength="4000" lang="'+L.attr+'">'+safe(drafts.get(l.id)||'')+'</textarea>'+
     '<p class="ks-muted">답안은 전송하지 않으며, 이 페이지를 새로 열면 지워집니다.</p>'+
     '<button class="ks-button" type="button" data-ks-action="showModel" aria-expanded="'+open+'">'+(open?'모범 답안 닫기':'작성 후 모범 답안 보기')+'</button>'+
     (open?'<div class="ks-writing-model"><h3>모범 답안</h3>'+line(w.model,'')+studyArt(w.model,w.translation,'passage',{id:l.id,title:l.title},w.scene||scene(l))+'<p'+(lang==='ko'?' lang="en"':'')+'>'+safe(w.translation)+'</p>'+
       '<h3>스스로 점검하기</h3><ul>'+(w.checks||[]).map(x=>'<li>'+safe(x)+'</li>').join('')+'</ul></div>':'')+'</section>';
  }
  function lessonPage(l,first){
    const points=(l.points||[]).map(x=>'<li><div class="ks-art-head"><div>'+line(x.ja,'','p','ks-word-ja')+'<p>'+safe(x.reading)+' · <span'+(lang==='ko'?' lang="en"':'')+'>'+safe(x.ko)+'</span></p></div>'+artThumb(x.ja,x.ko,'word')+'</div><p class="ks-muted">'+safe(x.note)+'</p></li>').join('');
    const reading=readSection(l), dialog=dialogueSection(l);
    return '<section class="ks-hero ks-lesson-head"><div>'+featureHeading(L.name+' · '+(tracks()[l.track]||l.track)+' · '+l.level,l.title,l.description,'<div class="ks-tags">'+tag(l.level)+tag(tracks()[l.track]||l.track)+(saved.done[l.id]?tag('완료'):'')+'</div>')+'</div>'+sceneMarkup(scene(l),lessonKey(l))+'</section>'+
    (first==='reading'?reading+dialog:dialog+reading)+
    (points?'<section class="ks-panel"><h2>핵심 표현</h2><ul class="ks-point-list">'+points+'</ul></section>':'')+quizSection(l)+writingSection(l);
  }
  function wordCard(w){
    const key=encodeURIComponent(wordKey(w));
    const opened=revealed.has(key);
    const fav=isSaved(w), known=!!saved.known[key];
    const meaningLang=lang==='ko'?' lang="en"':'';
    const round=(act,on,icon,name)=>'<button type="button" class="round'+(on?' saved':'')+'" data-ks-action="'+act+'" data-value="'+key+'"'+(act==='fav'?' aria-pressed="'+fav+'"':'')+' aria-label="'+name+'" title="'+name+'">'+ic(icon,16)+'</button>';
    return '<article class="ks-word"><div class="ks-word-row"><div class="grow"><h3 lang="'+L.attr+'">'+wordMarkup(w)+'</h3><p class="ks-reading"'+(lang==='ja'?' lang="ja"':'')+'>'+safe(readingLine(w))+'</p></div>'+artThumb(w.ja,w.ko,'word')+round('speak-word',false,'volume','듣기')+round('fav',fav,fav?'bookmarked':'bookmark',fav?'저장 취소':'저장')+'</div>'+
    (opened?'<div class="ks-word-answer"><p'+meaningLang+'><b>'+safe(w.ko)+'</b></p>'+(w.definitionKo?'<p>'+safe(w.definitionKo)+'</p>':'')+(w.exampleJa?'<div class="ks-art-head"><div>'+line(w.exampleJa,'')+'</div>'+artThumb(w.exampleJa,w.exampleKo,'sentence')+'</div>'+(w.exampleKo?'<p>'+safe(w.exampleKo)+'</p>':''):'')+(w.source==='krdict'&&/^\d+$/.test(w.sourceId)?'<a class="ks-word-source" target="_blank" rel="noopener" href="https://krdict.korean.go.kr/kor/dicSearch/SearchView?ParaWordNo='+safe(w.sourceId)+'">국립국어원 원문</a>':'')+
    '<div class="ks-row"><button type="button" class="ks-button" data-ks-action="reveal" data-value="'+key+'" aria-expanded="true">가리기</button><button type="button" class="ks-button" data-ks-action="known" data-value="'+key+'" aria-pressed="'+known+'">'+(known?'복습 완료':'외웠어요')+'</button></div></div>'
    :'<button type="button" class="ks-reveal" data-ks-action="reveal" data-value="'+key+'" aria-expanded="false">뜻 보기</button>')+'</article>';
  }
  function wordPool(){return words.filter(w=>(wordTrack==='all'?!w.dup:w.track===wordTrack)&&(wordLevel==='all'||w.level===wordLevel)&&(!term||[w.ja,w.reading,w.ko].some(x=>String(x||'').toLowerCase().includes(term))));}
  function pickQuiz(index=0){
    const pool=wordPool();
    const full=wordMode==='bank';
    const deck=full?pool:dayScroll(wordLevel==='all'?pool.filter(w=>w.level!=='ungraded'||wordTrack==='dictionary'):pool,10);
    if(!deck.length){vocabQuiz=null;return;}
    const w=deck[index%deck.length];
    const same=(x=>x.ja===w.ja||x.ko===w.ko||x.ko.split(/[,·/;]/).some(t=>t.trim()&&w.ko.split(/[,·/;]/).map(y=>y.trim()).includes(t.trim())));
    const related=words.filter(x=>x.track===w.track&&x.level===w.level&&!same(x));
    const offset=(dateNo()+index*7)%Math.max(1,related.length);
    const choices=[w.ko];
    for(const it of [...related.slice(offset),...related.slice(0,offset),...words.filter(x=>!same(x))]){
      if(!choices.includes(it.ko)&&!choices.some(c=>c.includes(it.ko)||it.ko.includes(c)))choices.push(it.ko);
      if(choices.length>=4)break;
    }
    const correct=(dateNo()+index*13)%choices.length;
    choices.splice(correct,0,choices.shift());
    vocabQuiz={deck,w,index,choices,correct,picked:-1};
  }
  /* A wrong choice is the meaning of another word: name it. */
  function pickedWord(w,c,picked,correct){
    if(picked<0||picked===correct||!globalThis.PolyglotWhy)return '';
    const y=words.find(x=>x.ko===c);return y?PolyglotWhy.note(c,picked,'이 뜻의 단어',y.ja,' lang="'+L.attr+'" translate="no"'):'';
  }
  function wordQuiz(){
    if(!vocabQuiz)pickQuiz();
    if(!vocabQuiz)return '<p>조건에 맞는 단어가 없어요.</p>';
    const {deck,w,index,choices,correct,picked}=vocabQuiz;
    if(vocabQuiz.end){
      const miss=vocabQuiz.miss||[],right=vocabQuiz.right||0;
      return '<section class="ks-panel ks-vocab-quiz ks-quiz-end"><h2>'+deck.length+'개 중 '+right+'개를 맞혔습니다</h2>'+
        (miss.length?'<p class="ks-muted">'+(notes()?'틀린 단어는 복습 노트에 담았습니다.':'틀린 단어')+'</p><ul>'+miss.map(x=>'<li><b lang="'+L.attr+'">'+wordMarkup(x)+'</b><span'+(lang==='ko'?' lang="en"':'')+'>'+safe(x.ko)+'</span></li>').join('')+'</ul>':'<p class="ks-muted">모두 맞혔습니다.</p>')+
        '<div class="ks-row"><button type="button" class="btn" data-ks-action="vocNext">다시 풀기</button>'+(miss.length&&notes()?'<a class="btn primary" href="#review">복습 노트 열기</a>':'<button type="button" class="btn primary" data-ks-action="wordMode" data-value="today">단어로 돌아가기</button>')+'</div></section>';
    }
    const meaningLang=lang==='ko'?' lang="en"':'';
    return '<section class="ks-panel ks-vocab-quiz"><h2>'+(wordMode==='bank'?'단어 문제은행':'오늘의 단어 퀴즈')+'</h2><p class="ks-muted">'+(index+1).toLocaleString('ko-KR')+' / '+deck.length.toLocaleString('ko-KR')+' · 단어장에 등록된 뜻을 고르세요.</p>'+
      '<div class="ks-quiz-visual">'+(picked>=0?studyArt(w.ja,w.ko,'word',{scene:w.scene,category:w.category,definition:w.definitionKo},w.scene):sceneMarkup('vocabulary',uiKey('quiz')))+'<div><h3 lang="'+L.attr+'">'+wordMarkup(w)+'</h3><p>'+safe(readingLine(w))+'</p></div></div>'+
      '<div class="ks-choices">'+choices.map((c,i)=>'<button type="button"'+meaningLang+' class="'+(picked>=0&&i===correct?'ks-right':picked===i?'ks-wrong':'')+'" data-ks-action="vocAnswer" data-value="'+i+'">'+safe(c)+'</button>').join('')+'</div>'+
      '<p class="ks-feedback" role="status">'+(picked<0?'':(picked===correct?'정답이에요. ':'정답은 '+safe(w.ko)+'입니다. ')+(w.exampleJa?safe(w.exampleJa)+(w.exampleKo?' · '+safe(w.exampleKo):''):''))+'</p>'+pickedWord(w,choices[picked],picked,correct)+
      (picked>=0?'<button type="button" class="ks-button" data-ks-action="vocNext">'+(index+1<deck.length?'다음 단어 →':'결과 보기 →')+'</button>':'')+'</section>';
  }
  /* The words the word book shows now: today's ten, saved, due for review or all that match the filters. */
  function wordSubset(){
    const filter=wordPool();
    const due=w=>{const k=saved.known[encodeURIComponent(wordKey(w))];return k&&k.due<=dateNo();};
    const studyPool=wordLevel==='all'?filter.filter(w=>w.level!=='ungraded'||wordTrack==='dictionary'):filter;
    return wordMode==='saved'?filter.filter(isSaved):wordMode==='review'?filter.filter(due):(wordMode==='today'||wordMode==='quiz')?dayScroll(studyPool,10):filter;
  }
  function wordResults(){
    if(wordMode==='quiz'||wordMode==='bank')return wordQuiz();
    const subset=wordSubset();
    // word pictures claim theirs first, so an opened example sentence never takes a later card's picture
    for(const w of subset.slice(0,limit))claimArt(w.ja,w.ko,'word');
    const shown=subset.slice(0,limit),open=shown.length>0&&shown.every(w=>revealed.has(encodeURIComponent(wordKey(w)))),none=!term&&wordTrack==='all'&&wordLevel==='all'&&{saved:'저장한 단어가 없습니다. 단어 옆의 책갈피를 누르면 여기에 모입니다.',review:'오늘 복습할 단어가 없습니다. 뜻을 보고 ‘외웠어요’를 누른 단어가 날짜에 맞춰 나옵니다.'}[wordMode];
    return '<div class="ks-count-row"><p class="ks-count">'+(wordMode==='today'?'매일 바뀌는 단어 · ':'')+subset.length.toLocaleString('ko-KR')+'개</p>'+(shown.length>1?'<button type="button" class="ks-all" data-ks-action="revealAll" data-value="'+(open?'0':'1')+'">'+(open?'뜻 모두 가리기':'뜻 모두 보기')+'</button>':'')+'</div><div class="ks-grid ks-word-grid">'+
      (shown.map(wordCard).join('')||'<p>'+(none||'조건에 맞는 단어가 없어요. 다른 조건으로 검색해 보세요.')+'</p>')+'</div>'+
      (wordMode==='today'&&shown.length?'<button type="button" class="btn primary ks-to-quiz" data-ks-action="wordMode" data-value="quiz">이 단어로 퀴즈 풀기 '+ic('arrow',16)+'</button>':'')+
      (subset.length>limit?'<button type="button" class="ks-button ks-more" data-ks-action="more">40개 더 보기</button>':'');
  }
  function wordsPage(){
    if(!wordLevel)wordLevel=myWordLevel();
    const ready=need(lang,'words');
    const head='<section class="ks-hero"><div>'+featureHeading('이미지 단어장',L.wordHead,'오늘의 단어로 시작하고, 검색과 저장으로 나만의 복습 목록을 만드세요.')+'</div>'+sceneMarkup(wordTrack==='all'?'vocabulary':{jlpt:'jlpt',topik:'jlpt',cefr:'jlpt',hsk:'jlpt',travel:'station',daily:'home',business:'meeting',career:'shipping',dictionary:'vocabulary',toeic:'office'}[wordTrack],wordTrack==='all'||wordTrack==='dictionary'?uiKey('words-head'):uiKey('track:'+wordTrack))+'</section>';
    if(ready!=='done')return head+loadingPanel(ready);
    return head+
      filters([['today','오늘 10개'],['quiz','오늘의 퀴즈'],['all','전체 단어'],['saved','저장한 단어'],['review','오늘 복습'],['bank','단어 문제은행']],wordMode,'wordMode')+
      picks([[wordLevelsNow().map(v=>[v,levelName(v)]),wordLevel,'wordLevel','전체 단계','단계'],[Object.entries(wordTracks()),wordTrack,'wordTrack','전체 주제','주제']])+
      (L.levelNote?'<p class="ks-muted ks-level-note">'+safe(L.levelNote)+'</p>':'')+
      '<label class="ks-search">단어 검색<input id="ks-word-search" type="search" placeholder="'+safe(L.wordSearch)+'" value="'+safe(term)+'"></label><div id="ks-word-results">'+wordResults()+'</div><p class="ks-vocab-credit">'+L.credits.map(([u,t])=>'<a href="'+u+'" target="_blank" rel="noopener">'+safe(t)+'</a>').join(' · ')+'</p>';
  }
  function loadingPanel(state){
    return '<section class="ks-panel ks-loading" role="status">'+(state==='error'?'<p>아직 불러오지 못했습니다. 인터넷 연결을 확인해 주세요.</p><button type="button" class="btn" data-do="retry">다시 시도</button>':'<p>'+L.name+' 자료를 불러오는 중이에요…</p>')+'</section>';
  }
  function parse(){
    const path=location.hash.replace(/^#\/?/,'');
    const isStudio=path==='studio'||path.startsWith('studio/');
    let route=isStudio?path.slice(6).replace(/^\//,''):'';
    let code='ja';
    const head=route.split('/')[0];
    if(LANGS[head]&&head!=='ja'){code=head;route=route.slice(head.length).replace(/^\//,'');}
    return {isStudio,code,route};
  }
  function render({focus=false,scroll=false}={}){
    const {isStudio,code,route}=parse();
    const host=standalone?document.getElementById('studio-standalone'):document.querySelector('#main');
    if(!host)return;
    bootstrapSync();
    if(!isStudio&&!standalone){document.getElementById(id)?.remove();host.querySelectorAll('[data-ks-hidden]').forEach(e=>{e.hidden=false; delete e.dataset.ksHidden;});return;}
    setLang(code);
    const ready=need(code,'lessons');
    lessons=lessonsOf(code);
    words=wordsOf(code);
    const [page,sub,first]=route.split('/');
    courseSub=page==='courses'?sub||'':'';
    /* #studio/<lang>/courses/<track>/<level> opens a track already filtered to one level (roadmap cards). */
    if(page==='courses'&&first){let lv=first;try{lv=decodeURIComponent(first);}catch{}if(L.levels.includes(lv))level=lv;}
    let node=document.getElementById(id);
    if(!node){node=document.createElement('section');node.id=id;host.append(node);}
    if(!standalone)[...host.children].filter(x=>x!==node&&!x.hidden).forEach(x=>{x.dataset.ksHidden='1';x.hidden=true;});
    let slug=sub||'';try{slug=decodeURIComponent(slug);}catch{}
    const l=page==='lesson'?lessons.find(x=>x.id===slug):null;
    if(current!==(l?.id||'')){role='';current=l?.id||'';showTranslations=false;}
    artReset();
    const body=ready!=='done'&&page!=='words'?loadingPanel(ready):page==='courses'?coursePage(sub):page==='dialogues'?practiceList('dialogue'):page==='reading'?practiceList('reading'):page==='words'?wordsPage():l?lessonPage(l,first):home();
    const activeElement=document.activeElement;
    const action=activeElement?.dataset?.ksAction, value=activeElement?.dataset?.value;
    node.innerHTML=nav(route)+body;
    node.dataset.lang=code;
    node.classList.toggle('ks-no-ruby',code==='ja'&&!showRuby);
    if(!standalone)document.title=L.name+' '+({courses:'레슨',dialogues:'대화 재생',reading:'긴 지문',words:'단어장',lesson:'레슨'}[page]||'학습')+' · 폴리글롯';
    if(action&&!scroll){[...node.querySelectorAll('[data-ks-action]')].find(x=>x.dataset.ksAction===action&&(x.dataset.value===value||action==='revealAll'))?.focus({preventScroll:true});}
    if(scroll)window.scrollTo(0,0);
    if(focus){const h=node.querySelector('h1');h?.setAttribute('tabindex','-1');h?.focus({preventScroll:true});}
  }
  function route(){stop();lessonLimit=24;requestAnimationFrame(()=>render({focus:true,scroll:true}));}
  document.addEventListener('change',e=>{const s=e.target.closest?.('#'+id+' [data-ks-pick]');if(s)act(s.dataset.ksPick,s.value);});
  document.addEventListener('click',e=>{const b=e.target.closest('#'+id+' [data-ks-action]');if(b)act(b.dataset.ksAction,b.dataset.value,b);});
  function act(a,v,b){
    const lesson=lessons.find(x=>x.id===current);
    if(a==='track'){lessonLimit=24;track=v;if(location.hash!==href('courses'))history.replaceState(null,'',href('courses'));}
    else if(a==='level'){lessonLimit=24;level=v;}
    else if(a==='mode'){lessonLimit=24;mode=v;}
    else if(a==='dialogLevel'){lessonLimit=24;dialogLevel=v;}
    /* Saved words and reviews are shown whatever their level; the day's words follow the learner's level again. */
    else if(a==='wordMode'){if(v==='saved'||v==='review'){wordLevel=wordTrack='all';}else if(wordMode==='saved'||wordMode==='review')wordLevel=myWordLevel();wordMode=v;limit=40;vocabQuiz=null;if(v==='today'||v==='quiz'||v==='bank')term='';}
    else if(a==='wordTrack'){wordTrack=v;if(wordLevel!=='all'&&!wordLevelsNow().includes(wordLevel))wordLevel='all';limit=40;vocabQuiz=null;}
    else if(a==='wordLevel'){wordLevel=v;limit=40;vocabQuiz=null;}
    else if(a==='vocAnswer'&&vocabQuiz){
      if(vocabQuiz.picked>=0)return;const z=vocabQuiz;z.picked=Number(v);
      if(z.picked===z.correct)z.right=(z.right||0)+1;else{(z.miss??=[]).push(z.w);toNotes(z.w);}
    }
    else if(a==='vocNext'&&vocabQuiz){
      const {right,miss,index,deck,end}=vocabQuiz;
      if(end)pickQuiz(0);
      else if(index+1<deck.length){pickQuiz(index+1);Object.assign(vocabQuiz,{right,miss});}
      else{vocabQuiz.end=true;if(!standalone)sync()?.activity();}
    }
    else if(a==='more')limit+=40;
    else if(a==='moreLessons')lessonLimit+=24;
    else if(a==='reveal'){if(revealed.has(v))revealed.delete(v);else revealed.add(v);}
    else if(a==='revealAll'){for(const w of wordSubset().slice(0,limit)){const k=encodeURIComponent(wordKey(w));if(v==='1')revealed.add(k);else revealed.delete(k);}}
    else if(a==='fav')saveWord(v);
    else if(a==='known'){
      const old=saved.known[v], next=Math.min(3,(old?.stage??-1)+1);
      saved.known[v]={stage:next,due:dateNo()+[1,3,7,14][next]};
      write('known',v);
      if(!standalone)sync()?.activity();
    }
    else if(a==='showModel'&&lesson){if(viewAnswers.has(lesson.id))viewAnswers.delete(lesson.id);else viewAnswers.add(lesson.id);}
    else if(a==='speak-word'){const w=wordByKey(v);stop();if(w)say(w.ja);return;}
    else if(a==='revealLine'&&lesson){shownLines.add(idxKey(lesson,Number(v)));}
    else if(a==='stop'){stop();status('재생을 멈췄어요.');return;}
    else if(a==='play'&&lesson){play(lesson);return;}
    else if(a==='line'&&lesson){play(lesson,Number(v),true);return;}
    else if(a==='answer'&&lesson){
      const [i,j]=v.split(':').map(Number);
      const boxed=(answers[lesson.id]??={});boxed[i]=j;
      if(!saved.done[lesson.id]&&lesson.questions.every((q,k)=>boxed[k]===q.answer)){
        saved.done[lesson.id]=new Date().toISOString();write('done',lesson.id);if(!standalone)sync()?.activity();
      }
      const old=document.querySelector('#ks-questions');
      if(old){const node=document.createElement('div');node.innerHTML=quizSection(lesson);old.replaceWith(node.firstElementChild);document.querySelector('#ks-questions [data-value="'+i+':'+j+'"]')?.focus({preventScroll:true});}
      return;
    }
    render();
  }
  document.addEventListener('change',e=>{
    if(e.target.id==='ks-ruby'){
      showRuby=e.target.checked;if(!standalone)sync()?.write('pref:ruby',showRuby);
      document.getElementById(id)?.classList.toggle('ks-no-ruby',!showRuby);
      if(showRuby)render();
      document.querySelector('#ks-ruby')?.focus({preventScroll:true});
    }
    if(e.target.id==='ks-pinyin'){
      showPinyin=e.target.checked;if(!standalone)sync()?.write('pref:pinyin',showPinyin);
      render();document.querySelector('#ks-pinyin')?.focus({preventScroll:true});
    }
    if(e.target.id==='ks-role'){role=e.target.value;shownLines.clear();stop();render();document.querySelector('#ks-role')?.focus({preventScroll:true});status('역할을 바꿨어요. 재생을 눌러 시작하세요.');}
    if(e.target.id==='ks-translate'){showTranslations=e.target.checked;render();document.querySelector('#ks-translate')?.focus({preventScroll:true});}
  });
  document.addEventListener('input',e=>{
    if(e.target.id==='ks-writing-draft'&&current)drafts.set(current,e.target.value);
    if(e.target.id==='ks-lesson-search'){
      lessonTerm=e.target.value.trim().toLowerCase();lessonLimit=24;
      const r=document.getElementById('ks-lesson-results');
      if(r){const n=document.createElement('div');n.innerHTML=coursePage(courseSub);r.innerHTML=n.querySelector('#ks-lesson-results')?.innerHTML||'';}
    }
    if(e.target.id==='ks-word-search'){
      term=e.target.value.trim().toLowerCase();limit=40;vocabQuiz=null;
      /* Not in today's ten, or not at this level: the whole word book is searched. */
      if(term&&(wordMode==='today'||wordMode==='all'&&wordLevel!=='all'&&!wordPool().length)){wordMode='all';wordLevel='all';const s=document.querySelector('[data-ks-pick="wordLevel"]');if(s)s.value='all';}
      const r=document.getElementById('ks-word-results');if(r){artReset();r.innerHTML=wordResults();}
      e.target.closest('#'+id)?.querySelectorAll('[data-ks-action="wordMode"]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.value===wordMode)));
    }
  });
  window.addEventListener('hashchange',()=>{if(standalone)route();else stop();});
  function plain(el){
    if(!el)return '';
    const c=el.cloneNode(true);c.querySelectorAll('rt,rp').forEach(r=>r.remove());return c.textContent.trim();
  }
  function enrichLegacy(){
    const main=document.querySelector('#main');
    if(!main||location.hash.startsWith('#studio'))return;
    const keep=lang;lang='ja';L=LANGS.ja;
    // the page's own pictures so far: a picture already on this page is not drawn again
    const pool={claims:new Map(),shown:new Set([...main.querySelectorAll('.ks-art[data-art-key]')].map(f=>f.dataset.artKey))};
    try{
    for(const [selector,j,k,kind] of [
      ['.word-row','b[lang=ja]','.meaning','word'],
      ['.example-row','.jp','.ko','sentence'],
      ['.sample-box','.sample',null,'passage'],
      ['.review-row:has([data-speak])','.grow b','.grow p','word'],
    ]){
      for(const row of main.querySelectorAll(selector)){
        if(row.dataset.kotobaArt)continue;
        const src=row.querySelector(j),ja=plain(src),ko=k?plain(row.querySelector(k)):'';
        if(!ja)continue;
        row.dataset.kotobaArt='1';
        const block=document.createElement('template');
        if(kind==='word'){
          // key-word rows: a small square right after the word, so rows with and without a picture keep one layout
          block.innerHTML=artThumb(ja,ko,'word',pool);
          if(block.content.firstChild)(src.closest('.grow')||src).after(block.content);
        }else{
          block.innerHTML=studyArt(ja,ko,kind,plain(main.querySelector('h1')),undefined,pool);
          if(block.content.firstChild)(src.closest('.grow')||src.parentElement).append(block.content);
        }
      }
    }
    }finally{lang=keep;L=LANGS[keep];}
  }
  if(!standalone){
    const init=()=>{const shell=document.querySelector('#layout');if(shell){const ob=new MutationObserver(enrichLegacy);ob.observe(shell,{subtree:true,childList:true});enrichLegacy();}};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',init,{once:true});else init();
  }
  /* Progress for the language hubs. Lesson ids of the ko/en/zh packs start with their language code. */
  const FALLBACK_TOTAL={ko:176,en:176,zh:176};
  const mine=code=>id=>code==='ja'?!/^(ko|en|zh)-/.test(id):id.startsWith(code+'-');
  function stats(code){
    bootstrapSync();
    const loaded=code==='ja'||!!packs[code]?.lessons, list=lessonsOf(code), main=Object.keys(LANGS[code].tracks)[0], lv=LANGS[code].levels;
    const done=loaded?list.filter(l=>saved.done[l.id]).length:Object.keys(saved.done).filter(mine(code)).length;
    const next=loaded?[...list].sort((a,b)=>(a.track===main?0:1)-(b.track===main?0:1)||lv.indexOf(a.level)-lv.indexOf(b.level)).find(l=>!saved.done[l.id]):null;
    return {loaded,done,total:loaded?list.length:FALLBACK_TOTAL[code]||0,
      next:next?{href:href('lesson/'+encodeURIComponent(next.id),code),title:next.title,label:(LANGS[code].tracks[next.track]||next.track)+' · '+next.level,meta:next.description||''}:null};
  }
  function tracksInfo(code){
    bootstrapSync();
    const list=lessonsOf(code);
    return Object.entries(LANGS[code].tracks).map(([k,name])=>{const ls=list.filter(l=>l.track===k);
      return {id:k,name,desc:LANGS[code].trackDesc[k]||'',total:ls.length,done:ls.filter(l=>saved.done[l.id]).length,href:href('courses/'+k,code)};});
  }
  /* Lessons of the main (level) track grouped by level, for the roadmap on each language home. */
  function levelsInfo(code){
    bootstrapSync();
    const list=lessonsOf(code),main=Object.keys(LANGS[code].tracks)[0];
    return LANGS[code].levels.map(lv=>{const ls=list.filter(l=>l.track===main&&l.level===lv);
      return {level:lv,total:ls.length,done:ls.filter(l=>saved.done[l.id]).length,href:href('courses/'+main+'/'+encodeURIComponent(lv),code)};});
  }
  /* What the print dialog (print.js) can print on the current studio page: a lesson or the word book's list. */
  function printable(){
    const {isStudio,code,route}=parse();if(!isStudio||code!==lang)return null;
    const [page,sub]=route.split('/');
    const base={lang:code,name:L.name,attr:L.attr,ruby:t=>withRuby(t)};
    if(page==='lesson'){let slug=sub||'';try{slug=decodeURIComponent(slug);}catch{}
      const l=lessonsOf(code).find(x=>x.id===slug);return l?{...base,kind:'lesson',lesson:l,track:L.tracks[l.track]||l.track}:null;}
    if(page==='words'&&words.length){
      const modes={today:'오늘 10개',saved:'저장한 단어',review:'오늘 복습',quiz:'오늘의 퀴즈',bank:'단어 문제은행',all:'전체 단어'};
      const title=[modes[wordMode]||'',wordTrack!=='all'?wordTracks()[wordTrack]:'',wordLevel!=='all'?levelName(wordLevel):'',term?'"'+term+'"':''].filter(Boolean).join(' · ');
      return {...base,kind:'words',words:wordSubset(),title};}
    return null;
  }
  globalThis.KotobaStudio={printable,render,languages:langOrder,stats,tracksInfo,levelsInfo,
    /* For the level lock (lock.js): the level track of a language and the track and level of one lesson. */
    mainTrack:code=>Object.keys(LANGS[code]?.tracks||{})[0],
    lessonInfo:(code,id)=>{bootstrapSync();const l=lessonsOf(code).find(x=>x.id===id);return l?{track:l.track,level:l.level,title:l.title}:null;},
    lessonList:code=>lessonsOf(code).map(l=>({id:l.id,title:l.title,level:l.level,track:LANGS[code].tracks[l.track]||''})),ensure:code=>need(code,'lessons'),
    /* Lesson ids of one level of the level track; null while the language's lessons are still loading. */
    levelLessons:(code,lv)=>{if(code!=='ja'&&!packs[code]?.lessons){need(code,'lessons');return null;}const main=Object.keys(LANGS[code].tracks)[0];return lessonsOf(code).filter(l=>l.track===main&&l.level===lv).map(l=>l.id);},names:Object.fromEntries(langOrder.map(c=>[c,LANGS[c].name]))};
  if(standalone){
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>render(),{once:true});else render();
  }
})();
