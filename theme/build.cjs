"use strict";
/* Builds dark.css from the site's style sheets: node theme/build.cjs
   Run it again after changing colours in any style sheet listed in index.html. Do not edit dark.css by hand:
   fixed values and exceptions are in TOKENS, EXACT and theme/extra.css.
   Every colour-bearing declaration is repeated in the same order with its dark value, so the cascade stays the same.
   index.html loads dark.css last and theme.js switches it with the link's media attribute (screen only: paper stays white). */
const fs=require("fs"),path=require("path"),ROOT=path.join(__dirname,"..");
const files=[...fs.readFileSync(path.join(ROOT,"index.html"),"utf8").matchAll(/rel="stylesheet" href="([^"]+\.css)"/g)].map(m=>m[1]).filter(f=>!/fonts|dark\.css/.test(f));

/* ---------- colour: sRGB <-> OKLCH ---------- */
const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4,gam=v=>v<=.0031308?12.92*v:1.055*v**(1/2.4)-.055;
function toLch([r,g,b]){[r,g,b]=[r,g,b].map(v=>lin(v/255));const l=Math.cbrt(.4122214708*r+.5363325363*g+.0514459929*b),m=Math.cbrt(.2119034982*r+.6806995451*g+.1073969566*b),s=Math.cbrt(.0883024619*r+.2817188376*g+.6299787005*b);
 const L=.2104542553*l+.793617785*m-.0040720468*s,A=1.9779984951*l-2.428592205*m+.4505937099*s,B=.0259040371*l+.7827717662*m-.808675766*s;return [L,Math.hypot(A,B),Math.atan2(B,A)];}
function toRgb([L,C,h]){for(let i=0;i<40;i++){const A=C*Math.cos(h),B=C*Math.sin(h),l=(L+.3963377774*A+.2158037573*B)**3,m=(L-.1055613458*A-.0638541728*B)**3,s=(L-.0894841775*A-1.291485548*B)**3;
 const c=[4.0767416621*l-3.3077115913*m+.2309699292*s,-1.2684380046*l+2.6097574011*m-.3413193965*s,-.0041960863*l-.7034186147*m+1.707614701*s];
 if(c.every(v=>v>=-.0005&&v<=1.0005)||C<.002)return c.map(v=>Math.round(255*gam(Math.min(1,Math.max(0,v)))));C*=.94;}}
