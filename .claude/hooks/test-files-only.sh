#!/usr/bin/env bash
# test-writer agent의 PreToolUse hook. exit 2는 도구 호출을 거부하고 stderr를 agent에게 돌려준다.
# Bash로 파일을 쓰는 우회는 막지 못한다. 병합할 때 지휘 세션이 `git diff --name-only`로 확인한다.

input=$(cat)
tool=$(jq -r '.tool_name // empty' <<<"$input")

case "$tool" in
  Edit | Write)
    path=$(jq -r '.tool_input.file_path // empty' <<<"$input")
    case "$path" in
      *.test.ts | *.test.tsx) exit 0 ;;
    esac
    echo "test-writer는 *.test.ts(x)만 고칠 수 있어요: $path" >&2
    echo "구현 파일이 필요하면 만들지 말고 보고서의 '지시서에서 빠진 것'에 적으세요." >&2
    exit 2
    ;;
  Bash)
    command=$(jq -r '.tool_input.command // empty' <<<"$input")
    # `git -C dir push`처럼 옵션이 끼어도 잡는다. 커밋 메시지의 "push" 같은 오탐은 감수한다.
    if grep -Eq '(^|[^[:alnum:]_-])git([[:space:]]+[^[:space:]]+)*[[:space:]]+push([[:space:]]|$)' <<<"$command"; then
      echo "test-writer는 push하지 않아요. 자기 브랜치에 커밋만 하세요." >&2
      exit 2
    fi
    ;;
esac

exit 0
