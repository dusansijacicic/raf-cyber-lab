"""Generate two editable 16:9 PowerPoint decks with transitions and full notes.
Optional regeneration dependency: python-pptx. Not required to run the web app.
"""
from pathlib import Path
import json
from pptx import Presentation
from pptx.util import Inches, Pt
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE, MSO_CONNECTOR
from pptx.enum.text import PP_ALIGN
from pptx.oxml.xmlchemy import OxmlElement
from pptx.oxml import parse_xml
from zipfile import ZipFile, ZIP_DEFLATED
from io import BytesIO
from lxml import etree

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / 'public'
NOTES = json.loads((ROOT / 'src/data/transcript.json').read_text(encoding='utf-8'))
BG, CARD, LINE = '0D0E18', '1D192C', '40344F'
WHITE, MUTED, PURPLE, GREEN, ORANGE = 'F0EBF8', 'AEA1BF', 'B49AEF', '96D2AD', 'E5B486'

DEMOS = [
    dict(id='sql', name='SQL injection', subtitle='Kad podatak postane naredba.', category='KORISNIČKI UNOS', duration='06:00–12:00', transcript='D3', question='Šta ako tekst za pretragu promeni samu naredbu?', mistake='Spajanje korisničkog unosa i strukture upita.', fix='Parametrizovani upiti: struktura i vrednost putuju odvojeno. Autorizacija se proverava posebno.', takeaway='Korisnički unos je podatak, a ne naredba.', steps=['Pronađi korisnika marko15.', 'Izaberi pripremljeni DEMO unos.', 'Prikaži neplanirani zapis iz modela.', 'Uključi zaštitu i ponovi isti test.'], code='SELECT * FROM users\nWHERE username = ?\n\nparametar: korisnički unos'),
    dict(id='idor', name='IDOR', subtitle='Jedan broj. Tuđi privatni profil.', category='KONTROLA PRISTUPA', duration='12:00–17:00', transcript='D4', question='Marko promeni id=15 u id=16. Šta se dogodi?', mistake='Proverena je prijava, ali ne i pravo na konkretan privatni profil.', fix='Server proverava dozvolu za traženi resurs pri svakom zahtevu. Skrivanje broja nije zaštita.', takeaway='Prijava kaže ko si. Dozvola kaže šta smeš.', steps=['Otvori sopstveni profil: Marko, ID 15.', 'Pitaj publiku, pa promeni ID na 16.', 'Pokaži simulirani Anin privatni profil.', 'Uključi zaštitu. Isti zahtev vraća 403.'], code='session.userId = 15\nrequestedProfileId = 16\n\n403 — Nemate ovlašćenje'),
    dict(id='xss', name='XSS', subtitle='Komentar koji želi da bude kod.', category='PRIKAZIVANJE SADRŽAJA', duration='17:00–21:00', transcript='D5', question='Da li svaki komentar treba prikazati kao aktivan HTML?', mistake='Tuđi komentar se u nebezbednoj implementaciji tretira kao aktivan kod.', fix='Prikaži tekst bezbedno u odgovarajućem kontekstu. CSP je dodatni sloj; za potreban HTML koristi pažljivu sanitizaciju.', takeaway='Tekst iz komentara mora da ostane tekst.', steps=['Pošalji običan komentar.', 'Izaberi tekst koji liči na skriptu.', 'Prikaži kontrolisanu animaciju posledice.', 'Uključi zaštitu: isti sadržaj je običan tekst.'], code='// React prikazuje tekst\nfunction Comment({ comment }) {\n  return <p>{comment}</p>;\n}'),
    dict(id='brute', name='Brute-force', subtitle='Šta ako pokušavam opet i opet?', category='ZAŠTITA PRIJAVLJIVANJA', duration='21:00–24:00', transcript='D6', question='Da li je „pogrešna lozinka“ dovoljna zaštita — neograničeno?', mistake='Nema ograničenja ponavljanja pokušaja prijave.', fix='Ograničenje učestalosti, vremensko usporavanje i MFA. Trajno zaključavanje može ugroziti dostupnost.', takeaway='Zaštiti prijavu i od ponavljanja pokušaja.', steps=['Prikaži izmišljeni nalog marko15.', 'Pokreni pet fiksnih demo događaja.', 'Aktiviraj ograničenje i dodatnu proveru.', 'Ponovi: četvrti i peti pokušaj su ograničeni.'], code='01  Neuspešan pokušaj\n02  Neuspešan pokušaj\n03  Neuspešan pokušaj\n04  Ograničeno + dodatna provera\n05  Ograničeno + dodatna provera'),
    dict(id='csrf', name='CSRF', subtitle='Prijavljen si. Ali zahtev nije tvoj.', category='NAMERA KORISNIKA', duration='24:00–29:30', transcript='D9.1', question='Da li korisnik namerava svaki zahtev iz svog browsera?', mistake='Sesija se priznaje, ali sam zahtev ne prolazi odgovarajuću proveru.', fix='CSRF token i pravilno podešen SameSite kao slojevi zaštite, prema načinu autentikacije aplikacije.', takeaway='Prijava ne dokazuje nameru za svaku radnju.', steps=['Pokaži SkolaNet i nepouzdanu stranicu.', 'Simuliraj neželjenu promenu postavke.', 'Uključi CSRF zaštitu.', 'Ponovi: neodgovarajući token odbija zahtev.'], code='Sesija: prijavljen Marko\nNamera: nije potvrđena\n\nCSRF token se ne poklapa\n→ zahtev odbijen'),
    dict(id='upload', name='File upload', subtitle='Da li je .jpg stvarno fotografija?', category='VIRTUALNE DATOTEKE', duration='29:30–35:00', transcript='D9.2', question='Da li su tri slova na kraju imena dovoljna provera?', mistake='Model proverava samo ekstenziju, bez provere sadržaja.', fix='Dozvoljeni format i sadržaj, ograničena veličina, novo ime, bezbedna lokacija i zabrana izvršavanja.', takeaway='Ime datoteke nije dokaz njenog sadržaja.', steps=['Proveri virtuelnu fotografija.jpg.', 'Izaberi sumnjivi_fajl.jpg.', 'Pokaži kako provera ekstenzije greši.', 'Uključi punu proveru: sadržaj se ne poklapa.'], code='fotografija.jpg     JPEG · 240 KB\ndokument.pdf        PDF  · 820 KB\nsumnjivi_fajl.jpg   NIJE JPEG\n\nSve datoteke su virtuelne.'),
    dict(id='phishing', name='Phishing', subtitle='Poznat izgled. Pogrešna adresa.', category='DRUŠTVENI INŽENJERING', duration='35:00–40:30', transcript='D9.3', question='Poruka kaže „nalog se gasi za 10 minuta“. Da li žuriš?', mistake='Poznat izgled i osećaj hitnosti izazivaju slepo poverenje.', fix='Proveri domen i kontekst. Otvori poznatu aplikaciju nezavisno od poruke. MFA smanjuje neke rizike.', takeaway='Zastani. Proveri adresu. Otvori poznat kanal.', steps=['Uporedi dve izmišljene SkolaNet kartice.', 'Pitaj publiku šta deluje neobično.', 'Istakni domen, neočekivanu poruku i hitnost.', 'Proveri obaveštenje kroz poznat kanal.'], code='skolanet.local\n\nskolanet-prijava.example\n„Nalog se gasi za 10 minuta!“\n\nAdrese su samo ilustracije.'),
    dict(id='session', name='Sesije', subtitle='Digitalna propusnica za svaki klik.', category='ZAŠTITA SESIJE', duration='40:30–46:00', transcript='D9.4', question='Zašto ne ukucavamo lozinku za svaki sledeći klik?', mistake='Neovlašćeni posednik važeće sesije može biti prepoznat kao korisnik.', fix='HTTPS, HttpOnly, Secure, odgovarajući SameSite, ograničen vek, rotacija i poništavanje sesije na serveru.', takeaway='Zaštiti i način na koji aplikacija pamti prijavu.', steps=['Prikaži browser, propusnicu i server.', 'Pokaži rizik kompromitovane demo sesije.', 'Aktiviraj zaštitne slojeve.', 'Poništi demo sesiju: stara propusnica ne važi.'], code='BROWSER → DEMO-TOKEN-123 → SERVER\n\nIzmišljena propusnica\nOdjava → poništavanje na serveru\n\nNe pristupamo pravim kolačićima.')
]
QUIZ = [
    ('Da li prijavljen korisnik sme da vidi sve privatne profile?', 'Ne. Prijava i dozvola nisu ista stvar.', 'Autentikacija utvrđuje ko si. Autorizacija proverava šta smeš.'),
    ('Šta štiti strukturu SQL upita od korisničkog unosa?', 'Parametrizovani upiti.', 'Razdvoji strukturu naredbe i vrednost parametra.'),
    ('Da li neproveren komentar treba prikazati kao aktivan HTML?', 'Ne. Prikaži ga bezbedno kao tekst.', 'Komentar ne sme automatski postati aktivan kod.'),
    ('Da li HTTPS automatski rešava sve propuste aplikacije?', 'Ne. Štiti komunikacioni kanal.', 'Logičke greške u dozvolama i obradi unosa i dalje mogu postojati.'),
    ('Da li je u redu testirati nepoznat sajt bez dozvole?', 'Ne. Potrebna je izričita dozvola.', 'Vežbaj na svojim sistemima i namenskim laboratorijama.')
]

