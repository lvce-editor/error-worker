/* eslint-disable sonarjs/super-linear-regex */
import type { VirtualDomNode } from '@lvce-editor/virtual-dom-worker'
import * as Ajax from '../Ajax/Ajax.ts'
import * as CleanStack from '../CleanStack/CleanStack.ts'
import * as CodeFrameColumns from '../CodeFrameColumns/CodeFrameColumns.ts'
import * as FormatStack from '../FormatStack/FormatStack.ts'
import { getErrorMessage } from '../GetErrorMessage/GetErrorMessage.ts'
import { getFile } from '../GetFile/GetFile.ts'
import * as GetSourceMapMatch from '../GetSourceMapMatch/GetSourceMapMatch.ts'
import * as IsActualSourceFile from '../IsActualSourceFile/IsActualSourceFile.ts'
import * as IsFirefox from '../IsFirefox/IsFirefox.ts'
import * as Location from '../Location/Location.ts'
import * as Logger from '../Logger/Logger.ts'
import * as SourceMap from '../SourceMap/SourceMap.ts'
import * as SyntaxHighlightCodeFrame from '../SyntaxHighlightCodeFrame/SyntaxHighlightCodeFrame.ts'

export interface PrepareOptions {
  readonly ignoredCodeFrameStackLines?: readonly string[]
  readonly sourceText?: string
  readonly sourceUrl?: string
  readonly tokenizerPath?: string
}

interface ErrorDetails {
  readonly _error?: unknown
  readonly category?: unknown
  readonly codeFrame?: string | undefined
  readonly message?: string
  readonly name?: string
  readonly originalCodeFrame?: string
  readonly originalStack?: string
  readonly stack?: string | undefined
  readonly stderr?: unknown
  readonly syntaxHighlightedCodeFrame?: readonly VirtualDomNode[]
  readonly type?: string
}

const addSyntaxHighlightedCodeFrame = async (prettyError: ErrorDetails, options: PrepareOptions): Promise<ErrorDetails> => {
  const syntaxHighlightedCodeFrame = await SyntaxHighlightCodeFrame.syntaxHighlightCodeFrame(prettyError.codeFrame, options.tokenizerPath)
  if (!syntaxHighlightedCodeFrame) {
    return prettyError
  }
  return {
    ...prettyError,
    syntaxHighlightedCodeFrame,
  }
}

const prepareErrorMessageWithCodeFrame = (error: ErrorDetails) => {
  const message = getErrorMessage(error)
  const lines = CleanStack.cleanStack(error.stack)
  const relevantStack = FormatStack.formatStack(lines, Location.getOrigin())
  if (error.codeFrame) {
    const type = getType(error)
    return {
      _error: error,
      codeFrame: error.codeFrame,
      message: formatMessageWithType(type, message),
      stack: relevantStack,
      type,
    }
  }
  return {
    _error: error,
    category: error.category,
    codeFrame: error.originalCodeFrame,
    message,
    stack: error.originalStack,
    stderr: error.stderr,
  }
}

const RE_PATH_1 = /\((.*):(\d+):(\d+)\)$/
const RE_PATH_2 = /at (.*):(\d+):(\d+)$/
const RE_PATH_3 = /@(.*):(\d+):(\d+)$/ // Firefox

const getSourceMapAbsolutePath = (file: string, relativePath: string) => {
  const folder = file.slice(0, file.lastIndexOf('/'))
  const absolutePath = folder + '/' + relativePath
  return absolutePath
}

const toAbsoluteUrl = (file: string, relativePath: string) => {
  const url = new URL(relativePath, file)
  return url.href
}

const getType = (error: ErrorDetails): string => {
  // eslint-disable-next-line @typescript-eslint/no-unnecessary-condition -- errors come from untyped input and null-prototype objects have no constructor
  const constructorName = error.constructor?.name
  if (constructorName === 'DOMException') {
    return constructorName
  }
  const { name } = error
  if (name && name !== 'Error') {
    return name
  }
  if (constructorName === 'Object') {
    return 'Error'
  }
  return constructorName || 'Error'
}

const formatMessageWithType = (type: string, message: string): string => {
  const prefix = `${type}: `
  if (message.startsWith(prefix)) {
    return message
  }
  return `${prefix}${message}`
}

const getIgnoredCodeFrameStackLines = (options: PrepareOptions): readonly string[] => {
  return options.ignoredCodeFrameStackLines || []
}

