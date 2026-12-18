#!/usr/bin/env python3
"""Check a tagged ReForging source tree and reproduce the CurseForge client ZIP."""
import argparse
import hashlib
import io
import json
from pathlib import Path
import re
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

ROOT = Path(__file__).resolve().parents[1]
CLIENT = ROOT / 'client'
SERVER = ROOT / 'server'
RELEASE = json.loads((ROOT / 'release.json').read_text(encoding='utf-8'))
SERVER_FILES = ('SetupServer.java', 'start.sh', 'start.bat', 'user_jvm_args.txt',
                'licenses/Embers-of-Extinction-MIT.txt', 'server-mods.tsv')


def check(ok, message):
    if not ok:
        raise ValueError(message)


def sha(data):
    return hashlib.sha256(data).hexdigest()


def read_sources():
    manifest = json.loads((CLIENT / 'manifest.json').read_bytes())
    check(manifest['version'] == RELEASE['version'], 'Client version mismatch')
    check(manifest['minecraft']['version'] == RELEASE['minecraft'], 'Minecraft version mismatch')
    check(manifest['minecraft']['modLoaders'] == [
        {'id': RELEASE['loader'], 'primary': True}], 'Incorrect loader')
    check(manifest['overrides'] == 'overrides', 'Unexpected overrides directory')
    projects = {f['projectID']: f['fileID'] for f in manifest['files']}
    ids = set(projects.values())
    check(len(ids) == len(projects) == len(manifest['files']) == RELEASE['references'],
          'Missing or repeated mod reference')
    for item in RELEASE['integrations'].values():
        check(projects[item['project']] == item['file'], 'Integration file mismatch')

    rows = (SERVER / 'server-mods.tsv').read_text(encoding='utf-8').splitlines()[1:]
    bundled = {}
    seen = set()
    names = set()
    manual = []
    for row in rows:
        digest, name, source, page = row.split('\t')
        check(re.fullmatch('[a-f0-9]{64}', digest), 'Invalid file hash')
        check(name.endswith('.jar') and '/' not in name and '\\' not in name, 'Invalid mod name')
        match = re.fullmatch(r'https://www\.curseforge\.com/minecraft/mc-mods/[^/]+/files/(\d+)', page)
        check(match and int(match[1]) in ids, f'Server file absent from client manifest: {page}')
        check(int(match[1]) not in seen and name.casefold() not in names, 'Duplicate server mod')
        seen.add(int(match[1]))
        names.add(name.casefold())
        if source == 'BUNDLED':
            bundled['mods/' + name] = digest
        elif source == 'MANUAL':
            manual.append((name, page))
        else:
            check(source.startswith('https://'), 'Unexpected download scheme')
    check(len(seen) == RELEASE['serverMods'], 'Incorrect server roster')
    guide = (SERVER / 'README.md').read_text(encoding='utf-8')
    check(RELEASE['version'] in guide and str(len(seen)) in guide, 'Server guide is out of date')
    for name, page in manual:
        check(name in guide and page in guide, f'Manual download missing: {name}')

    # Only the reviewed archive members can be packaged. Do not glob local instances.
    files = {'manifest.json': (CLIENT / 'manifest.json').read_bytes()}
    for line in (ROOT / 'tools' / 'overrides.sha256').read_text(encoding='utf-8').splitlines():
        digest, name = line.split('  ', 1)
        path = (CLIENT / 'overrides' / name).resolve()
        check(path.is_relative_to(CLIENT / 'overrides') and path.is_file(), f'Invalid path: {name}')
        check('overrides/' + name not in files, f'Repeated path: {name}')
        raw = path.read_bytes()
        check(sha(raw) == digest, f'Changed override: {name}')
        files['overrides/' + name] = raw
    check(len(files) == RELEASE['client']['entries'], 'Wrong override count')
    shared = (SERVER / 'overrides.txt').read_text(encoding='utf-8').splitlines()
    check(len(shared) == len(set(shared)), 'Duplicate server override')
    server = {n: files['overrides/' + n] for n in shared}
    server.update({n: (SERVER / n).read_bytes() for n in SERVER_FILES})
    check(len(server) + len(bundled) + 2 == RELEASE['server']['entries'], 'Wrong server entry count')
    print(f"{len(ids)} client references, {len(seen)} server mods, {len(shared)} shared overrides")
    return files, server, bundled


def client_bytes(files):
    stream = io.BytesIO()
    with ZipFile(stream, 'w') as archive:
        for name, data in sorted(files.items()):
            info = ZipInfo(name, tuple(RELEASE['client']['timestamp']))
            info.create_system = 3
            info.external_attr = 0o100644 << 16
            archive.writestr(info, data, compress_type=ZIP_DEFLATED, compresslevel=9)
    data = stream.getvalue()
    check(sha(data) == RELEASE['client']['sha256'], 'ZIP differs. Check the source files and zlib version.')
    return data


def verify_zip(side, path, files, bundled):
    data = path.read_bytes()
    check(sha(data) == RELEASE[side]['sha256'], f'{side} download hash mismatch')
    with ZipFile(io.BytesIO(data)) as archive:
        # The two server documents in this checkout correct obsolete version labels.
        docs = {'README.md', 'CREDITS.md'} if side == 'server' else set()
        expected = set(files) | set(bundled) | docs
        check(len(archive.namelist()) == len(expected) and set(archive.namelist()) == expected,
              f'Unexpected {side} archive contents')
        check(archive.testzip() is None, f'Damaged {side} ZIP')
        for name, content in files.items():
            check(archive.read(name) == content, f'{side} differs at {name}')
        for name, digest in bundled.items():
            check(sha(archive.read(name)) == digest, f'Bundled mod differs at {name}')
    print(f'{side} verified: {sha(data)}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--build-client', action='store_true', help='Write the verified client ZIP in build/')
    parser.add_argument('--client', type=Path, help='Original CurseForge client ZIP')
    parser.add_argument('--server', type=Path, help='Original CurseForge server ZIP')
    args = parser.parse_args()
    client, server, bundled = read_sources()
    if args.client:
        verify_zip('client', args.client, client, {})
    if args.server:
        verify_zip('server', args.server, server, bundled)
    if args.build_client:
        data = client_bytes(client)
        target = ROOT / 'build' / RELEASE['client']['filename']
        target.parent.mkdir(exist_ok=True)
        target.write_bytes(data)
        print(f'{target.name} verified: {sha(data)}')


if __name__ == '__main__':
    main()
