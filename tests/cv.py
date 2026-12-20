"""Check shipped CVs and two isolated builds. Requires Chromium and Poppler."""
import os
import re
import subprocess
import tempfile
import unicodedata
from html import unescape
from pathlib import Path
from xml.etree import ElementTree as ET
from zipfile import ZipFile

ROOT = Path(__file__).resolve().parents[1]
ASSETS = ROOT / 'public/assets'
REL = 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'


def compact(text):
    # Ignore line wrapping and typographic ligatures in PDF extraction.
    return ''.join(unicodedata.normalize('NFKC', text).split())


def check(path, source):
    title = re.search(r'<title>(.*?)</title>', source)[1]
    date = re.search(r'name="cv-date" content="([\d-]+)"', source)[1]
    body = source.split('<body>')[1].split('</body>')[0]
    expected = unescape(re.sub('<[^>]+>', '', body))
    if path.suffix == '.pdf':
        info = subprocess.check_output(['pdfinfo', '-isodates', path], text=True)
        meta = dict(re.findall(r'^([a-zA-Z]+): +(.+)$', info, re.M))
        assert meta['Title'] == title and meta['Pages'] == '1', path
        assert meta['CreationDate'] == meta['ModDate'] == date + 'T00:00:00Z', path
        text = subprocess.check_output(['pdftotext', path, '-'], text=True)
    else:
        with ZipFile(path) as doc:
            core = ET.fromstring(doc.read('docProps/core.xml'))
            assert core.findtext('{*}title') == title, path
            assert core.findtext('{*}creator') == 'Soro Falibeta Adam Khalif', path
            for field in ('created', 'modified'):
                assert core.findtext('{*}' + field) == date + 'T00:00:00.000Z', path
            xml = ET.fromstring(doc.read('word/document.xml'))
            rels = ET.fromstring(doc.read('word/_rels/document.xml.rels'))
            targets = {r.get('Id'): r.get('Target') for r in rels
                       if r.get('Type') == REL + '/hyperlink' and r.get('TargetMode') == 'External'}
            links = [(targets[a.get('{' + REL + '}id')], ''.join(a.itertext()))
                     for a in xml.findall('.//{*}hyperlink')]
            assert len(links) == 5 and links == re.findall(r'<a href="([^"]+)">([^<]+)</a>', body), path
            text = ''.join(t.text or '' for t in xml.findall('.//{*}t'))
    assert compact(text) == compact(expected), f'{path}: content or reading order differs from HTML'


def build(directory):
    # Separate destinations ensure missing outputs can't be masked by previous files.
    out = directory / 'public/assets'
    out.mkdir(parents=True)
    (directory / 'cv').symlink_to(ROOT / 'cv')
    home = directory / 'home'
    home.mkdir()
    env = dict(os.environ, HOME=str(home), USERPROFILE=str(home))
    env.setdefault('PLAYWRIGHT_BROWSERS_PATH', str(Path.home() / '.cache/ms-playwright'))
    subprocess.run(['node', ROOT / 'scripts/build-cv.mjs'], cwd=directory, check=True, env=env)
    assert not list(out.glob('*_ATS.*')), 'ATS files generated in public assets'
    return out, home / 'Documents/Portfolio/CV-ATS'


with tempfile.TemporaryDirectory() as temp:
    for folder in (ROOT / 'public', ROOT / 'dist'):
        assert not list(folder.rglob('*_ATS.*')), f'Public ATS file in {folder}'
    builds = [build(Path(temp) / run) for run in ('first', 'second')]
    for lang, suffix in [('fr', ''), ('en', '_EN')]:
        html = (ROOT / f'cv/cv-{lang}.html').read_text()
        assert f'<html lang="{lang}">' in html
        for ext in ('.pdf', '_ATS.pdf', '_ATS.docx'):
            name = f'CV_Falibeta_Soro{suffix}{ext}'
            first, second = (public if ext == '.pdf' else local for public, local in builds)
            assert (first / name).read_bytes() == (second / name).read_bytes(), name
            # Fonts can differ between developer machines and CI. Compare content across hosts.
            check(first / name, html)
            if ext == '.pdf':
                check(ASSETS / name, html)
            print('Verified', name)
