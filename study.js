"use strict";

let currentKey="",showTranslation=true,showTranscript=false,kanaSet=0;
const STEP_LABELS=["개념 익히기","예문 연습","확인 문제","직접 표현"];
const basicKana=[
 "あいうえお aiueo".split(" ")[0],"かきくけこ","さしすせそ","たちつてと","なにぬねの","はひふへほ","まみむめも","や ゆ よ","らりるれろ","わ   を","ん    ",
 "がぎぐげご","ざじずぜぞ","だぢづでど","ばびぶべぼ","ぱぴぷぺぽ"
].join("");
const kanaReading=("a i u e o ka ki ku ke ko sa shi su se so ta chi tsu te to na ni nu ne no ha hi fu he ho ma mi mu me mo ya - yu - yo ra ri ru re ro wa - - - o n - - - - ga gi gu ge go za ji zu ze zo da ji zu de do ba bi bu be bo pa pi pu pe po").split(" ");
function kanaChart(){const jp=Array.from(basicKana).map((v,i)=>{if(v===" ")return '<span class="blank"></span>';const k=kanaSet===1?String.fromCodePoint(v.codePointAt(0)+96):v;return '<button data-speak="'+k+'" aria-label="'+k+' '+kanaReading[i]+' 발음"><b lang="ja">'+k+'</b><small>'+kanaReading[i]+'</small></button>';}).join("");return '<details class="kana-wrap" id="kana-chart"><summary>가나 문자표 · 글자를 눌러 발음 듣기</summary><div class="tabbar">'+["히라가나","가타카나"].map((t,i)=>'<button data-kana="'+i+'" class="'+(kanaSet===i?"on":"")+'">'+t+'</button>').join("")+'</div><div class="kana-grid">'+jp+'</div></details>';}
function session(key){return state.sessions[key]||(state.sessions[key]={step:0,max:0,answers:{},draft:"",seen:false,checks:{}});}
function openLesson(c,i){
 const key=keyFor(c,i),l=itemFor(key);if(!l)return pageHead("레슨을 찾을 수 없습니다","코스 목록에서 다시 선택해 주세요.",link("코스 목록","courses"));
 if(currentKey!==key){currentKey=key;showTranslation=l.kind!=="청해";showTranscript=false;kanaSet=c==="N5"&&i===1?1:0;state.last=key;session(key);activity();}
 const s=session(key),step=s.step||0;
 return '<div class="lesson-top"><a href="#'+(LEVELS.includes(c)?"courses/"+c:c)+'">'+ic("left",15)+badge(c)+' 목록</a><span class="tag">'+esc(l.kind)+' · '+esc(l.minutes)+'분</span></div>'+
 pageHead(l.title,l.goal,sceneHead(l.title+" "+(l.goal||""),l.kind,"ja:"+key))+'<div class="steps" aria-label="레슨 단계">'+STEP_LABELS.map((t,n)=>'<button data-step="'+n+'" '+(n>(s.max||0)?"disabled":"")+' class="'+(step===n?"on":"")+'" '+(step===n?'aria-current="step"':'')+'><span>'+num(n+1)+'</span>'+t+'</button>').join("")+'</div><article class="panel study">'+[concept,examples,quiz,output][step](l,s,c,i)+'</article>';
}
function footer(step,disabled=false){return '<div class="study-footer"><span>'+num(step+1)+' / 04</span><button class="btn primary" data-do="advance" '+(disabled?"disabled":"")+'>'+["","예문 연습으로","확인 문제로","직접 표현으로"][step+1]+' '+ic("arrow",16)+'</button></div>';}
function concept(l,s,c,i){return '<h2>핵심 개념</h2><p class="explain">'+esc(l.teach)+'</p>'+(c==="N5"&&i<2?kanaChart():"")+
 '<h3>핵심 어휘</h3>'+l.words.map(([jp,r,ko])=>'<div class="word-row"><div class="grow"><b lang="ja">'+esc(jp)+'</b><small lang="ja">'+esc(r)+'</small></div><span class="meaning">'+esc(ko)+'</span>'+audioButton(jp)+bookmarkButton(jp,r,ko)+'</div>').join("")+footer(0);}
function examples(l){
 const listening=l.kind==="청해",hide= listening&&!showTranscript;
 return '<h2>'+(listening?"먼저 듣고 이해하기":"예문 듣고 따라 하기")+'</h2><p class="explain">'+(listening?"전체 듣기를 누른 뒤 등장인물의 의도와 핵심 정보를 떠올려 보세요.":"예문을 듣고 소리 내어 따라 읽으세요. 한국어 뜻을 가리고 일본어로 다시 표현해 보세요.")+'</p>'+
 '<div class="exercise-tools"><button class="btn" data-speak="'+attr(l.lines.map(x=>x[0]).join("\n"))+'">'+ic("volume",16)+'전체 듣기</button>'+(listening?'<label class="switch-label"><input type="checkbox" id="transcript" '+(showTranscript?"checked":"")+'>대본 보기</label>':'')+
 (!hide?'<label class="switch-label"><input type="checkbox" id="translations" '+(showTranslation?"checked":"")+'>한국어 뜻 보기</label>':'')+'</div>'+
 (hide?'<div class="sample-box">'+ic("headphones",20)+' &nbsp; 들으며 메모한 뒤 대본을 열어 확인하세요.</div>':
 l.lines.map(([jp,ko],idx)=>'<div class="example-row"><span class="row-num">'+num(idx+1)+'</span><div class="grow"><div class="jp" lang="ja">'+esc(jp)+'</div>'+(showTranslation?'<p class="ko">'+esc(ko)+'</p>':'')+'</div>'+audioButton(jp)+'</div>').join(""))+footer(1);}
