import { atom, read, update } from 'claude-code'
import type { Register } from 'claude-code'

import type { Decision, Route } from '../types'

// thrift-mode: send simple subagent work to cheaper models, keep judgment work on your main model.
//  1) agents/scout.md (Haiku, read-only) and agents/clerk.md (Sonnet, mechanical edits)
//  2) one routing rule added to the system prompt
//  3) Agent calls with no model set are classified; simple ones get a lighter model.
// Any judgment word keeps the main model, so a wrong guess errs on the expensive side.
const isOn = atom({ plugin: 'thrift-mode', key: 'isOn' } as const, true)
const log = atom({ plugin: 'thrift-mode', key: 'log' } as const, [], { shape: 'log-1' })

const JUDGE =
  /판단|결정|설계|디자인|기획|검토|리뷰|평가|채점|분석|전략|원인|추천|비교해|제안|작성|써\s?줘|글을|초안|제작|만들|구현|고쳐|수정|리팩터|디버그|번역|요약|review|design|plan|architect|decid|judg|evaluat|analy[sz]|draft|writ|implement|build|fix|debug|refactor|recommend|critiq|audit|summar|translat/i
const READ =
  /검색|찾아|찾기|찾는|목록|나열|훑어|세어|세기|개수|몇 개|어디에|위치|있는지|grep|glob|search|find|locate|list|count|enumerat|scan|inventory|where is/i
const WORK =
  /옮겨|옮기|이동|이름\s?바꿔|이름\s?변경|포맷|서식|정렬|집계|합계|변환|복사|일괄|치환|move|renam|format|sort|tally|aggregat|convert|copy|batch|replace all/i

export function classify(text: string, subagentType: string | undefined): { route: Route; why: string } {
  if (JUDGE.test(text)) return { route: 'keep', why: `judgment word "${text.match(JUDGE)?.[0]}"` }
  if (WORK.test(text)) return { route: 'sonnet', why: `mechanical "${text.match(WORK)?.[0]}"` }
  if (READ.test(text)) return { route: 'haiku', why: `lookup "${text.match(READ)?.[0]}"` }
  if (subagentType === 'Explore') return { route: 'haiku', why: 'Explore (read-only search)' }
  return { route: 'keep', why: 'unclassified, main model kept' }
}

const SECTION = [
  '## thrift-mode',
  'When handing simple, judgment-free work to a subagent: lookups, listings and counts go to `thrift-mode:scout` (Haiku, read-only); ' +
    'moving, renaming, tallying and formatting go to `thrift-mode:clerk` (Sonnet). Judgment, design, review and writing stay with the current model or the default agent. ' +
    'Work that takes only a few tool calls is done directly, without a subagent. Agent calls with no model set may be moved to a lighter model by this mode.',
].join('\n')

const ON = ['on', '켜기']
const OFF = ['off', '끄기']

export const register: Register = on => {
  on('session.start', async ($, e, next) => {
    const stored = await $.store.get('isOn')
    if (typeof stored === 'boolean') await update($, isOn, () => stored)
    await $.command.register({
      name: 'thrift',
      description: 'thrift-mode: status and recent routing · /thrift on · /thrift off',
      argumentHint: '[on | off]',
    })
    return next(e)
  })

  on('prompt.compose', async ($, e, next) => {
    const composed = await next(e)
    if (!(await read($, isOn))) return composed
    return { sections: [...composed.sections, { id: 'thrift-mode', text: SECTION, scope: 'session' as const }] }
  })

  on('tool.call', { tool: 'Agent' }, async ($, e, next) => {
    if (e.model || !(await read($, isOn)) || e.subagent_type?.startsWith('thrift-mode:')) return next(e)
    const { route, why } = classify(`${e.description}\n${e.prompt}`, e.subagent_type)
    const at = await $.clock.now()
    const row: Decision = { at, desc: e.description.slice(0, 50), route, why }
    await update($, log, list => [...list, row].slice(-40))
    if (route === 'keep') return next(e)
    $.ui.toast(`thrift: "${row.desc}" → ${route === 'haiku' ? 'Haiku' : 'Sonnet'} (${why})`)
    return next({ ...e, model: route })
  }).catch(($, e, next) => next(e)) // never block a call; this hook only reroutes

  on('command.run', { command: 'thrift' }, async ($, e) => {
    const verb = e.args.trim().toLowerCase()
    if (ON.includes(verb) || OFF.includes(verb)) {
      const value = ON.includes(verb)
      await update($, isOn, () => value)
      await $.store.set('isOn', value)
      return { text: `thrift-mode ${value ? 'on' : 'off'} (kept for next sessions)` }
    }
    const list = await read($, log)
    const count = (r: Route) => list.filter(d => d.route === r).length
    const rows = list.slice(-10).reverse().map(d => `- ${d.route} · ${d.desc} · ${d.why}`)
    return {
      text:
        `thrift-mode ${(await read($, isOn)) ? 'on' : 'off'} · this session: Haiku ${count('haiku')} · Sonnet ${count('sonnet')} · kept ${count('keep')}\n` +
        (rows.join('\n') || '- no Agent calls yet'),
    }
  })
}
