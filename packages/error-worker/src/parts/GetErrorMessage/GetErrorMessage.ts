interface ErrorCause {
  readonly cause?: unknown
  readonly message: string
}

export const getErrorMessage = (error: unknown): string => {
  if (!error) {
    return `Error: ${error}`
  }
  let current = error as ErrorCause
  let { message } = current
  while (current.cause) {
    const { cause } = current
    // eslint-disable-next-line @typescript-eslint/no-base-to-string -- Keep the original display format for causes thrown as objects.
    message += `: ${cause}`
    current = cause as ErrorCause
  }
  return message
}
