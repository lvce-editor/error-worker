/* eslint-disable sonarjs/super-linear-regex */
const RE_LINE_COLUMN = /(.*)(?:\(\d+:\d+\))/

const getBabelErrorMessage = (message: string): string => {
  const match = RE_LINE_COLUMN.exec(message)
  if (match) {
    return match[1].trim()
  }
  return message
}

export interface BabelError extends SyntaxError {
  readonly loc: { readonly line: number; readonly column: number }
}

export class BabelParseError extends SyntaxError {
  constructor(url: string, error: BabelError) {
    const message = getBabelErrorMessage(error.message)
    super(message)
    this.name = 'BabelParseError'
    const { line } = error.loc
    const column = error.loc.column + 1
    this.stack = `${message}
  at ${url}:${line}:${column}`
  }
}
