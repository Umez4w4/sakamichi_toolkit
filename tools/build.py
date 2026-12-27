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
