"""Validate all four actual PDFs, their reading order, links, facts and reproducibility."""
import hashlib,json,re,runpy,subprocess,importlib.metadata
from pathlib import Path
import pdfplumber
from pypdf import PdfReader
ROOT=Path(__file__).resolve().parents[4]
OUT=ROOT/'docs/evidence/etapa-11/complemento'
OUT.mkdir(parents=True,exist_ok=True)
DATA=json.loads((ROOT/'docs/cv/content.json').read_text(encoding='utf-8'))
norm=lambda s:re.sub(r'\s+',' ',s).strip()
original={p:p.read_bytes() for p in (ROOT/'assets/cv').glob('*.pdf')}
runpy.run_path(str(ROOT/'docs/cv/generate.py'),run_name='__main__')
results={'pdfs':[],'dependencies':{p:importlib.metadata.version(p) for p in ['reportlab','pdfplumber','pypdf']},'source':'owner confirmation 2026-12-08; employment facts from approved home'}
for lang,c in DATA['locales'].items():
 for kind,v in c['variants'].items():
    f=ROOT/'assets/cv'/v['filename'];stem=f.stem.removeprefix('caio-henrique-')
    assert f.read_bytes()==original[f],'deterministic generation'
    reader=PdfReader(f,strict=True)
    assert len(reader.pages)==2,(f,len(reader.pages))
    assert str(reader.trailer['/Root']['/Lang'])==lang
    texts=[p.extract_text(extraction_mode='plain') for p in reader.pages]
    (OUT/f'{stem}-text.txt').write_text('\n\f\n'.join(texts),encoding='utf-8')
    text=norm(' '.join(texts))
    assert '\ufffd' not in text and '\u25a0' not in text
    assert not re.search(r'placeholder|\bTODO\b|\bTBD\b|8\+|oito anos|eight years|fluente|fluent|CEFR|\bUnreal\b|Senior Gameplay',text,re.I)
    assert 'Formação acadêmica' not in text and '\nEducation\n' not in '\n'.join(texts)
    assert texts[0].startswith(DATA['name'])
    assert norm(v['summary']) in text and c['availability'] in text
    assert all(item in text for item in c['languages'])
    assert norm(c['projectNote']) in text
    for item in [*v['skills'],*[p['text'] for p in v['projects']]]:assert norm(item) in text,(f,item)
    assert len(c['experiences'])==12 and sum(j['company']=='Cadmus Soluções em TI' for j in c['experiences'])==2
    pos=text.index(c['experienceTitle'])
    for j in c['experiences']:
        for item in [j['company'],j['role']+' | '+j['period'],*([j['gameplayParagraph']] if kind=='gameplay' else j['paragraphs'])]:
            at=text.find(norm(item),pos);assert at>=pos,(f,item)
            pos=at+len(norm(item))
    for i,page in enumerate(texts):assert norm(page).endswith(f"{c['footer']} {i+1} / 2")
    if kind=='gameplay':
        assert c['projectsTitle'] in texts[0] and c['experienceTitle'] in texts[1]
        assert c['experienceTitle'] not in texts[0]
    else:assert c['continuedTitle'] in texts[1]
    uris=[str(a.get_object()['/A']['/URI']) for p in reader.pages for a in p.get('/Annots',[]) if '/A' in a.get_object()]
    prefix=DATA['portfolio']+('en/' if lang=='en-US' else '')
    expected=['mailto:'+DATA['email'],DATA['github'],DATA['linkedin'],prefix]+[prefix+p['path'] for p in v['projects']]
    assert sorted(uris)==sorted(expected)
    for project in v['projects']:assert (ROOT/('en' if lang=='en-US' else '')/project['path']/'index.html').is_file()
    geometry=[]
    with pdfplumber.open(f) as pdf:
        for i,page in enumerate(pdf.pages):
            assert abs(page.width-595.276)<.01 and abs(page.height-841.89)<.01
            assert not page.images
            assert all(ch['x0']>=0 and ch['x1']<=page.width and ch['top']>=0 and ch['bottom']<=page.height for ch in page.chars)
            assert norm(page.extract_text())==norm(texts[i]),'independent reading order'
            geometry.append({'page':i+1,'chars':len(page.chars),'bodyBottom':max(ch['bottom'] for ch in page.chars if ch['top']<790)})
    result=subprocess.run(['pdftoppm','-scale-to','1400','-png',str(f),str(OUT/stem)],capture_output=True,text=True)
    assert result.returncode==0,result.stderr
    results['pdfs'].append({'language':lang,'kind':kind,'file':f.relative_to(ROOT).as_posix(),'pages':2,'size':'A4','sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'bytes':f.stat().st_size,'textAndReadingOrder':'PASS (pypdf + pdfplumber)','rolesDates':'12 employment records; two distinct Cadmus periods','links':uris,'geometry':geometry,'reproducible':'byte-identical','rendered':True})
pt,en=DATA['locales'].values()
assert [(j['company'],j['start'],j['end']) for j in pt['experiences']]==[(j['company'],j['start'],j['end']) for j in en['experiences']]
(OUT/'pdf-validation.json').write_text(json.dumps(results,indent=2,ensure_ascii=False)+'\n',encoding='utf-8')
print('PASS: four PDFs, eight A4 pages; strict parsing, two text extractors, all roles/dates, language/availability, LinkedIn, links and byte-identical generation')
