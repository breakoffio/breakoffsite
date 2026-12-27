import re,json,base64,hashlib,shutil,io
from PIL import Image
W='/home/claude/web/'; O=W+'out/'; T='/tmp/claude-tool-results/03d5e75c-f70d-56ee-bc73-e0a3f7ea9960/'
import glob
app=dict(instagram=('3956ffb0c8a44ca8a305820df40adacc','7j2k4d'),tiktok=('f126191ef133807cf6014e904ce974e0','ysqbjx'),youtube=('9430d4f82cfa199879ec79f95d2bf263','8f4sij'),snapchat=('bacdc397f29f917acfcabb97e553014a','9eu6al'),x=('e94c555b561434bf83e211e4e839c032','hetsjl'),reddit=('3dfe679dc3b50a4f4735fcc4bd7bb678','pirp2g'),facebook=('ce7aa148fe22a8defd8a95651a183133','jaiebq'),netflix=('1937c623aa01449a68b48b545d274b9c','g99j52'))
sub={'/_blob/827bd592732799841172feaa7d54c5f9':'/assets/badge-app-store.png','/_blob/9be3a7b53c1c16bfbb0b092c2c111e8c':'/assets/badge-google-play.png'}
for n,(b,k) in app.items():
    Image.open(glob.glob(T+f'*{k}*')[0]).convert('RGBA').save(O+f'assets/home/app-{n}.webp',quality=90); sub['/_blob/'+b]=f'/assets/home/app-{n}.webp'
IOS='https://apps.apple.com/us/app/breakoff-digital-wellness/id6751491331'
def assets(s):
    for a,b in sub.items(): s=s.replace(a,b)
    def d(m):
        raw=base64.b64decode(m.group(2)); h=hashlib.sha1(raw).hexdigest()[:8]; f=f'assets/home/img-{h}.{m.group(1)}'; open(O+f,'wb').write(raw); return '/'+f
    s=re.sub(r'data:image/(webp|png|jpeg);base64,([A-Za-z0-9+/=]+)',d,s); assert '_blob' not in s and 'base64' not in s; return s
def scope(css,p):
    out='';i=0
    while i<len(css):
        j=css.find('{',i)
        if j<0: break
        sel=css[i:j].strip(); d=1;k=j+1
        while d: d+= {'{':1,'}':-1}.get(css[k],0); k+=1
        body=css[j+1:k-1]; i=k
        if sel.startswith('@keyframes'): out+=f'{sel}{{{body}}}\n'
        elif sel.startswith('@'): out+=f'{sel}{{{scope(body,p)}}}\n'
        else:
            s=[x.strip() for x in sel.split(',')]
            if s==['body']: continue
            out+=','.join(p+' '+x for x in s)+f'{{{body}}}\n'
    return out
tpl={};js='';css=''
for n in('Website','SiteStart','SiteBreak','SiteDone','SiteRoom','SiteStreak'):
    s=open(W+f'src/{n}.dc.html').read(); x=s[s.index('<x-dc>')+6:s.index('</x-dc>')]
    st=re.search(r'<helmet>\s*<style>(.*?)</style>\s*</helmet>',x,re.S); x=x.replace(st.group(0),'').strip()
    c=re.search(r'<script type="text/x-dc"[^>]*>(.*?)</script>',s,re.S).group(1)
    css+= st.group(1) if n=='Website' else scope(st.group(1),'.dc-'+n)
    c=re.sub(r'class Component extends DCLogic',f'BOC.{n} = class extends DCLogic',c)
    js+=c.rstrip().rstrip(';')+';\n'
    if n=='Website':
        assert 'num: s.num' in js; js=js.replace('num: s.num','num: this.days(s.hours)').replace(', onNum: (num) => this.setState({ num })','')
        i=x.index('id="pricing"'); 
        x=x.replace(IOS+'"',IOS+'?pt=128483515&amp;ct=web-home&amp;mt=8"',1)
        k=x.rindex('id="download"'); x=x[:k]+x[k:].replace(IOS+'"',IOS+'?pt=128483515&amp;ct=web-home-cta&amp;mt=8"')
        x=x.replace(IOS+'"',IOS+'?pt=128483515&amp;ct=web-home-pricing&amp;mt=8"')
        x=x.replace('https://breakoff.io/','/')
        an=lambda *a:''.join(f'<span id="{q}" style="position: absolute; top: 0"></span>' for q in a)
        x=x.replace('<section id="more"','<section id="more"',1); m=re.search(r'<section id="more"[^>]*>',x); x=x[:m.end()]+an('features','circles','host','routines')+x[m.end():]
        m=re.search(r'<p style="margin: 0; font-size: 15px; line-height: 1.5; color: rgba\(255,255,255,0.7\)">Free to start',x); assert m
        x=x.replace('>How a break works</h2>',' id="how-it-works">How a break works</h2>',1)
        x=x.replace('<a href="#pricing" style="color: rgba(255,255,255,0.78); text-decoration: none">Pricing</a></nav>','<a href="#pricing" style="color: rgba(255,255,255,0.78); text-decoration: none">Pricing</a><a href="/blog/" style="color: rgba(255,255,255,0.78); text-decoration: none">Blog</a></nav>')
    tpl[n]=assets(x)
js=assets(js); mo=assets(open(W+'src/motion.js').read()) if '_blob' in open(W+'src/motion.js').read() or 'base64,' in open(W+'src/motion.js').read() else open(W+'src/motion.js').read()
bundle='window.BOT='+json.dumps(tpl,ensure_ascii=False)+';\n'+open(W+'dc.js').read()+'\n'+mo+'\n'+open(W+'src/site.js').read()+'\n'+js+"\nBOMount('Website',document.getElementById('page'),{});\n"
open(O+'assets/home/home.js','w').write(bundle); open(O+'assets/home/home.css','w').write(css+'\nhtml{-webkit-text-size-adjust:100%}body{-webkit-font-smoothing:antialiased}section{overflow-anchor:none}\n')
live=open(W+'live.html').read(); head=live[:live.index('<style>')].replace('#0a0a0a','#141415')
v=hashlib.sha1((bundle+css).encode()).hexdigest()[:8]
try: snap=open(W+'snap.html').read()
except FileNotFoundError: snap=''
open(O+'index.html','w').write(head+f'<link rel="stylesheet" href="/assets/home/home.css?v={v}">\n</head>\n<body>\n<div id="page">{snap}</div>\n<script src="/assets/home/home.js?v={v}" defer></script>\n</body>\n</html>\n')
print(len(bundle),len(css),len(snap),v)
