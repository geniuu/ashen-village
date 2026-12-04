# 改版時執行：依 src/js/23-login.js 的 CHANGELOG 第一筆產生 version.json，並重新組合 index.html／game.js／style.css
import re,json,subprocess,sys,os
root=os.path.dirname(os.path.abspath(__file__))
s=open(os.path.join(root,'src/js/23-login.js'),encoding='utf-8').read()
m=re.search(r"const CHANGELOG=\[\s*\['([^']+)','([^']*)',\[(.*?)\]\]",s,re.S)
v,d,items=m.group(1),m.group(2),re.findall(r"'([^']*)'",m.group(3))
json.dump({'v':v,'date':d,'msg':'更新內容：'+'；'.join(items)+'。請重新整理網頁以載入最新版本。'},open(os.path.join(root,'version.json'),'w',encoding='utf-8'),ensure_ascii=False)
t=os.path.join(root,'src/index.html');h=open(t,encoding='utf-8').read()
h2=re.sub(r'<script src="net\.js(\?v=[^"]*)?"','<script src="net.js?v='+v+'"',h)
if h2!=h:open(t,'w',encoding='utf-8').write(h2)
subprocess.run([sys.executable,os.path.join(root,'tools','build.py')],check=True)
print(v)
