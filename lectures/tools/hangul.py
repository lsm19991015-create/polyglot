# 한국어 해설 속 일본어·중국어를 한글 발음으로 바꾼 표를 만든다 (한국어 음성이 읽을 수 있게).
# 사용법: python hangul.py <zh|ja> < 문자열 JSON 배열 > {"원문": "한글"}   (필요: pypinyin, fugashi, unidic-lite)
# 항목이 [글자, 병음] 이면 그 병음을 그대로 한글로 바꾼다.
import sys, json, re, unicodedata
lang = sys.argv[1]
CHO='ㄱㄲㄴㄷㄸㄹㅁㅂㅃㅅㅆㅇㅈㅉㅊㅋㅌㅍㅎ'; JUNG='ㅏㅐㅑㅒㅓㅔㅕㅖㅗㅘㅙㅚㅛㅜㅝㅞㅟㅠㅡㅢㅣ'; JONG=' ㄱㄲㄳㄴㄵㄶㄷㄹㄺㄻㄼㄽㄾㄿㅀㅁㅂㅄㅅㅆㅇ'
syl=lambda c,v,j=' ':chr(0xAC00+(CHO.index(c)*21+JUNG.index(v))*28+JONG.index(j))
INI={'b':'ㅂ','p':'ㅍ','m':'ㅁ','f':'ㅍ','d':'ㄷ','t':'ㅌ','n':'ㄴ','l':'ㄹ','g':'ㄱ','k':'ㅋ','h':'ㅎ','j':'ㅈ','q':'ㅊ','x':'ㅅ','zh':'ㅈ','ch':'ㅊ','sh':'ㅅ','r':'ㄹ','z':'ㅉ','c':'ㅊ','s':'ㅆ','':'ㅇ'}
FIN={'a':'ㅏ','ai':'ㅏ| |이','an':'ㅏ|ㄴ','ang':'ㅏ|ㅇ','ao':'ㅏ| |오','e':'ㅓ','ei':'ㅔ| |이','en':'ㅓ|ㄴ','eng':'ㅓ|ㅇ','i':'ㅣ','ia':'ㅑ','ian':'ㅖ|ㄴ','iang':'ㅑ|ㅇ','iao':'ㅑ| |오','ie':'ㅖ','in':'ㅣ|ㄴ','ing':'ㅣ|ㅇ','iong':'ㅠ|ㅇ','iu':'ㅠ','o':'ㅗ','ong':'ㅜ|ㅇ','ou':'ㅓ| |우','u':'ㅜ','ua':'ㅘ','uai':'ㅘ| |이','uan':'ㅘ|ㄴ','uang':'ㅘ|ㅇ','ui':'ㅜ| |이','un':'ㅜ|ㄴ','uo':'ㅝ','v':'ㅟ','ve':'ㅞ','van':'ㅟ| |안','vn':'ㅟ|ㄴ','ue':'ㅞ'}
def py(s):
    s=unicodedata.normalize('NFD',s.lower().replace('ü','v')); s=re.sub('[\u0300\u0301\u0304\u030c]','',s).replace('u\u0308','v'); s=unicodedata.normalize('NFC',s)
    if s in('er','r'): return '얼'
    if s=='ê': return '에'
    if s[0]=='y':
        r=s[1:]; r={'i':'i','in':'in','ing':'ing','u':'v','ue':'ve','uan':'van','un':'vn'}.get(r,'i'+{'ou':'u'}.get(r,r)); ini=''
    elif s[0]=='w': r='u' if s=='wu' else 'u'+{'ei':'i','en':'n','eng':'n'}.get(s[1:],s[1:]); ini=''; 
    else:
        m=re.match('(zh|ch|sh|[bpmfdtnlgkhjqxrzcs]?)(.*)$',s); ini,r=m.groups()
        if ini in('j','q','x') and r.startswith('u'): r='v'+r[1:]
    if s in('wei',): return '웨이'
    if s in('wen','weng'): return '원' if s=='wen' else '웡'
    if s=='you': return '유'
    if ini in('zh','ch','sh','r','z','c','s') and r=='i': return syl(INI[ini],'ㅡ')
    f=FIN.get(r)
    if not f: return s
    q=f.split('|'); v,j,t=q[0],(q[1] if len(q)>1 else ' '),(q[2] if len(q)>2 else '')
    if ini in('j','q','zh','ch'): v={'ㅑ':'ㅏ','ㅖ':'ㅔ','ㅠ':'ㅜ'}.get(v,v)
    return syl(INI[ini],v,j)+t
