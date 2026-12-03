export const isSyntaxError = (error: unknown): error is SyntaxError => {
  return error instanceof SyntaxError
}
