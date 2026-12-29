import base64,json,re,mimetypes,sys
import os
R=os.path.join(os.path.dirname(os.path.abspath(__file__)),'..')+'/'
h=open(R+'index.html',encoding='utf-8').read()
def datauri(p):
    mt={'png':'image/png','jpeg':'image/jpeg','jpg':'image/jpeg','svg':'image/svg+xml','ico':'image/x-icon'}[p.rsplit('.',1)[1].lower()]
    return f'data:{mt};base64,'+base64.b64encode(open(R+p,'rb').read()).decode()
# icons
for f in ['favicon.svg','favicon-16.png','favicon-32.png','favicon.ico','apple-touch-icon.png']:
    h=h.replace(f'href="./{f}"',f'href="{datauri(f)}"')
h=h.replace('src="./icon-192.png"','src="'+datauri('icon-192.png')+'"')
h=re.sub(r'<link rel="manifest" href="\./manifest\.webmanifest">\n?','',h)
css=open(R+'rms-ui.css',encoding='utf-8').read()
h=h.replace('<link rel="stylesheet" href="./rms-ui.css">',f'<style id="rms-ui-inlined">\n{css}\n</style>',1)
h=h.replace('<link rel="stylesheet" href="./dls-ui.css">','<style id="dls-ui-inlined">\n'+open(R+'dls-ui.css',encoding='utf-8').read()+'\n</style>',1)
refs=sorted(set(re.findall(r'assets/rms/[A-Za-z0-9_.-]+',open(R+'rms-data.js',encoding='utf-8').read())))
assets={r:datauri(r) for r in refs}
data=open(R+'rms-data.js',encoding='utf-8').read()
app=open(R+'rms-app.js',encoding='utf-8').read()
tag='<script src="./rms-data.js"></script>'; assert h.count(tag)==1,h.count(tag)
h=h.replace(tag,'<script data-inlined-asset="rms-assets">window.DLS_ASSETS='+json.dumps(assets)+';</script>\n<script data-inlined-asset="rms-data.js">\n'+data.replace('</script','<\\/script')+'\n</script>',1)
tag='<script src="./rms-app.js"></script>'; assert h.count(tag)==1
h=h.replace(tag,'<script data-inlined-asset="rms-app.js">\n'+app.replace('</script','<\\/script')+'\n</script>',1)
h=h.replace('<!doctype html>','<!doctype html>\n<!-- DLS v8.3.0 single-file export: app, data and all RMS figures embedded. -->',1)
out=sys.argv[1] if len(sys.argv)>1 else R+"exports/DLS_v8.3.0.html"
open(out,'w',encoding='utf-8').write(h)
print(out, len(h.encode())/1e6,'MB', 'remaining ./ refs:', sorted(set(re.findall(r'(?:src|href)="(\./[^"]+)"',h))))
