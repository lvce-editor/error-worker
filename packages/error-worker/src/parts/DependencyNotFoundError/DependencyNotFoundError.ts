import * as GetLineAndColumn from '../GetLineAndColumn/GetLineAndColumn.ts'

export class DependencyNotFoundError extends Error {
  constructor(code: string, start: number, end: number, dependencyRelativePath: string, dependencyUrl: string, sourceUrl: string) {
    super(`Module not found "${dependencyRelativePath}"`)
    const { column, line } = GetLineAndColumn.getLineAndColumn(code, start, end)
    this.stack = `${this.message}
    at Module (${sourceUrl}:${line}:${column})`
  }
}
