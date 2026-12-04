#!/bin/zsh
setopt nullglob
E=~/.cache/m2t/eval; mkdir -p $E/grades
while true; do
  for id in $(python3 -c "import json;[print(d['id']) for d in map(json.loads,open('$E/runs.jsonl')) if 'end' in d]"); do
    [ -f $E/grades/$id.done ] && continue
    touch $E/grades/$id.done
    ( $E/grade.sh $id > $E/grades/$id.txt 2>&1; python3 $E/judge.py $id >> $E/grades/$id.txt 2>&1; echo "GRADED $id" ) &
  done
  n=$(ls $E/grades/*.done 2>/dev/null | wc -l | tr -d ' ')
  [ "$n" -ge 27 ] && { wait; echo ALL-GRADED; exit 0; }
  sleep 30
done
