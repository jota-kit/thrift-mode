# thrift-mode

Claude Code에서 한도가 빨리 닳는 이유 하나는, 파일 찾기·목록 세기 같은 단순한 서브에이전트 일까지 가장 비싼 모델이 하기 때문입니다.
thrift-mode는 이런 일을 Haiku나 Sonnet에 자동으로 넘기고, 판단·설계·글쓰기는 지금 모델에 그대로 둡니다.

Your Claude Code limit drains faster when the most expensive model also does the busywork. thrift-mode sends simple subagent work to Haiku or Sonnet automatically and keeps judgment work on your main model.

먼저 내 토큰이 어디로 가는지 보고 싶다면: [Claude Code 토큰 진단](https://cc-token-check.musunsai.workers.dev) (브라우저 안에서만 읽음, 업로드 없음).
See where your tokens go first: [Claude Code token check](https://cc-token-check.musunsai.workers.dev) (runs in your browser, nothing uploaded).
Why it matters: [75% of my Claude Code input came after reply #400 of a session](https://cc-token-check.musunsai.workers.dev/why?from=gh) (137,076 responses from my own logs). Source of the checker: [jota-kit/claude-code-token-check](https://github.com/jota-kit/claude-code-token-check).

## 설치 / Install

Claude Code 터미널에서 / In a Claude Code terminal session:

```
/plugin install thrift-mode --marketplace jota-kit/thrift-mode
```

`y`로 마켓플레이스를 추가하고 범위를 고르면 끝입니다. Answer `y` to add the marketplace, then pick a scope.

## 하는 일 / What it does

| 서브에이전트 일 / Subagent task | 보내는 곳 / Goes to |
|---|---|
| 찾기·목록·세기·위치 확인 / find, list, count, locate | Haiku (`thrift-mode:scout`, read-only) |
| 이동·이름 바꾸기·집계·서식 / move, rename, tally, format | Sonnet (`thrift-mode:clerk`) |
| 판단·설계·검토·구현·글쓰기 / judge, design, review, build, write | 지금 모델 그대로 / your main model |

- 모델을 직접 정한 호출은 건드리지 않습니다. Calls that already set a model are left alone.
- 판단 낱말이 하나라도 있으면 비싼 쪽에 둡니다. 틀려도 품질 쪽으로 틀립니다. One judgment word keeps the main model, so mistakes err toward quality.
- 바꿀 때마다 알림이 뜹니다. A toast shows every reroute.

## 명령 / Commands

- `/thrift` — 이번 세션 배분 수와 최근 10건 / this session's routing counts and the last 10 decisions
- `/thrift off`, `/thrift on` (`끄기`, `켜기`) — 다음 세션에도 유지 / kept across sessions

## 요구 사항 / Requirements

- `scout`·`clerk` 에이전트는 어디서나 됩니다. The `scout` and `clerk` agents work everywhere.
- 자동 배분 훅은 Claude Code의 새 확장 형식(hooks module)을 씁니다. Claude 데스크톱 앱의 Code 탭에서는 바로 켜집니다. 터미널 CLI(2.1.283 기준)에서는 아직 시험 기능이라, 실행 전에 `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`을 설정해야 켜집니다.
  The auto-routing hook uses the new hooks-module format. It is on in the Code tab of the Claude desktop app. In the terminal CLI (as of 2.1.283) it is still early access: set `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1` before launching `claude`.
- 훅이 꺼져 있어도 `thrift-mode:scout`·`thrift-mode:clerk`를 직접 부르면 같은 절약이 됩니다. Without the hook, call `thrift-mode:scout` / `thrift-mode:clerk` by name for the same savings.
- SSH 키가 없으면 마켓플레이스를 https 주소로 추가하세요. No SSH key? Add the marketplace by https: `/plugin marketplace add https://github.com/jota-kit/thrift-mode.git`

## 더 필요하면 / Want the full setup?

여러 세션을 작은 팀처럼 굴리는 운영 체계(인계서·사람 손 대기열·오늘 패널·백그라운드 감시·자동 인계·CLAUDE.md 지휘 규칙)는 유료판 **Solo Company OS**에 있습니다.
Run several Claude Code sessions like a small team (handoff notes, a human-tasks queue, a live today panel, a background-job watchdog, auto-handoff and lead/worker CLAUDE.md rules): **Solo Company OS**.

[Solo Company OS — $19 for the first 30 buyers](https://buy.polar.sh/polar_cl_Z8YmCGCuTjizTCAboIKLmLLRp9suqiPmp9PJq08yKfS)

## 라이선스 / License

MIT
