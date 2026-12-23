# -*- coding: utf-8 -*-
"""폴리글롯 강의 영상을 내 YouTube 채널에 자동으로 올리는 프로그램.
   이 파일과 같은 폴더에 client_secret.json 과 받은 zip(또는 mp4)을 두고 실행한다. 파이썬 외에 설치할 것 없음.
   - 처음 실행: 브라우저에서 Google 로그인을 한 번 하고, 시험으로 1편만 올려 공개 범위가 맞는지 확인한다.
   - 다시 실행: 아직 안 올린 영상만 이어서 올린다. 하루 한도에 걸리면 멈추고, 다음 날 다시 실행하면 이어진다.
   - 결과는 연결목록.txt 에 쌓인다. 로그인 정보(token.json)는 이 컴퓨터에만 저장된다."""
import base64, hashlib, http.server as http_server, json, os, re, secrets, sys, threading, time, urllib.error, urllib.parse, urllib.request, webbrowser, zipfile

HERE = os.path.dirname(os.path.abspath(__file__))
P = lambda n: os.path.join(HERE, n)
API = os.environ.get('YT_API', 'https://www.googleapis.com')      # 시험할 때만 바꿈
SCOPE = 'https://www.googleapis.com/auth/youtube'
PRIVACY = 'unlisted'                                               # 일부 공개. 전체 공개는 'public'
CHUNK = 8 * 1024 * 1024
# 이미 올린 1~5과
DONE = {'zh-HSK1-01': 'pS6BlzDyvR0', 'zh-HSK1-02': 'YQpXABJi8p0', 'zh-HSK1-03': 'W6F7sTOBwLQ', 'zh-HSK1-04': '3A9QJhB5Lmk', 'zh-HSK1-05': 'vvLi4P_aapQ',
        'ja-N5-01': 'N4_zcFAUXrk', 'ja-N5-02': 'dIqLRV5yRQM', 'ja-N5-03': '3OCAVVSmnzo', 'ja-N5-04': 'qOZ1w395APc', 'ja-N5-05': 'vRYmcUxzeMc',
        'ko-TOPIK1-01': 'CNu_MmlRsK8', 'ko-TOPIK1-02': '0aXEqnwRGVw', 'ko-TOPIK1-03': 'hAtMHmBKCFo', 'ko-TOPIK1-04': 'ZZwfMcsZles', 'ko-TOPIK1-05': '9EebitKVe_E'}
TOEIC = {'A1': 300, 'A2': 450, 'B1': 600, 'B2': 750, 'C1': 900}


class Stop(Exception):
    pass


def load(n, d):
    try:
        with open(P(n), encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return d


def save(n, v):
    with open(P(n + '.tmp'), 'w', encoding='utf-8') as f:
        json.dump(v, f, ensure_ascii=False, indent=1)
    os.replace(P(n + '.tmp'), P(n))


def http(method, url, body=None, headers=None, tries=5):
    """(상태, 머리말, 본문). 네트워크 문제와 5xx 는 잠시 뒤 다시 해 본다."""
    for t in range(tries):
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, body, headers or {}, method=method), timeout=120)
            return r.status, r.headers, r.read()
        except urllib.error.HTTPError as e:
            data = e.read()
            if e.code < 500 or t == tries - 1:
                return e.code, e.headers, data
        except (urllib.error.URLError, OSError):
            if t == tries - 1:
                raise Stop('인터넷 연결이 끊겼습니다. 연결을 확인하고 다시 실행하세요.')
        time.sleep(2 ** t * WAIT)


WAIT = float(os.environ.get('YT_WAIT', '2'))


