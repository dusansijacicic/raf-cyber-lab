"""Rebuild the full presenter transcript from the supplied lecture document."""
from pathlib import Path
import json
import re

root = Path(__file__).resolve().parents[1]
source = root.parent / 'RAF_hakeri_web_aplikacije_Codex_spec_i_scenario.md'
text = source.read_text(encoding='utf-8')
sections = {}
matches = list(re.finditer(r'^## (D\d+(?:\.\d+)?)\. (.+)$', text, re.M))
for index, match in enumerate(matches):
    end = matches[index + 1].start() if index + 1 < len(matches) else text.index('# DEO E')
    body = text[match.end():end].split('# DEO D9')[0].strip()
    blocks = []
    for paragraph in re.split(r'\n\s*\n', body):
        if paragraph.strip() in ('**GOVORI:**', '---') or paragraph.startswith('>'):
            continue
        cleaned = re.sub(r'\*\*|`', '', paragraph).strip()
        if not cleaned:
            continue
        blocks.append({'kind': 'stage' if cleaned.startswith('[') else 'speech', 'text': cleaned})
    sections[match.group(1)] = {'title': match.group(2), 'blocks': blocks}
out = root / 'src/data/transcript.json'
out.parent.mkdir(parents=True, exist_ok=True)
out.write_text(json.dumps(sections, ensure_ascii=False, indent=2), encoding='utf-8')
print(f'Transcript: {len(sections)} sections, {sum(len(s["blocks"]) for s in sections.values())} paragraphs')
printable = root / 'public/TRANSKRIPT_PREDAVACA.md'
printable.parent.mkdir(parents=True, exist_ok=True)
printable.write_text('# RAF Cyber Lab — kompletan govor i scenska uputstva\n\n' + text[text.index('# DEO D —'):], encoding='utf-8')
sql_update = json.loads((root / 'src/data/sqlPresenter.json').read_text(encoding='utf-8'))
with printable.open('a', encoding='utf-8') as handle:
    handle.write('\n\n# Aktuelna SQL demonstracija — zamena govora D3\n\nOva dopuna prati primer sa DROP TABLE u aktuelnoj aplikaciji. Izvorni dokument iznad ostaje sačuvan.\n\n')
    handle.write('\n\n'.join(b['text'] for b in sql_update['blocks']))
