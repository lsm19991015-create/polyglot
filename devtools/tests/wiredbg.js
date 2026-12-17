const login=require('./login.js');
(async()=>{const {b,p,go}=await login();await go('#courses/N5',1800);
console.log(await p.evaluate(()=>{const w=PolyglotScene.byKey('ja:N5-0');const e=document.querySelector('.lesson-row .scene-thumb');return [typeof PolyglotScene.byKey,Object.keys(globalThis.PolyglotSceneSpecs||{}).length,!!globalThis.PolyglotCompose,w.length,w.slice(0,150),e.innerHTML.slice(0,150)].join('\n')}));await b.close();})();
