"""Validate actual text, page dimensions, links, reading order, and reproducibility."""
import hashlib
import json
import re
import runpy
import importlib.metadata
from pathlib import Path
import pdfplumber
from pypdf import PdfReader

ROOT = Path(__file__).resolve().parents[4]
OUT = ROOT / 'docs/evidence/etapa-11'
DATA = json.loads((ROOT / 'docs/cv/content.json').read_text(encoding='utf-8'))
norm = lambda s: re.sub(r'\s+', ' ', s).strip()
results = {'pdfs': [], 'dependencies': {p: importlib.metadata.version(p) for p in ['reportlab','pdfplumber','pypdf']}}
original = {p: p.read_bytes() for p in (ROOT/'assets/cv').glob('*.pdf')}
runpy.run_path(str(ROOT/'docs/cv/generate.py'), run_name='__main__')
for lang, c in DATA['locales'].items():
    f=ROOT / f'assets/cv/caio-henrique-{lang.lower()}.pdf'
    assert f.read_bytes()==original[f], 'PDF generation must be deterministic'
    reader=PdfReader(f)
    assert len(reader.pages)==2
    texts=[page.extract_text(extraction_mode='plain') for page in reader.pages]
    (OUT/f'cv-{lang.lower()}-text.txt').write_text('\n\f\n'.join(texts), encoding='utf-8')
    alltext=norm(' '.join(texts))
    assert '\ufffd' not in alltext and '\u25a0' not in alltext
    assert not re.search(r'placeholder|TODO|TBD|8\+|oito anos|eight years|fluente|fluent',alltext,re.I)
    assert len(c['experiences'])==12
    assert sum(j['company']=='Cadmus Soluções em TI' for j in c['experiences'])==2
    assert [j['end'] for j in c['experiences']]==sorted([j['end'] for j in c['experiences']],reverse=True)
    for page_number, jobs in enumerate([c['experiences'][:5],c['experiences'][5:]]):
        text=norm(texts[page_number]); pos=0
        if page_number==0:
            assert text.startswith(DATA['name'])
            assert norm(c['summary']) in text
        else:
            assert text.startswith(c['continuedTitle'])
        for job in jobs:
            for item in [job['company'],job['role']+' | '+job['period'],*job['paragraphs']]:
                position=text.find(norm(item),pos)
                assert position>=pos,(lang,item)
                pos=position+len(norm(item))
        assert text.endswith(f"{c['footer']} {page_number+1} / 2")
    for item in [*c['skills'],c['projectNote'],*[p['text'] for p in c['projects']]]:
        assert norm(item) in alltext,(lang,item)
    uris=[str(a.get_object()['/A']['/URI']) for p in reader.pages for a in p.get('/Annots',[]) if '/A' in a.get_object()]
    expected=['mailto:'+DATA['email'],DATA['github'],DATA['portfolio']+('en/' if lang=='en-US' else '')]
    expected += [DATA['portfolio']+('en/' if lang=='en-US' else '')+p['path'] for p in c['projects']]
    assert sorted(uris)==sorted(expected)
    geometry=[]
    with pdfplumber.open(f) as pdf:
        for page in pdf.pages:
            assert abs(page.width-595.276)<.01 and abs(page.height-841.89)<.01
            assert not page.images
            assert all(ch['x0']>=0 and ch['x1']<=page.width and ch['top']>=0 and ch['bottom']<=page.height for ch in page.chars)
            # Independent geometrical extraction must preserve the same content.
            assert norm(page.extract_text())==norm(texts[page.page_number-1])
            geometry.append({'page':page.page_number,'chars':len(page.chars),'minBodyFont':min(ch['size'] for ch in page.chars if ch['bottom']<790)})
    results['pdfs'].append({'language':lang,'file':str(f.relative_to(ROOT)),'pages':2,'size':'A4','sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'bytes':f.stat().st_size,'textAndReadingOrder':'PASS (pypdf + pdfplumber)','facts':'12 employers/roles/periods and all confirmed paragraphs preserved','placeholders':'none','links':uris,'geometry':geometry,'reproducible':'byte-identical'})
pt,en=DATA['locales'].values()
assert [(j['company'],j['start'],j['end']) for j in pt['experiences']]==[(j['company'],j['start'],j['end']) for j in en['experiences']]
(OUT/'pdf-validation.json').write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print(json.dumps(results,indent=2,ensure_ascii=False))
