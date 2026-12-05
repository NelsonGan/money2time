#!/bin/zsh
# Kill `vite build` runs under the eval repos that have hung > 25 min (Docker hang), uniformly for every condition.
while true; do
  ps -eo pid,etime,command | grep -E "(/.cache/m2t/w/|cache-m2t-w-).*vite build" | grep -v grep | while read pid etime rest; do
    secs=$(echo $etime | awk -F'[-:]' '{ if (NF==4) print $1*86400+$2*3600+$3*60+$4; else if (NF==3) print $1*3600+$2*60+$3; else print $1*60+$2 }')
    if [ $secs -gt 480 ]; then kill $pid && echo "$(date -u +%FT%TZ) killed $pid after ${secs}s: $rest" >> ~/.cache/m2t/eval/reaper.log; fi
  done
  sleep 60
done
