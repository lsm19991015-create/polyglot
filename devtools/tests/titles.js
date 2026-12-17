const vm=require('vm'),fs=require('fs');const ctx={window:{},globalThis:{}};ctx.globalThis=ctx;ctx.window=ctx;vm.createContext(ctx);
for(const f of ['beginner.js','advanced.js','practice.js','lang-en.js','lang-zh.js'])try{vm.runInContext(fs.readFileSync(f,'utf8'),ctx);}catch(e){console.error(f,e.message)}
const out=[];
const L=ctx.KOTOBA_LANG||{};for(const [c,lv] of Object.entries(L))for(const [k,arr] of Object.entries(lv))for(const x of arr)out.push(c+'/'+k+'\t'+x.kind+'\t'+x.title+'\t'+(x.goal||''));
for(const k of Object.keys(ctx))if(/DATA|COURSE|LESSON|PRACTICE/i.test(k))console.error('global',k);
fs.writeFileSync('/tmp/claude-0/s/073101856342/scratchpad/unify/titles.tsv',out.join('\n'));console.log(out.length);
const more=[];
for(const g of ['KOTOBA_BEGINNER','KOTOBA_ADVANCED','KOTOBA_PRACTICE']){const o=ctx[g]||{};for(const [k,arr] of Object.entries(o))for(const x of (Array.isArray(arr)?arr:[]))more.push('ja/'+k+'\t'+(x.kind||x.type||'')+'\t'+(x.title||'')+'\t'+(x.goal||x.summary||''));}
fs.appendFileSync('/tmp/claude-0/s/073101856342/scratchpad/unify/titles.tsv','\n'+more.join('\n'));console.log('ja',more.length);
