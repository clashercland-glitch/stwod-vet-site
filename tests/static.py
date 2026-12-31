from pathlib import Path
from html.parser import HTMLParser
from urllib.parse import urlsplit
root=Path(__file__).resolve().parents[1]
class Doc(HTMLParser):
    def __init__(self):super().__init__();self.ids=[];self.refs=[];self.h1=0
    def handle_starttag(self,tag,attrs):
        a=dict(attrs)
        if 'id' in a:self.ids.append(a['id'])
        if tag=='h1':self.h1+=1
        for k in ('href','src'):
            if k in a:self.refs.append(a[k])
pages={p.resolve():Doc() for p in root.rglob('*.html')}
assert len(pages)==7
for p,d in pages.items():
    html=p.read_text();d.feed(html)
    assert "form-action 'none'" in html and "connect-src 'none'" in html and 'unsafe-inline' not in html
    assert 'Designed by STWOD' in html and 'Портфолио STWOD' not in html
    assert len(d.ids)==len(set(d.ids)),p
    assert d.h1==1,p
links=0
for p,d in pages.items():
    for ref in d.refs:
        u=urlsplit(ref)
        if u.scheme:
            assert ref in {
                "https://wsava.org/global-guidelines/vaccination-guidelines/",
                "https://www.aaha.org/resources/why-are-regular-veterinary-visits-important/",
                "https://avma.org/resources/pet-owners/emergencycare/first-aid-tips-pet-owners"
            },(p,ref)
            continue
        dst=(p.parent/u.path).resolve() if u.path else p
        assert dst.exists(),(p,ref)
        if u.fragment:assert u.fragment in pages[dst].ids,(p,ref)
        links+=1
assert all(x not in (root/'assets/app.js').read_text() for x in ('fetch(', 'XMLHttpRequest','sessionStorage'))
assert 'localStorage.setItem("stwod-vet-theme",theme)' in (root/'assets/app.js').read_text()
assert (root/'assets/app.js').read_text().count('localStorage.setItem')==1
assert "connect-src 'none'" in (root/'admin.html').read_text()
assert 'innerHTML' not in (root/'assets/admin.js').read_text()
assert 'innerHTML' not in (root/'assets/app.js').read_text()
print(f'PASS: 7 pages, {links} verified relative references, H1 and unique IDs, no transmission or form-storage APIs')
