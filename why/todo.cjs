/* Prints questions and marks the options that still need a reason.
     node why/todo.cjs ja/N5 u01 u10        units u01 to u10
     node why/todo.cjs lt/ko/L2 e1          one level test round
     node why/todo.cjs q/ja N5-1 N5-12      lesson quizzes; s/ja scene lessons, c/ja grammar comparisons, p/ja readings (no unit: lists the units)
   "=" is the answer, "?" needs a reason, "·" is already explained by the text after "=>". */
const {load,open,units}=require("./source.cjs"),[group,from,to=from]=process.argv.slice(2);
const all=units(group),a=all.indexOf(from),b=all.indexOf(to);if(a<0||b<0){console.log("units:",all.join(" "));process.exit(1);}
for(const u of all.slice(a,b+1)){const {list}=load(group,u);console.log("@"+u);let shown="";
 list.forEach((q,n)=>{const x=q.x;if(!x.options.some((_,i)=>open(q,i)))return;
  if(q.text&&q.text!==shown){shown=q.text;console.log("  [글] "+q.text.replace(/\n+/g," / "));}
  if(Array.isArray(x.script))console.log("  [듣기] "+x.script.map(l=>(l.s?l.s+": ":"")+l.t).join(" / "));
  console.log((n+1)+" "+x.q.replace(/\n+/g," | ")+"  "+x.options.map((o,i)=>(i===x.answer?"=":open(q,i)?"?":"·")+(i+1)+")"+o).join("  "));
  console.log("   => "+x.explain);});}
