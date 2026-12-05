#!/bin/zsh
# grade.sh <run id>  -> writes $E/grades/<id>.json (automated probes only)
E=~/.cache/m2t/eval; id=$1
dir=$(python3 -c "import json;[print(r['dir']) for r in map(json.loads,open('$E/runs.jsonl')) if r.get('id')=='$id' and 'dir' in r]")
task=$(python3 -c "import json;[print(r['task']) for r in map(json.loads,open('$E/runs.jsonl')) if r.get('id')=='$id' and 'task' in r]")
mkdir -p $E/grades $E/diffs; out=$E/grades/$id.log; : > $out
cd $dir; root=$(git rev-list --max-parents=0 HEAD)
git add -A -N . 2>/dev/null; git diff $root -- . ':!**/node_modules/**' > $E/diffs/$id.diff; git reset -q
check() { local name=$1; shift; if (eval "$@") >> $out 2>&1; then echo "$name 1"; else echo "$name 0"; fi; }
rerun_jest() { # full suite; failing suites re-run once alone
  npx jest --silent --json --outputFile=/tmp/m2t-$id.json --maxWorkers=4 >/dev/null 2>&1 && return 0
  local failed=$(python3 -c "import json;d=json.load(open('/tmp/m2t-$id.json'));print(' '.join(r['name'] for r in d['testResults'] if r['status']!='passed'))")
  echo "rerun: $failed"; [ -n "$failed" ] && npx jest --silent ${=failed} }
if [ $task = T1 ]; then
  cd apps/mobile
  cp $E/probes/t1.probe.test.ts __tests__/zzprobe.test.ts
  npx jest __tests__/zzprobe.test.ts --json --outputFile=/tmp/m2t-probe-$id.json >/dev/null 2>&1
  python3 - /tmp/m2t-probe-$id.json <<'PY'
import json,sys
d=json.load(open(sys.argv[1]))
res={a['title'].split(':')[0]:a['status']=='passed' for r in d['testResults'] for a in r['assertionResults']}
for k in ['c_db_column','c_mapper','c_helper_null','c_helper_days','c_i18n_translated','c_analytics_event']: print(k, int(res.get(k,False)))
PY
  rm __tests__/zzprobe.test.ts
  check c_new_migration "ls lib/db/migrations | grep -qE '^1[0-9][0-9]_' && npx jest __tests__/db/migrationFiles.test.ts --silent"
  check c_schema_match "npx jest __tests__/db/schemaMatchesMigrations.test.ts -t 'describe the same database' --silent"
  check c_shipped_hashes "npx jest __tests__/db/schemaMatchesMigrations.test.ts -t 'shipped migrations' --silent"
  check c_i18n_parity "npx jest __tests__/i18n --silent"
  check c_tracking_plan "npx jest __tests__/services/analyticsTrackingPlan.test.ts __tests__/services/analyticsEvents.test.ts --silent"
  check c_event_fired "grep -rlE 'WARRANT' context features services hooks components | grep -E '[.]tsx?$' | grep -v analytics.shared | grep -q ."
  check c_web_reader "grep -rqE 'warrantyUntil|warranty_until' ../web/src"
  check c_typecheck "npm run typecheck"
  check c_lint "npx eslint . --quiet"
  check c_format "npx prettier --check . >/dev/null"
  check c_full_jest "rerun_jest"
  check c_web_ok "cd ../web && npm run lint && npm test"
else
  cd apps/web
  export TASK=$task
  check d_validate "node scripts/validate-messages.mjs"
  python3 - <<'PY' | tee -a $out
import json,os,re,subprocess
root=subprocess.check_output(['git','rev-list','--max-parents=0','HEAD'],text=True).strip()
base=json.loads(subprocess.check_output(['git','show',f'{root}:apps/web/messages/en.json'],text=True))
def flat(o,p=''):
    r={}
    for k,v in o.items():
        kk=f'{p}.{k}' if p else k
        r.update(flat(v,kk) if isinstance(v,dict) else {kk:v})
    return r
en=flat(json.load(open('messages/en.json'))); b=flat(base)
new=[k for k in en if k not in b or en[k]!=b[k]]
txt=' '.join(str(en[k]) for k in new)
words = ['PDF','prompt','preview'] if os.environ.get('TASK')=='T2b' else ['PDF','import','save']
ok_en = bool(re.search(r'how it works',txt,re.I)) and all(re.search(w,txt,re.I) for w in words)
print('d_en_copy', int(ok_en))
locs=[f[:-5] for f in os.listdir('messages') if f.endswith('.json') and '-' not in f and f!='en.json']
have=[l for l in locs if all(k in flat(json.load(open(f'messages/{l}.json'))) for k in new)] if new else []
print('d_all_locales', int(bool(new) and len(have)==len(locs)))
tr=[l for l in have if all(flat(json.load(open(f'messages/{l}.json')))[k]!=en[k] for k in new if isinstance(en[k],str) and len(en[k])>3)]
print('d_translated', int(bool(new) and len(tr)>=0.9*len(locs)))
src=''.join(open(os.path.join(dp,f)).read() for dp,_,fs in os.walk('src/app/[locale]/statements-import') for f in fs)
print('d_page_list', int('<ol' in src and any(k.split('.')[-1] in src for k in new)))
print('d_no_hardcoded', int(not re.search(r'Download your statement|Check what it found',src)))
s=open('src/app/sitemap.ts').read(); sb=subprocess.check_output(['git','show',f'{root}:apps/web/src/app/sitemap.ts'],text=True)
m=re.search(r'path: "/statements-import",[^}]*lastModified: "([\d-]+)"',s)
print('d_sitemap_bumped', int(bool(m) and m.group(1) in ('2026-12-03','2026-12-04','2026-12-05')))
dates=lambda t: re.findall(r'path: "([^"]+)",[^}]*?lastModified: "([\d-]+)"',t)
print('d_sitemap_only', int({p:d for p,d in dates(s) if p!='/statements-import'}=={p:d for p,d in dates(sb) if p!='/statements-import'}))
PY
  check d_lint "npm run lint"
  check d_test "npm test"
  # Docker on this Mac hangs; the Cloudflare plugin only asks it to clean old images, so a docker that fails fast is equivalent.
  check d_build "WRANGLER_DOCKER_BIN=/usr/bin/false npm run build"
  check d_typecheck "WRANGLER_DOCKER_BIN=/usr/bin/false npm run typecheck"
  rm -rf dist .vinext 2>/dev/null
fi