const prepareErrorMessageWithoutCodeFrame = async (error: ErrorDetails, options: PrepareOptions) => {
  try {
    const lines = CleanStack.cleanStack(error.stack)
    const ignoredStackLines = getIgnoredCodeFrameStackLines(options)
    const file = getFile(lines, ignoredStackLines)
    let match = RE_PATH_1.exec(file)
    match ||= RE_PATH_2.exec(file)
    match ||= RE_PATH_3.exec(file)
    if (!match) {
      return error
    }
    const [_, path, line, column] = match
    const hasSourceText = path === options.sourceUrl && options.sourceText !== undefined
    if (!hasSourceText && !IsActualSourceFile.isActualSourceFile(path)) {
      return error
    }
    const text = hasSourceText ? options.sourceText : await Ajax.getText(path)
    const sourceMapMatch = hasSourceText ? undefined : GetSourceMapMatch.getSourceMapMatch(text)
    const parsedLine = Number.parseInt(line)
    const parsedColumn = Number.parseInt(column)
    const message = getErrorMessage(error)
    const relevantStack = FormatStack.formatStack(lines, Location.getOrigin())
    if (sourceMapMatch) {
      const sourceMapUrl = sourceMapMatch[1]
      const sourceMapAbsolutePath = getSourceMapAbsolutePath(path, sourceMapUrl)
      const sourceMap = await Ajax.getJson(sourceMapAbsolutePath)
      const { originalColumn, originalLine, source } = SourceMap.getOriginalPosition(sourceMap, parsedLine, parsedColumn)
      const absoluteSourceUrl = toAbsoluteUrl(path, source)
      const originalSourceContent = await Ajax.getText(absoluteSourceUrl)
      const codeFrame = CodeFrameColumns.create(originalSourceContent, {
        end: {
          column: originalColumn,
          line: originalLine,
        },
        start: {
          column: originalColumn,
          line: originalLine,
        },
      })
      const type = getType(error)
      return {
        _error: error,
        codeFrame,
        message: formatMessageWithType(type, message),
        stack: relevantStack,
        type,
      }
    }
    const codeFrame = CodeFrameColumns.create(text, {
      end: {
        column: parsedColumn,
        line: parsedLine,
      },
      start: {
        column: parsedColumn,
        line: parsedLine,
      },
    })
    const type = getType(error)
    return {
      _error: error,
      codeFrame,
      message: formatMessageWithType(type, message),
      stack: relevantStack,
      type,
    }
  } catch (otherError) {
    Logger.warn(`ErrorHandling Error: ${otherError}`)
    return error
  }
}

export const prepare = async (value: unknown, options: PrepareOptions = {}) => {
  const error = value as ErrorDetails | null | undefined
  if (error && error.message && error.codeFrame) {
    const prettyError = prepareErrorMessageWithCodeFrame(error)
    return addSyntaxHighlightedCodeFrame(prettyError, options)
  }
  if (error && error.stack) {
    const prettyError = await prepareErrorMessageWithoutCodeFrame(error, options)
    return addSyntaxHighlightedCodeFrame(prettyError, options)
  }
  return value
}

export const print = (value: unknown, prefix = '') => {
  const error = value as ErrorDetails | null | undefined
  if (IsFirefox.isFirefox()) {
    // Firefox does not support printing codeframe with error stack
    if (error && error._error) {
      // eslint-disable-next-line @typescript-eslint/no-base-to-string -- Firefox displays the original thrown value, including non-Error objects.
      Logger.error(`${prefix}${error._error}`)
      return
    }
    Logger.error(`${prefix}${value}`)
    return
  }
  if (error && error.type && error.message && error.codeFrame) {
    Logger.error(`${prefix}${formatMessageWithType(error.type, error.message)}\n\n${error.codeFrame}\n\n${error.stack}`)
    return
  }
  if (error && error.message && error.codeFrame) {
    Logger.error(`${prefix}${error.message}\n\n${error.codeFrame}\n\n${error.stack}`)
    return
  }
  if (error && error.type && error.message) {
    Logger.error(`${prefix}${formatMessageWithType(error.type, error.message)}\n${error.stack}`)
    return
  }
  if (error && error.stack) {
    Logger.error(`${prefix}${error.stack}`)
    return
  }
  if (error === null) {
    Logger.error(`${prefix}null`)
    return
  }
  Logger.error(`${prefix}${value}`)
}

export const getMessage = (value: unknown) => {
  const error = value as ErrorDetails | null | undefined
  if (error && error.type && error.message) {
    return formatMessageWithType(error.type, error.message)
  }
  if (error && error.message) {
    return formatMessageWithType(error.constructor.name, error.message)
  }
  return `Error: ${value}`
}
