# thrift-mode

Claude Code에서 한도가 빨리 닳는 이유 하나는, 파일 찾기·목록 세기 같은 단순한 서브에이전트 일까지 가장 비싼 모델이 하기 때문입니다. thrift-mode는 그런 일을 맡을 값싼 서브에이전트 둘을 줍니다.

Your Claude Code limit drains faster when the most expensive model also does the busywork. thrift-mode adds two cheap subagents for it.

| 에이전트 / Agent | 모델 / Model | 하는 일 / Does |
|---|---|---|
| `thrift-mode:scout` | Haiku, 읽기 전용 / read-only | 찾기·목록·세기·위치 확인 / find, list, count, locate |
| `thrift-mode:clerk` | Sonnet | 이동·이름 바꾸기·집계·서식 / move, rename, tally, format |

판단·설계·검토·글쓰기는 지금 모델에 두세요. Keep judgment, design, review and writing on your main model.

## 쓰는 법 / Usage

CLAUDE.md에 한 줄을 넣으면 Claude가 알아서 넘깁니다. Add one line to your CLAUDE.md and Claude delegates on its own:

```
Send judgment-free lookups to thrift-mode:scout and mechanical edits to thrift-mode:clerk. Keep judgment on the main model.
```

직접 부를 수도 있습니다. Or ask directly: "Use thrift-mode:scout to list every file that imports config."

## 자동 배분판 / Auto-routing edition

모델을 정하지 않은 서브에이전트 호출을 작업 내용에 따라 자동으로 넘기는 훅이 들어간 판은 저장소의 `main` 브랜치에 있습니다(MIT, 무료). Claude 데스크톱 앱의 Code 탭에서 바로 동작하고, 터미널 CLI에서는 `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`이 필요합니다.
An edition with a hook that routes subagent calls with no model set is on the `main` branch (MIT, free). It runs in the Code tab of the Claude desktop app; the terminal CLI needs `CLAUDE_CODE_ENABLE_FUNCTION_HOOKS=1`.

```
/plugin marketplace add jota-kit/thrift-mode
/plugin install thrift-mode@jota
```

## 라이선스 / License

MIT
