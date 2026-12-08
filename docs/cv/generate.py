"""Reproducible candidate CVs. Run from any directory with ReportLab installed."""
import json
from pathlib import Path
from xml.sax.saxutils import escape
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import mm
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, PageBreak, KeepTogether
from reportlab.pdfgen import canvas
from reportlab.pdfbase.pdfdoc import PDFString

ROOT = Path(__file__).resolve().parents[2]
DATA = json.loads(Path(__file__).with_name('content.json').read_text(encoding='utf-8'))
OUT = ROOT / 'assets' / 'cv'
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

def generate(lang, content):
    dest = OUT / f'caio-henrique-{lang.lower()}.pdf'
    class CVDocument(SimpleDocTemplate):
        def afterPage(self):
            footer(self.canv, self)
    doc = CVDocument(str(dest), pagesize=A4, rightMargin=17*mm, leftMargin=17*mm,
                            topMargin=13*mm, bottomMargin=14*mm,
                            title=f'Caio Henrique - {lang} - Software Engineering',
                            author=DATA['name'], subject='Senior Software Engineer / Senior Frontend Engineer / Full-Stack Software Engineer')
    story = [p(escape(DATA['name']), 'name'),
             p('Senior Software Engineer | Senior Frontend Engineer | Full-Stack Software Engineer', 'target'),
             p(link('mailto:'+DATA['email'], DATA['email'])+' | '+link(DATA['github'], 'github.com/Caayu'), 'contact'),
             p(link(DATA['portfolio']+('en/' if lang=='en-US' else ''), 'caayu.github.io/portfolio/'+('en/' if lang=='en-US' else '')), 'contact'),
             p(content['summaryTitle'], 'section'), p(escape(content['summary'])),
             p(content['skillsTitle'], 'section')]
    story.extend(p(escape(s), 'note') for s in content['skills'])
    story.append(p(content['experienceTitle'], 'section'))
    for i, job in enumerate(content['experiences']):
        if i == 5:
            story.extend([PageBreak(), p(content['continuedTitle'], 'section')])
        block = [p(escape(job['company']), 'company'),
                 p(escape(job['role'])+' | '+escape(job['period']), 'meta')]
        block.extend(p(escape(s)) for s in job['paragraphs'])
        story.append(KeepTogether(block))
    story.extend([p(content['projectsTitle'], 'section'), p(escape(content['projectNote']), 'note')])
    for project in content['projects']:
        url=DATA['portfolio']+('en/' if lang=='en-US' else '')+project['path']
        story.append(KeepTogether([p(escape(project['name'])+' | '+link(url, content['caseLabel']), 'company'), p(escape(project['text']), 'note')]))
    def footer(c, d):
        c.setTitle(f'Caio Henrique - {lang} - Software Engineering')
        c.setAuthor(DATA['name'])
        c._doc.Catalog.Lang = PDFString(lang)
        c.setStrokeColor(colors.HexColor('#c1c6cc'))
        c.setLineWidth(.4)
        c.line(17*mm, 11*mm, A4[0]-17*mm, 11*mm)
        c.setFont('Helvetica', 8)
        c.setFillColor(INK)
        c.drawString(17*mm, 7*mm, DATA['name'])
        c.drawRightString(A4[0]-17*mm, 7*mm, f"{content['footer']} {d.page} / 2")
    doc.build(story, canvasmaker=StableCanvas)
    print(dest)

if __name__ == '__main__':
    for locale, content in DATA['locales'].items():
        generate(locale, content)
