"""一次性／可重複執行：把 index.html 內嵌的 data:image 圖片搬到 assets.js（window.ASSET），
index.html 改用 ASSET.iXXXXXXXX 參照。assets.js 以內容雜湊當版本號，圖片沒變就不用重新下載。"""
import re,hashlib,json,os
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
p=os.path.join(root,'index.html');a=os.path.join(root,'assets.js')
s=open(p,encoding='utf-8').read()
assets={}
if os.path.exists(a):
    m=re.search(r'window\.ASSET=(\{.*\});',open(a,encoding='utf-8').read(),re.S)
    if m:assets=json.loads(m.group(1))
def rep(m):
    uri=m.group(2);k='i'+hashlib.sha1(uri.encode()).hexdigest()[:10];assets[k]=uri;return 'ASSET.'+k
s2,n=re.subn(r"""(["'])(data:image/[a-z]+;base64,[A-Za-z0-9+/=]+)\1""",rep,s)
used=set(re.findall(r'ASSET\.(i[0-9a-f]{10})',s2));assets={k:v for k,v in assets.items() if k in used}
body='window.ASSET='+json.dumps(assets,separators=(',',':'),sort_keys=True)+';\n'
open(a,'w',encoding='utf-8').write('/* 灰燼村 圖片資源（由 tools/extract-assets.py 產生，請勿手動修改） */\n'+body)
h=hashlib.sha1(body.encode()).hexdigest()[:10]
tag=f'<script src="assets.js?v={h}"></script>'
if re.search(r'<script src="assets\.js[^"]*"></script>',s2):s2=re.sub(r'<script src="assets\.js[^"]*"></script>',tag,s2)
else:s2=s2.replace('<script src="firebase-config.js"></script>',tag+'\n<script src="firebase-config.js"></script>',1)
open(p,'w',encoding='utf-8').write(s2)
print('moved',n,'images; assets',len(assets),'index.html',len(s2),'assets.js',len(body),'hash',h)