def color(value): return RGBColor.from_string(value)

def box(slide, x, y, w, h, fill=CARD, line=LINE, radius=True):
    shape = slide.shapes.add_shape(MSO_SHAPE.ROUNDED_RECTANGLE if radius else MSO_SHAPE.RECTANGLE, Inches(x), Inches(y), Inches(w), Inches(h))
    shape.fill.solid(); shape.fill.fore_color.rgb = color(fill)
    shape.line.color.rgb = color(line)
    if radius:
        shape.adjustments[0] = .08
    return shape

def text(slide, x, y, w, h, content, size=20, tint=WHITE, bold=False, font='Aptos', align=None):
    shape = slide.shapes.add_textbox(Inches(x), Inches(y), Inches(w), Inches(h))
    tf = shape.text_frame; tf.clear(); tf.word_wrap = True
    tf.margin_left = tf.margin_right = 0
    tf.margin_top = tf.margin_bottom = 0
    for i, line in enumerate(content.split('\n')):
        p = tf.paragraphs[0] if i == 0 else tf.add_paragraph()
        p.text = line; p.font.name = font; p.font.size = Pt(size); p.font.bold = bold; p.font.color.rgb = color(tint)
        p.space_after = Pt(size * .2)
        if align is not None: p.alignment = align
    return shape

