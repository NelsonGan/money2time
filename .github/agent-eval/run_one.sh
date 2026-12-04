#!/bin/zsh
# run_one.sh <task T1|T2> <cond A|B|C> <rep>
task=$1; cond=$2; rep=$3; E=~/.cache/m2t/eval; WT=${M2T_REPO:-$(git -C ${0:a:h} rev-parse --show-toplevel)}
id=$(openssl rand -hex 4)
while [ $(df -k /System/Volumes/Data | awk 'NR==2{print $4}') -lt 6000000 ]; do sleep 60; done
dir=~/.cache/m2t/w/$id/money2time
mkdir -p ${dir:h}; cp -cR $E/cond-$cond/money2time $dir
for app in apps/mobile apps/web; do cp -cR $WT/$app/node_modules $dir/$app/node_modules; done
echo "{\"id\":\"$id\",\"task\":\"$task\",\"cond\":\"$cond\",\"rep\":$rep,\"dir\":\"$dir\",\"start\":\"$(date -u +%FT%TZ)\"}" >> $E/runs.jsonl
cd $dir
SETTINGS='{"autoMemoryEnabled":false,"claudeMdExcludes":["'"$HOME"'/.claude/CLAUDE.md"]}'
claude -p "$(cat $E/tasks/$task.txt)" --model claude-opus-5-5 --setting-sources project,local --strict-mcp-config \
  --permission-mode bypassPermissions --no-session-persistence --output-format stream-json --verbose \
  --max-budget-usd 20 --settings "$SETTINGS" \
  --disallowedTools "Workflow,CronCreate,CronDelete,RemoteTrigger,PushNotification,ScheduleWakeup,Artifact,ArtifactComments,ArtifactData,DesignSync,SendMessage" \
  > $E/logs/$id.jsonl 2> $E/logs/$id.err
echo "{\"id\":\"$id\",\"end\":\"$(date -u +%FT%TZ)\",\"exit\":$?}" >> $E/runs.jsonl
