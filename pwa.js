/* Installing the site as an app (PWA) and the 앱 다운로드 page (#download).
   - Registers the service worker (sw.js) so browsers offer to install the site.
   - Keeps the browser's install prompt (Chrome, Edge, Samsung Internet) for the page's install button.
   - The page finds the device and browser and shows the steps for it first: an install button where the
     browser allows one, "홈 화면에 추가" in Safari on iPhone and iPad, and how to leave in-app browsers
     (KakaoTalk, NAVER, Instagram …), where installing is not possible. */
"use strict";
(()=>{
let deferred=null,installed=false;
if("serviceWorker" in navigator&&/^https:|^http:\/\/(localhost|127\.0\.0\.1)/.test(location.href)){
 addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(e=>console.warn("service worker",e)));
}
const rerender=()=>{if(/^#download/.test(location.hash)&&typeof render==="function")render(false);};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferred=e;rerender();});
addEventListener("appinstalled",()=>{deferred=null;installed=true;rerender();});

function device(){
 const ua=navigator.userAgent;
 const ios=/iPhone|iPad|iPod/.test(ua)||(navigator.platform==="MacIntel"&&navigator.maxTouchPoints>1);
 const android=/Android/i.test(ua);
 const kakao=/KAKAOTALK/i.test(ua),inapp=kakao||/NAVER\(inapp|Instagram|FBAN|FBAV|Line\/|DaumApps|everytimeApp|; wv\)/i.test(ua);
 const standalone=matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
 const browser=/SamsungBrowser/.test(ua)?"samsung":/Edg\//.test(ua)?"edge":/CriOS|Chrome\//.test(ua)?"chrome":/FxiOS|Firefox\//.test(ua)?"firefox":/Safari\//.test(ua)?"safari":"other";
 const kind=ios?"ios":android?"android":"desktop";
 return {ios,android,kakao,inapp,standalone,browser,kind,mac:/Macintosh/.test(ua)&&!ios};
}
const BROWSER_NAME={samsung:"삼성 인터넷",edge:"Edge",chrome:"Chrome",firefox:"Firefox",safari:"Safari",other:"브라우저"};
const KIND_NAME={ios:"iPhone·iPad",android:"안드로이드",desktop:"컴퓨터"};
const appUrl=()=>location.href.split("#")[0].replace(/[?&]emulator=1/,"");

const steps=list=>'<ol class="dl-steps">'+list.map(s=>'<li>'+s+'</li>').join("")+'</ol>';
const key=(icon,label)=>'<span class="dl-key">'+ic(icon,15)+'<span>'+label+'</span></span>';
/* Steps per device; the browser decides which variant. */
function iosSteps(d){
 return steps([
  (d.browser==="safari"?'<span>Safari 화면 아래쪽(iPad는 위쪽)의 공유 버튼을 누릅니다.</span> ':'<span>Safari에서 이 주소를 연 뒤 공유 버튼을 누릅니다. (iOS 16.4 이상은 Chrome의 공유 버튼에서도 됩니다.)</span> ')+key("share","공유"),
  '<span>목록을 위로 올려 "홈 화면에 추가"를 누릅니다.</span> '+key("plusbox","홈 화면에 추가"),
  '<span>오른쪽 위의 "추가"를 누르면 홈 화면에 폴리글롯 아이콘이 생깁니다.</span>']);
}
function androidSteps(d){
 if(d.browser==="samsung")return steps(['<span>아래쪽 메뉴 버튼을 누릅니다.</span> '+key("menu","메뉴"),'<span>"현재 페이지 추가" → "홈 화면"을 누릅니다.</span>','<span>홈 화면의 폴리글롯 아이콘으로 실행합니다.</span>']);
 return steps(['<span>위의 "앱 설치" 버튼을 누릅니다. 버튼이 없으면 Chrome 오른쪽 위 메뉴를 누릅니다.</span> '+key("dots","메뉴"),'<span>"앱 설치" 또는 "홈 화면에 추가"를 누릅니다.</span> '+key("download","앱 설치"),'<span>"설치"를 누르면 앱 목록과 홈 화면에 폴리글롯이 생깁니다.</span>']);
}
function desktopSteps(d){
 if(d.browser==="safari"&&d.mac)return steps(['<span>Safari 메뉴 막대에서 "파일"을 엽니다. (macOS Sonoma 이상)</span>','<span>"Dock에 추가"를 누릅니다.</span>','<span>Dock과 응용 프로그램 폴더에 폴리글롯이 생깁니다.</span>']);
 if(d.browser==="firefox")return steps(['<span>Firefox는 앱 설치를 지원하지 않습니다. Chrome이나 Edge로 이 주소를 엽니다.</span>','<span>주소창 오른쪽의 설치 아이콘이나 위의 "앱 설치" 버튼을 누릅니다.</span> '+key("download","설치"),'<span>바탕화면·시작 메뉴(Mac은 Launchpad)에서 폴리글롯을 실행합니다.</span>']);
 if(d.browser==="edge")return steps(['<span>위의 "앱 설치" 버튼이나 주소창 오른쪽의 앱 설치 아이콘을 누릅니다.</span> '+key("download","설치"),'<span>아이콘이 없으면 오른쪽 위 ⋯ 메뉴 → "앱" → "이 사이트를 앱으로 설치"를 누릅니다.</span> '+key("dots","메뉴"),'<span>바탕화면·시작 메뉴에서 폴리글롯을 실행합니다.</span>']);
 return steps(['<span>위의 "앱 설치" 버튼이나 주소창 오른쪽 끝의 설치 아이콘을 누릅니다.</span> '+key("download","설치"),'<span>아이콘이 없으면 오른쪽 위 ⋮ 메뉴 → "전송, 저장, 공유" → "페이지를 앱으로 설치"(버전에 따라 "폴리글롯 설치")를 누릅니다.</span> '+key("dots","메뉴"),'<span>바탕화면·시작 메뉴(Mac은 Launchpad)에서 폴리글롯을 실행합니다.</span>']);
}
const CARDS=[["desktop","monitor","컴퓨터","Windows · Mac (Chrome, Edge, Safari)",desktopSteps],["android","phone","안드로이드","Chrome · 삼성 인터넷",androidSteps],["ios","phone","iPhone · iPad","Safari 홈 화면에 추가",iosSteps]];

function hero(d){
 if(d.standalone||installed)return '<section class="panel dl-hero dl-done"><span class="dl-hero-icon">'+ic("check",26)+'</span><div><h2>앱으로 설치되어 있습니다</h2><p>지금 폴리글롯 앱으로 보고 있습니다. 다른 기기에도 설치하려면 아래 안내를 참고하세요.</p></div></section>';
 if(d.inapp){
  const url=appUrl()+"#download";
  const open=d.kakao?'<a class="btn primary" href="kakaotalk://web/openExternal?url='+encodeURIComponent(url)+'">'+ic("arrow",16)+'<span>'+(d.ios?"Safari로 열기":"기본 브라우저로 열기")+'</span></a>'
   :d.android?'<a class="btn primary" href="intent://'+attr(url.replace(/^https?:\/\//,""))+'#Intent;scheme=https;package=com.android.chrome;end">'+ic("arrow",16)+'<span>Chrome으로 열기</span></a>':'';
  return '<section class="panel dl-hero dl-warn"><span class="dl-hero-icon">'+ic("info",26)+'</span><div><h2>앱 안의 브라우저에서는 설치할 수 없습니다</h2><p>카카오톡·네이버 앱 같은 앱 안에서 연 페이지입니다. '+(d.ios?"Safari":"Chrome")+'에서 다시 열어 설치해 주세요.</p><div class="group">'+open+'<button class="btn" data-dl="copy">'+ic("bookmark",16)+'<span>주소 복사</span></button></div></div></section>';
 }
 const btn=deferred?'<button class="btn primary dl-install" data-dl="install">'+ic("download",17)+'<span>앱 설치</span></button>':"";
 const note=deferred?'<p>버튼을 누르고 "설치"를 선택하면 끝입니다.</p>'
  :d.ios?'<p>iPhone·iPad는 버튼으로 설치할 수 없어 Safari의 "홈 화면에 추가"를 씁니다. 아래 순서를 따라 해 주세요.</p>'
  :/chrome|edge|samsung/.test(d.browser)?'<p>설치 버튼은 화면을 한 번 누르고 잠시 기다리면 나타납니다. 버튼이 안 보이면 아래 순서대로 브라우저 메뉴에서 설치하세요.</p>'
  :'<p>이 브라우저는 설치 버튼을 제공하지 않습니다. 아래 순서를 따라 해 주세요.</p>';
 return '<section class="panel dl-hero"><span class="dl-hero-icon"><img src="assets/app/icon-192.png" alt="" width="52" height="52"></span><div><span class="micro">지금 이 기기 · <span>'+KIND_NAME[d.kind]+'</span> · <span>'+BROWSER_NAME[d.browser]+'</span></span><h2>폴리글롯을 앱으로 설치하세요</h2>'+note+(btn?'<div class="group">'+btn+'</div>':'')+'</div></section>';
}
function incognito(d){
 if(d.standalone||installed)return "";
 return '<section class="panel dl-notice"><span class="dl-notice-icon">'+ic("info",20)+'</span><div><h2>시크릿 창에서는 설치할 수 없습니다</h2><p>Chrome 시크릿 창, Edge InPrivate 창, Safari·삼성 인터넷의 비공개 모드에서는 앱 설치 버튼과 메뉴가 나오지 않습니다. 일반 창(Windows는 Ctrl+N, Mac은 ⌘+N)에서 이 주소를 열어 설치해 주세요.</p></div></section>';
}
function page(){
 const d=device();
 const cards=[...CARDS].sort((a,b)=>(a[0]===d.kind?-1:0)-(b[0]===d.kind?-1:0));
 return pageHead("앱 다운로드","폴리글롯을 컴퓨터·휴대폰에 앱으로 설치하세요. 설치해도 로그인과 학습 기록은 그대로 이어집니다.")+hero(d)+incognito(d)+
  '<section class="dl-grid">'+cards.map(([k,i,t,sub,fn])=>'<article class="panel dl-card'+(k===d.kind?" dl-here":"")+'"><div class="dl-card-head"><span class="dl-icon">'+ic(i,22)+'</span><div><h2>'+t+'</h2><small>'+sub+'</small></div>'+(k===d.kind?'<span class="tag">지금 이 기기</span>':'')+'</div>'+fn(k===d.kind?d:{...d,browser:k==="ios"?"safari":k==="android"?"chrome":"chrome",mac:false})+'</article>').join("")+'</section>'+
  '<section class="panel dl-share"><div class="grow"><h2>학생에게 설치 안내 보내기</h2><p>아래 주소를 보내면 학생 기기에 맞는 설치 방법이 바로 열립니다. 카카오톡으로 받은 학생은 화면의 "브라우저로 열기"를 먼저 누르면 됩니다.</p><code class="dl-url">'+esc(appUrl()+"#download")+'</code></div><button class="btn" data-dl="copy">'+ic("bookmark",16)+'<span>주소 복사</span></button></section>'+
  '<p class="dl-foot">앱 스토어 없이 사이트를 그대로 설치하는 방식(PWA)이라 업데이트가 자동으로 반영되고, 따로 내려받을 파일이 없습니다.</p>';
}
document.addEventListener("click",async e=>{
 const b=e.target.closest("[data-dl]");if(!b)return;
 if(b.dataset.dl==="install"&&deferred){const p=deferred;deferred=null;p.prompt();try{const r=await p.userChoice;if(r.outcome==="accepted")installed=true;}catch{}rerender();}
 if(b.dataset.dl==="copy"){const url=appUrl()+"#download";try{await navigator.clipboard.writeText(url);globalThis.toast?.("주소를 복사했습니다.");}catch{prompt("이 주소를 복사해 보내세요.",url);}}
});
globalThis.PolyglotApp={page,device,canInstall:()=>!!deferred};
})();
