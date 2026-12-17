const fs=require('fs');globalThis.KotobaScene=Object.assign(id=>id,{has:()=>true});
eval(fs.readFileSync('/home/user/polyglot-site/scene-pick.js','utf8'));
const rows=fs.readFileSync('/tmp/claude-0/s/073101856342/scratchpad/unify/titles.tsv','utf8').trim().split('\n').map(l=>l.split('\t'));
for(const [c,k,t,g] of rows)console.log(PolyglotScene.pick(t,k).padEnd(13),c,'|',t);