const hex=(rgb,a)=>"#"+[...rgb,...(a<1?[Math.round(a*255)]:[])].map(v=>v.toString(16).padStart(2,"0")).join("");
function parse(s){
 if(/^white$/i.test(s))return [[255,255,255],1];
 let m=/^#([0-9a-f]+)$/i.exec(s);
 if(m){let h=m[1];if(h.length<5)h=[...h].map(x=>x+x).join("");return [[0,2,4].map(i=>parseInt(h.slice(i,i+2),16)),h.length>6?parseInt(h.slice(6,8),16)/255:1];}
 m=/^rgba?\(([^)]*)\)$/i.exec(s);const p=m[1].split(/[\s,\/]+/).filter(Boolean).map(x=>x.endsWith("%")?parseFloat(x)/100:parseFloat(x));return [p.slice(0,3),p[3]??1];
}
/* ---------- light -> dark ---------- */
const PAPER="#1e2328",TOKENS={"--bg":"#15191d","--paper":PAPER,"--ink":"#e7e9e8","--muted":"#a1aaa8","--line":"#343b41","--red":"#c4573f","--wrong":"#c4573f","--red-dark":"#d2674e","--peach":"#3b2b25","--navy":"#33506a","--green":"#4d7e68","--ks-green":"#48706a","--ks-line":"#343b41","--ks-tint":"#2b3136","--ks-ink":"#e7e9e8","--ks-muted":"#a1aaa8","--ks-bg":PAPER};
const EXACT={"#f8f7f3":"#15191d","#fbfaf8":"#15191d","#fbfaf8f5":"#15191df5","#f5f3ed":"#191e22","#f6f4f0":"#191e22"};
function dark(src,role){
 const e=EXACT[src.toLowerCase()];if(e&&role==="bg")return e;
 const [rgb,a]=parse(src);let [L,C,h]=toLch(rgb);
 if(role==="shadow")return hex([0,0,0],Math.min(.7,a*2.4));
 if(role==="bg"){
  if(a<.85)return L>.8?hex(rgb,a*.5):src;           /* veils over pictures */
  if(L>.72){if(C<.008||C<.032&&h>1&&h<2){C=.012;h=4.35;}           /* beige becomes the same cool grey as the cards */
   L=.253+(1-L)*.95;C=Math.min(C*1.1,.055);L=Math.min(L,.42);}
  else if(L<.43){L=.43;}
 }else if(role==="line"){
  if(a<.85)return src;
  if(L>.8){if(C<.008||C<.032&&h>1&&h<2){C=.014;h=4.35;}L=.315+(1-L)*.6;C=Math.min(C,.04);}else if(L<.6)L=.6;
 }else{                                              /* text and icons */
  if(L>.86||a<.5)return src;
  L=L>.65?.65:1.03-.55*L;C*=.85;
 }
 return hex(toRgb([L,C,h]),a);
}
const ROLE=p=>/^(color|fill|stroke|caret-color|-webkit-text-fill-color|text-decoration|text-decoration-color)$/.test(p)?"text":/^background/.test(p)?"bg":/^(border|outline|column-rule)/.test(p)&&!/radius|collapse|spacing|image/.test(p)?"line":/shadow|^filter$/.test(p)?"shadow":p.startsWith("--")?(/bg|paper|tint|soft/.test(p)?"bg":/line|border/.test(p)?"line":/color/.test(p)?null:"text"):null;
const ACCENT=/var\((--(?:wrong|red|red-dark|green|navy|course-color|lang-color|ks-green|c))(?:\s*,(?:[^()]|\([^()]*\))*)?\)/g;
function value(p,v){
 if(TOKENS[p])return TOKENS[p];
 const role=ROLE(p);if(!role)return null;
 return v.split(/(url\((?:"[^"]*"|'[^']*'|[^)]*)\))/).map((part,i)=>{
  if(i%2)return part;
  if(role==="bg")part=part.replace(/var\(--lang-tint[^)]*\)/g,"color-mix(in srgb,var(--lang-color) 24%,"+PAPER+")");
  if(role==="bg")part=part.replace(/var\(--ink[^)]*\)/g,"#50606a");
  part=part.replace(/#[0-9a-f]{3,8}\b|rgba?\([^)]*\)|\bwhite\b/gi,m=>dark(m,role));
  /* Accent colours stay for buttons; as text they are lightened. */
  if(role==="text")part=part.replace(/var\(--navy\)/g,"var(--ink)");
  if(role==="text"&&!p.startsWith("--"))part=part.replace(ACCENT,"color-mix(in oklab,var($1) 56%,#fff)");
  return part;
 }).join("");
}
/* ---------- a small CSS reader: rules, @media nesting, strings and url() ---------- */
function split(s,sep){const out=[];let d=0,q="",cur="";for(let i=0;i<s.length;i++){const c=s[i];if(q){if(c===q&&s[i-1]!=="\\")q="";}else if(c==='"'||c==="'")q=c;else if(c==="("||c==="{")d++;else if(c===")"||c==="}")d--;else if(c===sep&&!d){out.push(cur);cur="";continue;}cur+=c;}out.push(cur);return out;}
function read(css){
 let out="",i=0;
 while(i<css.length){
  let q="",j=i;for(;j<css.length;j++){const c=css[j];if(q){if(c===q)q="";}else if(c==='"'||c==="'")q=c;else if(c==="{"||c===";")break;}
  if(j>=css.length)break;const head=css.slice(i,j).trim();if(css[j]===";"){i=j+1;continue;}
  let d=1,k=j+1;q="";for(;d&&k<css.length;k++){const c=css[k];if(q){if(c===q)q="";}else if(c==='"'||c==="'")q=c;else if(c==="{")d++;else if(c==="}")d--;}
  const body=css.slice(j+1,k-1);i=k;
  if(/^@media/.test(head)){if(/\bprint\b/.test(head))continue;const inner=read(body);if(inner)out+=head+"{"+inner+"}\n";continue;}
  if(/^@supports/.test(head)){const inner=read(body);if(inner)out+=head+"{"+inner+"}\n";continue;}
  if(head.startsWith("@"))continue;
  const decl=split(body,";").map(x=>{const n=x.indexOf(":");if(n<0)return "";const p=x.slice(0,n).trim().toLowerCase(),v=value(p,x.slice(n+1).trim());return v==null?"":p+":"+v;}).filter(Boolean);
  if(decl.length)out+=head.replace(/\s+/g," ")+"{"+decl.join(";")+"}\n";
 }
 return out;
}
const strip=s=>s.replace(/\/\*[\s\S]*?\*\//g,"");
let css='@charset "utf-8";\n/* Built by theme/build.cjs from '+files.join(", ")+". Do not edit. */\n";
for(const f of files)css+="/* "+f+" */\n"+read(strip(fs.readFileSync(path.join(ROOT,f),"utf8").replace(/@charset[^;]*;/,"")));
css+="/* theme/extra.css */\n"+strip(fs.readFileSync(path.join(__dirname,"extra.css"),"utf8")).trim()+"\n";
fs.writeFileSync(path.join(ROOT,"dark.css"),css);console.log("dark.css",Math.round(css.length/1024)+" KB");
