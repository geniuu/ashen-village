"""把 src/ 的原始檔組合成網站用的檔案：
   src/index.html（樣板）＋ src/style.css → index.html、style.css
   src/js/*.js（依檔名順序）→ game.js（整包包在一個 { } 區塊內，彼此共用變數）
   style.css、game.js 檔名後面加上內容雜湊，內容沒變瀏覽器就繼續用快取。"""
import os,glob,hashlib
root=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
R=lambda p:open(os.path.join(root,p),encoding='utf-8').read()
def W(p,t):open(os.path.join(root,p),'w',encoding='utf-8').write(t)
h=lambda t:hashlib.sha1(t.encode()).hexdigest()[:10]
files=sorted(glob.glob(os.path.join(root,'src','js','*.js')))
game='/* 灰燼村 主程式（由 tools/build.py 從 src/js/ 組合產生，請改 src/js/ 內的檔案） */\n{\n'+''.join(open(f,encoding='utf-8').read() for f in files)+'}\n'
css=R('src/style.css')
W('game.js',game);W('style.css',css)
t=R('src/index.html').replace('<!--BUILD:STYLE-->',f'<link rel="stylesheet" href="style.css?v={h(css)}">').replace('<!--BUILD:GAME-->',f'<script src="game.js?v={h(game)}"></script>')
W('index.html',t)
print('built',len(files),'js files → game.js',len(game),'| style.css',len(css),'| index.html',len(t))