def transition(slide):
    el = OxmlElement('p:transition'); el.set('spd', 'med'); el.set('advClick', '1')
    el.append(OxmlElement('p:fade'))
    slide._element.append(el)

def animate(slide, shapes):
    # Native mainSeq structure, verified through desktop PowerPoint's timeline.
    effects = []
    builds = []
    for index, shape in enumerate(shapes):
        target, n = shape.shape_id, 5 + index * 3
        effects.append(f'''<p:par><p:cTn id="{n}" presetID="10" presetClass="entr" presetSubtype="0" fill="hold" grpId="{index}" nodeType="withEffect">
          <p:stCondLst><p:cond delay="{index * 140}"/></p:stCondLst><p:childTnLst>
          <p:set><p:cBhvr><p:cTn id="{n+1}" dur="1" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst></p:cTn>
          <p:tgtEl><p:spTgt spid="{target}"/></p:tgtEl><p:attrNameLst><p:attrName>style.visibility</p:attrName></p:attrNameLst></p:cBhvr><p:to><p:strVal val="visible"/></p:to></p:set>
          <p:animEffect transition="in" filter="fade"><p:cBhvr><p:cTn id="{n+2}" dur="450"/><p:tgtEl><p:spTgt spid="{target}"/></p:tgtEl></p:cBhvr></p:animEffect>
          </p:childTnLst></p:cTn></p:par>''')
        builds.append(f'<p:bldP spid="{target}" grpId="{index}"/>')
    xml = f'''<p:timing xmlns:p="http://schemas.openxmlformats.org/presentationml/2006/main"><p:tnLst><p:par>
      <p:cTn id="1" dur="indefinite" restart="never" nodeType="tmRoot"><p:childTnLst><p:seq concurrent="1" nextAc="seek">
      <p:cTn id="2" dur="indefinite" nodeType="mainSeq"><p:childTnLst><p:par><p:cTn id="3" fill="hold">
      <p:stCondLst><p:cond delay="indefinite"/><p:cond evt="onBegin" delay="0"><p:tn val="2"/></p:cond></p:stCondLst>
      <p:childTnLst><p:par><p:cTn id="4" fill="hold"><p:stCondLst><p:cond delay="0"/></p:stCondLst>
      <p:childTnLst>{''.join(effects)}</p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn></p:par></p:childTnLst></p:cTn>
      <p:prevCondLst><p:cond evt="onPrev" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:prevCondLst>
      <p:nextCondLst><p:cond evt="onNext" delay="0"><p:tgtEl><p:sldTgt/></p:tgtEl></p:cond></p:nextCondLst>
      </p:seq></p:childTnLst></p:cTn></p:par></p:tnLst><p:bldLst>{''.join(builds)}</p:bldLst></p:timing>'''
    slide._element.append(parse_xml(xml))