# ---------- 로그인 ----------
class Auth:
    def __init__(self):
        f = sorted(x for x in os.listdir(HERE) if x.startswith('client_secret') and x.endswith('.json'))      # 받은 이름 그대로 두어도 됨
        c = load(f[0], None) if f else None
        if not c:
            raise Stop('로그인 키 파일(client_secret….json)이 없습니다. 안내문 3단계에서 내려받아 이 폴더에 넣어 주세요.')
        self.c = c.get('installed')
        if not self.c:
            raise Stop("로그인 키 파일의 종류가 다릅니다. 안내문대로 '데스크톱 앱'으로 만들어 주세요.")
        self.t = load('token.json', {})

    def ask(self, form):
        s, _, b = http('POST', self.c['token_uri'], urllib.parse.urlencode({**form, 'client_id': self.c['client_id'], 'client_secret': self.c['client_secret']}).encode())
        return s, json.loads(b or b'{}')

    def keep(self, r):
        self.t.update(access_token=r['access_token'], until=time.time() + r.get('expires_in', 3600) - 120)
        if r.get('refresh_token'):
            self.t['refresh_token'] = r['refresh_token']
        save('token.json', self.t)

    def token(self):
        if self.t.get('until', 0) > time.time():
            return self.t['access_token']
        if self.t.get('refresh_token'):
            s, r = self.ask({'grant_type': 'refresh_token', 'refresh_token': self.t['refresh_token']})
            if s == 200:
                self.keep(r)
                return self.t['access_token']
        self.login()
        return self.t['access_token']

    def login(self):
        got, state, ver = {}, secrets.token_urlsafe(16), secrets.token_urlsafe(48)

        class H(http_server.BaseHTTPRequestHandler):
            def do_GET(h):
                q = dict(urllib.parse.parse_qsl(urllib.parse.urlparse(h.path).query))
                ok = q.get('state') == state and ('code' in q or 'error' in q)
                h.send_response(200 if ok else 404)
                h.send_header('Content-Type', 'text/html; charset=utf-8')
                h.end_headers()
                if ok:
                    got.update(q)
                    h.wfile.write('<h2>끝났습니다. 이 창을 닫고 업로드 창으로 돌아가세요.</h2>'.encode())

            def log_message(h, *a):
                pass
        srv = http_server.HTTPServer(('127.0.0.1', 0), H)
        back = 'http://127.0.0.1:%d' % srv.server_port
        ch = base64.urlsafe_b64encode(hashlib.sha256(ver.encode()).digest()).rstrip(b'=').decode()
        url = self.c['auth_uri'] + '?' + urllib.parse.urlencode({'client_id': self.c['client_id'], 'redirect_uri': back, 'response_type': 'code', 'scope': SCOPE, 'access_type': 'offline', 'prompt': 'consent', 'state': state, 'code_challenge': ch, 'code_challenge_method': 'S256'})
        print('\n브라우저에서 Google 로그인을 해 주세요. 창이 안 열리면 이 주소를 붙여 넣으세요:\n' + url + '\n')
        threading.Thread(target=webbrowser.open, args=(url,), daemon=True).start()
        while not got:
            srv.handle_request()
        srv.server_close()
        if 'code' not in got:
            raise Stop('로그인이 취소되었습니다.')
        s, r = self.ask({'grant_type': 'authorization_code', 'code': got['code'], 'redirect_uri': back, 'code_verifier': ver})
        if s != 200:
            raise Stop('로그인하지 못했습니다: ' + str(r.get('error_description') or r.get('error')))
        self.keep(r)


def api(auth, method, path, body=None):
    h = {'Authorization': 'Bearer ' + auth.token()}
    if body is not None:
        h['Content-Type'] = 'application/json; charset=UTF-8'
    return http(method, API + path, None if body is None else json.dumps(body).encode(), h)


def explain(s, b):
    """오류를 한국어로. 한도에 걸린 것이면 Stop."""
    try:
        e = json.loads(b)['error']
        why = e['errors'][0]['reason'] if e.get('errors') else ''
        msg = e.get('message', '')
    except Exception:
        why, msg = '', b[:200].decode('utf-8', 'replace')
    if why in ('quotaExceeded', 'uploadLimitExceeded', 'rateLimitExceeded', 'dailyLimitExceeded', 'userRateLimitExceeded') or s == 429:
        return Stop('오늘 올릴 수 있는 개수를 다 썼습니다. 내일 다시 실행하면 이어서 올립니다. (%s)' % (why or s))
    if why == 'youtubeSignupRequired':
        return Stop('로그인한 계정에 YouTube 채널이 없습니다. 채널이 있는 계정으로 로그인하세요(token.json 을 지우고 다시 실행).')
    if why == 'accessNotConfigured':
        return Stop("'YouTube Data API v3' 사용 설정이 안 되어 있습니다. 안내문 1단계를 확인하세요.")
    return Stop('YouTube 오류 %s %s: %s' % (s, why, msg))


# ---------- 영상 찾기 ----------
def notes(text):
    """업로드안내.md → {이름: (과 제목, 장 목록)}"""
    out = {}
    for m in re.finditer(r'^## (\S+?)\.mp4 — (.*?)\n(.*?)(?=^## |\Z)', text, re.S | re.M):
        ch = '\n'.join(l for l in m[3].splitlines() if re.match(r'\d+:\d\d ', l))
        out[m[1]] = (m[2].strip(), ch)
    return out


