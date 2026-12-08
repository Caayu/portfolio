"""Four candidate resumes, one layout engine and shared employment/language data."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, PageBreak, KeepTogether
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfdoc import PDFString

ROOT = Path(__file__).resolve().parents[2]
DATA = json.loads(Path(__file__).with_name('content.json').read_text(encoding='utf-8'))
OUT = ROOT / 'assets/cv'
OUT.mkdir(parents=True, exist_ok=True)
INK = colors.HexColor('#18212c')
STYLES = {
    'name': ParagraphStyle('name', fontName='Helvetica-Bold', fontSize=23, leading=26, textColor=INK, spaceAfter=4),
    'target': ParagraphStyle('target', fontName='Helvetica', fontSize=10.2, leading=13, spaceAfter=5),
    'contact': ParagraphStyle('contact', fontName='Helvetica', fontSize=9, leading=12, spaceAfter=3),
    'section': ParagraphStyle('section', fontName='Helvetica-Bold', fontSize=11.3, leading=14, spaceBefore=9, spaceAfter=5, textColor=INK, keepWithNext=True),
    'company': ParagraphStyle('company', fontName='Helvetica-Bold', fontSize=10.6, leading=13, spaceBefore=6, spaceAfter=1, keepWithNext=True),
    'meta': ParagraphStyle('meta', fontName='Helvetica', fontSize=9.4, leading=12, spaceAfter=3, keepWithNext=True),
    'body': ParagraphStyle('body', fontName='Helvetica', fontSize=10, leading=13.1, spaceAfter=3, alignment=TA_LEFT),
    'note': ParagraphStyle('note', fontName='Helvetica', fontSize=9.3, leading=12.2, spaceAfter=3),
}

def p(text, style='body'):
    return Paragraph(text, STYLES[style])

def link(url, label):
    return f'<link href="{escape(url)}" color="#183f64"><u>{escape(label)}</u></link>'

class StableCanvas(canvas.Canvas):
    def __init__(self, *args, **kwargs):
        kwargs['invariant'] = 1
        super().__init__(*args, **kwargs)

def languages(c):
    return [p(c['languagesTitle'], 'section'), p(escape(' '.join(c['languages'])), 'note')]

def projects(lang, c, v):
    story=[p(c['projectsTitle'], 'section'), p(escape(c['projectNote']), 'note')]
    for project in v['projects']:
        url=DATA['portfolio']+('en/' if lang=='en-US' else '')+project['path']
        story.append(KeepTogether([p(escape(project['name'])+' | '+link(url, c['caseLabel']), 'company'), p(escape(project['text']), 'note')]))
    return story

def employment(job, compact=False):
    paragraphs=[job['gameplayParagraph']] if compact else job['paragraphs']
    return KeepTogether([p(escape(job['company']), 'company'),
                         p(escape(job['role'])+' | '+escape(job['period']), 'meta'),
                         *[p(escape(s), 'note' if compact else 'body') for s in paragraphs]])

def generate(lang, c, kind, v):
    dest=OUT/v['filename']
    class CVDocument(SimpleDocTemplate):
        def afterPage(self):
            footer(self.canv, self)
    title=f"Caio Henrique - {lang} - {v['title']}"
    doc=CVDocument(str(dest), pagesize=A4, rightMargin=17*mm, leftMargin=17*mm,
                   topMargin=13*mm, bottomMargin=14*mm, title=title,
                   author=DATA['name'], subject=v['target'])
    portfolio=DATA['portfolio']+('en/' if lang=='en-US' else '')
    story=[p(escape(DATA['name']), 'name'),p(escape(v['target']), 'target'),
           p(link('mailto:'+DATA['email'],DATA['email'])+' | '+link(DATA['github'],'github.com/Caayu'), 'contact'),
           p(link(portfolio,portfolio.removeprefix('https://'))+' | '+link(DATA['linkedin'],'br.linkedin.com/in/caio-henrique1308'), 'contact'),
           p(escape(c['availability']), 'note'),
           p(c['summaryTitle'], 'section'),p(escape(v['summary'])),
           p(c['skillsTitle'] if kind=='software' else ('Investigação técnica independente' if lang=='pt-BR' else 'Independent technical exploration'), 'section'),
           *[p(escape(s),'note') for s in v['skills']]]
    if kind=='gameplay':
        story.extend(projects(lang,c,v))
        story.extend(languages(c))
        story.extend([PageBreak(),p(c['experienceTitle'],'section')])
        story.extend(employment(j,compact=True) for j in c['experiences'])
    else:
        story.append(p(c['experienceTitle'],'section'))
        for i,job in enumerate(c['experiences']):
            if i==5:story.extend([PageBreak(),p(c['continuedTitle'],'section')])
            story.append(employment(job))
        story.extend(projects(lang,c,v))
        story.extend(languages(c))
    def footer(canvas, document):
        canvas.setTitle(title)
        canvas.setAuthor(DATA['name'])
        canvas._doc.Catalog.Lang=PDFString(lang)
        canvas.setStrokeColor(colors.HexColor('#c1c6cc'))
        canvas.setLineWidth(.4)
        canvas.line(17*mm,11*mm,A4[0]-17*mm,11*mm)
        canvas.setFont('Helvetica',8)
        canvas.setFillColor(INK)
        canvas.drawString(17*mm,7*mm,DATA['name'])
        canvas.drawRightString(A4[0]-17*mm,7*mm,f"{c['footer']} {document.page} / 2")
    doc.build(story,canvasmaker=StableCanvas)
    print(dest)

if __name__=='__main__':
    for locale,content in DATA['locales'].items():
        for kind,variant in content['variants'].items():
            generate(locale,content,kind,variant)
