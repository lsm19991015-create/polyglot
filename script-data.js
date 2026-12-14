/* Script basics data: the writing system each language starts from.
   ja: hiragana and katakana · ko: Hangul · en: the alphabet and phonics · zh: pinyin, tones and strokes.
   Explanations are in Korean, except the Hangul course, which is for learners of Korean and is in English. */
"use strict";
(()=>{
const rows=(s)=>s.trim().split(/\n/).map(l=>l.trim().split(/\s+/));
/* kana, romaji, example word, Korean meaning (katakana rows give loanword examples). */
const HIRA=rows(`
あ a あめ 비
い i いぬ 개
う u うみ 바다
え e えき 역
お o おちゃ 차
か ka かさ 우산
き ki きって 우표
く ku くつ 신발
け ke けしごむ 지우개
こ ko こども 아이
さ sa さかな 생선
し shi しお 소금
す su すし 초밥
せ se せんせい 선생님
そ so そら 하늘
た ta たまご 달걀
ち chi ちず 지도
つ tsu つくえ 책상
て te てがみ 편지
と to とけい 시계
な na なつ 여름
に ni にく 고기
ぬ nu いぬ 개
ね ne ねこ 고양이
の no のり 김
は ha はな 꽃
ひ hi ひと 사람
ふ fu ふね 배
へ he へや 방
ほ ho ほん 책
ま ma まど 창문
み mi みず 물
む mu むし 벌레
め me めがね 안경
も mo もり 숲
や ya やま 산
ゆ yu ゆき 눈
よ yo よる 밤
ら ra そら 하늘
り ri りんご 사과
る ru くるま 자동차
れ re れきし 역사
ろ ro ふろ 목욕
わ wa わたし 나
を o ほんをよむ 책을_읽다
ん n みかん 귤`);
const KATA=rows(`
ア a アイス 아이스크림
イ i インク 잉크
ウ u ウール 울
エ e エアコン 에어컨
オ o オレンジ 오렌지
カ ka カメラ 카메라
キ ki キロ 킬로
ク ku クラス 반
ケ ke ケーキ 케이크
コ ko コーヒー 커피
サ sa サラダ 샐러드
シ shi シーツ 시트
ス su スープ 수프
セ se セーター 스웨터
ソ so ソファ 소파
タ ta タクシー 택시
チ chi チーズ 치즈
ツ tsu ツアー 투어
テ te テレビ 텔레비전
ト to トマト 토마토
ナ na ナイフ 나이프
ニ ni ニュース 뉴스
ヌ nu ヌードル 누들
ネ ne ネクタイ 넥타이
ノ no ノート 공책
ハ ha ハンバーガー 햄버거
ヒ hi ヒーター 히터
フ fu フォーク 포크
ヘ he ヘルメット 헬멧
ホ ho ホテル 호텔
マ ma マスク 마스크
ミ mi ミルク 우유
ム mu ゲーム 게임
メ me メール 메일
モ mo モニター 모니터
ヤ ya タイヤ 타이어
ユ yu ユニフォーム 유니폼
ヨ yo ヨーグルト 요구르트
ラ ra ラジオ 라디오
リ ri リモコン 리모컨
ル ru ルール 규칙
レ re レモン 레몬
ロ ro ロボット 로봇
ワ wa ワイン 와인
ヲ o (거의_쓰지_않음) -
ン n パン 빵`);
/* The 50-sound table layout: 5 columns, blanks where a row has no kana. */
const GOJUON="あいうえお かきくけこ さしすせそ たちつてと なにぬねの はひふへほ まみむめも や_ゆ_よ らりるれろ わ___を ん____".split(" ");
const DAKU=rows(`
が ga ぎ gi ぐ gu げ ge ご go
ざ za じ ji ず zu ぜ ze ぞ zo
だ da ぢ ji づ zu で de ど do
ば ba び bi ぶ bu べ be ぼ bo
ぱ pa ぴ pi ぷ pu ぺ pe ぽ po`).map(r=>{const o=[];for(let i=0;i<r.length;i+=2)o.push([r[i],r[i+1]]);return o;});
const YOON=rows(`
きゃ kya きゅ kyu きょ kyo
しゃ sha しゅ shu しょ sho
ちゃ cha ちゅ chu ちょ cho
にゃ nya にゅ nyu にょ nyo
ひゃ hya ひゅ hyu ひょ hyo
みゃ mya みゅ myu みょ myo
りゃ rya りゅ ryu りょ ryo
ぎゃ gya ぎゅ gyu ぎょ gyo
じゃ ja じゅ ju じょ jo
びゃ bya びゅ byu びょ byo
ぴゃ pya ぴゅ pyu ぴょ pyo`).map(r=>[[r[0],r[1]],[r[2],r[3]],[r[4],r[5]]]);
const KATA_EXT=rows(`
ファ fa ファイル 파일
フィ fi フィルム 필름
フェ fe カフェ 카페
フォ fo フォーク 포크
ティ ti パーティー 파티
ディ di ディナー 디너
ウィ wi ウィンドウ 윈도
ウェ we ウェブ 웹
ウォ wo ウォーキング 워킹
シェ she シェフ 셰프
ジェ je ジェット 제트
チェ che チェック 체크
ヴァ va ヴァイオリン 바이올린
デュ dyu デュエット 듀엣`);
const JA_RULES=[
 {t:"촉음 っ・ッ (작은 츠)",d:"작게 쓴 っ는 다음 자음을 한 박자 멈췄다가 내는 소리입니다. 한국어 받침 'ㄱ·ㅅ·ㅂ'처럼 들리지만 길이는 한 박자 그대로 셉니다.",ex:[["きって","킷테 · 우표"],["がっこう","각코- · 학교"],["カップ","캅푸 · 컵"]]},
 {t:"장음 (길게 내는 소리)",d:"같은 모음을 이어 쓰면 한 박자 길게 냅니다. 히라가나는 あ·い·う를 덧붙이고(え단은 い, お단은 う가 많음), 가타카나는 ー를 씁니다. 길이를 바꾸면 뜻이 달라집니다.",ex:[["おばさん / おばあさん","아주머니 / 할머니"],["せんせい","센세- · 선생님"],["コーヒー","코-히- · 커피"]]},
 {t:"발음 ん・ン",d:"ん은 혼자서 한 박자를 차지하고, 뒤 소리에 따라 ㅁ·ㄴ·ㅇ처럼 바뀝니다. ば·ま·ぱ행 앞에서는 ㅁ, た·な·ら행 앞에서는 ㄴ, か·が행 앞이나 끝에서는 ㅇ에 가깝습니다.",ex:[["しんぶん","심붕 · 신문"],["みんな","민나 · 모두"],["りんご","링고 · 사과"]]},
 {t:"요음 (작은 ゃ・ゅ・ょ)",d:"い단 글자 뒤에 작은 ゃ·ゅ·ょ를 붙이면 두 글자가 한 박자로 합쳐집니다. 크게 쓴 や와 구별하세요.",ex:[["びょういん / びよういん","병원 / 미용실"],["しゃしん","샤싱 · 사진"],["きょう","쿄- · 오늘"]]},
 {t:"조사로 읽는 は・へ・を",d:"조사로 쓰일 때 は는 'wa', へ는 'e', を는 'o'로 읽습니다. 글자 그대로 읽지 않는 몇 안 되는 예외입니다.",ex:[["わたしは","와타시와 · 나는"],["がっこうへ","각코-에 · 학교로"],["みずをのむ","미즈오 노무 · 물을 마시다"]]},
 {t:"헷갈리기 쉬운 글자",d:"모양이 비슷한 글자는 획의 방향과 시작점을 보세요. シ(시)는 점이 왼쪽에 세로로, 획은 아래에서 위로 올립니다. ツ(츠)는 점이 위에 나란히, 획은 위에서 아래로 내립니다. ソ(소)와 ン(응)도 같은 차이입니다.",ex:[["シ / ツ","시 / 츠"],["ソ / ン","소 / 응"],["ぬ / め · ね / れ / わ","누 / 메 · 네 / 레 / 와"]]}
];

/* Hangul: jamo, romanization, name, example syllable/word, meaning. */
const KO_CONS=rows(`
ㄱ g/k 기역 가방 bag
ㄴ n 니은 나무 tree
ㄷ d/t 디귿 다리 bridge
ㄹ r/l 리을 라면 ramyeon
ㅁ m 미음 물 water
ㅂ b/p 비읍 바다 sea
ㅅ s 시옷 사과 apple
ㅇ silent/ng 이응 우유 milk
ㅈ j 지읒 집 house
ㅊ ch 치읓 차 car
ㅋ k 키읔 코 nose
ㅌ t 티읕 토끼 rabbit
ㅍ p 피읖 포도 grapes
ㅎ h 히읗 하늘 sky`);
const KO_DOUBLE=rows(`
ㄲ kk 쌍기역 꽃 flower
ㄸ tt 쌍디귿 딸기 strawberry
ㅃ pp 쌍비읍 빵 bread
ㅆ ss 쌍시옷 쌀 rice
ㅉ jj 쌍지읒 짜다 salty`);
const KO_VOW=rows(`
ㅏ a 아 아이 child
ㅑ ya 야 야구 baseball
ㅓ eo 어 어머니 mother
ㅕ yeo 여 여자 woman
ㅗ o 오 오이 cucumber
ㅛ yo 요 요리 cooking
ㅜ u 우 우산 umbrella
ㅠ yu 유 유리 glass
ㅡ eu 으 음악 music
ㅣ i 이 이름 name`);
const KO_VOW2=rows(`
ㅐ ae 애 새 bird
ㅒ yae 얘 얘기 talk
ㅔ e 에 게 crab
ㅖ ye 예 시계 clock
ㅘ wa 와 과자 snack
ㅙ wae 왜 돼지 pig
ㅚ oe 외 회사 company
ㅝ wo 워 뭐 what
ㅞ we 웨 웨이터 waiter
ㅟ wi 위 귀 ear
ㅢ ui 의 의사 doctor`);
const KO_FINAL=[
 ["ㄱ","k","ㄱ ㅋ ㄲ","책 · 부엌 · 밖","book · kitchen · outside"],
 ["ㄴ","n","ㄴ","산 · 눈","mountain · eye/snow"],
 ["ㄷ","t","ㄷ ㅅ ㅆ ㅈ ㅊ ㅌ ㅎ","옷 · 낮 · 꽃 · 밭","clothes · daytime · flower · field"],
 ["ㄹ","l","ㄹ","물 · 길","water · road"],
 ["ㅁ","m","ㅁ","밤 · 김","night · seaweed"],
 ["ㅂ","p","ㅂ ㅍ","밥 · 앞","rice/meal · front"],
 ["ㅇ","ng","ㅇ","방 · 강","room · river"]
];
const KO_RULES=[
 {t:"Linking (연음)",d:"When a syllable ends in a final consonant and the next one starts with the silent ㅇ, the final consonant moves over and is pronounced as the next syllable's first sound.",ex:[["음악","[으막] eumak · music"],["한국어","[한구거] hangugeo · Korean"],["옷이","[오시] osi · clothes (subject)"]]},
 {t:"Nasalization (비음화)",d:"A final ㄱ·ㄷ·ㅂ sound becomes ㅇ·ㄴ·ㅁ before ㄴ or ㅁ. This is why 합니다 is said [함니다].",ex:[["합니다","[함니다] hamnida · (I) do"],["작년","[장년] jangnyeon · last year"],["옛날","[옌날] yennal · old days"]]},
 {t:"Tensing (경음화)",d:"After a final ㄱ·ㄷ·ㅂ sound, a following ㄱ·ㄷ·ㅂ·ㅅ·ㅈ is said as the tense ㄲ·ㄸ·ㅃ·ㅆ·ㅉ.",ex:[["학교","[학꾜] hakgyo · school"],["식당","[식땅] sikdang · restaurant"],["잡지","[잡찌] japji · magazine"]]},
 {t:"Aspiration (격음화)",d:"ㅎ next to ㄱ·ㄷ·ㅂ·ㅈ merges with it into ㅋ·ㅌ·ㅍ·ㅊ.",ex:[["좋다","[조타] jota · to be good"],["축하","[추카] chuka · congratulations"],["입학","[이팍] ipak · entering school"]]},
 {t:"Palatalization (구개음화)",d:"A final ㄷ or ㅌ followed by 이 becomes ㅈ or ㅊ.",ex:[["같이","[가치] gachi · together"],["굳이","[구지] guji · necessarily"],["밭이","[바치] bachi · field (subject)"]]},
 {t:"ㄹ assimilation (유음화)",d:"ㄴ next to ㄹ is pronounced ㄹ.",ex:[["신라","[실라] Silla"],["설날","[설랄] Seollal · Lunar New Year"],["연락","[열락] yeollak · contact"]]}
];
const KO_STROKE="Write each jamo top to bottom and left to right, horizontal strokes before vertical ones where they cross. Inside a syllable block the first consonant goes on the left (with ㅏ ㅓ ㅣ type vowels) or on top (with ㅗ ㅜ ㅡ type vowels); a final consonant (받침) always sits at the bottom.";

/* English: letter, name (Korean approximation), main sound, example word, meaning. */
const EN_ABC=rows(`
A 에이 /æ/ apple 사과
B 비 /b/ bag 가방
C 씨 /k/ cat 고양이
D 디 /d/ dog 개
E 이 /ɛ/ egg 달걀
F 에프 /f/ fish 물고기
G 쥐 /g/ game 게임
H 에이치 /h/ hat 모자
I 아이 /ɪ/ ink 잉크
J 제이 /dʒ/ jam 잼
K 케이 /k/ key 열쇠
L 엘 /l/ lion 사자
M 엠 /m/ milk 우유
N 엔 /n/ nose 코
O 오우 /ɑ/ octopus 문어
P 피 /p/ pen 펜
Q 큐 /kw/ queen 여왕
R 아르 /r/ rain 비
S 에스 /s/ sun 해
T 티 /t/ tree 나무
U 유 /ʌ/ umbrella 우산
V 브이 /v/ violin 바이올린
W 더블유 /w/ water 물
X 엑스 /ks/ box 상자
Y 와이 /j/ yellow 노란색
Z 지 /z/ zoo 동물원`);
const EN_PHONICS=[
 {t:"짧은 모음 (Short vowels)",d:"자음 사이에 모음이 하나만 있으면 보통 짧은 소리로 읽습니다. 한국어 '애·에·이·아·어'에 가깝지만 입 모양이 더 분명합니다.",ex:[["cat","/æ/ 고양이"],["bed","/ɛ/ 침대"],["pig","/ɪ/ 돼지"],["hot","/ɑ/ 뜨거운"],["cup","/ʌ/ 컵"]]},
 {t:"매직 e (긴 모음)",d:"단어 끝의 e는 소리 나지 않고, 앞 모음을 알파벳 이름 그대로 길게 읽게 만듭니다.",ex:[["cap → cape","/æ/ → /eɪ/ 모자 → 망토"],["kit → kite","/ɪ/ → /aɪ/ 도구 → 연"],["hop → hope","/ɑ/ → /oʊ/ 깡충 뛰다 → 희망"],["cub → cube","/ʌ/ → /juː/ 새끼 → 정육면체"]]},
 {t:"모음 짝 (Vowel teams)",d:"모음 두 개가 나란히 오면 하나의 긴 소리가 됩니다. 'When two vowels go walking, the first one does the talking'이라는 말로 외우기도 합니다.",ex:[["meet · sea","/iː/ 만나다 · 바다"],["rain · day","/eɪ/ 비 · 날"],["boat · snow","/oʊ/ 배 · 눈"],["moon · book","/uː/ · /ʊ/ 달 · 책"]]},
 {t:"두 글자 한 소리 (Digraphs)",d:"자음 두 개가 만나 새로운 한 소리를 냅니다.",ex:[["ship","sh /ʃ/ 배"],["chair","ch /tʃ/ 의자"],["think · this","th /θ/ · /ð/ 생각하다 · 이것"],["phone","ph /f/ 전화"],["duck","ck /k/ 오리"],["ring","ng /ŋ/ 반지"]]},
 {t:"자음 이어 읽기 (Blends)",d:"자음 두세 개가 이어질 때 사이에 '으'를 넣지 않고 붙여 읽습니다. 한국어 화자가 가장 자주 하는 실수입니다.",ex:[["black","bl 검은"],["green","gr 초록"],["star","st 별"],["tree","tr 나무"],["spring","spr 봄"]]}
];
/* Minimal pairs that Korean speakers often mix up. */
const EN_PAIRS=[
 ["f / p","fan","pan","선풍기","프라이팬","f는 윗니를 아랫입술에 대고 바람을 내보냅니다. p는 두 입술을 붙였다 터뜨립니다."],
 ["v / b","vest","best","조끼","최고의","v는 f와 같은 입 모양에 목을 울립니다. b는 두 입술로 냅니다."],
 ["r / l","rice","lice","쌀","이(벌레)","r은 혀끝이 어디에도 닿지 않게 뒤로 말고, l은 혀끝을 윗니 뒤에 붙입니다."],
 ["th / s","think","sink","생각하다","싱크대","th는 혀끝을 윗니와 아랫니 사이에 살짝 내밀고 바람을 냅니다."],
 ["sh / s","sheet","seat","시트","좌석","sh는 입술을 둥글게 내밀고 '쉬' 소리를 냅니다."],
 ["i / ee","ship","sheep","배","양","ship의 i는 짧고 힘을 뺀 소리, sheep의 ee는 입꼬리를 당긴 긴 소리입니다."]
];

/* Chinese: tones, initials, finals, rules, strokes, radicals. */
const ZH_TONES=[
 ["1","ā","妈","mā","엄마","높고 평평하게 (5→5)"],
 ["2","á","麻","má","삼, 마","중간에서 위로 올리기 (3→5)"],
 ["3","ǎ","马","mǎ","말","낮게 내렸다가 살짝 올리기 (2→1→4)"],
 ["4","à","骂","mà","꾸짖다","위에서 아래로 짧게 떨어뜨리기 (5→1)"],
 ["0","a","吗","ma","의문 조사","짧고 가볍게 (경성)"]
];
const ZH_INIT=rows(`
b 爸 bà 아빠
p 跑 pǎo 달리다
m 妈 mā 엄마
f 饭 fàn 밥
d 大 dà 크다
t 他 tā 그
n 你 nǐ 너
l 来 lái 오다
g 哥 gē 형
k 看 kàn 보다
h 好 hǎo 좋다
j 家 jiā 집
q 去 qù 가다
x 学 xué 배우다
zh 中 zhōng 가운데
ch 吃 chī 먹다
sh 书 shū 책
r 人 rén 사람
z 字 zì 글자
c 菜 cài 요리
s 三 sān 셋`);
const ZH_INIT_GROUPS=[["입술소리","b p m f"],["혀끝소리","d t n l"],["혀뿌리소리","g k h"],["혓바닥소리","j q x"],["권설음 (혀를 말아 올림)","zh ch sh r"],["치음","z c s"]];
const ZH_FINAL=rows(`
a 八 bā 여덟
o 我 wǒ 나
e 喝 hē 마시다
i 一 yī 하나
u 五 wǔ 다섯
ü 鱼 yú 물고기
ai 爱 ài 사랑하다
ei 北 běi 북쪽
ao 好 hǎo 좋다
ou 狗 gǒu 개
an 饭 fàn 밥
en 门 mén 문
ang 忙 máng 바쁘다
eng 冷 lěng 춥다
ong 红 hóng 빨갛다
ia 下 xià 아래
ie 谢 xiè 감사하다
iao 小 xiǎo 작다
iu 六 liù 여섯
ian 天 tiān 하늘
in 心 xīn 마음
iang 想 xiǎng 생각하다
ing 听 tīng 듣다
iong 熊 xióng 곰
ua 花 huā 꽃
uo 多 duō 많다
uai 快 kuài 빠르다
ui 水 shuǐ 물
uan 晚 wǎn 늦다
un 春 chūn 봄
uang 黄 huáng 노랗다
üe 月 yuè 달
üan 远 yuǎn 멀다
ün 云 yún 구름
er 二 èr 둘`);
const ZH_RULES=[
 {t:"성조 표기 위치",d:"성조 부호는 a → o·e → i·u 순서로 먼저 있는 모음 위에 붙입니다. iu와 ui는 뒤에 오는 모음 위에 붙입니다.",ex:[["hǎo","a 위"],["duō","o 위"],["liù · shuǐ","뒤 모음 위"]]},
 {t:"y · w 표기와 ü의 점",d:"i·u·ü로 시작하는 음절은 앞에 자음이 없으면 y·w로 씁니다(i→yi, u→wu, ü→yu). j·q·x·y 뒤의 ü는 점을 빼고 u로 씁니다.",ex:[["一 yī","i → yi"],["五 wǔ","u → wu"],["去 qù","qü → qu"]]},
 {t:"3성 + 3성",d:"3성이 두 번 이어지면 앞의 3성을 2성으로 읽습니다. 표기는 그대로 둡니다.",ex:[["你好 nǐ hǎo","[ní hǎo] 안녕하세요"],["很好 hěn hǎo","[hén hǎo] 아주 좋다"]]},
 {t:"不 bù의 변조",d:"不는 원래 4성이지만 4성 앞에서는 2성 bú로 읽습니다.",ex:[["不是 bú shì","~이 아니다"],["不去 bú qù","가지 않다"],["不忙 bù máng","바쁘지 않다"]]},
 {t:"一 yī의 변조",d:"一는 단독·서수에서는 1성, 4성 앞에서는 2성(yí), 1·2·3성 앞에서는 4성(yì)으로 읽습니다.",ex:[["一个 yí ge","한 개"],["一天 yì tiān","하루"],["第一 dì yī","첫째"]]},
 {t:"경성과 儿화",d:"경성은 성조 없이 짧고 가볍게 읽습니다. 儿화는 음절 끝에 혀를 말아 r 소리를 붙이는 북방 발음입니다.",ex:[["妈妈 māma","엄마"],["谢谢 xièxie","감사합니다"],["一点儿 yìdiǎnr","조금"]]}
];
const ZH_STROKES=[
 ["丶","点","diǎn","점","主"],["一","横","héng","가로획","三"],["丨","竖","shù","세로획","十"],["丿","撇","piě","왼쪽 삐침","人"],
 ["㇏","捺","nà","오른쪽 파임","大"],["㇀","提","tí","치킴","江"],["㇕","折","zhé","꺾임","口"],["亅","钩","gōu","갈고리","小"]
];
const ZH_ORDER=[["가로 먼저, 세로 나중","十"],["삐침 먼저, 파임 나중","人"],["위에서 아래로","三"],["왼쪽에서 오른쪽으로","川"],["바깥 먼저, 안쪽 나중","月"],["안을 채우고 문을 닫기","回"],["가운데 먼저, 양쪽 나중","小"]];
const ZH_RAD=rows(`
亻 사람 你 nǐ
氵 물 河 hé
扌 손 打 dǎ
口 입 吃 chī
木 나무 林 lín
女 여자 好 hǎo
日 해 明 míng
月 달·몸 朋 péng
忄 마음 忙 máng
讠 말 说 shuō
艹 풀 花 huā
宀 지붕·집 家 jiā
辶 가다 这 zhè
土 흙 地 dì
灬 불 热 rè
钅 쇠 钱 qián
饣 먹다 饭 fàn
纟 실 红 hóng
目 눈 看 kàn
足 발 跑 pǎo`);
const ZH_WRITE="一 二 三 人 口 大 小 中 日 月 山 水 木 火 土 上 下 天 女 子 好 学 你 我".split(" ");

globalThis.PolyglotScriptData={HIRA,KATA,GOJUON,DAKU,YOON,KATA_EXT,JA_RULES,KO_CONS,KO_DOUBLE,KO_VOW,KO_VOW2,KO_FINAL,KO_RULES,KO_STROKE,EN_ABC,EN_PHONICS,EN_PAIRS,ZH_TONES,ZH_INIT,ZH_INIT_GROUPS,ZH_FINAL,ZH_RULES,ZH_STROKES,ZH_ORDER,ZH_RAD,ZH_WRITE};
})();
