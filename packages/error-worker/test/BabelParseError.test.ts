import { expect, test } from '@jest/globals'
import { BabelParseError } from '../src/parts/BabelParseError/BabelParseError.ts'

test('name', () => {
  const error = Object.assign(new SyntaxError('Syntax Error'), { loc: { column: 0, line: 0 } })
  const babelParseError = new BabelParseError('', error)
  expect(babelParseError.name).toBe('BabelParseError')
})
