(function () {
  'use strict';
  // Original scene artwork. Only fixed artist-authored markup enters this renderer.
  const ink='#38475a', mint='#8bcfbe', rose='#f4a9aa', blue='#adc8ee', butter='#f9d78d', ivory='#fffaf0', lilac='#c6b9e9', skin='#f4c9ab', hair='#725b66', white='#fff';
  const rect=(x,y,w,h,fill=ivory,r=7,stroke=ink)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const circ=(x,y,r,fill=ivory,stroke=ink)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" stroke="${stroke}"/>`;
  const path=(d,fill='none',stroke=ink)=>`<path d="${d}" fill="${fill}" stroke="${stroke}"/>`;
  const layer=(x,y,s,markup)=>`<g transform="translate(${x} ${y}) scale(${s})">${markup}</g>`;
  const ground=(x,y,w,h=9)=>`<ellipse cx="${x}" cy="${y}" rx="${w}" ry="${h}" fill="#546277" opacity=".13"/>`;
  const person=(x,y,s,shirt=mint,flip=false)=>layer(x,y,s,`<g transform="scale(${flip?-1:1} 1)">`+
    path('M-22 64v23l-10 6h20l4-30m20 0 2 30h20l-10-6V64',ink)+
    path('M-33 71V50c0-21 12-30 34-30s34 9 34 30v21Z',shirt)+
    path('M-20 48v20m39-20v19')+
    path('M-8 18v8q8 8 16 0v-8',skin)+circ(0,0,22,skin)+
    path('M-22 1v-9q0-16 20-18 20-2 24 19-17-3-23-10-7 15-21 18Z',hair)+
    circ(-7,3,1.4,ink,'none')+circ(8,3,1.4,ink,'none')+path('M-3 10q4 3 8-1')+
    circ(-12,8,2.3,rose,'none')+circ(13,8,2.3,rose,'none')+'</g>');
  const windowArt=(x,y,w,h,fill='#e4f1fa')=>rect(x,y,w,h,fill,6)+path(`M${x+w/2} ${y}v${h}m${-w/2} ${-h/2}h${w}`);
  const plant=(x,y,s)=>layer(x,y,s,path('M0 29C-1 15 0 4 4-7m-4 25C-2 10-9 6-16 5m16 6Q9 2 16 2')+
    path('M5 3C-3 1 1-11 7-16 13-4 9 1 5 3Zm-7 13C-13 18-20 8-21 1-10 0-4 6-2 16Zm5-3C6 1 17-2 23 0 19 9 11 14 3 13Z',mint)+path('M-14 28h29l-5 25H-9Z',rose));
  const bag=(x,y,s=1,fill=butter)=>layer(x,y,s,path('M12 13V6a6 6 0 0 1 12 0v7')+rect(2,12,32,41,fill,6)+path('M13 22v24m10-24v24')+circ(9,54,2.5,ink)+circ(27,54,2.5,ink));
  const box=(x,y,s=1,fill=butter)=>layer(x,y,s,path('M1 11 12 1h32l7 10v34H1Z',fill)+path('M1 11h50m-34 0 5-10m10 0 3 10v14l-4-2-4 2V11m-19 25h13'));
  const star=(x,y,s=1)=>layer(x,y,s,path('M0-8q1 7 8 8-7 1-8 8-1-7-8-8 7-1 8-8Z',butter,'none'));
  const frame=(sky,floor,draw)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 560 230" width="560" height="230" preserveAspectRatio="xMidYMid meet" aria-hidden="true" focusable="false" style="display:block;width:100%;height:auto"><rect width="560" height="230" fill="${sky}"/><path d="M0 173Q123 157 272 168T560 159V230H0Z" fill="${floor}"/><g stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">${star(55,49,1.2)+star(490,54,.85)+star(522,111,.5)+draw}</g></svg>`;
  const laptop=(x,y,s,fill=blue)=>layer(x,y,s,rect(5,0,94,60,fill,7)+rect(12,7,80,44,ivory,2)+path('M0 62h104v5q-2 5-12 5H12Q2 72 0 67Z',white)+path('M46 65h13'));
  const speech=(x,y,s=1,fill=ivory)=>layer(x,y,s,path('M8 1h60a7 7 0 0 1 7 7v18a7 7 0 0 1-7 7H28L13 42v-9H8a7 7 0 0 1-7-7V8a7 7 0 0 1 7-7Z',fill)+path('M17 12h43M17 22h27'));
  const clock=(x,y)=>circ(x,y,14,white)+path(`M${x} ${y-8}v8l6 4`);
  const table=(x,y,w,fill=butter)=>rect(x,y,w,12,fill,5)+path(`M${x+11} ${y+12}v34m${w-22} -34v34`);
  const envelope=(x,y,s,fill=ivory)=>layer(x,y,s,rect(0,0,109,70,fill,8)+path('M4 6 54 43 105 6M4 64 39 33m66 31L70 33'));
  const pot=(x,y,s)=>layer(x,y,s,rect(0,10,54,29,rose,9)+path('M14 9v-5h25v5M0 16h-8m63 0h8M15-5q-5-5 0-10m13 10q-5-5 0-10m13 10q-5-5 0-10'));
  const pages=(x,y,s,fill=lilac)=>layer(x,y,s,path('M0 10q35-19 69 0 34-19 69 0v63q-34-16-69 0-34-16-69 0Z',fill)+path('M6 6q30-13 63 3 33-16 63-3v59q-32-12-63 3-31-15-63-3Z',white)+path('M69 9v59M17 19q19-4 41 4m-41 11q19-4 41 4m-41 11q19-4 41 4m23-31q19-8 41-4m-41 19q19-8 41-4m-41 19q19-8 41-4'));
  const scenes=Object.assign(Object.create(null), {
    station:()=>frame('#e7f0fc','#d6e4ee',ground(287,196,202)+path('M23 160h517m-517 13h517m-357 32h337m-301 10h292')+
      rect(72,75,172,72,blue,22)+rect(238,75,193,72,ivory,22)+path('M72 126h359v12H72Z',mint)+[90,134,178,256,301,346,391].map(x=>rect(x,92,30,23,white,5)).join('')+circ(125,148,9,ink)+circ(198,148,9,ink)+circ(275,148,9,ink)+circ(392,148,9,ink)+
      path('M130 72V30m-58 0h385')+rect(168,21,96,26,ivory,4)+path('M184 34h26m-6-6 6 6-6 6m18-6h26')+person(144,129,.72,lilac)+bag(171,154,.75,rose)),
    hotel:()=>frame('#f3eafa','#eadcf4',ground(280,196,182)+windowArt(340,44,110,85)+clock(290,59)+plant(452,146,.85)+
      person(304,109,.72,mint,true)+rect(230,137,165,49,lilac,8)+rect(243,143,143,8,'#efe6fc',3,'none')+path('M330 130q0-11 11-11t11 11m-25 1h29')+
      person(169,121,.81,rose)+bag(119,153,.82,butter)+layer(250,158,.7,path('M0 3q12-8 24 0v13H0Z',white)+path('M4 8h16'))),
    airport:()=>frame('#e6f5fa','#cfe5ec',windowArt(90,35,375,109,'#cde8f5')+
      layer(219,68,1.15,path('M4 34 45 44l27-7 21-22 13-2-13 23 50-9 13 3-11 9-54 13-17 23-15 2 9-20-36 6-25-17Z',white))+
      ground(277,203,170)+person(193,122,.76,lilac)+bag(219,153,.82,rose)+rect(310,100,84,86,mint,7)+rect(321,111,62,44,white,5)+path('M338 127h28m-28 12h18M318 169h68')+star(413,59,1.3)),
    restaurant:()=>frame('#fff1df','#f4e1ca',ground(290,194,193)+windowArt(345,40,110,82)+
      person(174,120,.75,rose)+person(362,121,.75,mint,true)+table(179,158,199)+
      layer(215,131,1.1,path('M0 9h73q-6 22-36 22T0 9Z',blue)+path('M5 10q10-12 20-5 11-12 20 0 10-8 22 5')+path('M48 2 77-17M53 5l29-16'))+
      rect(310,130,20,26,white,5)+path('M330 135q14-1 11 6-2 5-11 5')+plant(446,133,.72)),
    shopping:()=>frame('#f9e8ef','#efd8e4',ground(280,198,199)+rect(154,67,255,113,ivory,6)+
      [ivory,rose,ivory,rose,ivory,rose,ivory].map((c,i)=>path(`M${158+i*35} 66h36l7 31q-15 15-40 0Z`,c)).join('')+
      rect(171,112,120,60,'#e5f1f9',4)+path('M231 112v60m-60-25h120')+rect(311,112,79,68,mint,5)+path('M375 143v7')+
      person(121,124,.72,lilac)+layer(144,157,.75,path('M0 11h41l-3 37H3Z',butter)+path('M11 12V7a9 9 0 0 1 18 0v5'))+plant(430,144,.69)),
    home:()=>frame('#fff2e8','#f3dfd6',ground(284,195,205)+windowArt(100,36,100,80)+plant(454,132,.96)+
      rect(244,115,167,71,lilac,19)+rect(231,149,199,35,lilac,12)+rect(256,131,43,27,ivory,8)+rect(315,131,36,27,rose,8)+
      person(155,124,.68,mint)+table(113,155,124,ivory)+pot(188,132,.6)),
    phone:()=>frame('#edf5e6','#e1ebd7',ground(276,192,175)+person(173,121,.81,lilac)+speech(106,38,.74,white)+speech(356,65,.83,butter)+
      layer(255,30,1.27,rect(0,0,69,123,mint,13)+rect(6,15,57,89,white,5)+path('M28 7h13m-11 106h9')+
      rect(13,33,43,15,blue,6,'none')+rect(22,56,34,15,rose,6,'none')+path('M20 41h26m-17 22h20')+circ(34,87,5,mint,'none'))+plant(438,142,.66)),
    meeting:()=>frame('#e9f3fa','#dfeaf2',ground(281,198,213)+rect(184,30,177,79,white,7)+
      path('M207 90h130m-114-5 28-21 22 10 28-32 21 12')+circ(251,64,4,rose)+circ(301,42,4,mint)+
      person(145,121,.65,lilac)+person(278,121,.62,mint)+person(410,123,.65,rose,true)+
      path('M163 148h226l58 36H110Z',butter)+rect(111,184,335,9,ivory,3)+path('M141 193v15m274-15v15')+
      laptop(244,136,.61)+rect(165,154,49,13,white,3)+rect(351,163,42,12,white,3)),
    email:()=>frame('#faedf5','#eddfee',ground(272,188,169)+laptop(185,47,1.9,lilac)+envelope(231,73,.99,white)+
      layer(350,50,1,path('M1 39 78 1 60 64 43 49l-12 12-4-22Z',butter)+path('M27 39 78 1 43 49m-12 12 12-12'))+
      path('M136 141q54 0 72-36m167-72q27-17 60-5','none','#9e91c4')+plant(126,139,.69)),
    shipping:()=>frame('#f8efdf','#efe1cb',ground(297,194,210)+
      rect(121,85,217,84,mint,7)+path('M338 108h56l34 38v23h-90Z',blue)+path('M364 116h24l22 26h-45Z',white)+
      [153,198,243,288].map(x=>path(`M${x} 98v55`)).join('')+circ(167,171,18,ink)+circ(167,171,7,white)+circ(385,171,18,ink)+circ(385,171,7,white)+
      box(240,147,1.18,rose)+box(293,155,.9,butter)+box(95,145,.97,lilac)+path('M144 54h-42m24 14H83','none','#a58a7c')),
    factory:()=>frame('#e9f2ef','#dce9e4',ground(280,193,216)+
      rect(112,142,337,29,lilac,12)+[130,173,216,259,302,345,388,431].map(x=>circ(x,156,7,white)).join('')+
      path('M142 171v21m279-21v21')+rect(173,119,68,22,blue,5)+
      path('M188 119V92l45-35 46 11-4 13-39-7-27 25v20Z',mint)+circ(235,65,11,ivory)+circ(202,98,9,rose)+
      path('M278 77v28m-13 0h25l-3 15m-19-15 2 15')+box(290,97,1.05,butter)+
      person(402,111,.71,blue,true)+layer(401,93,.74,path('M-24 15q2-24 24-24t24 24Z',butter)+path('M-31 15h62M0-9v15'))),
    support:()=>frame('#f1edf8','#e4dcef',ground(280,193,185)+person(265,108,.86,mint)+
      layer(265,104,.86,path('M-23 8V-2a23 23 0 0 1 46 0v10')+rect(-29,1,10,20,lilac,4)+rect(19,1,10,20,lilac,4)+path('M24 20q0 13-16 13')+circ(6,33,3.5,ink))+
      speech(126,49,1.01,white)+speech(350,69,.81,butter)+table(172,166,230,ivory)+laptop(286,120,.65)),
    office:()=>frame('#edf1fc','#e0e7f7',ground(281,194,187)+windowArt(94,37,122,83)+clock(408,53)+
      person(259,103,.73,mint)+table(165,151,235,butter)+laptop(315,104,.74,lilac)+plant(442,132,.87)+
      rect(183,136,54,14,white,3)+path('M192 142h34m19-10 32 19')+
      rect(281,107,17,31,rose,5)+path('M298 112q10 0 9 7t-9 6')),
    clinic:()=>frame('#e8f5f6','#d9e9e9',ground(278,194,190)+
      rect(265,40,122,76,white,8)+path('M323 56h12v13h13v12h-13v13h-12V81h-13V69h13Z',mint)+
      person(319,114,.72,blue,true)+rect(249,143,169,49,mint,8)+rect(253,144,161,8,ivory,4)+
      person(176,125,.76,rose)+speech(109,55,.78,white)+rect(264,157,48,12,white,3)+plant(438,144,.68)),
    code:()=>frame('#eaf3fc','#d8e4ef',ground(286,190,174)+
      laptop(157,45,2.18,lilac)+layer(224,76,1.4,path('M13 1 1 12l12 11m29-22 12 11-12 11M32 0 23 25','none','#7563ac')+path('M6 38h31m-25 8h18','none','#679b91'))+
      layer(361,56,1.15,rect(0,0,51,38,mint,6)+path('M13 20l8 8 17-17'))+plant(119,133,.74)+star(446,126,1.2)),
    vocabulary:()=>frame('#f4ecf9','#e5d9ef',ground(280,194,165)+
      layer(156,78,1.12,`<g transform="rotate(-11 40 50)">${rect(0,0,85,96,rose,9)+circ(42,43,20,butter)+path('M42 52V29M33 44q-4-9 9-9 13 0 9 9')+path('M20 76h43')}</g>`)+
      pages(215,86,1.1,lilac)+layer(373,66,.96,`<g transform="rotate(13 17 45)">${path('M7 1h17v93l-9 15-8-15Z',butter)+path('M7 18h17M8 92h15m-10 12h7')}</g>`)+star(236,57,1.4)+star(339,48,1)),
    jlpt:()=>frame('#ffefe5','#f3ddd2',ground(284,195,184)+pages(151,101,1.17,lilac)+
      layer(322,43,1,rect(0,7,84,112,white,8)+rect(23,0,38,16,mint,4)+
      [35,58,82].map((v,i)=>rect(14,v,11,11,i<2?mint:white,2)+path(`M34 ${v+6}h31`)).join('')+path('M15 40l4 4 7-10m-11 30 4 4 7-10'))+
      layer(107,72,.9,path('M0 0h17v99l-9 14-8-14Z',butter)+path('M0 16h17M1 99h15'))+star(414,48,1.35))
  });
  globalThis.KotobaScene = function (id) {
    const draw = typeof id === 'string' ? scenes[id] : null;
    return (draw || scenes.vocabulary)();
  };
  /* Other files add scenes with the same drawing kit, so every picture shares one style. */
  globalThis.KotobaScene.add = (id, draw) => { scenes[id] = draw; };
  globalThis.KotobaScene.has = id => typeof id === 'string' && !!scenes[id];
  globalThis.KotobaScene.ids = () => Object.keys(scenes);
  globalThis.KotobaScene.kit = {ink,mint,rose,blue,butter,ivory,lilac,skin,hair,white,rect,circ,path,layer,ground,person,windowArt,plant,bag,box,star,frame,laptop,speech,clock,table,envelope,pot,pages};
})();