def notes(slide, section=None, extra=''):
    script = '\n\n'.join(b['text'] for b in NOTES[section]['blocks']) if section else ''
    slide.notes_slide.notes_text_frame.text = f'{extra}\n\n{script}'.strip()

def base(prs, label, timing):
    s = prs.slides.add_slide(prs.slide_layouts[6]); s.background.fill.solid(); s.background.fill.fore_color.rgb = color(BG)
    text(s, .55, .34, 4, .25, 'RAF / CYBER LAB', 10, PURPLE, True)
    text(s, 7.6, .34, 5.15, .25, f'{label}  ·  {timing}', 9, MUTED, align=PP_ALIGN.RIGHT)
    bar = box(s, .55, .82, 12.23, .015, LINE, LINE, False)
    text(s, .55, 7.02, 11.6, .22, 'OBRAZOVNA SIMULACIJA — NE KORISTITI NA TUĐIM SISTEMIMA', 7, '7E718C')
    text(s, 12.1, 7.02, .65, .22, f'{len(prs.slides):02d}', 9, PURPLE, align=PP_ALIGN.RIGHT)
    transition(s)
    return s

def title(slide, eyebrow, heading, sub=''):
    shapes = [text(slide, .65, 1.16, 11.9, .3, eyebrow, 10, PURPLE, True), text(slide, .65, 1.78, 11.85, 1.55, heading, 40, WHITE, True)]
    if sub: shapes.append(text(slide, .65, 3.35, 10.9, .8, sub, 17, MUTED))
    return shapes

def demo_deck(prs, d, number):
    s = base(prs, f'DEMO {number:02d} · {d["category"]}', d['duration'])
    shapes = title(s, d['name'].upper(), d['subtitle'], d['question'])
    box(s, .65, 4.65, 11.98, 1.35)
    shapes.append(text(s, .95, 4.9, 11.35, .85, 'PREDVIDI ISHOD.  ZATIM PROVERI U DEMONSTRACIJI.', 19, PURPLE, True))
    notes(s, d['transcript'], 'PITAJ PUBLIKU. Ne otkrivaj odmah ishod. U aplikaciji otvori odgovarajući demo.')
    animate(s, shapes)
    s = base(prs, f'DEMO {number:02d} · KORAK PO KORAK', d['duration'])
    text(s, .65, 1.15, 11.9, .8, f'{d["name"]}: izvedi demonstraciju.', 31, WHITE, True)
    shapes = []
    for i, step in enumerate(d['steps']):
        y = 2.35 + i * .86
        box(s, .65, y, 7.0, .65, '21192F', '4B365D')
        text(s, .88, y+.15, .45, .25, f'0{i+1}', 12, PURPLE, True, 'Consolas')
        shapes.append(text(s, 1.45, y+.16, 5.9, .34, step, 15, WHITE))
    box(s, 8, 2.35, 4.65, 3.24, '13101D', '57406B')
    shapes.append(text(s, 8.3, 2.68, 4.05, .3, 'MODEL U APLIKACIJI', 9, PURPLE, True))
    shapes.append(text(s, 8.3, 3.2, 4.02, 2.2, d['code'], 14, 'C7B6D9', font='Consolas'))
    link = text(s, .68, 6.23, 9.5, .4, 'OTVORI LOKALNI DEMO  →  127.0.0.1:5173', 11, GREEN, True)
    link.text_frame.paragraphs[0].runs[0].hyperlink.address = f'http://127.0.0.1:5173/?slide={d["id"]}'
    notes(s, d['transcript'], '\n'.join(f'{i+1}. {step}' for i, step in enumerate(d['steps'])) + '\nWeb aplikacija mora biti pokrenuta za lokalni link. PPTX sam ne izvršava demonstracije.')
    animate(s, shapes)
    s = base(prs, f'DEMO {number:02d} · RAZUMI I POPRAVI', d['duration'])
    text(s, .65, 1.15, 12, .8, 'Isti unos. Druga implementacija.', 33, WHITE, True)
    box(s, .65, 2.4, 5.8, 2.12, '2C1D26', '6D4351')
    box(s, 6.8, 2.4, 5.8, 2.12, '1B2B23', '45634D')
    shapes = [text(s, .95, 2.68, 5.15, .3, 'GREŠKA', 10, ORANGE, True), text(s, .95, 3.18, 5.15, 1, d['mistake'], 18), text(s, 7.1, 2.68, 5.15, .3, 'ZAŠTITA', 10, GREEN, True), text(s, 7.1, 3.18, 5.15, 1.1, d['fix'], 16)]
    shapes.append(text(s, .78, 5.15, 11.75, 1, f'„{d["takeaway"]}“', 29, PURPLE, True))
    notes(s, d['transcript'], 'Pređi u zaštićeni režim u aplikaciji, ponovi isti test i pozovi učenike da objasne razliku.')
    animate(s, shapes)

