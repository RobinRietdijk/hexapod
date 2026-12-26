#!/bin/bash
# usage: run.sh <claude> ; settings come from the environment
python3 -u "$(dirname "$0")/stub.py" & S=$!; sleep 1
echo hi | env -u CLAUDE_CODE_OAUTH_TOKEN NO_PROXY=127.0.0.1 ANTHROPIC_BASE_URL=http://127.0.0.1:8199 ANTHROPIC_API_KEY=fake-key-for-the-trial timeout 100 "$1" --print --model claude-opus-5-6 --output-format json \
  --safe-mode --restricted --strict-mcp-config --no-session-persistence --permission-mode dontAsk \
  --tools "Read,Grep,Glob,Bash" --allowedTools "${ALLOWED:-Bash(gh pr view *),Bash(gh pr diff *),Bash(gh issue view *)}" 2>&1 | tail -c 1200
echo; kill $S
