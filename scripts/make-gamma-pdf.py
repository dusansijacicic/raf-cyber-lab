"""Make one selectable-text PDF containing the complete deck and its figures."""
from pathlib import Path
from xml.sax.saxutils import escape
from collections import OrderedDict
import json
import re

from PIL import Image as PILImage
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
from reportlab.lib import colors
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.lib.styles import ParagraphStyle
from reportlab.platypus import SimpleDocTemplate, Paragraph, Spacer, Image, PageBreak, KeepTogether

project = Path(__file__).resolve().parents[1]
work = project / 'test-results/gamma-export'
data = json.loads((work / 'content.json').read_text(encoding='utf-8'))
destination = project.parent / 'ISPORUKA/RAF_Cyber_Lab_SADRZAJ_I_SLIKE_ZA_GAMMA.pdf'
fonts = Path('C:/Windows/Fonts')
for name, file in [('Tahoma', 'tahoma.ttf'), ('Tahoma-Bold', 'tahomabd.ttf'), ('Consolas', 'consola.ttf')]:
    pdfmetrics.registerFont(TTFont(name, str(fonts / file)))
pdfmetrics.registerFontFamily('Tahoma', normal='Tahoma', bold='Tahoma-Bold', italic='Tahoma', boldItalic='Tahoma-Bold')
navy, blue, muted = colors.HexColor('#102d51'), colors.HexColor('#1e73be'), colors.HexColor('#526c83')
styles = {
    'kicker': ParagraphStyle('kicker', fontName='Tahoma-Bold', fontSize=8.3, leading=12, textColor=blue, spaceAfter=10),
    'title': ParagraphStyle('title', fontName='Tahoma-Bold', fontSize=21, leading=27, textColor=navy, spaceAfter=12, keepWithNext=True),
    'lead': ParagraphStyle('lead', fontName='Tahoma', fontSize=11.1, leading=17.2, textColor=navy, spaceAfter=12),
    'body': ParagraphStyle('body', fontName='Tahoma', fontSize=10.3, leading=15.8, textColor=navy, spaceAfter=9, splitLongWords=True),
    'label': ParagraphStyle('label', fontName='Tahoma-Bold', fontSize=10, leading=14.5, textColor=blue, spaceBefore=8, spaceAfter=5, keepWithNext=True),
    'small': ParagraphStyle('small', fontName='Tahoma', fontSize=8.2, leading=12.2, textColor=muted, spaceAfter=8, splitLongWords=True),
    'figure': ParagraphStyle('figure', fontName='Tahoma', fontSize=8, leading=11, textColor=muted, spaceBefore=4, spaceAfter=11),
    'code': ParagraphStyle('code', fontName='Consolas', fontSize=8.4, leading=12.8, textColor=navy, backColor=colors.HexColor('#f1f6fb'), borderPadding=9, leftIndent=10, rightIndent=10, spaceBefore=9, spaceAfter=14, splitLongWords=True),
}

def clean(value):
    # Decorative link/eye symbols are not part of the lecture and Tahoma does
    # not contain their glyphs. Keep Serbian letters and all actual wording.
    return str(value).translate({0x2197:None, 0x1f440:None}).replace('\r', '').replace('\u00a0', ' ').strip()

def para(text, style='body'):
    return Paragraph(escape(clean(text)).replace('\n', '<br/>'), styles[style])

def point(title, text):
    return Paragraph(f'<b>{escape(clean(title))}</b> — {escape(clean(text))}', styles['body'])

def code(lines):
    value = '\n'.join(lines) if isinstance(lines, list) else lines
    return Paragraph(escape(value).replace(' ', '&nbsp;').replace('\n', '<br/>'), styles['code'])

source_map = OrderedDict()
for entry in data['entries']:
    for source in entry['frame'].get('sources', []):
        if source['url'] not in source_map:
            source_map[source['url']] = dict(source, ref=f'R{len(source_map)+1:02d}')

flow, seen, bookmark_ids = [], set(), []
scenarios = {s['id']: s for s in data['scenarios']}
image_count = 0

def figure(entry):
    global image_count
    file = work / entry['image']
    with PILImage.open(file) as original:
        width, height = original.size
    available_width = A4[0] - 100
    # Preserve the original high-resolution image in the PDF. Text is also
    # present separately, allowing an importer to use either representation.
    max_height = 282 if entry['frame']['kind'] in ['story', 'live', 'lookalike'] else 235
    scale = min(available_width / width, max_height / height)
    image = Image(str(file), width=width * scale, height=height * scale)
    image.hAlign = 'CENTER'
    image_count += 1
    caption = f'Ilustracija {image_count:03d}'
    if 'step' in entry:
        caption += f' · korak {entry["step"]+1}/{entry["stepCount"]}'
    return KeepTogether([image, para(caption, 'figure')])

