type Violation = Pick<SecurityPolicyViolationEvent, 'columnNumber' | 'lineNumber' | 'sourceFile' | 'violatedDirective'>

interface State {
  errors: readonly Violation[]
}

const state: State = {
  errors: [],
}

export const reset = (): void => {
  state.errors = []
}

export const addError = (error: Violation): void => {
  const { errors } = state
  state.errors = [...errors, error]
}

export const hasRecentErrors = (): boolean => {
  const { errors } = state
  return errors.length > 0
}

export const getRecentError = (): Violation | undefined => {
  const { errors } = state
  return errors.at(-1)
}