def find():
    """[(이름, 여는 함수, 크기, 과 제목, 장 목록)] — zip 안과 폴더의 mp4"""
    v = {}
    files = [(f, os.path.join(root, f)) for root, _, fs in os.walk(HERE) for f in fs]
    T = load('titles.json', {})      # 과 제목과 장 목록 (안내문이 없는 묶음용)
    # 같은 과가 여러 파일에 있으면 수정본을 쓴다: 최종 묶음(1-중국어_…)과 _v2 → fix_ 묶음 → 처음 묶음 → 낱개 mp4
    rank = lambda f: 3 if not f.lower().endswith('.zip') else 0 if '_v2' in f or re.match('[1-4]-', f) else 1 if f.startswith('fix_') else 2
    for f, p in sorted(files, key=lambda x: (rank(x[0]), x[0])):
        if f.lower().endswith('.zip'):
            try:
                z = zipfile.ZipFile(p)
            except zipfile.BadZipFile:
                print('! 덜 받아졌거나 깨진 파일이라 건너뜁니다:', f)
                continue
            md = next((i for i in z.infolist() if i.filename.endswith('.md')), None)
            N = notes(z.read(md).decode('utf-8')) if md else {}
            for i in z.infolist():
                n = os.path.basename(i.filename)[:-4]
                if i.filename.endswith('.mp4') and NAME.match(n):
                    v.setdefault(n, (n, lambda z=z, i=i: z.open(i), i.file_size, *(T.get(n) or N.get(n, ('', '')))))
        elif f.endswith('.mp4') and NAME.match(f[:-4]):
            v.setdefault(f[:-4], (f[:-4], lambda p=p: open(p, 'rb'), os.path.getsize(p), *T.get(f[:-4], ('', ''))))
    order = ['HSK1', 'N5', 'TOPIK1', 'A1', 'HSK2', 'N4', 'TOPIK2', 'A2', 'HSK3', 'N3', 'TOPIK3', 'B1', 'HSK4', 'N2', 'TOPIK4', 'B2', 'HSK5', 'N1', 'TOPIK5', 'C1', 'HSK6', 'TOPIK6']
    return sorted(v.values(), key=lambda x: (order.index(x[0].split('-')[1]), x[0]))


NAME = re.compile(r'(zh-HSK[1-6]|ja-N[1-5]|ko-TOPIK[1-6]|en-(?:A1|A2|B1|B2|C1))-\d\d$')


def words(name, title, ch):
    lang, lv, no = name.split('-')
    no = int(no)
    book = {'zh': '중국어 HSK %s급' % lv[-1], 'ja': '일본어 JLPT ' + lv, 'ko': 'Korean TOPIK ' + lv[-1], 'en': '영어 TOEIC %s점' % TOEIC.get(lv, '')}[lang]
    unit = 'Unit %d' % no if lang == 'ko' else '%d과' % no
    t = ('%s %s%s' % (book, unit, ' · ' + title if title else '')).replace('<', '').replace('>', '')
    tail = ' | Polyglot' if lang == 'ko' else ' | 폴리글롯'
    d = ('Watch with the Polyglot textbook unit open.' if lang == 'ko' else '폴리글롯 교재의 같은 단원을 함께 펴 놓고 보세요.') + ('\n\n' + ch if ch else '')
    return (t if len(t + tail) > 100 else t + tail)[:100], d.replace('<', '(').replace('>', ')'), book