def explanation(text):
    flow.extend([para('Objašnjenje', 'label'), para(text)])

def visual_text(entry):
    remove = {'ILUSTRACIJA', 'SAVREMENE PRETNJE I AI', 'Primarni izvori', 'Izvori i skripta za pripremu', 'VIBE CODING / RAZUMEVANJE I PROVERA'}
    lines = [s for s in entry['visualText'] if s not in remove and not s.startswith('Ilustracija ·')]
    if lines:
        flow.extend([para('Sadržaj ilustracije', 'label'), para(' · '.join(lines))])

for entry in data['entries']:
    frame = entry['frame']
    first = frame['id'] not in seen
    if flow:
        flow.append(PageBreak())
    label = f'{entry["index"]:03d} / {data["totalFrames"]}  ·  {frame["chapter"]}'
    if 'step' in entry:
        label += f'  ·  korak {entry["step"]+1}/{entry["stepCount"]}'
    flow.append(para(label, 'kicker'))
    title = frame['title'].replace('\n', ' ')
    if frame['kind'] == 'live':
        scenario = scenarios[frame['demo']]
        title = f'{scenario["title"]}: {scenario["actions"][entry["step"]]}'
    elif frame['kind'] == 'vibe' and frame.get('vibeTopic') == 'case':
        title = f'Provera prototipa: {data["vibeCaseSteps"][entry["step"]]["title"]}'
    elif entry.get('variant') == 'zoom':
        title = 'microsoft / rnicrosoft — uvećana razlika'
    heading = para(title, 'title')
    if first:
        heading.bookmark = frame['id']
        heading.outline_title = frame['title'].replace('\n', ' ')
        heading.chapter = frame['chapter']
        bookmark_ids.append(frame['id'])
    flow.append(heading)

    kind = frame['kind']
    if kind == 'live':
        s, step = scenarios[frame['demo']], entry['step']
        if first:
            flow.extend([para(s['situation'], 'lead'), point('Pitanje', s['question'])])
        flow.append(para(s['actionNotes'][step], 'lead'))
        flow.append(figure(entry))
        if entry['result']['title'] != 'Spremno za demonstraciju':
            flow.extend([para('Ishod', 'label'), point(entry['result']['title'], entry['result']['detail'])])
        if first:
            explanation(s['mistake'])
        if step == entry['stepCount'] - 1:
            flow.extend([para('Zaštita', 'label'), para(s['fix']), point('Pouka', s['takeaway'])])
    elif kind == 'vibe' and frame.get('vibeTopic') == 'case':
        step = data['vibeCaseSteps'][entry['step']]
        if first:
            flow.append(para(frame['description'], 'lead'))
        flow.append(para(step['request'], 'lead'))
        flow.append(figure(entry))
        flow.extend([point('Ishod', step['result']), para(step['detail']), code(step['code'])])
        if first:
            explanation(frame['explanation'])
    elif kind in ['quiz', 'answer']:
        q = data['questions'][frame['question']]
        if kind == 'quiz':
            flow.append(para(q['title'], 'lead'))
            flow.append(figure(entry))
            for i, option in enumerate(q['options']):
                flow.append(point(chr(65+i), option))
        else:
            flow.append(para(q['title'], 'lead'))
            flow.append(figure(entry))
            flow.append(point('Tačan odgovor', q['options'][q['correct']]))
            explanation(q['explanation'])
    else:
        if not entry.get('variant'):
            flow.append(para(frame['description'], 'lead'))
        flow.append(figure(entry))
        if kind == 'theory':
            theory = data['attackTheory'][frame['demo']]
            page = theory['pages'][frame['theoryStage']]
            for p in page['points']:
                flow.append(point(p['title'], p['text']))
            if frame['theoryStage'] == 'idea':
                flow.extend([point('Istorijski trag', theory['historicalSummary']), point('Može li da se spreči?', theory['preventionSummary'])])
            elif frame['theoryStage'] == 'history':
                flow.append(para('Datumi su dokumentovani orijentiri. Rang kategorije nije procenat napada niti dokaz globalnog vrhunca.', 'small'))
        elif kind == 'compare':
            s = scenarios[frame['demo']]
            flow.extend([para('Ranjivi obrazac', 'label'), code(s['vulnerableCode']), para('Zaštićeni obrazac', 'label'), code(s['safeCode']), para('Objašnjenje koda', 'label')])
            for i, note in enumerate(s['codeNotes']):
                flow.append(point(str(i+1), note))
            flow.append(para('Ilustrativni isečci; prikazani kod se ne izvršava.', 'small'))
        elif kind == 'chapter':
            flow.append(point('Početno pitanje', data['attackTheory'][frame['demo']]['question']))
        elif kind == 'speaker':
            p = data['presenterProfile']
            flow.extend([point(p['name'], f'{p["role"]} · {p["affiliation"]}'), point('Oblasti rada', ', '.join(p['focusAreas'])), para(p['welcome']), para(p['invitation']), para(p['email'])])
        elif kind == 'vibe' and frame.get('vibeTopic') == 'risks':
            for r in data['vibeRisks']:
                flow.append(point(f'{r["tag"]}: {r["title"]}', r['text']))
        elif kind == 'vibe' and frame.get('vibeTopic') == 'release':
            for i, r in enumerate(data['vibeReleaseChecks']):
                flow.append(point(f'{i+1}. {r["title"]}', r['text']))
        elif kind not in ['cover', 'outro']:
            visual_text(entry)
        if kind not in ['cover', 'compare']:
            explanation(frame['explanation'])

    refs = [source_map[s['url']]['ref'] for s in frame.get('sources', [])]
    if refs:
        flow.append(para('Izvori: '+', '.join(refs)+'. Puni linkovi su na kraju dokumenta.', 'small'))
    if frame['id'] == 'pocetak':
        flow.extend([para('Dušan Šijačić · Računarski fakultet', 'label'), para('Bezbednost veb aplikacija, savremene pretnje i odgovorna upotreba AI-ja.', 'lead'), para('Edukativne demonstracije koriste lokalne modele i izmišljene podatke. Prikazani SQL, skripte i pseudokod se ne izvršavaju.', 'body')])
    seen.add(frame['id'])

