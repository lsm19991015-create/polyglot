"use strict";
/* The look of each language: a theme (accent, page tint and a drawn ornament) and how its text is set
   (typeface, size, line and letter spacing). Chosen on #display, kept with the learner's records
   (state.settings.look.<lang> = {theme,font,size,line,gap}), applied on every render for the language in use.
   Styles: look.css. Light or dark is a separate choice of the device (theme.js). */
(()=>{
/* ---------- drawings ---------- */
const N=n=>+n.toFixed(1);
const rep=(n,f)=>Array.from({length:n},(_,i)=>f(i)).join("");
/* A five-petal blossom: notched petals (cherry) or round ones (hibiscus, peony). */
const cherry=(x,y,r,c,c2,rot=0)=>'<g transform="translate('+x+' '+y+') rotate('+rot+') scale('+N(r/20*10)/10+')">'+rep(5,i=>'<path transform="rotate('+i*72+')" d="M0 0C-9-5-9-15-4-20L0-17 4-20C9-15 9-5 0 0Z" fill="'+c+'"/>')+rep(5,i=>'<path transform="rotate('+(i*72)+')" d="M0-2V-9" stroke="'+c2+'" stroke-width=".9" stroke-linecap="round"/><circle transform="rotate('+(i*72)+')" cy="-10" r="1.1" fill="'+c2+'"/>')+'<circle r="2" fill="'+c2+'"/></g>';
const petal=(x,y,s,rot,c)=>'<path transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')" d="M0 0C-5-4-5-10-2-13L0-11 2-13C5-10 5-4 0 0Z" fill="'+c+'"/>';
const maple=(x,y,s,rot,c)=>'<path transform="translate('+x+' '+y+') rotate('+rot+') scale('+s+')" d="M0 14 1 4 10 9 7 3 16 1 8-3 12-10 5-7 3-17 0-22-3-17-5-7-12-10-8-3-16 1-7 3-10 9-1 4Z" fill="'+c+'"/>';
const leaf=(x,y,l,rot,c)=>'<path transform="translate('+x+' '+y+') rotate('+rot+')" d="M0 0C'+N(l*.3)+' '+N(-l*.16)+' '+N(l*.72)+' '+N(-l*.12)+' '+l+' 0C'+N(l*.72)+' '+N(l*.1)+' '+N(l*.3)+' '+N(l*.13)+' 0 0Z" fill="'+c+'"/>';
const lantern=(x,y,s)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M0-40V-17M0 17V26" stroke="#a8782c" stroke-width="1.6"/><ellipse rx="19" ry="15.5" fill="#c8372d"/><path d="M-9.5-13.4C-14-5-14 5-9.5 13.4M9.5-13.4C14-5 14 5 9.5 13.4M0-15.5V15.5" fill="none" stroke="#e9a13f" stroke-width="1" opacity=".75"/><path d="M-8-17h16v3.4H-8zM-8 13.6h16V17H-8z" fill="#d9a441"/><path d="M-3 26v12M0 26v15M3 26v12" stroke="#d9a441" stroke-width="1.4" stroke-linecap="round"/></g>';
const wave=(y,h,c,o=1)=>'<path d="M0 '+y+rep(6,i=>'q20 '+(i%2?h:-h)+' 40 0')+'V120H0Z" fill="'+c+'" opacity="'+o+'"/>';
const vase=(x,y,s,c,line,deco)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-9-44h18c-1 6-3 8-3 13C6-23 25-17 25 6 25 26 13 32 12 40h-24C-13 32-25 26-25 6c0-23 19-29 19-37 0-5-2-7-3-13Z" fill="'+c+'"/><path d="M-9-41H9M-7-31H7M-24 0c16-4 32-4 48 0M-17 27c11 3 23 3 34 0" fill="none" stroke="'+line+'" stroke-width="1.6"/>'+deco+'</g>';
const stem=(x,w,c,d)=>'<path d="M'+x+' 0V120" stroke="'+c+'" stroke-width="'+w+'"/>'+rep(4,i=>'<path d="M'+(x-w/2-.6)+' '+(16+i*31+d)+'h'+(w+1.2)+'" stroke="#fff" stroke-opacity=".55" stroke-width="1.6"/>');
const bloom=(x,y,s,c1,c2,c3)=>'<g transform="translate('+x+' '+y+') scale('+s+')">'+rep(8,i=>'<ellipse transform="rotate('+i*45+')" cy="-13" rx="9.5" ry="12" fill="'+c1+'"/>')+rep(7,i=>'<ellipse transform="rotate('+(i*51+20)+')" cy="-8" rx="7" ry="8.5" fill="'+c2+'"/>')+rep(5,i=>'<ellipse transform="rotate('+(i*72+8)+')" cy="-4" rx="4.6" ry="5" fill="'+c3+'"/>')+'<circle r="2.6" fill="#f0c75e"/></g>';
const towers=(list,c,lit)=>list.map(([x,w,h,cap])=>'<path d="M'+x+' 120V'+(120-h)+'h'+w+'V120Z'+(cap?'M'+(x+w/2-1)+' '+(120-h)+'v-'+cap+'h2v'+cap+'Z':'')+'" fill="'+c+'"/>'+(lit?rep(Math.floor(h/13),r=>rep(Math.max(1,Math.floor(w/8)),k=>(r*7+k*5+x)%3?'<path d="M'+(x+3+k*8)+' '+(126-h+r*13)+'h3v5h-3z" fill="'+lit+'"/>':'')):"")).join("");
const tree=(x,y,s,c)=>'<g transform="translate('+x+' '+y+') scale('+s+')"><path d="M-1.6 0h3.2v26h-3.2z" fill="#7b5b45"/><circle cy="-8" r="16" fill="'+c+'"/><circle cx="-11" cy="1" r="11" fill="'+c+'"/><circle cx="11" cy="1" r="11" fill="'+c+'"/></g>';
const ART={
 sakura:()=>'<path d="M240 6C205 10 176 26 140 22M200 15C186 28 176 34 158 42" fill="none" stroke="#7d5a52" stroke-width="3" stroke-linecap="round"/>'+cherry(150,23,17,"#f3b5c6","#c5607f",10)+cherry(182,17,21,"#f8cbd7","#c5607f",40)+cherry(214,14,18,"#f3b5c6","#c5607f",-8)+cherry(162,44,14,"#f8cbd7","#c5607f",25)+cherry(230,34,13,"#f8cbd7","#c5607f",0)+petal(120,52,.9,35,"#f3b5c6")+petal(96,28,.8,-40,"#f8cbd7")+petal(136,84,1,110,"#f8cbd7")+petal(190,74,.9,60,"#f3b5c6")+petal(62,66,.8,15,"#f3b5c6")+petal(212,98,.8,-20,"#f8cbd7"),
 momiji:()=>'<path d="M240 10C210 18 190 14 160 26" fill="none" stroke="#6f4b3b" stroke-width="2.6" stroke-linecap="round"/>'+maple(160,38,1.1,160,"#c8502f")+maple(190,34,1.35,200,"#dc7a35")+maple(222,34,1.2,175,"#b83c2b")+maple(206,66,.95,215,"#e39a45")+maple(130,66,.75,120,"#dc7a35")+maple(98,34,.6,60,"#c8502f")+maple(174,92,.7,30,"#b83c2b")+maple(70,84,.55,150,"#e39a45"),
 fuji:()=>'<circle cx="176" cy="36" r="17" fill="#e58a6b"/><path d="M34 120C84 100 104 46 122 32h16c18 14 38 68 88 88Z" fill="#456a94"/><path d="M122 32h16c7 6 12 17 18 28l-9-5-7 9-9-10-9 11-8-9-10 4c6-11 11-22 18-28Z" fill="#fff"/>'+wave(106,7,"#7fa3c4",.8)+wave(114,6,"#345679"),
 matcha:()=>'<path d="M150 26c-6-7 6-10 0-18M168 28c-6-7 6-10 0-18" fill="none" stroke="#9aa88a" stroke-width="2.4" stroke-linecap="round" opacity=".7"/><ellipse cx="159" cy="48" rx="45" ry="10" fill="#4f5a45"/><path d="M114 48c0 34 16 52 45 52s45-18 45-52Z" fill="#59654d"/><ellipse cx="159" cy="48" rx="40" ry="7.5" fill="#9dba62"/><ellipse cx="150" cy="47" rx="16" ry="2.6" fill="#b9cf82"/><path d="M143 100h32v5h-32z" fill="#454f3c"/>'+leaf(60,92,46,-28,"#7f9f55")+leaf(62,94,40,12,"#9dba62")+leaf(58,92,34,-64,"#658344"),
 dancheong:()=>rep(6,i=>{const x=i*48;return '<path d="M'+(x-24)+' 0h48v8c0 17-10 28-24 34C'+(x-14)+' 36 '+(x-24)+' 25 '+(x-24)+' 8Z" fill="#2f7a6d"/><path d="M'+(x-18)+' 0h36v6c0 13-8 21-18 26C'+(x-10)+' 27 '+(x-18)+' 19 '+(x-18)+' 6Z" fill="#f2ead8"/><path d="M'+(x-14)+' 0h28v5c0 10-6 16-14 20C'+(x-8)+' 21 '+(x-14)+' 15 '+(x-14)+' 5Z" fill="#c94a3b"/><path d="M'+(x-8)+' 0h16v3c0 6-4 9-8 12-4-3-8-6-8-12Z" fill="#e2a93d"/>';})+'<path d="M0 0h240v5H0z" fill="#2c5a86"/>'+rep(5,i=>'<circle cx="'+(24+i*48)+'" cy="35" r="4.6" fill="#2c5a86"/><circle cx="'+(24+i*48)+'" cy="35" r="1.8" fill="#f2ead8"/>'),
 hanok:()=>'<circle cx="60" cy="34" r="15" fill="#ecd9a3"/><path d="M70 74C104 70 118 56 128 44h62c10 12 24 26 50 30v7H70Z" fill="#3f4c58"/><path d="M128 44h62v-5h-62z" fill="#2e3943"/>'+rep(11,i=>'<path d="M'+(131+i*5.6)+' 46Q'+(127+i*6.4)+' 62 '+(96+i*12.6)+' 77" fill="none" stroke="#6b7a87" stroke-width="1.3"/>')+'<path d="M92 81h136v32H92z" fill="#f3ece0"/><path d="M92 81h136v5H92zM100 86h5v27h-5zM140 86h5v27h-5zM180 86h5v27h-5zM217 86h5v27h-5z" fill="#8a5a3e"/><path d="M112 92h22v21h-22zM152 92h22v21h-22zM192 92h20v21h-20z" fill="#fff" stroke="#8a5a3e" stroke-width="1.2"/><path d="M123 92v21M163 92v21M202 92v21" stroke="#8a5a3e"/><path d="M80 113h160v7H80z" fill="#a7a59c"/>',
 celadon:()=>vase(170,64,1.12,"#8fb9a8","#4d8173",'<path d="M-10 18c4-10 2-16 9-21M-1-3c5 0 8-3 11-7-6-1-10 1-11 7ZM-1-3c-5-1-8-4-9-9 6 0 9 3 9 9Z" fill="#fff" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/><path d="M6 14c4-1 7-1 11 1" stroke="#fff" stroke-width="1.4" fill="none"/>')+'<path d="M44 88c10-9 20-9 30 0M60 52c8-7 16-7 24 0M94 78c7-6 14-6 21 0" fill="none" stroke="#8fb9a8" stroke-width="2.6" stroke-linecap="round" opacity=".7"/>',
 mugunghwa:()=>[[170,52,1.5],[216,82,1],[120,90,.9]].map(([x,y,s],k)=>'<g transform="translate('+x+' '+y+') rotate('+k*24+') scale('+s+')">'+rep(5,i=>'<path transform="rotate('+i*72+')" d="M0 0C-16-6-15-25-6-27-2-28 2-28 6-27 15-25 16-6 0 0Z" fill="'+(i%2?"#d9a7cf":"#e4bcdc")+'"/><path transform="rotate('+i*72+')" d="M0 0C-5-3-4-12 0-15 4-12 5-3 0 0Z" fill="#b0355f"/>')+'<path d="M0 0 5-15" stroke="#f5e3a5" stroke-width="3" stroke-linecap="round"/></g>').join("")+leaf(196,40,34,-30,"#6f9a6e")+leaf(142,66,30,150,"#5b865c"),
 london:()=>'<path d="M0 104h240v16H0z" fill="#a9bccb"/>'+'<path d="M176 112V44l3-5h16l3 5v68Z" fill="#c9a868"/><path d="M179 39 187 16l8 23Z" fill="#54708a"/><circle cx="187" cy="52" r="7" fill="#fff" stroke="#54708a" stroke-width="1.6"/><path d="M187 48v4l3 2" fill="none" stroke="#30475c" stroke-width="1.3"/><path d="M181 66h2v40h-2zM186 66h2v40h-2zM191 66h2v40h-2z" fill="#a98847"/><path d="M198 112V80h42v32Z" fill="#d6ba80"/>'+rep(5,i=>'<path d="M'+(203+i*8)+' 86h3v20h-3z" fill="#a98847"/>')+'<path d="M60 78h84v28H60z" fill="#b8372f"/><path d="M60 78c0-5 3-8 8-8h68c5 0 8 3 8 8Z" fill="#a22d27"/><path d="M66 76h72v8H66zM66 90h50v7H66z" fill="#f4e9d4"/><path d="M84 76v8M102 76v8M120 76v8M84 90v7M102 90v7" stroke="#b8372f" stroke-width="2"/><circle cx="78" cy="106" r="6" fill="#2d3740"/><circle cx="128" cy="106" r="6" fill="#2d3740"/>',
 newyork:()=>'<circle cx="54" cy="30" r="11" fill="#f0dca0"/>'+towers([[64,18,40],[92,22,62],[128,18,48],[206,24,56]],"#5d6f95","#f3cf7a")+towers([[78,16,34],[112,18,40],[148,22,82,16],[176,20,64],[196,14,38],[226,14,44]],"#33456d","#f3cf7a"),
 campus:()=>'<path d="M112 112V66h84v46Z" fill="#b5654a"/><path d="M106 66 154 46l48 20Z" fill="#6d4336"/><path d="M146 46V26h16v20Z" fill="#c47a5c"/><path d="M143 26 154 12l11 14Z" fill="#6d4336"/><circle cx="154" cy="35" r="4.6" fill="#f7ecd6"/>'+rep(6,i=>i===2||i===3?"":'<path d="M'+(118+i*13)+' 76h7v12h-7zM'+(118+i*13)+' 94h7v12h-7z" fill="#f7ecd6"/>')+'<path d="M147 112V90c0-9 14-9 14 0v22Z" fill="#f7ecd6"/>'+tree(90,88,1,"#dc8a3a")+tree(216,86,1.05,"#c8562f")+tree(60,96,.7,"#e6b04c")+'<path d="M30 112h210v8H30z" fill="#a9ad72"/>'+leaf(128,24,9,40,"#dc8a3a")+leaf(196,30,9,120,"#c8562f")+leaf(78,48,8,80,"#e6b04c"),
 ocean:()=>'<circle cx="80" cy="34" r="13" fill="#f0c98a"/><path d="M152 84V24c22 14 32 34 34 54ZM147 84V36c-16 14-24 30-26 44Z" fill="#fff" stroke="#6b98ab" stroke-width="1.4"/><path d="M112 86h84l-12 16h-58Z" fill="#b65a43"/>'+wave(98,6,"#7fb6c2",.9)+wave(108,6,"#3f8296")+'<path d="M206 40q6-6 12 0q6-6 12 0M44 62q5-5 10 0q5-5 10 0" fill="none" stroke="#6f8b96" stroke-width="1.8" stroke-linecap="round"/>',
 lantern:()=>'<path d="M60 0C110 14 180 14 240 2" fill="none" stroke="#a8782c" stroke-width="1.6"/>'+lantern(112,46,.86)+lantern(164,58,1.12)+lantern(214,46,.9),
 porcelain:()=>vase(172,64,1.12,"#cfe0f2","#2f5f9e",'<path d="M-15 14c2-12 12-14 15-5 4-10 15-6 15 6M0 9v12M-8 20c4-3 12-3 16 0" fill="none" stroke="#2f5f9e" stroke-width="2" stroke-linecap="round"/><circle cy="4" r="3" fill="#2f5f9e"/>')+'<path d="M36 90c0-9 13-9 13 0s-9 7-7 1M66 60c0-8 12-8 12 0s-8 6-6 1M98 92c0-8 12-8 12 0s-8 6-6 1" fill="none" stroke="#6d92c2" stroke-width="2.2" stroke-linecap="round" opacity=".75"/>',
 bamboo:()=>stem(222,11,"#5f8f58",0)+stem(196,8,"#7dab6c",12)+stem(170,6,"#94bd80",5)+leaf(216,34,44,165,"#4f7f4d")+leaf(216,36,38,195,"#6f9f62")+leaf(192,62,46,172,"#5f8f58")+leaf(192,64,36,205,"#83b072")+leaf(168,28,36,160,"#6f9f62")+leaf(168,88,40,178,"#4f7f4d"),
 peony:()=>leaf(150,82,46,160,"#5f8a62")+leaf(196,84,40,30,"#4c7551")+leaf(208,40,32,-20,"#6f9a6e")+bloom(172,58,1.55,"#e59ab0","#d16a8c","#b3426b")+bloom(220,96,.85,"#f0bccb","#e08fa9","#c65f84")+bloom(112,98,.7,"#f0bccb","#e08fa9","#c65f84")
};
const svg=(id,cls)=>'<svg class="'+cls+'" viewBox="0 0 240 120" preserveAspectRatio="xMaxYMid slice" aria-hidden="true">'+(ART[id]?.()||"")+'</svg>';

/* ---------- themes: [id, name, accent, page tint, picture's sky, ornament: upright or upside down (branches and eaves)] ---------- */
/* The default: the site exactly as it is without a theme. */
const PLAIN=["plain","기본","#b94e38","#f8f3ea","#f3ece2",""];
const THEMES={
 ja:[["sakura","벚꽃","#b3486a","#fdeef3","#fdeef2","flip"],["momiji","단풍","#b0452a","#fbeee2","#fbeedd","flip"],["fuji","후지산","#36608f","#eaf1f8","#dfeaf4","bottom"],["matcha","말차","#567336","#f0f4e4","#eef2df","bottom"]],
 ko:[["dancheong","단청","#24736a","#e9f4f0","#eaf3ee","flip"],["hanok","한옥","#4a5f74","#eff1f2","#e4eaee","bottom"],["celadon","청자","#3b7566","#eaf4ef","#e6f1ec","bottom"],["mugunghwa","무궁화","#93487f","#f8eef6","#f7ecf5","bottom"]],
 en:[["london","런던","#ad3a33","#f4f1ee","#e6edf2","bottom"],["newyork","뉴욕의 밤","#43568f","#edeff7","#c9d2ea","bottom"],["campus","가을 캠퍼스","#a04f2c","#faf0e5","#f8ecd9","bottom"],["ocean","바다","#28708a","#e8f3f6","#dff0f4","bottom"]],
 zh:[["lantern","홍등","#b2322b","#fcefeb","#fbece2","bottom"],["porcelain","청화백자","#2f5f9e","#ebf1f9","#e3ecf7","bottom"],["bamboo","대나무","#44753f","#edf5e9","#eaf3e4","bottom"],["peony","모란","#a83f68","#fbeef3","#fbedf1","bottom"]]
};
const FONTS={
 ja:[["","고딕"],["mincho","명조","'Noto Serif JP Variable'","noto-serif-jp"],["klee","교과서체","'Klee One'","klee-one"]],
 ko:[["","고딕"],["serif","명조","'Noto Serif KR Variable'","noto-serif-kr"],["dodum","고운돋움","'Gowun Dodum'","gowun-dodum"]],
 en:[["","고딕"],["serif","세리프","'Source Serif 4 Variable'","source-serif"],["legible","읽기 쉬운 글꼴","'Atkinson Hyperlegible'","atkinson"]],
 zh:[["","고딕"],["song","송체","'Noto Serif SC Variable'","noto-serif-sc"],["kai","해서체","'LXGW WenKai'","lxgw-wenkai"]]
};
const SIZES=[["-1","작게",.92],["0","보통",1],["1","크게",1.12],["2","더 크게",1.25],["3","아주 크게",1.4]],SPACE=[["-1","좁게"],["0","보통"],["1","넓게"]];
const SAMPLE={ja:["桜の下で、友だちとお弁当を食べました。","벚꽃 아래에서 친구와 도시락을 먹었습니다."],ko:["비가 그친 뒤 골목길을 천천히 걸었어요.","I walked slowly down the alley after the rain stopped."],en:["We watched the lights come on across the river.","강 건너에 불빛이 켜지는 것을 바라봤습니다."],zh:["春天来了，公园里的花都开了。","봄이 와서 공원의 꽃이 모두 피었습니다."]};
const BASE=Object.fromEntries(LANG_CODES.map(c=>[c,LMETA[c].color]));

const get=c=>state.settings.look?.[c]||{};
const list=c=>[PLAIN,...THEMES[c]];
const themeOf=c=>THEMES[c].find(t=>t[0]===get(c).theme)||PLAIN;
const fontOf=c=>FONTS[c].find(f=>f[0]===(get(c).font||""))||FONTS[c][0];
/* Typefaces come in small pieces: only the ones a page uses are fetched, and only after the learner picks the face. */
function load(dir){if(!dir||document.querySelector('link[data-face="'+dir+'"]'))return;const l=document.createElement("link");l.rel="stylesheet";l.dataset.face=dir;l.href="assets/fonts/"+dir+"/font.css";document.head.append(l);}
function apply(route){
 if(!viewer)return;
 const c=currentLang(route??currentRoute),t=themeOf(c),g=get(c),f=fontOf(c),root=document.documentElement,st=root.style,dark=globalThis.PolyglotTheme?.dark,a=t[2];
 for(const x of LANG_CODES){const y=themeOf(x);LMETA[x].color=y===PLAIN?BASE[x]:y[2];}
 const vars={},put=(k,v)=>{vars[k]=v;};
 if(t!==PLAIN){
 put("--red",dark?"color-mix(in oklab,"+a+" 88%,#fff)":a);put("--red-dark",dark?a:"color-mix(in oklab,"+a+" 88%,#000)");
 put("--bg",dark?"color-mix(in oklab,#15191d 93%,"+a+")":"color-mix(in oklab,"+t[3]+" 46%,#fdfdfc)");
 put("--side",dark?"color-mix(in oklab,#1a1f23 91%,"+a+")":"color-mix(in oklab,"+t[3]+" 84%,#f7f6f3)");
 put("--soft",dark?"color-mix(in oklab,#272d32 86%,"+a+")":t[3]);
 }
 for(const k of ["--red","--red-dark","--bg","--side","--soft"])if(vars[k])st.setProperty(k,vars[k]);else st.removeProperty(k);
 document.querySelector('meta[name="theme-color"]')?.setAttribute("content",dark?"#15191d":t===PLAIN?"#fbfaf8":t[3]);
 load(f[3]);if(f[2])st.setProperty("--learn",f[2]);
 const set=(k,v)=>{if(v)root.dataset[k]=v;else delete root.dataset[k];};
 set("themed",t===PLAIN?"":t[0]);set("learn",f[2]?c:"");set("line",g.line&&g.line!=="0"?(g.line==="1"?"wide":"tight"):"");set("gap",g.gap&&g.gap!=="0"?(g.gap==="1"?"wide":"tight"):"");
 const z=SIZES.find(s=>s[0]===g.size)?.[2]||1;set("size",z===1?"":String(z));st.setProperty("--zoom",z);
}
/* The ornament behind ordinary pages; study mode has none. */
function ornament(route){const t=themeOf(currentLang(route));return t[5]?'<div class="look-deco '+t[5]+'" aria-hidden="true">'+svg(t[0],"")+'</div>':"";}

/* ---------- #display/<lang> ---------- */
function page(code){
 const c=LANG_CODES.includes(code)?code:currentLang("display"),g=get(c),t=themeOf(c),m=LMETA[c];FONTS[c].forEach(f=>load(f[3]));
 const seg=(k,items,cur)=>'<div class="look-seg" role="group" aria-label="'+({size:"글자 크기",line:"줄 간격",gap:"글자 간격"})[k]+'">'+items.map(([v,n])=>'<button type="button" data-look="'+k+'" data-value="'+v+'" aria-pressed="'+(v===cur)+'"'+(k==="size"?' style="--s:'+(13+(+v+1)*2)+'px"':'')+'>'+(k==="size"?'<i aria-hidden="true">가</i>':'')+n+'</button>').join("")+'</div>';
 const row=(n,html)=>'<div class="look-row"><b>'+n+'</b>'+html+'</div>';
 return pageHead("화면 꾸미기","")+'<nav class="look-tabs" aria-label="꾸밀 언어">'+LANG_CODES.map(x=>'<a href="#display/'+x+'"'+(x===c?' aria-current="page"':'')+'><i class="lc-glyph" lang="'+LMETA[x].attr+'" style="--lang-color:'+LMETA[x].color+'" aria-hidden="true">'+esc(LMETA[x].glyph)+'</i>'+esc(LMETA[x].name)+'</a>').join("")+'</nav>'+
 '<section class="look-themes" role="group" aria-label="테마">'+list(c).map(x=>'<button type="button" class="look-card" data-look="theme" data-value="'+x[0]+'" aria-pressed="'+(x===t)+'" style="--a:'+x[2]+';--sky:'+x[4]+'"><span class="look-art">'+(x===PLAIN?'<img src="assets/mark.svg" alt="">':svg(x[0],""))+'</span><span class="look-name"><i></i>'+x[1]+ic("check",15)+'</span></button>').join("")+'</section>'+
 '<section class="panel look-text"><div class="look-sample"><p class="look-t" lang="'+m.attr+'" data-no-furi>'+SAMPLE[c][0]+'</p><p class="look-k"'+(c==="ko"?' lang="en"':'')+'>'+SAMPLE[c][1]+'</p></div>'+
  row("글꼴",'<div class="look-fonts" role="group" aria-label="글꼴">'+FONTS[c].map(f=>'<button type="button" data-look="font" data-value="'+f[0]+'" aria-pressed="'+(f===fontOf(c))+'"><span lang="'+m.attr+'" style="font-family:'+(f[2]?f[2]+",":"")+'var(--font-'+(c==="en"?"ko":c)+')!important">'+({ja:"あ永",ko:"가나",en:"Aa",zh:"永字"})[c]+'</span>'+f[1]+'</button>').join("")+'</div>')+
  row("글자 크기",seg("size",SIZES,g.size||"0"))+row("줄 간격",seg("line",SPACE,g.line||"0"))+row("글자 간격",seg("gap",SPACE,g.gap||"0"))+
  '<div class="look-foot"><button type="button" class="btn" data-look="all">크기와 간격을 모든 언어에 적용</button><button type="button" class="plain" data-look="reset">기본값으로</button></div></section>'+
 '<section class="panel look-mode">'+(globalThis.PolyglotTheme?.picker()||"")+'</section>';
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-look]");if(!b||!viewer)return;
 const c=currentLang(currentRoute),k=b.dataset.look,all=state.settings.look||(state.settings.look={}),g={...get(c)};
 if(k==="all"){for(const x of LANG_CODES)all[x]={...get(x),size:g.size||"0",line:g.line||"0",gap:g.gap||"0"};toast("모든 언어에 적용했습니다.");}
 else if(k==="reset"){delete all[c];toast("기본값으로 되돌렸습니다.");}
 else{g[k]=b.dataset.value;all[c]=g;}
 persist();render(false);document.querySelector('[data-look="'+k+'"]'+(b.dataset.value!==undefined?'[data-value="'+b.dataset.value+'"]':''))?.focus({preventScroll:true});
});
document.addEventListener("polyglot:theme",()=>{if(viewer)render(false);});
globalThis.PolyglotLook={apply,ornament,page,themes:THEMES,fonts:FONTS,art:svg};
})();