# ---------- 올리기 ----------
def upload(auth, v):
    name, opener, size, title, ch = v
    t, d, book = words(name, title, ch)
    meta = {'snippet': {'title': t, 'description': d, 'categoryId': '27', 'defaultLanguage': 'en' if name.startswith('ko') else 'ko'},
            'status': {'privacyStatus': PRIVACY, 'selfDeclaredMadeForKids': False, 'embeddable': True}}
    s, h, b = http('POST', API + '/upload/youtube/v3/videos?uploadType=resumable&part=snippet,status', json.dumps(meta).encode(),
                   {'Authorization': 'Bearer ' + auth.token(), 'Content-Type': 'application/json; charset=UTF-8', 'X-Upload-Content-Type': 'video/mp4', 'X-Upload-Content-Length': str(size)})
    if s != 200:
        raise explain(s, b)
    url, pos, bad = h['Location'], 0, 0
    with opener() as f:
        data = f.read()
    while True:
        part = data[pos:pos + CHUNK]
        try:
            r = urllib.request.urlopen(urllib.request.Request(url, part, {'Content-Type': 'video/mp4', 'Content-Range': 'bytes %d-%d/%d' % (pos, pos + len(part) - 1, size)}, method='PUT'), timeout=300)
            return json.loads(r.read())
        except urllib.error.HTTPError as e:
            if e.code == 308:
                m = re.match(r'bytes=0-(\d+)', e.headers.get('Range') or '')
                pos, bad = (int(m[1]) + 1 if m else 0), 0
                print('\r  %-14s %3d%%' % (name, pos * 100 // size), end='', flush=True)
                continue
            if e.code < 500:
                raise explain(e.code, e.read())
        except (urllib.error.URLError, OSError):
            pass
        bad += 1
        if bad > 6:
            raise Stop('인터넷 연결이 불안정해 멈췄습니다. 다시 실행하면 이어서 올립니다.')
        time.sleep(2 ** bad * WAIT)
        s, h, b = http('PUT', url, b'', {'Content-Range': 'bytes */%d' % size})      # 어디까지 받았는지 물어보고 이어서
        if s in (200, 201):
            return json.loads(b)
        if s != 308:
            raise explain(s, b)
        m = re.match(r'bytes=0-(\d+)', h.get('Range') or '')
        pos = int(m[1]) + 1 if m else 0


def playlist(auth, st, book, vid):
    """급수별 재생목록에 넣기. 안 돼도 업로드는 계속한다."""
    pl = st.setdefault('playlists', {})
    if book not in pl:
        s, _, b = api(auth, 'POST', '/youtube/v3/playlists?part=snippet,status', {'snippet': {'title': '폴리글롯 ' + book}, 'status': {'privacyStatus': PRIVACY}})
        if s != 200:
            return
        pl[book] = json.loads(b)['id']
    api(auth, 'POST', '/youtube/v3/playlistItems?part=snippet', {'snippet': {'playlistId': pl[book], 'resourceId': {'kind': 'youtube#video', 'videoId': vid}}})


def record(st):
    save('uploaded.json', st)
    with open(P('연결목록.txt'), 'w', encoding='utf-8') as f:
        for n, i in sorted(st['videos'].items()):
            f.write('%s = %s\n' % (n, i))


def main():
    st = load('uploaded.json', {'videos': {}})
    st['videos'] = {**DONE, **st['videos']}
    V = [v for v in find() if v[0] not in st['videos']]
    if not V:
        print('올릴 새 영상이 없습니다. 받은 zip 파일을 이 폴더(%s)에 넣어 주세요.' % HERE)
        return
    print('올릴 영상 %d편, 합계 %.1fGB' % (len(V), sum(v[2] for v in V) / 1e9))
    auth = Auth()
    if not st.get('checked'):
        print('\n먼저 시험으로 1편만 올립니다.')
        V = V[:1]
        if st.get('test'):
            V = []
    n = 0
    try:
        for v in V:
            r = upload(auth, v)
            st['videos'][v[0]] = r['id']
            if not st.get('checked'):
                st['test'] = r['id']
            record(st)
            n += 1
            print('\r  %-14s 완료  https://youtu.be/%s' % (v[0], r['id']))
            playlist(auth, st, words(v[0], v[3], v[4])[2], r['id'])
            record(st)
        if not st.get('checked'):
            s, _, b = api(auth, 'GET', '/youtube/v3/videos?part=status&id=' + st['test'])
            it = json.loads(b).get('items') if s == 200 else None
            now = it[0]['status']['privacyStatus'] if it else '확인 못 함'
            if now != PRIVACY:
                print('\n시험 영상의 공개 범위가 "%s"입니다. Google 심사가 필요한 계정일 수 있습니다. 이 화면을 캡처해서 보내 주세요.' % now)
                print('심사 통과 메일을 받은 뒤 다시 실행하면, 시험 영상을 새로 올려 다시 확인합니다.')
                st['videos'] = {k: i for k, i in st['videos'].items() if i != st['test']}
                st.pop('test')
                record(st)
                return
            st['checked'] = True
            record(st)
            print('\n시험 영상이 "일부 공개"로 잘 올라갔습니다. 이 프로그램을 한 번 더 실행하면 나머지를 모두 올립니다.')
            return
    finally:
        print('\n이번에 %d편, 지금까지 모두 %d편 올렸습니다. 목록: 연결목록.txt' % (n, len(st['videos'])))


if __name__ == '__main__':
    try:
        main()
    except Stop as e:
        print('\n' + str(e))
    except KeyboardInterrupt:
        print('\n멈췄습니다. 다시 실행하면 이어서 올립니다.')
    if sys.stdin and sys.stdin.isatty():
        input('\nEnter 키를 누르면 닫힙니다.')
