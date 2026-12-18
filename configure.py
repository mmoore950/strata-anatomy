"""Prepare a fresh, unsigned Xcode project. Does not contact any service."""
import argparse
import hashlib
import json
import re
from pathlib import Path

p = argparse.ArgumentParser(description=__doc__)
p.add_argument('--bundle-id', required=True, help='Confirmed explicit iOS identifier for Strata')
p.add_argument('--version', required=True, help='Confirmed marketing version, e.g. 1.0.0')
p.add_argument('--build', required=True, help='Unused increasing build number for this version')
a = p.parse_args()
if (not re.fullmatch(r'[A-Za-z0-9-]+(?:\.[A-Za-z0-9-]+)+', a.bundle_id)
        or 'example' in a.bundle_id.lower().split('.') or len(a.bundle_id)>255):
    p.error('Use the actual explicit app ID, without the team prefix or wildcards.')
if not re.fullmatch(r'[0-9]+(?:\.[0-9]+){1,2}',a.version):
    p.error('Use a two or three component numeric version.')
if not re.fullmatch(r'[1-9][0-9]*(?:\.[0-9]+){0,2}',a.build):
    p.error('Use one to three numeric components with a positive major build number.')
root = Path(__file__).resolve().parent
src = root/'template'
dest = root/'configured'
manifest = json.loads((root/'SHA256.json').read_text(encoding='utf8'))
files = {}
for key, expected in manifest.items():
    f = src/key
    if not key.startswith('ios/') or '\\' in key or '..' in key or f.resolve()!=f:
        p.error('Invalid template path')
    data = f.read_bytes()
    if hashlib.sha256(data).hexdigest()!=expected:
        p.error('Modified template. Extract a fresh copy.')
    files[key] = data
pbx = 'ios/App/App.xcodeproj/project.pbxproj'
config = 'ios/App/App/capacitor.config.json'
project = files[pbx].decode()
for key,val in [('PRODUCT_BUNDLE_IDENTIFIER',a.bundle_id),('MARKETING_VERSION',a.version),('CURRENT_PROJECT_VERSION',a.build)]:
    placeholder = key+' = "";'
    if project.count(placeholder)!=2:
        p.error('Unexpected project settings')
    project = project.replace(placeholder,key+' = "'+val+'";')
files[pbx] = project.encode()
cap = json.loads(files[config])
cap['appId'] = a.bundle_id
files[config] = (json.dumps(cap,indent=2)+'\n').encode()
if dest.exists():
    p.error('Configured output already exists. Extract the packet in a new directory.')
dest.mkdir()
for key,data in files.items():
    out = dest/key
    out.parent.mkdir(exist_ok=True,parents=True)
    out.write_bytes(data)
print('Unsigned source only. Confirm identifier, version and build against the app record.')
print(dest/'ios/App/App.xcodeproj')

