import { expect, test } from 'claude-code/testing'

import { classify } from './register'

test('lookups go to Haiku, mechanical work to Sonnet, judgment stays', async () => {
  expect(classify('find every TODO in src', undefined).route).toBe('haiku')
  expect(classify('src 폴더에서 TODO 찾아', undefined).route).toBe('haiku')
  expect(classify('rename these files to kebab-case', undefined).route).toBe('sonnet')
  expect(classify('find the bug and fix it', undefined).route).toBe('keep')
  expect(classify('원인 분석해 줘', undefined).route).toBe('keep')
  expect(classify('anything', 'Explore').route).toBe('haiku')
  expect(classify('hello', undefined).route).toBe('keep')
})