def make(duration):
    prs = Presentation(); prs.slide_width = Inches(13.333); prs.slide_height = Inches(7.5)
    prs.core_properties.title = 'Kako hakeri upadaju u veb aplikacije? — Jedan klik do problema'
    prs.core_properties.subject = f'RAF Cyber Lab · {duration} minuta · obrazovne simulacije'
    prs.core_properties.author = 'RAF Cyber Lab'
    s = base(prs, 'INTERAKTIVNO PREDAVANJE', f'{duration} MIN')
    shapes = [text(s, .75, 1.35, 11.8, .4, 'KAKO HAKERI UPADAJU U VEB APLIKACIJE?', 12, PURPLE, True), text(s, .75, 2.05, 8.5, 2.8, 'Jedan klik.\nDruga strana\naplikacije.', 48, WHITE, True), text(s, .8, 5.35, 11.6, .7, 'Osam simulacija. Jedan cilj: razumi grešku i nauči da je popraviš.', 19, MUTED)]
    for diameter in [3.8, 3.05]:
        ring = s.shapes.add_shape(MSO_SHAPE.OVAL, Inches(10.6-diameter/2), Inches(3.3-diameter/2), Inches(diameter), Inches(diameter))
        ring.fill.background(); ring.line.color.rgb = color('4C365F'); ring.line.width = Pt(.8)
    emblem = box(s, 9.7, 2.35, 1.8, 1.95, '342747', '9774BC')
    emblem.rotation = 7
    shapes.extend([text(s, 9.99, 2.59, 1.2, .3, 'CYBER / LAB', 9, PURPLE, True, align=PP_ALIGN.CENTER), text(s, 9.85, 3.04, 1.5, .9, '</>', 39, 'D5C2F2', True, 'Consolas', PP_ALIGN.CENTER)])
    notes(s, 'D1'); animate(s, shapes)
    s = base(prs, 'GLASANJE', '00:00–03:00')
    shapes = title(s, 'PITANJE ZA POČETAK', 'Tuđi privatni podaci.\nBez tuđe lozinke?', 'Podigni ruku: šta predviđaš?')
    for i, (answer, tint) in enumerate([('A   MOŽE', PURPLE), ('B   NE MOŽE', 'B3B6CC')]):
        box(s, .75+i*6.1, 4.9, 5.8, 1.08)
        shapes.append(text(s, 1.05+i*6.1, 5.22, 5.1, .5, answer, 23, tint, True))
    notes(s, 'D1'); animate(s, shapes)
    s = base(prs, 'KAKO RADI VEB', '03:00–06:00')
    title(s, 'IZA JEDNOG KLIKA', 'Tri dela priče.')
    shapes = []
    for i, (name, detail) in enumerate([('BROWSER', 'Unos i prikaz'), ('SERVER', 'Pravila i dozvole'), ('BAZA', 'Podaci i upiti')]):
        x = .75+i*4.22; box(s, x, 3.15, 3.4, 1.9)
        shapes.extend([text(s, x+.3, 3.53, 2.8, .5, name, 24, PURPLE, True), text(s, x+.3, 4.27, 2.8, .4, detail, 16, MUTED)])
        if i < 2: text(s, x+3.55, 3.8, .55, .6, '→', 25, PURPLE)
    text(s, .8, 5.67, 11.7, .6, 'Prava provera mora da postoji na serveru.', 27, WHITE, True)
    notes(s, 'D2'); animate(s, shapes)
    s = base(prs, 'DVE VAŽNE REČI', '03:00–06:00')
    title(s, 'ZVUČI SLIČNO. ZNAČI RAZLIČITO.', 'Ko si? Šta smeš?')
    shapes = []
    for i, (heading, detail) in enumerate([('Autentikacija', 'Utvrđuje identitet.\n„Ja sam Marko.“'), ('Autorizacija', 'Proverava pravo na resurs.\n„Smem li da vidim Anin profil?“')]):
        box(s, .75+i*6.13, 3.15, 5.8, 2.35)
        shapes.extend([text(s, 1.05+i*6.13, 3.48, 5.2, .55, heading, 28, PURPLE, True), text(s, 1.05+i*6.13, 4.3, 5.2, 1, detail, 18, MUTED)])
    notes(s, 'D2', 'Najavi razliku između identiteta i dozvole; detaljno je vraćamo u IDOR demonstraciji.'); animate(s, shapes)
    for i, d in enumerate(DEMOS if duration == 50 else DEMOS[:4]): demo_deck(prs, d, i+1)
    if duration == 30:
        s = base(prs, 'JOŠ ČETIRI UGLA', '24:00–26:00')
        text(s, .65, 1.15, 12, .8, 'Priča se tu ne završava.', 36, WHITE, True)
        shapes = []
        for i, d in enumerate(DEMOS[4:]):
            x, y = .7+(i%2)*6.13, 2.45+(i//2)*1.8
            box(s, x, y, 5.8, 1.45)
            shapes.extend([text(s, x+.25, y+.2, 5.3, .4, d['name'], 22, PURPLE, True), text(s, x+.25, y+.8, 5.3, .5, d['takeaway'], 14, MUTED)])
        notes(s, 'D7'); animate(s, shapes)
    for index in ([0, 1, 2, 3, 4] if duration == 50 else [0, 1, 4]):
        q, answer, explanation = QUIZ[index]
        s = base(prs, 'MINI-KVIZ · PITAJ PUBLIKU', '46:00–48:30' if duration == 50 else '26:00–28:30')
        shapes = title(s, f'PITANJE {index+1:02d}', q, 'Sačekaj odgovore pre sledećeg klika.')
        notes(s, 'D8', f'Pitanje: {q}\nTačan odgovor: {answer}\nObjašnjenje: {explanation}')
        animate(s, shapes)
        s = base(prs, 'MINI-KVIZ · OBJAŠNJENJE', '46:00–48:30' if duration == 50 else '26:00–28:30')
        shapes = title(s, 'ODGOVOR', answer, explanation)
        notes(s, 'D8', f'Odgovor na prethodno pitanje: {answer}'); animate(s, shapes)
    s = base(prs, 'ZA KRAJ', '48:30–50:00' if duration == 50 else '28:30–30:00')
    shapes = [text(s, .75, 1.3, 11.8, .4, 'BEZBEDNOST POČINJE RAZUMEVANJEM', 11, PURPLE, True), text(s, .75, 2.05, 11.6, 2.45, 'Da razumeš kako se aplikacija napada,\nnauči kako se pravi.', 44, WHITE, True), text(s, .8, 5.05, 11.5, .7, 'Programiranje. Baze. Mreže. Radoznalost.', 22, PURPLE, True), text(s, .8, 6.03, 11.5, .55, 'Testiramo svoje sisteme i one za koje imamo izričitu dozvolu.', 16, GREEN)]
    notes(s, 'D8'); animate(s, shapes)
    filename = 'RAF_Cyber_Lab.pptx' if duration == 30 else 'RAF_Cyber_Lab_50_min.pptx'
    stream = BytesIO(); prs.save(stream)
    # Match editable hyperlink colors to the deck's palette.
    with ZipFile(BytesIO(stream.getvalue())) as source, ZipFile(OUT / filename, 'w', ZIP_DEFLATED) as target:
        for item in source.infolist():
            data = source.read(item.filename)
            if item.filename.startswith('ppt/theme/') and item.filename.endswith('.xml'):
                theme = etree.fromstring(data)
                for name, tint in [('hlink', GREEN), ('folHlink', PURPLE)]:
                    for element in theme.findall(f'.//{{http://schemas.openxmlformats.org/drawingml/2006/main}}{name}'):
                        for child in list(element): element.remove(child)
                        child = etree.SubElement(element, '{http://schemas.openxmlformats.org/drawingml/2006/main}srgbClr'); child.set('val', tint)
                data = etree.tostring(theme, xml_declaration=True, encoding='UTF-8', standalone=True)
            target.writestr(item, data)
    print(f'{filename}: {len(prs.slides)} slides, fade transitions, entrance animations, complete presenter notes')

if __name__ == '__main__':
    OUT.mkdir(exist_ok=True)
    make(30); make(50)
