#!/bin/zsh
# Agent-text ablation: does a block of instructions change what an agent ships?
# State lives in ~/.cache/m2t/eval (outside the repo and any scratchpad, where
# Claude Code refuses to load CLAUDE.md):
#   base/                  the repo at the commit under test (code only)
#   conditions/AGENTS.X.md the root instructions for condition X (A, B, C)
#   tasks/*.txt            the prompts (copied from tasks/ here)
# 1. build_run.sh X ~/.cache/m2t/eval/cond-X/money2time   (once per condition)
# 2. wave.sh <rep>         one run per task x condition (run_one.sh: claude -p,
#                          user-level CLAUDE.md, skills and MCP excluded)
# 3. grader_loop.sh        grade.sh (hidden probes) + judge.py (blinded diff,
#                          a different model) per finished run
# 4. aggregate.py, audit.py  medians per cell, and which docs each run opened
E=~/.cache/m2t/eval; rep=$1
for task in T1 T2; do for cond in A B C; do $E/run_one.sh $task $cond $rep & sleep 20; done; done
wait; echo "wave $rep done"
