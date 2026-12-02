# 依 index.html 內 CHANGELOG 第一筆產生 version.json（每次改版時執行）
import re,json
s=open('index.html',encoding='utf-8').read()
m=re.search(r"const CHANGELOG=\[\s*\['([^']+)','([^']*)',\[(.*?)\]\]",s,re.S)
v,d,items=m.group(1),m.group(2),re.findall(r"'([^']*)'",m.group(3))
json.dump({'v':v,'date':d,'msg':'更新內容：'+'；'.join(items)+'。請重新整理網頁以載入最新版本。'},open('version.json','w',encoding='utf-8'),ensure_ascii=False)
print(v)
s2=re.sub(r'<script src="net\.js(\?v=[^"]*)?"','<script src="net.js?v='+v+'"',s)
if s2!=s:open('index.html','w',encoding='utf-8').write(s2)
