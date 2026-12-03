import * as Character from '../Character/Character.ts'

export const getNewLineIndex = (string: string, startIndex = 0) => {
  return string.indexOf(Character.NewLine, startIndex)
}
