import * as Assert from '../Assert/Assert.ts'
import * as Character from '../Character/Character.ts'
import * as GetNewLineIndex from '../GetNewLineIndex/GetNewLineIndex.ts'

const RE_SOURCE_MAP = /^\/\/# sourceMappingURL=(.*)$/

export const getSourceMapMatch = (text: string) => {
  Assert.string(text)
  const index = text.lastIndexOf(Character.NewLine, text.length - 2)
  const lastLine = text.slice(index + 1, -1)
  const lastLineMatch = RE_SOURCE_MAP.exec(lastLine)
  if (lastLineMatch) {
    return lastLineMatch
  }
  const secondLastLineIndex = GetNewLineIndex.getNewLineIndex(text, index - 1)
  const secondLastLine = text.slice(secondLastLineIndex, index)
  const secondLastLineMatch = RE_SOURCE_MAP.exec(secondLastLine)
  return secondLastLineMatch
}
