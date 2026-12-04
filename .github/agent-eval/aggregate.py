import json, os, re, statistics, collections
E = os.path.expanduser('~/.cache/m2t/eval')
runs = {}
for l in open(f'{E}/runs.jsonl'):
    d = json.loads(l); runs.setdefault(d['id'], {}).update(d)
stopped = set(json.load(open(f'{E}/stopped.json'))) if os.path.exists(f'{E}/stopped.json') else set()  # runs stopped by hand
rows = []
for rid, r in runs.items():
    if rid in stopped: continue
    g = f'{E}/grades/{rid}.txt'; j = f'{E}/grades/{rid}.judge.json'
    if not (os.path.exists(g) and os.path.exists(j)): continue
    checks = {}
    for line in open(g):
        m = re.match(r'^([cd]_\w+) ([01])$', line.strip())
        if m: checks[m.group(1)] = int(m.group(2))  # last value wins
    judge = json.load(open(j))
    auto = 12 * sum(checks.values()) / len(checks)
    rows.append(dict(id=rid, task=r['task'], cond=r['cond'], rep=r['rep'], auto=round(auto, 2), judge=judge['total'], total=round(auto + judge['total'], 2), checks=checks, judge_detail={k: judge[k] for k in ['behaviour','conventions','compat','tests','scope']}))
json.dump(rows, open(f'{E}/scores.json', 'w'), indent=1)
by = collections.defaultdict(list)
for r in rows: by[(r['task'], r['cond'])].append(r['total'])
print('task cond n  scores                 median')
med = {}
for (t, c), v in sorted(by.items()):
    med[(t, c)] = statistics.median(v)
    print(f"{t}   {c}   {len(v)}  {sorted(v)!s:22} {med[(t,c)]:.2f}")
for t in ['T1', 'T2', 'T2b']:
    if all((t, c) in med for c in 'ABC'):
        print(f"{t}: B-C = {med[(t,'B')]-med[(t,'C')]:+.2f}  A-B = {med[(t,'A')]-med[(t,'B')]:+.2f}  A-C = {med[(t,'A')]-med[(t,'C')]:+.2f}")
# per-check pass rates by condition
fail = collections.defaultdict(collections.Counter)
for r in rows:
    for k, v in r['checks'].items(): fail[(r['task'], k)][r['cond']] += v
print('\ncheck pass counts by condition')
for (t, k), c in sorted(fail.items()):
    print(f"{t} {k:20} A={c['A']} B={c['B']} C={c['C']}")
