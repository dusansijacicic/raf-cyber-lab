"""Bundle ready-to-use assets and full source, excluding dependencies and QA output."""
from pathlib import Path
from zipfile import ZipFile, ZIP_DEFLATED
import os
import hashlib

root = Path(__file__).resolve().parents[2]
output = root / 'RAF_Cyber_Lab_KOMPLET.zip'
excluded = {'node_modules', 'dist', 'test-results', 'playwright-report', '__pycache__', '.sites-runtime', '.git', '.vercel'}
with ZipFile(output, 'w', ZIP_DEFLATED) as archive:
    for name in ['POCNI_OVDE.md', 'POKRENI_APLIKACIJU.cmd', 'PRIJAVA_PREDAVANJA.md', 'IZVESTAJ_ISPORUKE.md', 'VERCEL_OBJAVA.md', 'RAF_hakeri_web_aplikacije_Codex_spec_i_scenario.md']:
        archive.write(root / name, name)
    for directory in ['ISPORUKA', 'raf-cyber-lab']:
        for current, directories, files in os.walk(root / directory):
            directories[:] = [d for d in directories if d not in excluded]
            for name in files:
                file = Path(current) / name
                if file.suffix == '.tsbuildinfo' or file.name.endswith('.log') or file.name.startswith(('.env', '~$')):
                    continue
                archive.write(file, file.relative_to(root))
for name in ['RAF_Cyber_Lab.pptx', 'RAF_Cyber_Lab_50_min.pptx', 'RAF_Cyber_Lab_VELIKI_FONT.pptx', 'RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx']:
    copies = [root / 'ISPORUKA' / name, root / 'raf-cyber-lab/public' / name, root / 'raf-cyber-lab/dist' / name]
    assert len({hashlib.sha256(p.read_bytes()).hexdigest() for p in copies}) == 1, f'Outdated copy: {name}'
with ZipFile(output) as archive:
    assert archive.testzip() is None
    for required in ['raf-cyber-lab/public/fonts/Roboto-Variable.ttf', 'raf-cyber-lab/public/fonts/OFL.txt', 'ISPORUKA/RAF_Cyber_Lab_VELIKI_FONT.pptx', 'ISPORUKA/RAF_Cyber_Lab_50_min_VELIKI_FONT.pptx']:
        assert required in archive.namelist(), f'Missing delivery asset: {required}'
    assert not any('/.vercel/' in name or Path(name).name.startswith('.env') for name in archive.namelist()), 'Local deployment credentials must not enter the archive'
    print(f'{output.name}: {len(archive.namelist())} files, {output.stat().st_size:,} bytes; archive integrity verified')
