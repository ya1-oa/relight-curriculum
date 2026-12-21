"""Restore the MIT archive packages and their course files."""
import argparse
import hashlib
import json
import shutil
import zipfile
from pathlib import Path

def digest(path):
    h = hashlib.sha256()
    with path.open('rb') as f:
        for block in iter(lambda: f.read(1024 * 1024), b''):
            h.update(block)
    return h.hexdigest()

def safe(base, name):
    path = (base / name).resolve()
    if not path.is_relative_to(base.resolve()):
        raise ValueError('Unsafe path')
    return path

def main():
    parser = argparse.ArgumentParser()
    parser.add_argument('destination')
    args = parser.parse_args()
    base = Path(__file__).resolve().parent
    dest = Path(args.destination).resolve()
    if dest.exists() and any(dest.iterdir()):
        raise SystemExit('Choose an empty destination folder')
    dest.mkdir(parents=True, exist_ok=True)
    entries = json.loads((base / 'manifest.json').read_text(encoding='utf-8'))
    for entry in entries:
        archive = safe(dest, entry['archive'])
        archive.parent.mkdir(parents=True, exist_ok=True)
        with archive.open('wb') as out:
            for part in entry['parts']:
                path = safe(base, part['path'])
                if digest(path) != part['sha256']:
                    raise ValueError('Part checksum mismatch')
                with path.open('rb') as src:
                    shutil.copyfileobj(src, out)
        if archive.stat().st_size != entry['size'] or digest(archive) != entry['sha256']:
            raise ValueError('Archive checksum mismatch')
        target = safe(dest, 'courses/' + archive.stem) if entry['archive'].startswith('archives/') else dest
        target.mkdir(parents=True, exist_ok=True)
        with zipfile.ZipFile(archive) as z:
            for item in z.infolist():
                safe(target, item.filename)
            z.extractall(target)
        print('Restored', entry['archive'])

if __name__ == '__main__':
    main()
