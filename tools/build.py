"""Run with Python 3.9+ from a checkout. Only public files are copied."""
from pathlib import Path
import json, shutil, sys
ROOT=Path(__file__).resolve().parents[1]
out=ROOT/'_site'
if out.exists():shutil.rmtree(out)
out.mkdir()
for page in ['index.html','01_logging_events.html','02_logging_fansa.html','03_logging_locations.html','04_photo_album.html','05_logging_dialogues.html']:
 shutil.copy(ROOT/page,out)
shutil.copytree(ROOT/'assets',out/'assets')
entries=[]
for group in ['Hinatazaka46','Nogizaka46','Sakurazaka46']:
 folder=ROOT/'人物'/group
 for path in sorted(folder.glob('*')):
  if path.name.startswith('.') or path.is_symlink() or not path.is_file() or not path.name.lower().endswith('.person.json'):continue
  data=json.loads(path.read_text(encoding='utf-8-sig'))
  p=data.get('person',data)
  if not isinstance(p,dict) or not any(p.get(k) for k in ('name','fullNameJP','fullJapaneseName','jp','fullName','nameJP','japaneseName','_liteFullName','nameJa','full','fullNameJa')):
   sys.exit(f'Invalid member file: {path.name}')
  rel=path.relative_to(ROOT)
  (out/rel).parent.mkdir(parents=True,exist_ok=True)
  shutil.copyfile(path,out/rel)
  entries.append(rel.as_posix())
(out/'assets/paths.js').write_text('window.memberPaths='+json.dumps(entries,ensure_ascii=False)+';\n',encoding='utf-8')
print('Published profiles:',len(entries))

# Publish only standalone designs. Never copy a report or member collection.
templates=[]
(out/'templates').mkdir()
for path in sorted((ROOT/'templates').glob('*')):
 if path.name.startswith('.') or path.is_symlink() or not path.is_file() or path.suffix.lower()!='.json':continue
 if path.name.lower().endswith(('.report.json','.person.json')):continue
 data=json.loads(path.read_text(encoding='utf-8-sig'))
 design=data.get('template',data.get('tpl',data))
 if 'report' in data or not isinstance(design,dict) or not isinstance(design.get('bubbles'),dict) or design.get('people') or data.get('people'):
  sys.exit(f'{path.name}: use a standalone Studio template with no embedded people.')
 dest=out/'templates'/path.name
 dest.write_text(json.dumps({'kind':'meeguri-template-v1','template':design},ensure_ascii=False),encoding='utf-8')
 title=path.name[:-14] if path.name.lower().endswith('.template.json') else path.stem
 templates.append({'file':path.name,'title':title or path.name,'group':str(design.get('group') or '')})
(out/'assets/templates.json').write_text(json.dumps(templates,ensure_ascii=False),encoding='utf-8')
print('Published templates:',len(templates))

# Venue defaults are public. Only copy PNGs explicitly referenced in the catalogue.
import hashlib, math, struct, unicodedata
venue_root=ROOT/'venues'
rows=json.loads((venue_root/'venues.json').read_text(encoding='utf-8-sig'))
if not isinstance(rows,list):sys.exit('venues/venues.json must contain an array')
target=out/'venues'/'png'
target.mkdir(parents=True,exist_ok=True)
names=set()
def valid_number(v,low,high):
 return type(v) in (int,float) and math.isfinite(v) and low<=v<=high
for idx,row in enumerate(rows):
 def fail(message):
  sys.exit(f'venues/venues.json row {idx+1}: {message}')
 if not isinstance(row,dict):fail('Expected a venue object')
 for key in ('name','city','live'):
  if not isinstance(row.get(key,''),str) or len(row.get(key,''))>120:fail('Invalid '+key)
 name=''.join(unicodedata.normalize('NFKC',row.get('name','')).split()).lower()
 if not name or name in names:fail('Empty or duplicate name')
 names.add(name)
 filename=row.get('png')
 if filename is None and row.get('longSideM') is None:continue
 if not isinstance(filename,str) or '/' in filename or '\\' in filename or not filename.lower().endswith('.png') or filename.startswith('.'):fail('Use a PNG filename inside venues/png/')
 png=venue_root/'png'/filename
 if png.is_symlink() or not png.is_file():fail('Missing PNG '+filename)
 if not valid_number(row.get('longSideM'),0.1,10000):fail('longSideM must be a number from 0.1 to 10000 metres')
 if not valid_number(row.get('alpha',.62),0,1) or not valid_number(row.get('shift',0),-350,350) or row.get('style',0) not in (0,1,2):fail('Invalid alpha, shift or style')
 content=png.read_bytes()
 if not content.startswith(b'\x89PNG\r\n\x1a\n') or len(content)<33 or content[12:16]!=b'IHDR':fail('Invalid PNG '+filename)
 w,h=struct.unpack('>II',content[16:24])
 if not w or not h:fail('Empty PNG '+filename)
 length=max(w,h)*min(232/w,174/h)
 if 'metres' in row and (not valid_number(row['metres'],0,1e6) or not math.isclose(row['metres']*length,row['longSideM'],rel_tol=1e-14)):
  # A new longSideM overrides the historical two-point calibration.
  row.pop('metres')
 if not row.get('mapId'):row['mapId']='venue-'+hashlib.sha256(name.encode()+content).hexdigest()[:28]
 if not isinstance(row['mapId'],str):fail('Invalid mapId')
 shutil.copyfile(png,target/filename)
(out/'venues'/'venues.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2),encoding='utf-8')
print('Published venue maps:',sum(bool(r.get('png')) for r in rows))
