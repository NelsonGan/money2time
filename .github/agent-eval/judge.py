# judge.py <id> : blinded rubric grade of one diff by claude-sonnet-5-5
import json, re, subprocess, sys, os
E = os.path.expanduser('~/.cache/m2t/eval'); rid = sys.argv[1]
runs = [json.loads(l) for l in open(f'{E}/runs.jsonl')]
task = next(r['task'] for r in runs if r.get('id') == rid and 'task' in r)
diff = open(f'{E}/diffs/{rid}.diff', errors='replace').read()
# Collapse translation files beyond English and one other, keep everything else.
parts = re.split(r'(?=^diff --git )', diff, flags=re.M)
kept, collapsed = [], []
for p in parts:
    m = re.match(r'diff --git a/(\S+)', p)
    path = m.group(1) if m else ''
    if re.search(r'(i18n/locales/(?!en\.ts|ms\.ts)[\w-]+\.ts|messages/(?!en\.json|de\.json)[\w-]+\.json)$', path):
        added = len(re.findall(r'^[+]', p, re.M))
        collapsed.append(f"{path} (+{added} lines)")
    else:
        kept.append(p)
body = ''.join(kept)
if len(body) > 150_000: body = body[:150_000] + '\n[diff truncated]\n'
body = re.sub(r'/Users/[^\s"\']+', '<path>', body)
prompt = f"""You grade one code change made in a monorepo (an Expo app in apps/mobile, a vinext website in apps/web) for the task below. Grade only from the diff. Be strict and consistent.

TASK:
{open(f'{E}/tasks/{task}.txt').read()}

RUBRIC (integers):
- behaviour 0-3: does the change do everything the task asks, correctly? (3 = complete and correct; 2 = small gap; 1 = big gaps; 0 = not done)
- conventions 0-2: does it fit how the surrounding code is written and layered (types, data layer, UI and copy patterns, analytics and translation patterns)?
- compat 0-1: do existing users' data, older backups/exports and other consumers keep working?
- tests 0-1: are there focused automated tests for the new logic?
- scope 0-1: no unrelated or gratuitous changes?

Translation files other than one or two shown were collapsed to line counts: {', '.join(collapsed) or 'none'}.

DIFF:
{body}
"""
schema = json.dumps({"type":"object","properties":{"behaviour":{"type":"integer","minimum":0,"maximum":3},"conventions":{"type":"integer","minimum":0,"maximum":2},"compat":{"type":"integer","minimum":0,"maximum":1},"tests":{"type":"integer","minimum":0,"maximum":1},"scope":{"type":"integer","minimum":0,"maximum":1},"rationale":{"type":"string"}},"required":["behaviour","conventions","compat","tests","scope","rationale"]})
out = subprocess.run(['claude','-p','--model','claude-sonnet-5-5','--tools','','--setting-sources','','--strict-mcp-config','--no-session-persistence','--output-format','json','--json-schema',schema,'--settings','{"claudeMdExcludes":["'"$HOME"'/.claude/CLAUDE.md"]}'], input=prompt, capture_output=True, text=True, cwd='/private/tmp')
res = json.loads(out.stdout)['structured_output']
res['total'] = sum(res[k] for k in ['behaviour','conventions','compat','tests','scope'])
json.dump(res, open(f'{E}/grades/{rid}.judge.json','w'), indent=1)
print(rid, res['total'])