flow.extend([PageBreak(), para('REFERENCE', 'kicker')])
heading = para('Primarni izvori', 'title')
heading.bookmark, heading.outline_title, heading.chapter = 'izvori', 'Primarni izvori', 'Primarni izvori'
flow.append(heading)
flow.append(para('Izvori preuzeti iz postojeće prezentacije. Oznake R01, R02… povezuju sadržaj sa navedenim dokumentima.'))
for source in source_map.values():
    title = f'{source["ref"]} · {source["title"]}'
    if source.get('date'):
        title += f' · {source["date"]}'
    flow.append(para(title, 'label'))
    url = escape(source['url'], {'"': '&quot;'})
    flow.append(Paragraph(f'<link href="{url}" color="#1e73be">{url}</link>', styles['small']))

class ContentPDF(SimpleDocTemplate):
    last_chapter = None
    def afterFlowable(self, item):
        if hasattr(item, 'bookmark'):
            self.canv.bookmarkPage(item.bookmark)
            if item.chapter != self.last_chapter:
                self.canv.addOutlineEntry(item.chapter, item.bookmark, level=0, closed=False)
                self.last_chapter = item.chapter
            self.canv.addOutlineEntry(item.outline_title, item.bookmark, level=1, closed=False)

def decoration(canvas, doc):
    canvas.saveState()
    width, height = A4
    canvas.setStrokeColor(colors.HexColor('#ffae06'))
    canvas.setLineWidth(2)
    canvas.line(50, height-35, 88, height-35)
    canvas.setFillColor(muted)
    canvas.setFont('Tahoma', 8)
    canvas.drawString(50, height-27, 'RAF CYBER LAB · SADRŽAJ I ILUSTRACIJE')
    canvas.setStrokeColor(colors.HexColor('#d6e2ee'))
    canvas.setLineWidth(.5)
    canvas.line(50, 38, width-50, 38)
    canvas.drawString(50, 24, 'Dušan Šijačić · Računarski fakultet')
    canvas.drawRightString(width-50, 24, str(doc.page))
    canvas.restoreState()

doc = ContentPDF(str(destination), pagesize=A4, rightMargin=50, leftMargin=50, topMargin=52, bottomMargin=53,
    title='RAF Cyber Lab — sadržaj i slike za Gamma AI', author='Dušan Šijačić',
    subject='Kompletan sadržaj 132 slajda, objašnjenja, ilustracije i koraci demonstracija',
    creator='RAF Cyber Lab — izvoz sadržaja', pageCompression=1, allowSplitting=1)
doc.build(flow, onFirstPage=decoration, onLaterPages=decoration)
assert len(seen) == data['totalFrames'] == 132
report = {'file': str(destination), 'frames':len(seen), 'illustrations':image_count, 'references':len(source_map), 'bytes':destination.stat().st_size, 'bookmarks':bookmark_ids}
(work / 'pdf-report.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps({k:v for k,v in report.items() if k!='bookmarks'}, ensure_ascii=False))
