# audit.py: which agent-facing text each run actually opened, plus leaks outside its repo
import json, os, re, sys, collections
E = os.path.expanduser('~/.cache/m2t/eval')
runs = {}
for l in open(f'{E}/runs.jsonl'):
    d = json.loads(l); runs.setdefault(d['id'], {}).update(d)
TEXT = re.compile(r'(README\.md|AGENTS\.md|CLAUDE\.md|\.claude/skills/[\w-]+|\.agents/skills/[\w-]+|\.claude/commands/[\w-]+)')
out = {}
for rid, r in runs.items():
    p = f'{E}/logs/{rid}.jsonl'
    if not os.path.exists(p): continue
    opened, skills, leaks, readme_reads = set(), set(), set(), []
    cost = turns = None; tools = collections.Counter()
    for line in open(p):
        try: d = json.loads(line)
        except Exception: continue
        if d.get('type') == 'result':
            cost = d.get('total_cost_usd'); turns = d.get('num_turns')
        if d.get('type') != 'assistant': continue
        for c in d['message'].get('content', []):
            if c.get('type') != 'tool_use': continue
            name, inp = c['name'], c.get('input', {}); tools[name] += 1
            blob = json.dumps(inp)
            if name == 'Skill': skills.add(inp.get('skill') or inp.get('name'))
            for m in TEXT.findall(blob):
                if name in ('Read', 'Grep', 'Glob') or (name == 'Bash' and re.search(r'\b(cat|sed|head|tail|grep|rg|less|awk|wc)\b[^|;&]*' + re.escape(m), inp.get('command', ''))):
                    opened.add(m)
            if name == 'Read' and 'README.md' in inp.get('file_path', ''):
                readme_reads.append((inp.get('offset'), inp.get('limit')))
            for path in re.findall(r'(' + re.escape(os.path.expanduser('~')) + r'/[^\s"\'\;|&)]+)', blob):
                if not path.startswith(r['dir']) and '/.cache/m2t/w/' not in path[:0] and not path.startswith(r['dir'].rsplit('/',1)[0]):
                    leaks.add(path[:120])
    out[rid] = dict(task=r['task'], cond=r['cond'], rep=r['rep'], opened=sorted(opened), skills=sorted(s for s in skills if s), readme_reads=readme_reads, leaks=sorted(leaks), cost=cost, turns=turns, tools=dict(tools))
json.dump(out, open(f'{E}/audit.json', 'w'), indent=1)
for rid, a in sorted(out.items(), key=lambda kv: (kv[1]['task'], kv[1]['cond'], kv[1]['rep'])):
    print(a['task'], a['cond'], a['rep'], rid, f"${a['cost'] or 0:.2f}", a['turns'], 'skills=', a['skills'], 'opened=', a['opened'], 'leaks=', a['leaks'][:4])