/* Explanation of a lesson question, with the part about a wrong choice in its own box (why.js). */
function quizWhy(attrs,q,options,answer,why,pick,group="q/ja"){
 const W=globalThis.PolyglotWhy,a=W&&pick!=null&&pick!==answer?W.about(group,{q,options,answer},why||"",pick):null;
 return '<span'+attrs+'>'+esc(a?a.main:why)+'</span>'+(a?W.box(options[pick],pick,a,attrs):'');
}
function quiz(l,s){return '<h2>이해도 확인</h2><p class="explain">정답을 고르고 해설을 확인하세요. 틀린 문제는 복습 노트에 저장됩니다.</p>'+
 l.quiz.map(([q,choices,answer,why],idx)=>{const pick=s.answers[idx],right=pick===answer;return '<section class="question"><span class="micro">문제 '+(idx+1)+'</span><h3>'+esc(q)+'</h3><div class="answers">'+choices.map((ch,j)=>'<button data-quiz="'+idx+'" data-choice="'+j+'" '+(right?'disabled':'')+' class="'+(pick===j?(right?"correct":"wrong"):"")+'"><span class="option-n">'+num(j+1)+'</span>'+esc(ch)+(right&&j===pick?ic("check",15):"")+'</button>').join("")+'</div>'+(pick!==undefined?'<div class="feedback '+(right?"good":"bad")+'"><strong>'+(right?"정답입니다.":"다시 골라 보세요.")+'</strong> '+quizWhy("",q,choices,answer,why,pick)+'</div>'+(globalThis.PolyglotReport?.button({q,options:choices,answer,explain:why},pick)||''):'')+'</section>';}).join("")+footer(2,!l.quiz.every((q,j)=>s.answers[j]===q[2]));}
function output(l,s){return '<h2>나의 일본어로 표현하기</h2><div class="task-box"><p>'+esc(l.task)+'</p></div><label for="draft" class="micro">내 답안</label><textarea id="draft" maxlength="6000" lang="ja" placeholder="일본어로 답안을 작성하세요. 말하기 과제는 먼저 말한 뒤 내용을 적어 보세요.">'+esc(s.draft)+'</textarea>'+
 (!s.seen?'<button class="btn" data-do="sample" '+(!s.draft?.trim()?"disabled":"")+'>모범 답안과 비교하기 '+ic("chev",15)+'</button>':
 '<div class="sample-box"><small>모범 답안</small><div class="sample" lang="ja">'+esc(l.sample)+'</div><div class="exercise-tools">'+audioButton(l.sample)+'</div></div><h3>스스로 점검하기</h3><div class="criteria">'+l.criteria.map((t,j)=>'<label><input data-criterion="'+j+'" type="checkbox" '+(s.checks[j]?"checked":"")+'>'+esc(t)+'</label>').join("")+'</div>')+
 '<div class="study-footer"><span>04 / 04</span><button class="btn primary" data-do="finish" '+(!canFinish(l,s)?"disabled":"")+'>레슨 완료 '+ic("check",16)+'</button></div>';}
function canFinish(l,s){return s.seen&&!!s.draft?.trim()&&l.criteria.every((_,i)=>s.checks[i])&&l.quiz.every((q,i)=>s.answers[i]===q[2]);}
function setStep(step){const s=session(currentKey);if(!Number.isInteger(step)||step<0||step>3||step>s.max)return;s.step=step;persist();render();}
function advance(){const l=itemFor(currentKey),s=session(currentKey);if(s.step>=3||(s.step===2&&!l.quiz.every((q,j)=>s.answers[j]===q[2])))return;s.max=Math.max(s.max,s.step+1);s.step++;activity();render();}
function pickAnswer(index,choice){
 const l=itemFor(currentKey),s=session(currentKey),q=l.quiz[index];if(!q||choice<0||choice>=q[1].length)return;s.answers[index]=choice;
 if(choice!==q[2]){const k="q:"+currentKey+":"+index;state.cards[k]={type:"quiz",front:q[0],back:q[1][q[2]],reason:q[3],stage:0,due:todayKey(),...globalThis.PolyglotWhy?.keep("",{q:q[0],options:q[1],answer:q[2]},q[3],choice,"q/ja")};}
 activity();render(false);
}
function finishLesson(){const l=itemFor(currentKey),s=session(currentKey);if(!canFinish(l,s))return;state.done[currentKey]=todayKey();activity();const c=currentKey.split("-")[0];const next=recommended();openDialog('<div class="empty-panel" style="border:0;padding:12px"><span>'+ic("check",32)+'</span><h2>레슨을 완료했습니다</h2><p>'+esc(l.title)+'</p><div class="group" style="justify-content:center"><a class="btn" data-dismiss href="#'+(LEVELS.includes(c)?"courses/"+c:c)+'">목록으로</a>'+(next!==currentKey&& !state.done[next]?'<a class="btn primary" data-dismiss href="#'+lessonRoute(next)+'">다음 레슨 '+ic("arrow",15)+'</a>':'')+'</div></div>');}


