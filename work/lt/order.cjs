const fs=require("fs");
for(const f of process.argv.slice(2)){const x=JSON.parse(fs.readFileSync(f));x.sections.forEach((S,si)=>S.exercises.forEach((q,i)=>{
 const m=q.q.match(/[:：]\s*(.+)$/);if(!m||!/ \/ /.test(m[1]))return;const c=m[1].split(/\s*\/\s*/).map(s=>s.trim());
 const a=q.options[q.answer].replace(/[，。,.？！?! ]/g,"");const j=c.join("").replace(/[，。,.？！?! ]/g,"");
 if(a.toLowerCase()===j.toLowerCase())console.log(f,S.type||si,i+1,m[1],"=>",q.options[q.answer]);}))}
