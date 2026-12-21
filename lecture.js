"use strict";
/* Lecture videos for textbook units (book.js).
   A unit with a lecture gets a "강의 영상" panel at the top of its page (PolyglotLecture.panel).
   The <video> itself is ONE element that lives in <body>, outside the page content: book pages are
   re-rendered (answering a question redraws the page), and a video inside them would stop each time.
   The player is laid over the panel's empty 16:9 slot; when the slot scrolls out of sight while the
   video plays, the player becomes a small window in the corner, so the lecture keeps going while the
   learner reads the textbook below. Leaving the unit page pauses and hides it.
   Videos are on YouTube: yt is the video ID, played through the youtube-nocookie.com embed (IFrame Player API,
   loaded only when the learner first presses play). An entry with yt:"" is not published yet and shows no panel.
   src (an MP4 in the repo) is the older way and is used only while yt is empty.
   Poster: lectures/<lang>/<level>/<NN>.jpg. Chapters: [seconds, title, textbook section]. */
(()=>{
const LECTURES={
 "zh/HSK1/1":{yt:"pS6BlzDyvR0",poster:"lectures/zh/HSK1/01.jpg",title:"HSK 1급 1과 · 성조와 병음 첫걸음",length:"8분 19초",
  chapters:[[0,"시작하며"],[15,"오늘의 목표"],[45.1,"한자 · 병음 · 성조, 세 겹"],[86.5,"네 가지 성조"],[151.1,"가볍게 읽는 경성"],[179.3,"니하오 뜯어보기"],
   [215.7,"짝으로 외우는 인사 4쌍","grammar"],[271.4,"시간대별 인사","vocab"],[289.9,"자주 하는 실수 2가지"],[316.8,"不의 성조 변화","grammar"],
   [356.6,"회화 · 어학원 첫 수업","dialogue"],[392.8,"확인 퀴즈","quiz"],[461.1,"오늘의 정리"]]},
 "zh/HSK1/2":{yt:"YQpXABJi8p0",poster:"lectures/zh/HSK1/02.jpg",title:"HSK 1급 2과 · 이름 묻고 답하기",length:"7분 34초",
  chapters:[[0,"시작하며"],[15.6,"오늘의 목표"],[36.8,"문법 1 · 我叫…","grammar"],[84.1,"문법 2 · 你叫什么名字？"],[126.3,"문법 3 · 你姓什么？"],
   [159.2,"단어 1","vocab"],[180.3,"단어 2"],[198.6,"자주 하는 실수 3가지"],[232.8,"회화 · 어학원 접수처에서","dialogue"],[271.5,"회화 · 새 친구와 인사"],
   [303.2,"읽기 · 我的名字","reading"],[338.1,"확인 퀴즈","quiz"],[411.9,"오늘의 정리"]]},
 "zh/HSK1/3":{yt:"W6F7sTOBwLQ",poster:"lectures/zh/HSK1/03.jpg",title:"HSK 1급 3과 · 국적과 신분 말하기",length:"8분 10초",
  chapters:[[0, "시작하며"], [15.9, "오늘의 목표"], [41.4, "문법 1 · 국적과 신분 말하기", "grammar"], [81.6, "문법 2 · 묻고 부정하기"], [136.4, "문법 3 · 국적 묻기와 也 · 都"], [180.0, "단어 1", "vocab"], [202.3, "단어 2"], [219.5, "자주 하는 실수 3가지"], [251.6, "회화 · 국제 교류 행사 환영 부스", "dialogue"], [293.9, "회화 · 학생인가요, 의사인가요?"], [332.2, "읽기", "reading"], [370.2, "확인 퀴즈", "quiz"], [452.3, "오늘의 정리"]]},
 "zh/HSK1/4":{yt:"3A9QJhB5Lmk",poster:"lectures/zh/HSK1/04.jpg",title:"HSK 1급 4과 · 이것과 저것",length:"7분 54초",
  chapters:[[0, "시작하며"], [14.4, "오늘의 목표"], [40.7, "문법 1 · 이것과 저것", "grammar"], [90.6, "문법 2 · 물건 이름 묻기"], [135.5, "문법 3 · 이 ~ / 저 ~"], [177.8, "단어 1", "vocab"], [199.3, "단어 2"], [217.3, "자주 하는 실수 3가지"], [249.1, "회화 · 중국 문구점에서", "dialogue"], [278.8, "회화 · 이것도, 저것도"], [313.0, "읽기", "reading"], [348.8, "확인 퀴즈", "quiz"], [434.8, "오늘의 정리"]]},
 "zh/HSK1/5":{yt:"vvLi4P_aapQ",poster:"lectures/zh/HSK1/05.jpg",title:"HSK 1급 5과 · 누구의 것입니까",length:"7분 52초",
  chapters:[[0, "시작하며"], [15.1, "오늘의 목표"], [39.3, "문법 1 · ~의 ~", "grammar"], [84.3, "문법 2 · 누구의 것인지 묻기"], [125.0, "문법 3 · 的 생략과 N + 的"], [172.3, "단어 1", "vocab"], [192.7, "단어 2"], [211.5, "자주 하는 실수 3가지"], [245.0, "회화 · 주인 잃은 물건 찾기", "dialogue"], [274.2, "회화 · 이 책은 누구의 것?"], [312.4, "읽기", "reading"], [351.2, "확인 퀴즈", "quiz"], [430.1, "오늘의 정리"]]},
 "zh/HSK1/6":{yt:"",poster:"lectures/zh/HSK1/06.jpg",title:"HSK 1급 6과 · 숫자 1에서 100까지",length:"7분 31초",
  chapters:[[0, "시작하며"], [16.4, "오늘의 목표"], [38.7, "문법 1 · 수량 묻기", "grammar"], [88.8, "문법 2 · 二와 两"], [144.3, "단어 1", "vocab"], [164.4, "단어 2"], [182.8, "자주 하는 실수 3가지"], [212.6, "회화 · 동아리 모임에서 연락처 교환", "dialogue"], [259.1, "회화 · 모임에는 몇 명?"], [289.4, "읽기", "reading"], [326.2, "확인 퀴즈", "quiz"], [411.3, "오늘의 정리"]]},
 "zh/HSK1/7":{yt:"",poster:"lectures/zh/HSK1/07.jpg",title:"HSK 1급 7과 · 나이와 가족 수",length:"7분 51초",
  chapters:[[0, "시작하며"], [16.2, "오늘의 목표"], [41.1, "문법 1 · 나이 묻고 답하기", "grammar"], [99.5, "문법 2 · 가족 수 말하기"], [151.2, "단어 1", "vocab"], [173.0, "단어 2"], [190.5, "자주 하는 실수 3가지"], [223.5, "회화 · 가족사진을 보며", "dialogue"], [257.0, "회화 · 형과 여동생은 몇 살?"], [283.2, "회화 · 너희 집은?"], [304.5, "읽기", "reading"], [346.3, "확인 퀴즈", "quiz"], [431.4, "오늘의 정리"]]},
 "zh/HSK1/8":{yt:"",poster:"lectures/zh/HSK1/08.jpg",title:"HSK 1급 8과 · 양사로 세기",length:"7분 7초",
  chapters:[[0, "시작하며"], [15.2, "오늘의 목표"], [41.2, "문법 1 · 가장 기본 양사 个", "grammar"], [92.1, "문법 2 · 本 · 杯 · 件"], [134.1, "단어 1", "vocab"], [155.2, "단어 2"], [173.3, "자주 하는 실수 3가지"], [205.0, "회화 · 카페에서 주문하기", "dialogue"], [240.7, "회화 · 주문 확인"], [265.6, "읽기", "reading"], [306.4, "확인 퀴즈", "quiz"], [385.6, "오늘의 정리"]]},
 "zh/HSK1/9":{yt:"",poster:"lectures/zh/HSK1/09.jpg",title:"HSK 1급 9과 · 날짜와 요일",length:"7분 53초",
  chapters:[[0, "시작하며"], [15.3, "오늘의 목표"], [38.6, "문법 1 · 날짜 묻고 답하기", "grammar"], [104.8, "문법 2 · 요일 묻고 답하기"], [157.0, "단어 1", "vocab"], [179.0, "단어 2"], [198.3, "자주 하는 실수 3가지"], [228.9, "회화 · 주간 일정표를 보며", "dialogue"], [268.9, "회화 · 토요일은 며칠?"], [294.4, "읽기", "reading"], [334.9, "확인 퀴즈", "quiz"], [429.8, "오늘의 정리"]]},
 "zh/HSK1/10":{yt:"",poster:"lectures/zh/HSK1/10.jpg",title:"HSK 1급 10과 · 시간 말하기",length:"7분 32초",
  chapters:[[0, "시작하며"], [14.6, "오늘의 목표"], [43.9, "문법 1 · 몇 시예요?", "grammar"], [96.5, "문법 2 · 시·분·반·15분"], [151.3, "단어 1", "vocab"], [173.1, "단어 2"], [192.4, "자주 하는 실수 3가지"], [223.0, "회화 · 기차역 시간표 앞에서", "dialogue"], [268.5, "회화 · 언제 돌아와?"], [294.7, "읽기", "reading"], [330.0, "확인 퀴즈", "quiz"], [410.1, "오늘의 정리"]]},
 "ja/N5/1":{yt:"N4_zcFAUXrk",poster:"lectures/ja/N5/01.jpg",title:"JLPT N5 1과 · 인사와 자기소개",length:"9분 7초",
  chapters:[[0, "시작하며"], [15.1, "오늘의 목표"], [40.5, "문법 1 · 명사 문장", "grammar"], [91.9, "문법 2 · 부정문"], [136.6, "문법 3 · ~도"], [185.0, "단어 1", "vocab"], [207.7, "단어 2"], [233.1, "자주 하는 실수 3가지"], [264.3, "회화 · 첫 출근 날 로비에서", "dialogue"], [360.2, "읽기", "reading"], [416.8, "확인 퀴즈", "quiz"], [504.0, "오늘의 정리"]]},
 "ja/N5/2":{yt:"dIqLRV5yRQM",poster:"lectures/ja/N5/02.jpg",title:"JLPT N5 2과 · 이것은 무엇입니까",length:"8분 12초",
  chapters:[[0, "시작하며"], [15.5, "오늘의 목표"], [40.8, "문법 1 · 의문문", "grammar"], [100.3, "문법 2 · 이것·그것·저것·어느 것"], [152.1, "단어 1", "vocab"], [175.7, "단어 2"], [195.4, "자주 하는 실수 3가지"], [226.3, "회화 · 어학원 교실에서", "dialogue"], [313.5, "읽기", "reading"], [361.9, "확인 퀴즈", "quiz"], [445.0, "오늘의 정리"]]},
 "ja/N5/3":{yt:"3OCAVVSmnzo",poster:"lectures/ja/N5/03.jpg",title:"JLPT N5 3과 · 우리 회사 제품",length:"8분 27초",
  chapters:[[0, "시작하며"], [16.3, "오늘의 목표"], [44.5, "문법 1 · 명사를 잇는 の", "grammar"], [96.0, "문법 2 · 이·그·저·어느 + 명사"], [151.1, "단어 1", "vocab"], [173.9, "단어 2"], [196.1, "자주 하는 실수 3가지"], [226.3, "회화 · 전시회 부스에서", "dialogue"], [324.2, "읽기", "reading"], [376.9, "확인 퀴즈", "quiz"], [460.0, "오늘의 정리"]]},
 "ja/N5/4":{yt:"qOZ1w395APc",poster:"lectures/ja/N5/04.jpg",title:"JLPT N5 4과 · 이건 누구 거예요?",length:"7분 50초",
  chapters:[[0, "시작하며"], [17.2, "오늘의 목표"], [39.7, "문법 1 · 의문사", "grammar"], [83.1, "문법 2 · ~의 것"], [131.3, "단어 1", "vocab"], [154.6, "단어 2"], [174.9, "자주 하는 실수 3가지"], [205.6, "회화 · 주인 없는 우산", "dialogue"], [254.4, "회화 · 이건 뭐예요?"], [297.1, "읽기", "reading"], [348.3, "확인 퀴즈", "quiz"], [424.7, "오늘의 정리"]]},
 "ja/N5/5":{yt:"vRYmcUxzeMc",poster:"lectures/ja/N5/05.jpg",title:"JLPT N5 5과 · 화장실은 어디예요?",length:"7분 49초",
  chapters:[[0, "시작하며"], [17.2, "오늘의 목표"], [41.5, "문법 1 · 장소 가리키기", "grammar"], [87.5, "문법 2 · 있는 곳 말하기"], [136.0, "단어 1", "vocab"], [159.5, "단어 2"], [182.3, "자주 하는 실수 3가지"], [216.7, "회화 · 백화점 안내 데스크", "dialogue"], [254.4, "회화 · 엘리베이터와 친구 찾기"], [287.1, "읽기", "reading"], [338.7, "확인 퀴즈", "quiz"], [420.8, "오늘의 정리"]]},
 "ja/N5/6":{yt:"",poster:"lectures/ja/N5/06.jpg",title:"JLPT N5 6과 · 방 안에 무엇이 있어요?",length:"8분 48초",
  chapters:[[0, "시작하며"], [17.8, "오늘의 목표"], [49.3, "문법 1 · 무엇이 있는지 말하기", "grammar"], [111.7, "문법 2 · 위치 말하기"], [169.0, "단어 1", "vocab"], [190.5, "단어 2"], [211.5, "자주 하는 실수 3가지"], [245.7, "회화 · 새로 이사한 원룸", "dialogue"], [296.2, "회화 · 상자 안에는?"], [340.5, "읽기", "reading"], [396.0, "확인 퀴즈", "quiz"], [477.3, "오늘의 정리"]]},
 "ja/N5/7":{yt:"",poster:"lectures/ja/N5/07.jpg",title:"JLPT N5 7과 · 냉장고 안에는",length:"8분 14초",
  chapters:[[0, "시작하며"], [16.9, "오늘의 목표"], [39.1, "문법 1 · 몇 가지만 예로 들기", "grammar"], [90.7, "문법 2 · 빠짐없이 나열하기"], [139.0, "단어 1", "vocab"], [161.9, "단어 2"], [184.0, "자주 하는 실수 3가지"], [220.7, "회화 · 셰어하우스 냉장고", "dialogue"], [276.4, "회화 · 이건 누구 거예요?"], [310.2, "읽기", "reading"], [366.1, "확인 퀴즈", "quiz"], [450.8, "오늘의 정리"]]},
 "ja/N5/8":{yt:"",poster:"lectures/ja/N5/08.jpg",title:"JLPT N5 8과 · 얼마예요?",length:"8분 56초",
  chapters:[[0, "시작하며"], [16.2, "오늘의 목표"], [40.7, "문법 1 · 값 묻기", "grammar"], [93.7, "문법 2 · 수량 말하기"], [177.3, "단어 1", "vocab"], [199.1, "단어 2"], [220.0, "자주 하는 실수 3가지"], [256.8, "회화 · 동네 시장 과일 가게", "dialogue"], [297.4, "회화 · 봉투와 계산"], [335.3, "읽기", "reading"], [396.9, "확인 퀴즈", "quiz"], [483.6, "오늘의 정리"]]},
 "ja/N5/9":{yt:"",poster:"lectures/ja/N5/09.jpg",title:"JLPT N5 9과 · 이걸로 주세요",length:"8분 12초",
  chapters:[[0, "시작하며"], [14.7, "오늘의 목표"], [37.4, "문법 1 · 주문하기", "grammar"], [82.5, "문법 2 · 종조사 ね・よ"], [144.5, "단어 1", "vocab"], [167.2, "단어 2"], [192.1, "자주 하는 실수 3가지"], [224.1, "회화 · 카페에서 주문하기", "dialogue"], [263.5, "회화 · 오늘의 케이크와 계산"], [304.0, "읽기", "reading"], [364.4, "확인 퀴즈", "quiz"], [450.6, "오늘의 정리"]]},
 "ja/N5/10":{yt:"",poster:"lectures/ja/N5/10.jpg",title:"JLPT N5 10과 · 몇 시부터 몇 시까지?",length:"8분 52초",
  chapters:[[0, "시작하며"], [16.9, "오늘의 목표"], [39.2, "문법 1 · 시각 말하기", "grammar"], [105.8, "문법 2 · ~부터 ~까지"], [170.1, "단어 1", "vocab"], [193.0, "단어 2"], [217.3, "자주 하는 실수 3가지"], [256.2, "회화 · 은행에 전화", "dialogue"], [294.6, "회화 · 우체국에 전화"], [329.8, "읽기", "reading"], [394.9, "확인 퀴즈", "quiz"], [482.5, "오늘의 정리"]]},
 "ko/TOPIK1/1":{yt:"CNu_MmlRsK8",poster:"lectures/ko/TOPIK1/01.jpg",title:"TOPIK 1급 1과 · 저는 마리아예요",length:"7분 44초",
  chapters:[[0, "시작하며"], [14.7, "오늘의 목표"], [34.7, "문법 1 · N은/는", "grammar"], [76.8, "문법 2 · N이에요/예요"], [123.4, "문법 3 · N 씨·N 님"], [156.3, "단어 1", "vocab"], [176.6, "단어 2"], [195.7, "자주 하는 실수"], [221.1, "회화 · 첫 수업 날", "dialogue"], [262.7, "회화 · 직업"], [291.6, "회화 · 반가워요"], [306.9, "읽기", "reading"], [356.8, "확인 퀴즈", "quiz"], [424.0, "오늘의 정리"]]},
 "ko/TOPIK1/2":{yt:"0aXEqnwRGVw",poster:"lectures/ko/TOPIK1/02.jpg",title:"TOPIK 1급 2과 · 이게 뭐예요?",length:"7분 7초",
  chapters:[[0, "시작하며"], [12.4, "오늘의 목표"], [33.0, "문법 1 · 이것·그것·저것", "grammar"], [81.7, "문법 2 · N이/가 아니에요"], [125.8, "단어 1", "vocab"], [147.0, "단어 2"], [165.9, "자주 하는 실수"], [187.4, "회화 · 이게 뭐예요?", "dialogue"], [233.4, "회화 · 소피 씨의 공책"], [266.3, "읽기", "reading"], [319.5, "확인 퀴즈", "quiz"], [389.5, "오늘의 정리"]]},
 "ko/TOPIK1/3":{yt:"hAtMHmBKCFo",poster:"lectures/ko/TOPIK1/03.jpg",title:"TOPIK 1급 3과 · 우리 가족 사진이에요",length:"7분 37초",
  chapters:[[0, "시작하며"], [13.4, "오늘의 목표"], [30.2, "문법 1 · N의 (제·내)", "grammar"], [69.3, "문법 2 · N도"], [106.7, "문법 3 · N하고·N와/과"], [150.8, "단어 1", "vocab"], [171.2, "단어 2"], [190.0, "자주 하는 실수"], [212.3, "회화 · 가족 사진", "dialogue"], [248.6, "회화 · 아버지와 여동생"], [277.3, "회화 · 쌍둥이"], [295.9, "읽기", "reading"], [352.7, "확인 퀴즈", "quiz"], [420.5, "오늘의 정리"]]},
 "ko/TOPIK1/4":{yt:"ZZwfMcsZles",poster:"lectures/ko/TOPIK1/04.jpg",title:"TOPIK 1급 4과 · 편의점이 어디에 있어요?",length:"9분 6초",
  chapters:[[0, "시작하며"], [14, "오늘의 목표"], [34, "문법 1 · N이/가", "grammar"], [102, "문법 2 · N에 있다·없다"], [156, "문법 3 · 위치 말"], [205, "단어 1", "vocab"], [228, "단어 2"], [247, "자주 하는 실수"], [270, "회화 · 서점에서", "dialogue"], [320, "회화 · 카페는요?"], [348, "회화 · 아래층"], [369, "읽기", "reading"], [431, "확인 퀴즈", "quiz"], [500, "오늘의 정리"]]},
 "ko/TOPIK1/5":{yt:"9EebitKVe_E",poster:"lectures/ko/TOPIK1/05.jpg",title:"TOPIK 1급 5과 · 전화번호가 몇 번이에요?",length:"8분 32초",
  chapters:[[0, "시작하며"], [14, "오늘의 목표"], [36, "문법 1 · 한자어 숫자", "grammar"], [90, "문법 1 · 예문"], [134, "문법 2 · 몇 + 번·층·호"], [181, "단어 1", "vocab"], [203, "단어 2"], [221, "자주 하는 실수"], [250, "회화 · 전화번호 주고받기", "dialogue"], [298, "회화 · 명함"], [331, "회화 · 같은 건물"], [349, "읽기", "reading"], [406, "확인 퀴즈", "quiz"], [471, "오늘의 정리"]]},
 "ko/TOPIK1/6":{yt:"",poster:"lectures/ko/TOPIK1/06.jpg",title:"TOPIK 1급 6과 · 사과 세 개 주세요",length:"9분 0초",
  chapters:[[0, "시작하며"], [14.1, "오늘의 목표"], [36.1, "문법 1 · 고유어 숫자", "grammar"], [93.9, "문법 1 · 예문"], [127.7, "문법 2 · 개·명·병·잔·마리·권"], [177.5, "문법 3 · N 주세요"], [222.0, "단어 1", "vocab"], [243.4, "단어 2"], [262.1, "자주 하는 실수"], [286.3, "회화 · 얼마예요?", "dialogue"], [330.9, "회화 · 귤도 주세요"], [363.2, "회화 · 서비스예요"], [378.6, "읽기", "reading"], [435.2, "확인 퀴즈", "quiz"], [496.1, "오늘의 정리"]]},
 "ko/TOPIK1/7":{yt:"",poster:"lectures/ko/TOPIK1/07.jpg",title:"TOPIK 1급 7과 · 토요일 아침에 뭐 해요?",length:"8분 42초",
  chapters:[[0, "시작하며"], [14.8, "오늘의 목표"], [30.5, "문법 1 · -아요/어요", "grammar"], [83.9, "문법 1 · 예문"], [116.8, "문법 2 · N을/를"], [155.8, "문법 3 · N에서"], [194.1, "단어 1", "vocab"], [215.8, "단어 2"], [234.6, "자주 하는 실수"], [261.1, "회화 · 아침 식사", "dialogue"], [303.7, "회화 · 영어와 한국어"], [335.0, "회화 · 열심히 공부해요"], [357.7, "읽기", "reading"], [416.2, "확인 퀴즈", "quiz"], [479.0, "오늘의 정리"]]},
 "ko/TOPIK1/8":{yt:"",poster:"lectures/ko/TOPIK1/08.jpg",title:"TOPIK 1급 8과 · 몇 시에 문을 열어요?",length:"8분 46초",
  chapters:[[0, "시작하며"], [13.6, "오늘의 목표"], [29.1, "문법 1 · N시 N분", "grammar"], [78.7, "문법 1 · 예문"], [103.3, "문법 2 · N에 (시간)"], [142.1, "문법 3 · N부터 N까지"], [192.0, "단어 1", "vocab"], [212.9, "단어 2"], [231.1, "자주 하는 실수"], [253.1, "회화 · 새 회원", "dialogue"], [296.4, "회화 · 문 여는 시간"], [322.1, "회화 · 수영 수업"], [355.3, "읽기", "reading"], [418.5, "확인 퀴즈", "quiz"], [478.7, "오늘의 정리"]]},
 "ko/TOPIK1/9":{yt:"",poster:"lectures/ko/TOPIK1/09.jpg",title:"TOPIK 1급 9과 · 생일이 언제예요?",length:"8분 54초",
  chapters:[[0, "시작하며"], [13.4, "오늘의 목표"], [33.5, "문법 1 · 날짜와 요일", "grammar"], [104.0, "문법 2 · 누구·언제·어디·뭐"], [161.2, "문법 3 · N에 가다/오다"], [208.3, "단어 1", "vocab"], [230.1, "단어 2"], [249.1, "자주 하는 실수"], [272.0, "회화 · 생일 달력", "dialogue"], [311.4, "회화 · 한글날"], [348.9, "회화 · 반 생일 파티"], [367.8, "읽기", "reading"], [436.0, "확인 퀴즈", "quiz"], [494.1, "오늘의 정리"]]},
 "ko/TOPIK1/10":{yt:"",poster:"lectures/ko/TOPIK1/10.jpg",title:"TOPIK 1급 10과 · 처음 뵙겠습니다",length:"8분 59초",
  chapters:[[0, "시작하며"], [14.6, "오늘의 목표"], [33.5, "문법 1 · -ㅂ니다/습니다·N입니다", "grammar"], [95.7, "문법 2 · -ㅂ니까/습니까?"], [139.1, "문법 3 · N(이)라고 하다"], [187.8, "단어 1", "vocab"], [210.4, "단어 2"], [229.9, "자주 하는 실수"], [253.8, "회화 · 환영합니다", "dialogue"], [311.4, "회화 · 출근 시간"], [344.8, "회화 · 점심시간"], [373.5, "읽기", "reading"], [433.4, "확인 퀴즈", "quiz"], [495.4, "오늘의 정리"]]}
};
const JUMP={grammar:"문법",vocab:"단어",dialogue:"대화",reading:"읽기",quiz:"연습 문제"};
const esc=s=>String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"})[c]);
const mmss=t=>Math.floor(t/60)+":"+String(Math.floor(t%60)).padStart(2,"0");
const icon=(d,s=16)=>'<svg width="'+s+'" height="'+s+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+d+'</svg>';
const PLAY='<path d="m8 5 11 7-11 7z"/>',UP='<path d="M12 19V5m-6 6 6-6 6 6"/>',X='<path d="M6 6l12 12M18 6 6 18"/>';

/* Published lectures only: a YouTube ID, or (older) an MP4 in the repo. */
const get=(lang,level,no)=>{const L=LECTURES[lang+"/"+level+"/"+no];return L&&(L.yt||L.src)?L:null;};

/* The panel on the unit page: an empty slot the player is laid over, a tip and the chapters. */
function panel(lang,level,no){
 const key=lang+"/"+level+"/"+no,L=get(lang,level,no);if(!L)return "";
 return '<section class="panel bk-sec bk-lec" id="bk-lecture"><div class="bk-sec-head"><h2>'+icon(PLAY,18)+'강의 영상</h2><span class="bk-lec-len">'+esc(L.length)+'</span></div>'+
  '<div class="bk-lec-slot" data-lec="'+esc(key)+'" style="background-image:url('+esc(L.poster)+')"></div>'+
  '<p class="bk-lec-tip">재생한 채로 아래로 내리면 영상이 화면 구석의 작은 창으로 따라옵니다. 강의를 들으며 교재를 함께 보세요.</p>'+
  '<ol class="bk-lec-ch">'+L.chapters.map(([t,title,sec],i)=>'<li><button type="button" data-lec-seek="'+t+'" data-lec-i="'+i+'"><time>'+mmss(t)+'</time><span>'+esc(title)+'</span></button>'+
   (sec?'<a href="#'+esc(location.hash.slice(1))+'" data-bk-jump="bk-'+sec+'" class="bk-lec-go">교재 '+JUMP[sec]+'</a>':'')+'</li>').join("")+'</ol></section>';
}

/* YouTube IFrame Player API, loaded once, on the first play. */
let ytApi=null;
function loadYT(){
 if(globalThis.YT?.Player)return Promise.resolve(globalThis.YT);
 if(!ytApi)ytApi=new Promise((ok,fail)=>{
  const prev=globalThis.onYouTubeIframeAPIReady;
  globalThis.onYouTubeIframeAPIReady=()=>{prev?.();ok(globalThis.YT);};
  const s=document.createElement("script");s.src="https://www.youtube.com/iframe_api";s.async=true;
  s.onerror=()=>{ytApi=null;fail(new Error("YouTube player could not load"));};
  document.head.appendChild(s);
 });
 return ytApi;
}

/* One player for the whole app (see the top): a <video> for MP4s, or a YouTube embed. Both are driven
   through the same few calls, so the slot, small window and chapters work the same way for each. */
let box,video,yhost,ystart,yt=null,ytWant=null,current="",dismissed=false,mini=false;
const isYT=()=>!!LECTURES[current]?.yt;
const P={
 paused:()=>isYT()?!(yt?.getPlayerState&&[1,3].includes(yt.getPlayerState())):video.paused,
 time:()=>isYT()?(yt?.getCurrentTime?.()||0):video.currentTime,
 pause(){if(isYT())yt?.pauseVideo?.();else video.pause();},
 seek(t){
  if(!isYT()){video.currentTime=t;video.play().catch(()=>{});return;}
  if(yt?.seekTo){yt.seekTo(t,true);yt.playVideo();}else start(t);
 },
};
/* First play of a YouTube lecture: load the API, then make the embed and play from t. */
function start(t=0){
 const L=LECTURES[current];if(!L?.yt)return;
 ytWant=t;if(ystart.disabled)return;ystart.disabled=true;ystart.classList.add("wait");
 loadYT().then(YT=>{
  if(LECTURES[current]?.yt!==L.yt)return;
  const el=document.createElement("div");yhost.replaceChildren(el);ystart.hidden=true;
  yt=new YT.Player(el,{host:"https://www.youtube-nocookie.com",videoId:L.yt,width:"100%",height:"100%",
   playerVars:{autoplay:1,playsinline:1,rel:0,enablejsapi:1,start:Math.floor(ytWant||0),origin:location.origin},
   events:{onReady:e=>{if(ytWant)e.target.seekTo(ytWant,true);e.target.playVideo();},onStateChange:e=>{if(e.data===1)dismissed=false;}}});
 }).catch(()=>{ystart.disabled=false;ystart.classList.remove("wait");ystart.title="영상을 불러오지 못했습니다. 연결을 확인한 뒤 다시 눌러 주세요.";});
}
function build(){
 box=document.createElement("div");box.className="lec-player";box.hidden=true;
 box.innerHTML='<div class="lec-bar"><span class="lec-title"></span><button type="button" class="lec-back" aria-label="강의 위치로 돌아가기" title="강의 위치로 돌아가기">'+icon(UP)+'</button>'+
  '<button type="button" class="lec-x" aria-label="작은 창 닫기" title="작은 창 닫기">'+icon(X)+'</button></div><video controls playsinline preload="metadata"></video>'+
  '<div class="lec-yt"></div><button type="button" class="lec-start" aria-label="강의 재생">'+icon(PLAY,34)+'</button>';
 document.body.appendChild(box);video=box.querySelector("video");yhost=box.querySelector(".lec-yt");ystart=box.querySelector(".lec-start");
 box.querySelector(".lec-x").addEventListener("click",()=>{P.pause();dismissed=true;});
 box.querySelector(".lec-back").addEventListener("click",()=>{document.getElementById("bk-lecture")?.scrollIntoView({behavior:"smooth",block:"start"});});
 ystart.addEventListener("click",()=>start(0));
 video.addEventListener("play",()=>{dismissed=false;});
}
/* The chapter now playing is marked in the list. */
let marked=0;
function mark(){
 const L=LECTURES[current];if(!L)return;
 const now=P.time();let on=0;L.chapters.forEach(([t],i)=>{if(now>=t-.2)on=i;});
 document.querySelectorAll(".bk-lec-ch button").forEach(b=>b.classList.toggle("on",Number(b.dataset.lecI)===on&&now>0));
}
function load(key){
 const L=LECTURES[key];current=key;dismissed=false;
 yt?.destroy?.();yt=null;ytWant=null;yhost.replaceChildren();
 box.querySelector(".lec-title").textContent=L.title;
 box.classList.toggle("yt",!!L.yt);
 if(L.yt){video.removeAttribute("src");video.load();ystart.hidden=false;ystart.disabled=false;ystart.classList.remove("wait");ystart.style.backgroundImage="url("+L.poster+")";}
 else{video.src=L.src;video.poster=L.poster;}
}
/* Every frame while a lecture page is open (and every 400 ms otherwise): lay the player over its slot,
   or float it in the corner while it plays out of sight. */
function tick(){
 const slot=document.querySelector(".bk-lec-slot");
 if(!slot){
  if(box&&!box.hidden){P.pause();box.hidden=true;box.classList.remove("mini");mini=false;}
  setTimeout(tick,400);return;
 }
 if(!box)build();
 if(slot.dataset.lec!==current)load(slot.dataset.lec);
 box.hidden=false;
 const r=slot.getBoundingClientRect(),seen=r.bottom>70&&r.top<innerHeight-70;
 const float=!seen&&!P.paused()&&!dismissed;
 if(float!==mini){mini=float;box.classList.toggle("mini",mini);}
 if(!mini){const s=box.style;s.top=(r.top+scrollY)+"px";s.left=(r.left+scrollX)+"px";s.width=r.width+"px";s.height=r.height+"px";}
 const now=Date.now();if(now-marked>400){marked=now;mark();}
 requestAnimationFrame(tick);
}
document.addEventListener("click",e=>{
 const b=e.target.closest("[data-lec-seek]");if(!b||!box)return;
 P.seek(Number(b.dataset.lecSeek));mark();
});
addEventListener("beforeprint",()=>box&&P.pause());
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",tick);else tick();
globalThis.PolyglotLecture={panel,get};
})();
