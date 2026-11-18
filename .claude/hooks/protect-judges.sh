#!/bin/bash
# Blocks any edit to an exercise's judge or statement. Claude Code runs it before each
# Edit or Write and passes the call as JSON on stdin; exit code 2 means "don't".
file=$(jq -r '.tool_input.file_path // empty')
case "$file" in
  */judge.ts | */judge.test.ts | */enunciado.md)
    echo "Blocked: $file belongs to the exercise, not to the solution. Change skeleton.ts." >&2
    exit 2
    ;;
esac
exit 0
