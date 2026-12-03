import type { BabelError } from '../BabelParseError/BabelParseError.ts'
import * as ErrorCodes from '../ErrorCodes/ErrorCodes.ts'
import * as IsSyntaxError from '../IsSyntaxError/IsSyntaxError.ts'

export const isBabelError = (error: unknown): error is BabelError => {
  return IsSyntaxError.isSyntaxError(error) && 'code' in error && error.code === ErrorCodes.BABEL_PARSER_SYNTAX_ERROR
}
