"""Check exported text, figures, bookmarks and PDF layout; render QA pages."""
from pathlib import Path
import json
import re
import sys
import fitz
from pypdf import PdfReader

sys.stdout.reconfigure(encoding='utf-8')
root = Path(__file__).resolve().parents[1]
work = root / 'test-results/gamma-export'
data = json.loads((work / 'content.json').read_text(encoding='utf-8'))
file = root.parent / 'ISPORUKA/RAF_Cyber_Lab_SADRZAJ_I_SLIKE_ZA_GAMMA.pdf'
pdf = fitz.open(file)
texts = [page.get_text() for page in pdf]
text = '\n'.join(texts)
normalize = lambda value: re.sub(r'\s+', '', value).casefold()
normalized = normalize(text)
missing = []
for entry in data['entries']:
    frame = entry['frame']
    if frame['kind'] not in ['live', 'quiz'] and not entry.get('variant') and entry.get('step', 0) == 0:
        for field in ['description', 'explanation']:
            # Compare explanations are exported as their original numbered
            # codeNotes, each checked individually below.
            if frame['kind'] in ['cover', 'compare'] and field == 'explanation':
                continue
            if normalize(frame[field]) not in normalized:
                missing.append(f'{frame["id"]}: {field}')
for id, theory in data['attackTheory'].items():
    for stage, page in theory['pages'].items():
        for point in page['points']:
            for value in point.values():
                if normalize(value) not in normalized:
                    missing.append(f'{id}-{stage}: {value[:40]}')
for scenario in data['scenarios']:
    for value in scenario['actionNotes']+scenario['codeNotes']:
        if normalize(value) not in normalized:
            missing.append(f'{scenario["id"]}: note {value[:40]}')
    for value in scenario['vulnerableCode']+scenario['safeCode']:
        if normalize(value) not in normalized:
            missing.append(f'{scenario["id"]}: code {value[:40]}')
for step in data['vibeCaseSteps']:
    for field in ['request', 'result', 'detail', 'code']:
        if normalize(step[field]) not in normalized:
            missing.append(f'vibe case: {field} {step[field][:40]}')
for question in data['questions']:
    for value in [question['title'], question['explanation']]+question['options']:
        if normalize(value) not in normalized:
            missing.append(f'quiz: {value[:40]}')
assert not missing, missing
assert 'Dušan Šijačić' in text
assert '\ufffd' not in text
assert all(len(value.strip()) > 100 for value in texts), 'Empty or nearly empty page'

outside, images, figure_count = [], set(), 0
for index, page in enumerate(pdf):
    for block in page.get_text('dict')['blocks']:
        if block['type'] == 0:
            for line in block['lines']:
                for span in line['spans']:
                    x0,y0,x1,y1 = span['bbox']
                    if x0 < 43 or x1 > page.rect.width-43 or y0 < 12 or y1 > page.rect.height-10:
                        outside.append({'page':index+1, 'text':span['text'][:65], 'bbox':span['bbox']})
    for img in page.get_images():
        images.add(img[0])
    figure_count += len(page.get_image_info())
assert not outside, outside[:15]
assert figure_count == len(data['entries']), (figure_count,len(data['entries']))
toc = pdf.get_toc()
assert len([item for item in toc if item[0] == 2]) == data['totalFrames']+1
assert len(PdfReader(file).pages) == len(pdf)

samples=['Jedan klik.', 'SQL injection: podatak postaje naredba.', 'Isti DROP tekst.', 'SQL injection: Ponovi isti test', 'Korisnički unos je podatak', 'microsoft / rnicrosoft — uvećana', 'Provera prototipa: Ponovljen test', 'Primarni izvori']
rendered=[]
for sample in samples:
    found=next((i for i,value in enumerate(texts) if normalize(sample) in normalize(value)),None)
    if found is not None and found not in rendered:
        pdf[found].get_pixmap(matrix=fitz.Matrix(1.35,1.35), alpha=False).save(work/f'pdf-page-{found+1:03d}.png')
        rendered.append(found)
report={'pages':len(pdf),'sourceSlides':data['totalFrames'],'figures':figure_count,'uniqueImageAssets':len(images),'references':37,'selectableTextCharacters':len(text),'textOverflow':len(outside),'missingContent':missing,'bytes':file.stat().st_size,'renderedPages':[i+1 for i in rendered], 'shortPages':[i+1 for i,t in enumerate(texts) if len(t.split())<45]}
(work/'verification.json').write_text(json.dumps(report, ensure_ascii=False, indent=2), encoding='utf-8')
print(json.dumps(report, ensure_ascii=False))
