"""Crea Val.html sin dependencias. Uso: python3 exportar.py"""
from pathlib import Path
from base64 import b64encode
import mimetypes
import re
import json

base = Path(__file__).resolve().parent
def read(file):
    return (base/file).read_text(encoding='utf-8')

def url(file):
    kind = {'.m4a':'audio/mp4','.ttf':'font/ttf'}.get(file.suffix) or mimetypes.guess_type(file.name)[0]
    return 'data:'+kind+';base64,'+b64encode(file.read_bytes()).decode('ascii')

def export():
    html = read('index.html')
    css = read('style.css')
    assets = {}
    for file in sorted((base/'media').iterdir()):
        if file.suffix not in ['.jpg','.mp4','.png','.m4a','.ttf']:
            continue
        path = 'media/'+file.name
        data = url(file)
        if file.suffix=='.ttf':
            css = css.replace(path,data)
        elif file.suffix=='.png' and path in css:
            css = css.replace(path,data)
        elif path in html and file.suffix in ['.png','.m4a']:
            html = html.replace(path,data)
        else:
            assets[file.name] = data
    html = html.replace('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>')
    # Las fotos de portada del álbum también aparecen en el visor.
    html = re.sub(r' (src|poster)="media/([^"]+)"',r' data-asset-\1="\2"',html)
    preamble = 'window.VAL_ASSETS='+json.dumps(assets)+';\n'+"""
for(const attr of ['src','poster']){
  document.querySelectorAll('[data-asset-'+attr+']').forEach(el=>{
    el[attr]=window.VAL_ASSETS[el.getAttribute('data-asset-'+attr)];
  });
}
"""
    scripts='<script>'+preamble+read('foil.js')+'\n'+read('app.js')+'</script>'
    html = html.replace('<script src="foil.js"></script><script src="app.js"></script>',scripts)
    licenses = '\n'.join(read(p) for p in sorted((base/'media').glob('*.txt')))
    (base/'Val.html').write_text(html.replace('</body>', '<!--\n'+licenses+'-->\n</body>'),encoding='utf-8')

if __name__ == '__main__':
    export()

