from html.parser import HTMLParser
from pathlib import Path
import gzip
root=Path(__file__).resolve().parents[1]
class Resources(HTMLParser):
    def __init__(self):super().__init__();self.files=set();self.images=[]
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if tag in ('script','img'):ref=a.get('src')
        elif tag=='link' and a.get('rel') in ('stylesheet','icon'):ref=a.get('href')
        else:return
        assert ref and '://' not in ref,ref
        self.files.add(ref)
        if tag=='img':self.images.append(a)
        if tag=='script':assert 'defer' in a or ref.endswith('theme-init.js')
def encoded(path):
    raw=path.read_bytes()
    return len(gzip.compress(raw)) if path.suffix in ('.html','.css','.js','.svg') else len(raw)
for file in [root/'index.html',root/'admin.html',*sorted((root/'services').glob('*.html'))]:
    parser=Resources();parser.feed(file.read_text())
    files={file,*((file.parent / ref).resolve() for ref in parser.files)}
    total=sum(encoded(x) for x in files)
    assert total < (230*1024 if file.name=='index.html' else 32*1024),(file,total)
    print(f'{file.name}: {total/1024:.1f} KiB estimated compressed, {len(files)} requests')
    for img in parser.images:
        if img['src'].endswith('.svg'):continue
        assert img.get('width') and img.get('height') and img.get('srcset') and img.get('sizes')
        for variant in img['srcset'].split(','):
            ref,width=variant.strip().split()
            assert (file.parent/ref).is_file()
            assert width.endswith('w')
        if img['src']=='assets/hero.webp':assert img.get('fetchpriority')=='high'
        else:assert img.get('loading')=='lazy' and img.get('decoding')=='async'
print('PASS: resource budgets, local resources, deferred scripts, adaptive WebP, lazy secondary image')
