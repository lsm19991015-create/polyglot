// Viewer test with a fake N5 book served through route interception.
const login=require('./login.js');
const ex=(n)=>Array.from({length:n},(_,i)=>({type:i<2?"reading":"grammar",q:"わたし（　　）学生です。"+(i+1),options:["は","を","に","で"],answer:i%4,explain:"주제를 나타낼 때는 は를 씁니다."}));
const unit=no=>({no,title:"인사와 자기소개 "+no,goal:"처음 만난 사람에게 이름·국적·직업을 말할 수 있다.",
 grammar:[{pattern:"N1は N2です",meaning:"N1은/는 N2입니다",explain:"명사 뒤에 は를 붙여 주제를 나타냅니다. 한국어의 '은/는'과 비슷합니다.",examples:[1,2,3,4].map(i=>({t:"わたしは 学生です。",p:"",k:"저는 학생입니다."}))},
  {pattern:"N1の N2",meaning:"N1의 N2",explain:"소속이나 소유를 나타냅니다.",examples:[1,2,3,4].map(i=>({t:"日本語の 先生です。",p:"",k:"일본어 선생님입니다."}))}],
 vocab:Array.from({length:20},(_,i)=>({w:["学生","先生","会社員","医者"][i%4],r:["がくせい","せんせい","かいしゃいん","いしゃ"][i%4],k:["학생","선생님","회사원","의사"][i%4]})),
 dialogue:{scene:"회사 첫 출근 날, 로비에서",lines:Array.from({length:8},(_,i)=>({s:i%2?"キム":"田中",t:i%2?"はじめまして。キムです。":"はじめまして。田中です。",p:"",k:i%2?"처음 뵙겠습니다. 김입니다.":"처음 뵙겠습니다. 다나카입니다."}))},
 reading:{title:"わたしの 一日",text:"わたしは 毎朝 七時に 起きます。\n会社まで 電車で 行きます。",p:"",k:"저는 매일 아침 7시에 일어납니다.\n회사까지 전철로 갑니다."},
 exercises:ex(10)});
const book={lang:"ja",level:"N5",title:"JLPT N5 교재",intro:"히라가나부터 기본 문장까지.",outline:Array.from({length:50},(_,i)=>({no:i+1,title:"단원 "+(i+1),part:"제"+(Math.floor(i/10)+1)+"부 기초"})),
 units:[1,2,3,11].map(unit),reviews:[{no:"r1",title:"1~10과 복습",covers:[1,10],summary:[{pattern:"N1は N2です",meaning:"N1은/는 N2입니다"}],exercises:ex(20)}],
 tests:[{no:"t1",title:"모의고사 1",minutes:60,sections:[{name:"문자·어휘",exercises:ex(3)},{name:"독해",passages:[{text:"きょうは 雨です。",p:"",k:"오늘은 비입니다."}],exercises:ex(2).map(x=>({...x,passage:0}))}]}]};
(async()=>{
 const {b,ctx,p,errs,go}=await login({width:1280,height:900});
 await ctx.route('**/book-index.js*',r=>r.fulfill({contentType:'text/javascript',body:'globalThis.PolyglotBookIndex={"ja/N5":{"lang":"ja","level":"N5","units":4,"reviews":1,"tests":1}};'}));
 await ctx.route('**/book-ja-N5.js*',r=>r.fulfill({contentType:'text/javascript',body:'(globalThis.PolyglotBooks??={})["ja/N5"]='+JSON.stringify(book)+';'}));
 await p.reload();await p.waitForSelector('#sidebar',{timeout:20000});
 const shot=n=>p.screenshot({path:__dirname+'/book-'+n+'.png',fullPage:false});
 await go('#ja');console.log('hub strip:',await p.locator('.hub-books a').count(),'menu:',await p.locator('.nav-item[href="#book/ja"]').count());
 await go('#book/ja');await shot('shelf');console.log('shelf items',await p.locator('.bk-shelf-item').count(),'links',await p.locator('a.bk-shelf-item').count());
 await go('#book/ja/N5',2500);await shot('toc');console.log('toc rows',await p.locator('.bk-row').count(),'active menu',await p.locator('.nav-item.active').getAttribute('href'));
 await go('#book/ja/N5/1',2500);await shot('unit');
 console.log('ruby in unit',await p.locator('.bk-unit ruby').count(),'ruby in vocab',await p.locator('.bk-word ruby').count(),'ruby in quiz',await p.locator('.bk-quiz ruby').count());
 for(let i=0;i<10;i++){await p.locator(`[data-bk-pick="${i}"][data-bk-opt="0"]`).click();}
 await p.waitForTimeout(500);
 console.log('score',await p.locator('.bk-score').textContent(),'stored',await p.evaluate(()=>JSON.stringify(state.book)));
 await p.locator('#bk-quiz').scrollIntoViewIfNeeded();await shot('quiz');
 await p.locator('[data-bk-trans]').uncheck();console.log('hidden k',await p.locator('.bk-k[hidden]').count());
 await go('#book/ja/N5',1500);console.log('done rows',await p.locator('.bk-row.done').count());
 await go('#book/ja/N5/r1');console.log('review qs',await p.locator('.bk-q').count());
 await go('#book/ja/N5/t1');console.log('test qs',await p.locator('.bk-q').count(),'passage',await p.locator('.bk-passage-box').count());
 await p.locator('[data-bk-timer-start]').click();await p.waitForTimeout(1200);console.log('timer',await p.locator('.bk-time').textContent());
 await shot('test');
 await p.setViewportSize({width:390,height:844});await go('#book/ja/N5/1');await shot('mobile');
 console.log('scrollW',await p.evaluate(()=>document.documentElement.scrollWidth));
 await go('#book/ko');console.log('ko shelf soon',await p.locator('.bk-shelf-item.soon').count());
 console.log('errors',errs);
 await b.close();
})();