if lang=='zh':
    from pypinyin import lazy_pinyin
    from pypinyin.contrib.tone_convert import to_normal
    def conv(x):
        if isinstance(x,list) and len(x)==3:   # [말, 문장, 문장 병음]
            hz=re.sub('[^\u3400-\u9fff]','',x[1]); a=align(hz,x[2])
            return ''.join(py(p) for p in a[hz.index(x[0]):][:len(x[0])]) if a and x[0] in hz else conv(x[0])
        if isinstance(x,list): return ''.join(py(p) for p in align(x[0],x[1]) or lazy_pinyin(x[0]))
        return ''.join(py(p) if re.fullmatch('[a-zêü]+',p) else p for p in lazy_pinyin(x,v_to_u=False))
    def align(hz,p):
        if 1:
            x=[hz,p]; w=re.sub(r"[^a-zA-Z\u00c0-\u01ff\u0300-\u036f]",'',x[1])
            # 붙여 쓴 병음을 글자 수만큼 음절로 나눈다
            n=unicodedata.normalize('NFD',w.lower()); n=re.sub('[\u0300\u0301\u0304\u030c]','',n); n=unicodedata.normalize('NFC',n).replace('ü','v')
            from pypinyin import pinyin, Style
            cand=[sorted(set(p)|({'r'} if h=='儿' else set()),key=len,reverse=True) for h,p in zip(x[0],[q[0] for q in map(lambda h:pinyin(h,style=Style.NORMAL,heteronym=True),x[0])])]
            def go(i,k):
                if i==len(cand): return [] if k==len(n) else None
                for c in cand[i]:
                    c=c.replace('ü','v')
                    if n.startswith(c,k):
                        r=go(i+1,k+len(c))
                        if r is not None: return [c]+r
            return go(0,0)
else:
    import fugashi; tag=fugashi.Tagger()
    B=dict(zip('アイウエオカキクケコサシスセソタチツテトナニヌネノハヒフヘホマミムメモヤユヨラリルレロワヲガギグゲゴザジズゼゾダヂヅデドバビブベボパピプペポヴ','아이우에오카키쿠케코사시스세소타치츠테토나니누네노하히후헤호마미무메모야유요라리루레로와오가기구게고자지즈제조다지즈데도바비부베보파피푸페포부'))
    Y={'ャ':'ㅑ','ュ':'ㅠ','ョ':'ㅛ'}; E={'ァ':'ㅏ','ィ':'ㅣ','ゥ':'ㅜ','ェ':'ㅔ','ォ':'ㅗ'}
    def kana(s):
        out=[]
        for c in s:
            if c in B: out.append(B[c])
            elif c in Y or c in E:
                v=(Y.get(c) or E.get(c))
                if out:
                    o=(ord(out[-1])-0xAC00)//28; ch=CHO[o//21]
                    if out[-1]=='후' and c in E: ch='ㅍ'
                    if ch=='ㅈ' or ch=='ㅊ': v={'ㅑ':'ㅏ','ㅠ':'ㅜ','ㅛ':'ㅗ'}.get(v,v)
                    out[-1]=syl(ch,v)
            elif c in 'ンッ':
                if out and '가'<=out[-1]<='힣' and (ord(out[-1])-0xAC00)%28==0: out[-1]=chr(ord(out[-1])+JONG.index('ㄴ' if c=='ン' else 'ㅅ'))
                else: out.append('은' if c=='ン' else '')
            elif c=='ー': pass
            else: out.append(c)
        return ''.join(out)
    H2K=lambda s:''.join(chr(ord(c)+0x60) if 'ぁ'<=c<='ゖ' else c for c in s)
    def conv(x):
        if isinstance(x,list): return kana(H2K(x[1]))
        if ' ' in x: return ' '.join(conv(y) for y in x.split())
        r=''
        for w in tag(x):
            p=getattr(w.feature,'pron',None); s=H2K(w.surface)
            # 가나로만 쓴 말은 적힌 대로(조사 は·へ만 pron), 한자가 있으면 사전 발음
            r+=kana(p if p and p!='*' and (re.search('[一-龯々]',w.surface) or w.surface in('は','へ') and w.feature.pos1=='助詞' and len(x)>1) else s)
        return r
items=json.load(sys.stdin)
json.dump({(x if isinstance(x,str) else '\t'.join(x)):conv(x) for x in items},sys.stdout,ensure_ascii=False)