(() => {
  'use strict';
  const readings = {"名前":"なまえ","会社":"かいしゃ","営業部":"えいぎょうぶ","韓国":"かんこく","鞄":"かばん","四時":"よじ","九時半":"くじはん","一時間":"いちじかん","午後":"ごご","読":"よ","飲":"の","勉強":"べんきょう","昨日":"きのう","駅":"えき","電車":"でんしゃ","図書館":"としょかん","一":"ひと","二":"に","一杯":"いっぱい","水":"みず","大":"おお","安":"やす","便利":"べんり","静":"しず","平日":"へいじつ","定休日":"ていきゅうび","営業時間":"えいぎょうじかん","木曜日":"もくようび","京都行":"きょうとゆ","二番線":"にばんせん","出発":"しゅっぱつ","十分":"じゅっぷん","一緒":"いっしょ","会":"あ","昼":"ひる","飯":"はん","土曜日":"どようび","起":"お","顔":"かお","洗":"あら","送":"おく","写真":"しゃしん","撮":"と","入口":"いりぐち","禁止":"きんし","旅行":"りょこう","泊":"と","旅館":"りょかん","来月":"らいげつ","話":"はな","運転":"うんてん","漢字":"かんじ","都合":"つごう","変更":"へんこう","出張":"しゅっちょう","金曜日":"きんようび","軽":"かる","早":"はや","地下鉄":"ちかてつ","交差点":"こうさてん","曲":"ま","向":"む","着":"き","連絡":"れんらく","雨":"あめ","中止":"ちゅうし","申込書":"もうしこみしょ","受付":"うけつけ","提出":"ていしゅつ","必要":"ひつよう","説明":"せつめい","手伝":"てつだ","同僚":"どうりょう","使":"つか","方":"かた","席":"せき","外":"はず","戻":"もど","直":"なお","伝言":"でんごん","訪問":"ほうもん","打":"う","合":"あ","資料":"しりょう","持":"も","物":"もの","開":"あ","並":"なら","準備":"じゅんび","聞":"き","取":"と","復習":"ふくしゅう","習慣":"しゅうかん","毎回":"まいかい","天気予報":"てんきよほう","予報":"よほう","担当者":"たんとうしゃ","遅":"おく","呼":"よ","注意":"ちゅうい","新人":"しんじん","方針":"ほうしん","延期":"えんき","開催":"かいさい","会場":"かいじょう","数量":"すうりょう","合計":"ごうけい","変更後":"へんこうご","個":"こ","事前":"じぜん","変更届":"へんこうとどけ","当日":"とうじつ","予約番号":"よやくばんごう","予想":"よそう","確認":"かくにん","間":"ま","混":"こ","当初":"とうしょ","別館":"べっかん","本館":"ほんかん","午前中":"ごぜんちゅう","対応":"たいおう","締":"し","切":"き","原稿":"げんこう","完了":"かんりょう","返答待":"へんとうま","見込":"みこ","仕様":"しよう","候補":"こうほ","日程":"にってい","要望":"ようぼう","割引率":"わりびきりつ","必着":"ひっちゃく","消印":"けしいん","到着":"とうちゃく","予約枠":"よやくわく","空":"あ","返却口":"へんきゃくぐち","休館":"きゅうかん","限":"かぎ","仮押":"かりお","一旦":"いったん","確定":"かくてい","協力":"きょうりょく","停電":"ていでん","中断":"ちゅうだん","一括":"いっかつ","分納":"ぶんのう","通勤":"つうきん","一律":"いちりつ","引":"ひ","継":"つ","未満":"みまん","以下":"いか","三割弱":"さんわりじゃく","差":"さ","替":"か","旧版":"きゅうはん","訂正版":"ていせいばん","見直":"みなお","回答":"かいとう","言":"い","余地":"よち","追加検証":"ついかけんしょう","見極":"みきわ","見送":"みおく","一概":"いちがい","依存":"いぞん","妥当":"だとう","指標":"しひょう","目盛":"めも","弊社":"へいしゃ","伺":"うかが","承":"うけたまわ","見通":"みとお","内訳":"うちわけ","帰":"かえ","母数":"ぼすう","占":"し","集計対象":"しゅうけいたいしょう","食":"た","違":"ちが","照合":"しょうごう","記載":"きさい","前提":"ぜんてい","反例":"はんれい","偏":"かたよ","譲歩":"じょうほ","据":"す","置":"お","適用範囲":"てきようはんい","暫定":"ざんてい","目途":"めど","連続運転":"れんぞくうんてん","一部先行":"いちぶせんこう","到着見込":"とうちゃくみこ","意向":"いこう","初":"はじ","出身":"しゅっしん","店内":"てんない","玉":"たま","生":"なま","抜":"ぬ","乗":"の","換":"か","各駅停車":"かくえきていしゃ","方面":"ほうめん","交換":"こうかん","未使用":"みしよう","待":"ま","改札":"かいさつ","落":"お","届":"とど","紺色":"こんいろ","預":"あず","引換券":"ひきかえけん","誘":"さそ","先約":"せんやく","代":"か","屋内":"おくない","前売":"まえう","券":"けん","後任":"こうにん","担当":"たんとう","見積":"みつもり","添付":"てんぷ","改訂":"かいてい","承認図":"しょうにんず","折":"お","返":"かえ","復唱":"ふくしょう","単価":"たんか","送料別途":"そうりょうべっと","有効期限":"ゆうこうきげん","材質":"ざいしつ","適用":"てきよう","変更前":"へんこうまえ","改訂版":"かいていばん","受領":"じゅりょう","起算日":"きさんび","納期短縮":"のうきたんしゅく","発送":"はっそう","航空運送状":"こうくううんそうじょう","梱包":"こんぽう","製造番号":"せいぞうばんごう","現品":"げんぴん","立会検査":"たちあいけんさ","進捗":"しんちょく","入荷待":"にゅうかま","再調整":"さいちょうせい","追加運賃":"ついかうんちん","従来仕様":"じゅうらいしよう","差額":"さがく","書面承認":"しょめんしょうにん","訂正箇所":"ていせいかしょ","受領確認":"じゅりょうかくにん","一度":"いちど","一日中":"いちにちじゅう","一日":"いちにち","一時中断":"いちじちゅうだん","一時的":"いちじてき","一番":"いちばん","一箱":"ひとはこ","七時":"しちじ","三":"さん","三千円":"さんぜんえん","三杯":"さんばい","三階":"さんがい","上":"うえ","上手":"じょうず","上記":"じょうき","期日":"きじつ","下四桁":"しもよんけた","不良":"ふりょう","世話":"せわ","両方":"りょうほう","両":"りょう","中":"なか","中央駅":"ちゅうおうえき","中村":"なかむら","乙":"おつ","九時":"くじ","予定":"よてい","予約":"よやく","事務室":"じむしつ","割":"わり","十件":"じゅっけん","十個":"じゅっこ","四個":"よんこ","名":"めい","五":"ご","五月":"ごがつ","十二日":"じゅうににち","百件":"ひゃっけん","五箱":"ごはこ","京都":"きょうと","人":"ひと","人数":"にんずう","今回":"こんかい","今度":"こんど","今後":"こんご","今日":"きょう","今日中":"きょうじゅう","今期":"こんき","今週":"こんしゅう","仕事":"しごと","仕入先":"しいれさき","付":"つ","付録付":"ふろくつ","以上":"いじょう","件":"けん","件名":"けんめい","件数":"けんすう","休":"やす","休息":"きゅうそく","会計":"かいけい","会議":"かいぎ","会議室":"かいぎしつ","会議中":"かいぎちゅう","伝":"つた","伴":"ともな","佐藤":"さとう","様":"さま","体育館":"たいいくかん","何":"なに","何人":"なんにん","何時":"なんじ","余裕":"よゆう","作業":"さぎょう","併":"あわ","使用":"しよう","依頼":"いらい","価値":"かち","価格":"かかく","保":"たも","保守費":"ほしゅひ","倉庫":"そうこ","倒":"たお","側面":"そくめん","傘":"かさ","働":"はたら","優先":"ゆうせん","先":"さき","先月":"せんげつ","先生":"せんせい","先立":"さきだ","先行":"せんこう","先輩":"せんぱい","入":"はい","入場券":"にゅうじょうけん","入荷日":"にゅうかび","全":"ぜん","十台":"じゅうだい","店舗":"てんぽ","全数":"ぜんすう","納入":"のうにゅう","全館":"ぜんかん","八件":"はっけん","公園":"こうえん","六台":"ろくだい","共有":"きょうゆう","円":"えん","冊数":"さっすう","再":"さい","再度":"さいど","検証":"けんしょう","再開":"さいかい","出":"で","出席":"しゅっせき","出荷":"しゅっか","出荷日":"しゅっかび","予定日":"よていび","千件":"せんけん","時期":"じき","分":"わ","切符":"きっぷ","列":"れつ","判断":"はんだん","別":"べつ","別途":"べっと","利用":"りよう","利用者":"りようしゃ","前":"まえ","前任者":"ぜんにんしゃ","前回":"ぜんかい","前日":"ぜんじつ","割合":"わりあい","加工":"かこう","助":"たす","効果":"こうか","動":"うご","募集":"ぼしゅう","北野商事":"きたのしょうじ","十":"じゅう","十一日":"じゅういちにち","以降":"いこう","一時":"いちじ","十七時":"じゅうしちじ","十八時":"じゅうはちじ","十八歳":"じゅうはっさい","十分練習":"じゅうぶんれんしゅう","十日":"とおか","十時":"じゅうじ","午前":"ごぜん","六時":"ろくじ","半":"はん","半数強":"はんすうきょう","協議":"きょうぎ","南口":"みなみぐち","単位":"たんい","単語":"たんご","参加":"さんか","参加者":"さんかしゃ","参加費":"さんかひ","取付方向":"とりつけほうこう","取引先":"とりひきさき","受":"う","受注":"じゅちゅう","受領後":"じゅりょうご","召":"め","可否":"かひ","可能":"かのう","台":"だい","台分":"だいぶん","台数":"だいすう","右":"みぎ","右側":"みぎがわ","各期間":"かくきかん","同":"おな","名札":"なふだ","名詞":"めいし","品質部":"ひんしつぶ","商品":"しょうひん","問":"と","問題":"もんだい","営業":"えいぎょう","四台":"よんだい","四名":"よんめい","四月":"しがつ","回":"かい","回答者":"かいとうしゃ","困":"こま","図書":"としょ","図面":"ずめん","土":"ど","土日":"どにち","土曜":"どよう","在宅勤務":"ざいたくきんむ","在庫数":"ざいこすう","型番":"かたばん","基":"もと","基準":"きじゅん","報告":"ほうこく","報告書":"ほうこくしょ","作成者":"さくせいしゃ","場":"ば","場合":"ばあい","場所":"ばしょ","増":"ふ","増加":"ぞうか","円増":"えんぞう","増設":"ぞうせつ","売":"う","売上":"うりあげ","変":"か","外出":"がいしゅつ","多":"おお","夜":"よる","大丈夫":"だいじょうぶ","大会議室":"だいかいぎしつ","大阪":"おおさか","大阪行":"おおさかゆ","始":"はじ","学":"まな","学校":"がっこう","学生":"がくせい","安全":"あんぜん","安心":"あんしん","実施":"じっし","実際":"じっさい","客":"きゃく","客層":"きゃくそう","家族":"かぞく","寸法":"すんぽう","対応後":"たいおうご","対面":"たいめん","導入":"どうにゅう","小":"ちい","少":"すこ","少人数":"しょうにんずう","少量":"しょうりょう","居心地":"いごこち","屋外":"おくがい","実習":"じっしゅう","山口":"やまぐち","山田":"やまだ","工場":"こうじょう","左":"ひだり","希望":"きぼう","常設席":"じょうせつせき","常連":"じょうれん","広島":"ひろしま","店":"みせ","店長":"てんちょう","座":"すわ","式":"しき","弱":"じゃく","強":"きょう","強風":"きょうふう","当日中":"とうじつじゅう","消印有効":"けしいんゆうこう","当面":"とうめん","形":"かたち","後":"あと","従来":"じゅうらい","御社":"おんしゃ","復旧後":"ふっきゅうご","忘":"わす","応":"おう","快速":"かいそく","性能面":"せいのうめん","恐":"おそ","情報":"じょうほう","所要時間":"しょようじかん","手":"て","手元":"てもと","手帳":"てちょう","手数":"てすう","手配":"てはい","承知":"しょうち","承認":"しょうにん","技術":"ぎじゅつ","部":"ぶ","投資":"とうし","招待":"しょうたい","指示":"しじ","授業":"じゅぎょう","採用":"さいよう","接続部":"せつぞくぶ","推移":"すいい","提案":"ていあん","操作性":"そうさせい","操作":"そうさ","支払":"しはら","改":"あらた","改善":"かいぜん","教":"おし","教示":"きょうじ","数字":"すうじ","整":"ととの","整理":"せいり","新聞":"しんぶん","既存":"きそん","日":"ひ","日数":"にっすう","日時":"にちじ","日曜":"にちよう","日曜日":"にちようび","日本語":"にほんご","日程表":"にっていひょう","旨":"むね","明日":"あした","明細":"めいさい","映":"うつ","映像":"えいぞう","映画":"えいが","昼休":"ひるやす","時":"じ","時計":"とけい","時間":"じかん","時間帯":"じかんたい","指定":"してい","暗":"くら","書":"か","書面":"しょめん","書類":"しょるい","最低":"さいてい","最初":"さいしょ","最新":"さいしん","最終":"さいしゅう","最終的":"さいしゅうてき","月":"がつ","月報":"げっぽう","月曜":"げつよう","月曜日":"げつようび","朝":"あさ","期待":"きたい","木曜":"もくよう","正午":"しょうご","未確認":"みかくにん","末尾":"まつび","本":"ほん","本体":"ほんたい","本日":"ほんじつ","本日中":"ほんじつじゅう","宿泊":"しゅくはく","本稼働":"ほんかどう","机":"つくえ","材料":"ざいりょう","条件":"じょうけん","条件下":"じょうけんか","来":"く","来期":"らいき","来週":"らいしゅう","東口":"ひがしぐち","東海機工":"とうかいきこう","林":"はやし","査収":"さしゅう","案":"あん","案件":"あんけん","梱包明細書":"こんぽうめいさいしょ","森":"もり","検査":"けんさ","検査後":"けんさご","成績書":"せいせきしょ","検討":"けんとう","構":"かま","標準":"ひょうじゅん","機":"き","機会":"きかい","機器":"きき","機工":"きこう","海外":"かいがい","次回":"じかい","次回分":"じかいぶん","次第":"しだい","止":"と","正":"ただ","正確":"せいかく","残":"のこ","段階":"だんかい","毎日":"まいにち","声":"こえ","新":"あたら","毎朝":"まいあさ","水族館":"すいぞくかん","水曜":"すいよう","水曜日":"すいようび","決":"き","決定":"けってい","注文":"ちゅうもん","注文分":"ちゅうもんぶん","注文書":"ちゅうもんしょ","流量計":"りゅうりょうけい","海":"うみ","混雑":"こんざつ","済":"ず","減":"へ","渡":"わた","温度":"おんど","温度計":"おんどけい","測":"はか","測定値":"そくていち","港":"みなと","満席":"まんせき","火曜":"かよう","火曜日":"かようび","灰色":"はいいろ","点":"てん","点検":"てんけん","無料":"むりょう","版":"はん","物流":"ぶつりゅう","特徴":"とくちょう","状":"じょう","状態":"じょうたい","率":"りつ","現在":"げんざい","現場":"げんば","現段階":"げんだんかい","現行":"げんこう","理解":"りかい","生産":"せいさん","数":"すう","用意":"ようい","田中":"たなか","課長":"かちょう","甲":"こう","申":"もう","番号":"ばんごう","番線":"ばんせん","異":"こと","異常":"いじょう","発注":"はっちゅう","発行":"はっこう","登録会員":"とうろくかいいん","白":"しろ","百台":"ひゃくだい","皆様":"みなさま","相手":"あいて","相談":"そうだん","相違":"そうい","省":"はぶ","知":"し","短":"みじか","短時間":"たんじかん","短縮":"たんしゅく","破棄":"はき","確":"たし","確保":"かくほ","確認後":"かくにんご","示":"しめ","礼":"れい","社内":"しゃない","私":"わたし","移動":"いどう","窓":"まど","窓口":"まどぐち","立":"た","第":"だい","箱":"はこ","箱数":"はこすう","簡単":"かんたん","約":"やく","八週間":"はっしゅうかん","六週間":"ろくしゅうかん","週間後":"しゅうかんご","約八週間後":"やくはっしゅうかんご","約六週間後":"やくろくしゅうかんご","約束":"やくそく","納品":"のうひん","納品書":"のうひんしょ","納期":"のうき","調整":"ちょうせい","終":"お","組":"く","組立":"くみたて","組織":"そしき","経験":"けいけん","結果":"けっか","結論":"けつろん","継続":"けいぞく","続":"つづ","維持費":"いじひ","線":"せん","美術館":"びじゅつかん","翌開館日":"よくかいかんび","耐熱":"たいねつ","自己紹介":"じこしょうかい","航空便":"こうくうびん","苦手":"にがて","茶":"ちゃ","荷物":"にもつ","藤田":"ふじた","行":"い","行事":"ぎょうじ","表":"ひょう","製作":"せいさく","製品":"せいひん","製造":"せいぞう","要":"い","要否":"ようひ","見":"み","見受":"みう","見学":"けんがく","見本":"みほん","見積書":"みつもりしょ","規模":"きぼ","覧":"らん","観光地":"かんこうち","観察":"かんさつ","解決":"かいけつ","訂正":"ていせい","送付":"そうふ","記録":"きろく","訪":"おとず","訪問日":"ほうもんび","設備":"せつび","評価":"ひょうか","試":"ため","試作品":"しさくひん","試行":"しこう","試運転":"しうんてん","試験":"しけん","期間":"きかん","詫":"わ","詳":"くわ","誤":"あやま","説明書":"せつめいしょ","調":"しら","調査中":"ちょうさちゅう","調達":"ちょうたつ","請求書":"せいきゅうしょ","講師":"こうし","議題":"ぎだい","負担":"ふたん","財布":"さいふ","貴社":"きしゃ","買":"か","貸出冊数":"かしだしさっすう","費用":"ひよう","賛成":"さんせい","赤":"あか","超":"こ","越":"こ","足":"た","踏":"ふ","車":"くるま","込":"こ","近":"ちか","返事":"へんじ","返信":"へんしん","返却":"へんきゃく","返品":"へんぴん","返答":"へんとう","迷惑":"めいわく","追加":"ついか","料金":"りょうきん","送料":"そうりょう","通常":"つうじょう","通貨":"つうか","連続":"れんぞく","週":"しゅう","週末":"しゅうまつ","遅刻":"ちこく","運用":"うんよう","運送会社":"うんそうがいしゃ","運送状":"うんそうじょう","道":"みち","道具":"どうぐ","道路":"どうろ","道順":"みちじゅん","遠":"とお","部品":"ぶひん","部屋":"へや","部署":"ぶしょ","部長":"ぶちょう","郵便局":"ゆうびんきょく","都合上":"つごうじょう","配送会社":"はいそうがいしゃ","重":"おも","金曜":"きんよう","以来":"いらい","釜山":"ぷさん","銀行":"ぎんこう","銘板":"めいばん","閉":"し","開始":"かいし","時刻":"じこく","関":"かん","閲覧室":"えつらんしつ","降":"ふ","際":"さい","集中":"しゅうちゅう","集計":"しゅうけい","集計表":"しゅうけいひょう","難":"むずか","雪":"ゆき","雲":"くも","電源":"でんげん","電話":"でんわ","需要増":"じゅようぞう","青":"あお","青木":"あおき","青葉":"あおば","面":"めん","頂":"いただ","領収書":"りょうしゅうしょ","願":"ねが","顧客":"こきゃく","風":"かぜ","館内":"かんない","駆動部":"くどうぶ","高":"たか","魅力的":"みりょくてき","黒":"くろ","遊":"あそ","死":"し","泳":"およ","走":"はし","五段動詞":"ごだんどうし","一段動詞":"いちだんどうし","変格動詞":"へんかくどうし","物流会社":"ぶつりゅうがいしゃ","二杯":"にはい","二階":"にかい","今週末":"こんしゅうまつ","一方":"いっぽう","説明会":"せつめいかい","疲":"つか","少々":"しょうしょう","失礼":"しつれい","念":"ねん","五段":"ごだん","一段":"いちだん","変格":"へんかく","動詞":"どうし"};
  const longest = Math.max(...Object.keys(readings).map(word => word.length));
  const han = /[一-龯々]/;
  const dayReadings = ['','ついたち','ふつか','みっか','よっか','いつか','むいか','なのか','ようか','ここのか','とおか'];
  const numbers = ['','いち','に','さん','よん','ご','ろく','なな','はち','きゅう'];
  function numberReading(n) {
    if(n < 10) return numbers[n];
    return (n < 20 ? '' : numbers[Math.floor(n / 10)]) + 'じゅう' + numbers[n % 10];
  }
  function dateReading(n) {
    if (n <= 10) return dayReadings[n];
    if (n === 20) return 'はつか';
    if (n % 10 === 4) return numberReading(n - 4) + 'よっか';
    if (n % 10 === 7 || n % 10 === 9) return numberReading(n - n % 10) + (n % 10 === 7 ? 'しち' : 'く') + 'にち';
    return numberReading(n) + 'にち';
  }
  function readingInContext(key, text, start) {
    const next = text.slice(start + key.length);
    const before = text.slice(0,start);
    switch(key) {
      case '二': return /^つ/.test(next) ? 'ふた' : 'に';
      case '着': return /^(く|い|か|きま)/.test(next) ? 'つ' : 'き';
      case '来': return /^な/.test(next) ? 'こ' : /^(た|て|ま|そう)/.test(next) ? 'き' : 'く';
      case '入': return /恐れ$/.test(before) ? 'い' : readings[key];
      case '行': return /^い(?:ま|、|。)/.test(next) || /^う/.test(next) ? 'おこな' : 'い';
      case '空': return /^が/.test(next) ? 'そら' : 'あ';
      case '応': return /^え/.test(next) ? 'こた' : 'おう';
      case '上': return /^[がげ]/.test(next) ? 'あ' : readings[key];
      case '重': return /^ね/.test(next) ? 'かさ' : readings[key];
      case '試': return /^み/.test(next) ? 'こころ' : readings[key];
      case '出': return /^[しすさ]/.test(next) ? 'だ' : readings[key];
      case '食': return /^い/.test(next) ? 'く' : readings[key];
      case '開': return /^きます/.test(next) ? 'ひら' : 'あ';
      case '訪': return /^ね/.test(next) ? 'たず' : readings[key];
      case '強': return /^い/.test(next) ? 'つよ' : readings[key];
      case '中': return /[～〜]$/.test(before) ? 'ちゅう' : readings[key];
      case '日': return /土・$/.test(before) ? 'にち' : /[○〇]$/.test(before) ? 'にち' : readings[key];
      case '見積': return /^も/.test(next) ? 'みつ' : 'みつもり';
      case '済': return /[一-龯]$/.test(before) ? 'ず' : 'す';
      case '版': return /[0-9]$/.test(before) ? 'はん' : readings[key];
      default: return readings[key];
    }
  }
  function parts(text) {
    const result=[];
    let literal='';
    function annotation(base,reading){
      if(literal){result.push(literal);literal='';}
      result.push([base,reading]);
    }
    for(let i=0;i<text.length;){
      if(/[0-9０-９]/.test(text[i]) && (!i || !/[0-9０-９]/.test(text[i-1]))){
        const match=text.slice(i).match(/^([0-9０-９]{1,2})(日|月|時)/);
        if(match){
          const n=Number(match[1].normalize('NFKC')), unit=match[2];
          if(n >= 1 && n <= ({日:31,月:12,時:24})[unit] && !text.startsWith('時間',i+match[1].length)){
            const y = unit === '日' ? dateReading(n) : unit === '月' ? ({4:'し',7:'しち',9:'く'}[n] || numberReading(n))+'がつ' : (n%10===4?numberReading(n-n%10)+'よ':n%10===7?numberReading(n-n%10)+'しち':n%10===9?numberReading(n-n%10)+'く':numberReading(n))+'じ';
            annotation(match[0],y);i+=match[0].length;continue;
          }
        }
      }
      if(han.test(text[i])){
        let key='';
        for(let size=Math.min(longest,text.length-i);size>0;size--){
          const candidate=text.slice(i,i+size);
          if(Object.hasOwn(readings,candidate)){key=candidate;break;}
        }
        if(key){annotation(key,readingInContext(key,text,i));i+=key.length;continue;}
      }
      literal+=text[i++];
    }
    if(literal) result.push(literal);
    return result;
  }

  const groups=[
    { title:'1류 · 5단 동사', rule:'마지막 글자에 따라 て형이 달라집니다. 먼저 사전형의 끝 글자를 찾으세요.', rows:[
      ['う・つ・る → って','買う → 買って','待つ → 待って','帰る → 帰って'],
      ['む・ぶ・ぬ → んで','読む → 読んで','遊ぶ → 遊んで','死ぬ → 死んで'],
      ['く → いて','書く → 書いて'],
      ['ぐ → いで','泳ぐ → 泳いで'],
      ['す → して','話す → 話して']
    ], note:'예외　行く → 行って (가다)'},
    { title:'2류 · 1단 동사', rule:'사전형 끝의 る를 떼고 て를 붙입니다.', rows:[
      ['る → て','食べる → 食べて','見る → 見て','起きる → 起きて']
    ], note:'같은 きる라도 뜻에 따라 달라집니다. 切る(자르다)는 1류라서 切って, 着る(입다)는 2류라서 着て가 됩니다.'},
    { title:'3류 · 불규칙 동사', rule:'する와 来る는 각각의 て형을 기억하세요. 명사에 する가 붙은 동사도 같은 규칙을 따릅니다.', rows:[
      ['する → して','勉強する → 勉強して'],
      ['来る → 来て','来る (오다) → 来て (와서)']
    ], note:'오다는 くる, 와서는 きて로 읽습니다.'}
  ];
  function guide() {
    return '<section class="te-guide" aria-label="동사 그룹별 て형">'+groups.map(g=>'<section class="te-group"><h3>'+g.title+'</h3><p>'+g.rule+'</p><dl>'+g.rows.map(([rule,...samples])=>'<div><dt lang="ja">'+rule+'</dt><dd>'+samples.map(s=>'<span lang="ja">'+s+'</span>').join('')+'</dd></div>').join('')+'</dl><p class="te-note">'+g.note+'</p></section>').join('')+
      '<details class="te-check"><summary>読む・起きる・来る의 て형은? 정답 확인</summary><p lang="ja">読む → 読んで (1류)　／　起きる → 起きて (2류)　／　来る → 来て (3류)</p></details></section>';
  }
  PolyglotPacks.on("ja",()=>{
    const lesson = DATABASE.N4[0];
    lesson.teach = 'て형으로 동작을 순서대로 연결할 수 있습니다. 먼저 동사의 그룹을 확인하고, 앞 동사를 て형으로 바꿔 보세요. 마지막 동사가 문장 전체의 시제와 정중함을 나타냅니다.';
  });
  const originalConcept=concept;
  concept=function(l,s,c,i){
    const html=originalConcept(l,s,c,i);
    return c==='N4' && i===0 ? html.replace('<h3>핵심 어휘</h3>',guide()+'<h3>핵심 어휘</h3>') : html;
  };
  /* The text in pieces: strings, and [kanji, reading] (grade.js). */
  globalThis.PolyglotReading=parts;
  function annotate(root) {
    const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode()){
      const node=walker.currentNode;
      const parent=node.parentElement;
      const question=parent.closest('.question');
      if(parent.closest('h3') && question && !question.querySelector('.feedback.good') && /어떻게 읽|읽는 법/.test(parent.textContent))continue;
      if(han.test(node.data) && !parent.closest('ruby,textarea,input,select,svg,script,style,[contenteditable],[data-auto-tr],[data-i18n],[data-no-furi],font'))nodes.push(node);
    }
    for(const node of nodes){
      const fragment=document.createDocumentFragment();
      for(const part of parts(node.data)){
        if(typeof part==='string'){fragment.append(part);continue;}
        const ruby=document.createElement('ruby'),rt=document.createElement('rt');
        ruby.lang='ja';rt.textContent=part[1];ruby.append(part[0],rt);fragment.append(ruby);
      }
      if(node.parentElement.matches('.answers button,.criteria label')){
        const span=document.createElement('span');span.append(fragment);node.replaceWith(span);
      }else node.replaceWith(fragment);
    }
  }
  function attach(){
    const layout=document.querySelector('#layout');
    if(!layout)return;
    function refresh(){
      const main=layout.querySelector('main');
      if(!main || location.hash.startsWith('#admin'))return;
      for(const node of main.querySelectorAll('.study, .phrase-jp:not(.no-furi), .flash, .review-row, .lesson-row, .hero-copy:not(.no-furi), .page-head h1, .lesson-top + .page-head p'))annotate(node);
    }
    refresh();
    new MutationObserver(refresh).observe(layout,{childList:true});
  }
  if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',attach,{once:true});else attach();
})();
