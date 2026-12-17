// Script basics: every section of every language renders, quiz runs, pad draws, mobile fits.
const login=require('./login.js');
(async()=>{const {b,p,errs,go}=await login({width:1280,height:860});
 await p.evaluate(()=>{localStorage.setItem('polyglot-ui-lang','ko');speechSynthesis.speak=()=>{};});
 const S={ja:["hira","kata","sounds","rules","quiz","write"],ko:["consonants","vowels","final","build","rules","quiz","write"],en:["abc","phonics","pairs","quiz","write"],zh:["tones","initials","finals","rules","strokes","quiz","write"]};
 const bad=[];
 for(const l of Object.keys(S)){
  await go('#'+l,1500);const strip=await p.locator('.sc-strip').count();const nav=await p.locator('#sidebar a[href="#script/'+l+'"]').count();
  console.log(l,'strip',strip,'nav',nav);
  for(const s of S[l]){await go('#script/'+l+'/'+s,700);
   const r=await p.evaluate(()=>({cells:document.querySelectorAll('main .sc-cell:not(.blank)').length,txt:document.querySelector('main').innerText.length,w:document.documentElement.scrollWidth,active:document.querySelector('#sidebar .nav-item.active')?.getAttribute('href'),tab:document.querySelector('.sc-nav .on')?.textContent,h1:document.querySelector('main h1')?.textContent}));
   console.log(' ',s,JSON.stringify(r));if(r.txt<200||r.w>1280)bad.push(l+'/'+s);
   await p.screenshot({path:__dirname+'/sc-'+l+'-'+s+'.png'});
  }
  // quiz: each pool, answer all 10
  for(const pool of await p.evaluate(l=>Object.keys({ja:0}).length&&[...document.querySelectorAll('x')].map(x=>x),l)){}
  await go('#script/'+l+'/quiz',600);
  const ids=await p.$$eval('[data-sc-quiz]',a=>a.map(x=>x.dataset.scQuiz));const pools=ids.length;
  for(let k=0;k<pools;k++){if(await p.locator('[data-sc-quiz=""]').count())await p.locator('[data-sc-quiz=""]').click();await p.waitForTimeout(150);await p.locator('[data-sc-quiz="'+ids[k]+'"]').click();await p.waitForTimeout(200);
   for(let q=0;q<10;q++){const n=await p.locator('.sc-opt').count();const opts=await p.$$eval('.sc-opt',a=>a.map(x=>x.textContent));if(n<2||new Set(opts).size!==n)bad.push(l+' pool'+k+' q'+q+' opts '+JSON.stringify(opts));
    await p.locator('.sc-opt').nth(q%n).click();await p.waitForTimeout(80);
    if(!await p.locator('.sc-feedback').count())bad.push(l+' nofeedback');
    await p.locator('[data-sc-next]').click();await p.waitForTimeout(80);}
   const res=await p.locator('.sc-result b').textContent().catch(()=>null);if(!res)bad.push(l+' pool'+k+' no result');
   if(k===0)await p.screenshot({path:__dirname+'/sc-'+l+'-result.png'});
  }
  console.log(' pools',pools,'saved',await p.evaluate(()=>localStorage.getItem('pg-script-v1')));
  // pad
  await go('#script/'+l+'/write',800);const box=await p.locator('#sc-pad').boundingBox();
  await p.mouse.move(box.x+60,box.y+60);await p.mouse.down();await p.mouse.move(box.x+200,box.y+220,{steps:8});await p.mouse.up();
  const red=await p.evaluate(()=>{const c=document.querySelector('#sc-pad'),d=c.getContext('2d').getImageData(0,0,c.width,c.height).data;let n=0;for(let i=0;i<d.length;i+=4)if(d[i]>170&&d[i+1]<100)n++;return n;});
  console.log(' pad red px',red);if(red<500)bad.push(l+' pad');
  await p.locator('[data-sc-move="1"]').click();await p.waitForTimeout(200);await p.screenshot({path:__dirname+'/sc-'+l+'-write2.png'});
 }
 await go('#script/ko/build',600);await p.locator('[data-sc-build="initial:2"]').click();await p.locator('[data-sc-build="vowel:8"]').click();await p.locator('[data-sc-build="final:4"]').click();await p.waitForTimeout(200);
 console.log('built',await p.locator('.sc-block b').textContent(),await p.locator('.sc-block small').textContent());
 await p.setViewportSize({width:390,height:844});
 for(const u of ['#script/ja/hira','#script/ko/consonants','#script/ko/build','#script/en/abc','#script/en/pairs','#script/zh/tones','#script/zh/strokes','#script/ja/write','#script/ko/final']){await go(u,700);const w=await p.evaluate(()=>document.documentElement.scrollWidth);if(w>390)bad.push('mobile '+u+' '+w);await p.screenshot({path:__dirname+'/scm-'+u.split('/').slice(1).join('-')+'.png'});}
 console.log('bad',bad);console.log('errors',errs);await b.close();})();
