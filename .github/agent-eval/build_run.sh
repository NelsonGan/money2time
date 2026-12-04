#!/bin/zsh
# build_run.sh <cond A|B|C> <dir>  — one fresh, one-commit repo for a run
set -e
cond=$1; dir=$2; E=~/.cache/m2t/eval; WT=${M2T_REPO:-$(git -C ${0:a:h} rev-parse --show-toplevel)}
mkdir -p $dir; cp -cR $E/base/. $dir/
cd $dir
rm -rf .claude .agents AGENTS.md CLAUDE.md README.md
cp $WT/CLAUDE.md CLAUDE.md
cp $E/conditions/AGENTS.$cond.md AGENTS.md
DOMAIN=(add-db-migration add-i18n-string animate-expo expo-eas-release frontend-design improve-codebase-architecture maintain-analytics-tracking migrate-to-vinext seo-loop sync-web-dashboard tdd work-on-app-studio work-on-website)
case $cond in
  A) cp $WT/README.md README.md; cp -cR $WT/.claude .claude ;;
  B) cp $WT/README.md README.md; mkdir -p .claude/skills; for s in $DOMAIN; do cp -cR $WT/.claude/skills/$s .claude/skills/; done ;;
  C) python3 - $WT/README.md > README.md <<'PY'
import sys
t=open(sys.argv[1]).read(); s=t.index('\n## Analytics\n'); e=t.index('\n## ', s+5)
print('# money2time\n' + t[s:e].rstrip())
PY
     ;;
esac
if [ -d .claude ]; then mkdir -p .agents; node .github/scripts/sync-agent-skills.mjs >/dev/null; fi
git init -q; git add -A; git -c user.name=dev -c user.email=dev@example.com commit -qm "Initial commit"
git gc -q --aggressive 2>/dev/null || true
