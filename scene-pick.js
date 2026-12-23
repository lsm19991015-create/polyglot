"use strict";
/* Situation pictures: picks one of the SVG scenes (studio-scenes.js, scenes-more.js) from a lesson's
   title, goal or setting, so every lesson list, lesson page and textbook unit shows a picture of its
   situation. The learning roadmap keeps its painted level pictures; everything else uses these. */
(()=>{
const RULES=[
 ["kana",/히라가나|가타카나|글자 익|ひらがな|カタカナ|성조|발음|kana|hiragana|katakana/i],
 ["cafe",/카페|커피|喫茶|カフェ|咖啡|cafe|café|coffee/i],
 ["taxi",/택시|タクシー|出租|taxi/i],
 ["bus",/버스|バス|公交|bus\b/i],
 ["airport",/공항|비행기|탑승|출국|입국|空港|机场|airport|flight/i],
 ["station",/(?<![가-힣])역(에서| 안내|으로|까지)|전철|지하철|환승|기차|열차|駅|電車|车站|地铁|station|train/i],
 ["hotel",/호텔|숙소|체크인|짐 맡|ホテル|旅館|酒店|宾馆|hotel|check-?in/i],
 ["lostfound",/분실|잃어버|忘れ物|落とし物|失物|lost/i],
 ["pharmacy",/약국|약을|증상|薬局|药店|pharmacy|symptom/i],
 ["hospital",/병원|접수|病院|医院|hospital/i],
 ["clinic",/진료|의사 선생|의사에게|診察|看病|doctor|clinic/i],
 ["interview",/면접|面接|面试|interview/i],
 ["presentation",/발표|연설|프레젠|プレゼン|演讲|presentation|speech/i],
 ["handshake",/명함|거래처|첫 인사|담당자 인사|名刺|名片|business card/i],
 ["negotiation",/협상|협의|견적|양보의 범위|가격과 납기|交渉|谈判|negotiat|quote|quotation/i],
 ["documents",/인보이스|서류|명세서|정정|첨부|도면|사양|재질|書類|文件|invoice|document|attach/i],
 ["shipping",/출하|배송|납품|납기|발주|출고|出荷|発送|发货|shipping|delivery|deadline/i],
 ["meeting",/회의|통역|会議|会议|meeting/i],
 ["market",/흥정|시장|市場|市场|讨价|bargain|market/i],
 ["convenience",/편의점|계산대|コンビニ|便利店|convenience/i],
 ["shopping",/쇼핑|가게|사이즈|교환|환불|옷|매장|買い物|购物|shopping|shop|size/i],
 ["restaurant",/식당|레스토랑|주문|메뉴|식재료|음식|요리점|食堂|レストラン|注文|餐厅|点菜|restaurant|order/i],
 ["kitchen",/요리|부엌|레시피|料理|做饭|cook|recipe|kitchen/i],
 ["street",/길 |길을|길과|길 안내|방향|위치|장소와 이동|道|路|direction|way to/i],
 ["party",/초대|파티|생일|축하|거절|招待|パーティー|聚会|party|invit/i],
 ["sightseeing",/관광|명소|구경|観光|旅游景点|sightseeing|tour/i],
 ["trip",/여행|旅行|旅游|trip|travel/i],
 ["phone",/전화|부재중|통화|電話|电话|phone|call/i],
 ["email",/메일|이메일|메시지|メール|邮件|e-?mail|message/i],
 ["teamwork",/보고|진행 상황|후속 조치|기록|프로젝트|報告|报告|report|progress|project/i],
 ["calendar",/약속|일정|예약|스케줄|기한|마감|계획|予定|約束|予約|日程|计划|schedule|appointment|plan|book/i],
 ["newspaper",/뉴스|기사|사설|신문|논평|新聞|社説|新闻|报纸|news|editorial|article/i],
 ["notice",/안내문|공지|게시|영업시간|안내|お知らせ|掲示|通知|notice|sign/i],
 ["writing",/쓰기|에세이|작문|글로|메모|논술|書く|作文|写|essay|writ|memo/i],
 ["factory",/공장|제조|工場|工厂|factory/i],
 ["support",/문의|고객|클레임|問い合わせ|客服|support|complain/i],
 ["office",/사내|회사|직장|업무|사무실|会社|職場|公司|办公|office|work/i],
 ["numbers",/숫자|시각|시간과 가격|가격|수치|몇 |数字|時間|价格|number|price|time/i],
 ["compare",/비교|고르기|선택지|比べ|比较|compar|choose/i],
 ["library",/도서관|図書館|图书馆|library/i],
 ["park",/공원|산책|公園|公园|park|walk/i],
 ["weekend",/주말|취미|휴일|여가|週末|趣味|周末|爱好|weekend|hobby/i],
 ["home",/가족|집에|하루|습관|일상|생활|家族|家|家庭|family|home|daily routine|habit/i],
 ["classroom",/자기소개|첫 만남|인사|소개|수업|학교|선생님|자기 소개|紹介|挨拶|学校|自我介绍|学校|introduc|greet|class|school/i],
 ["listening",/듣기|청해|방송|聞く|聴解|听力|listen/i],
 ["conversation",/대화|의견|말하기|반박|설득|会話|对话|conversation|opinion|talk/i]
];
const KIND=[["listening",/청해|듣기|listening/i],["newspaper",/독해|읽기|reading/i],["writing",/작문|쓰기|writing/i],["conversation",/회화|대화|speaking|conversation/i],["classroom",/문법|발음|grammar/i]];
const has=id=>globalThis.KotobaScene?.has?.(id);
function pick(text,kind){
 const s=String(text||"");
 for(const [id,re] of RULES)if(re.test(s)&&has(id))return id;
 for(const [id,re] of KIND)if(re.test(String(kind||""))&&has(id))return id;
 return has("conversation")?"conversation":"vocabulary";
}
/* Scenes are drawn to fill their box: cropped, never letterboxed. */
const fill=m=>String(m||"").replace('preserveAspectRatio="xMidYMid meet"','preserveAspectRatio="xMidYMid slice"');
/* A lesson with its own composed picture (scene-specs.js) shows that; the keyword pick is the fallback. */
const MEMO=new Map();
function byKey(key){
 if(!key)return "";
 if(MEMO.has(key))return MEMO.get(key);
 const spec=globalThis.PolyglotSceneSpecs?.[key],C=globalThis.PolyglotCompose;
 const out=spec&&C?fill(C.render(spec)):"";
 if(C&&globalThis.PolyglotSceneSpecs)MEMO.set(key,out);return out;
}
const svg=(text,kind,key)=>byKey(key)||(globalThis.KotobaScene?fill(KotobaScene(pick(text,kind))):"");
/* A small picture for list rows; a wide one for page headers. */
const thumb=(text,kind,key)=>'<span class="scene-thumb" aria-hidden="true">'+svg(text,kind,key)+'</span>';
const banner=(text,kind,key)=>'<div class="scene-banner" aria-hidden="true">'+svg(text,kind,key)+'</div>';
const scene=id=>has(id)?fill(KotobaScene(id)):"";
/* A fixed scene id, unless the key has its own picture. */
const sceneFor=(key,id)=>byKey(key)||scene(id);
globalThis.PolyglotScene={pick,svg,thumb,banner,scene,byKey,sceneFor};
})();
