/* eslint-disable sonarjs/super-linear-regex */
import * as Assert from '../Assert/Assert.ts'
import * as SplitLines from '../SplitLines/SplitLines.ts'

const RE_AT = /^\s+at/
const RE_AT_PROMISE_INDEX = /^\s*at async Promise.all \(index \d+\)$/
const RE_OBJECT_AS = /^\s*at Object\.\w+ \[as ([\w\.]+)\]/
const RE_OBJECT = /^\s*at Object\.(\w+)/
const RE_ASYNC_OBJECT = /^\s*at async Object\.(\w+)/
const RE_PATH_1 = /\((.*):(\d+):(\d+)\)$/
const RE_PATH_2 = /at (.*):(\d+):(\d+)$/
const RE_PATH_3 = /@(.*):(\d+):(\d+)$/ // Firefox
const RE_FIREFOX_FRAME = /^.*@.*:\d+:\d+$/
const RE_RESTORE_JSON_RPC_ERROR = /^\s*at restoreJsonRpcError/
const RE_UNWRAP_JSON_RPC_RESULT = /^\s*at unwrapJsonRpcResult/
const RE_GET_RESPONSE = /^\s*at getResponse/
const RE_JSON_RPC_INVOKE = /^\s*at invoke .*JsonRpc\.js/
const RE_ASSERT = /^\s*at .*\/Assert\.js/
const RE_CONSTRUCT_ERROR = /^\s*at constructError /
const RE_NODE_INTERNAL = /\(node:internal/

const isInternalLine = (line: string) => {
  return RE_AT_PROMISE_INDEX.test(line)
}

const isRelevantLine = (line: string) => {
  return !isInternalLine(line)
}

const isNormalStackLine = (line: string) => {
  return (RE_AT.test(line) && !RE_AT_PROMISE_INDEX.test(line)) || RE_PATH_2.test(line) || RE_PATH_3.test(line)
}

const isApplicationUsefulLine = (line: string, index: number) => {
  if (index === 0) {
    return !RE_ASSERT.test(line)
  }
  return !(
    RE_RESTORE_JSON_RPC_ERROR.test(line) ||
    RE_JSON_RPC_INVOKE.test(line) ||
    RE_UNWRAP_JSON_RPC_RESULT.test(line) ||
    RE_CONSTRUCT_ERROR.test(line) ||
    RE_GET_RESPONSE.test(line) ||
    RE_NODE_INTERNAL.test(line)
  )
}

const cleanLine = (line: string) => {
  if (RE_FIREFOX_FRAME.test(line)) {
    const separatorIndex = line.indexOf('@')
    const functionName = line.slice(0, separatorIndex)
    const frame = line.slice(separatorIndex + 1)
    return functionName ? `  at ${functionName} (${frame})` : `  at (${frame})`
  }
  if (line.startsWith('    at async Module.')) {
    return '    at async ' + line.slice('    at async Module.'.length)
  }
  if (line.startsWith('    at Module.')) {
    return '    at ' + line.slice('    at Module.'.length)
  }
  const objectAsMatch = RE_OBJECT_AS.exec(line)
  if (objectAsMatch) {
    return '    at ' + objectAsMatch[1] + line.slice(objectAsMatch[0].length)
  }
  const objectMatch = RE_OBJECT.exec(line)
  if (objectMatch) {
    return '    at ' + objectMatch[1] + line.slice(objectMatch[0].length)
  }
  const asyncObjectMatch = RE_ASYNC_OBJECT.exec(line)
  if (asyncObjectMatch) {
    return '    at async ' + asyncObjectMatch[1] + line.slice(asyncObjectMatch[0].length)
  }
  return line
}

const getDetails = (lines: readonly string[]) => {
  const index = lines.findIndex(isNormalStackLine)
  return {
    actualStack: lines.slice(index).map(cleanLine),
    custom: lines.slice(0, index),
  }
}

const mergeCustom = (custom: readonly string[], relevantStack: readonly string[]) => {
  if (custom.length === 0) {
    return relevantStack
  }
  const firstLine = custom[0]
  if (RE_PATH_1.test(firstLine) || RE_PATH_2.test(firstLine)) {
    return [`    at ${firstLine}`, ...relevantStack]
  }
  if (RE_PATH_3.test(firstLine)) {
    return [firstLine, ...relevantStack]
  }
  return relevantStack
}

export const cleanStack = (value: unknown) => {
  Assert.string(value)
  const stack = value as string
  const lines = SplitLines.splitLines(stack)
  const { actualStack, custom } = getDetails(lines)
  const relevantStack = actualStack.filter(isRelevantLine).filter(isApplicationUsefulLine)
  const merged = mergeCustom(custom, relevantStack)
  return merged
}
