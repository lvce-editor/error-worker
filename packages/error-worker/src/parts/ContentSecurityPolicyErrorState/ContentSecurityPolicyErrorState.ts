interface State {
  errors: readonly any[]
}

const state: State = {
  errors: [],
}

export const reset = (): void => {
  state.errors = []
}

export const addError = (error: any): void => {
  const { errors } = state
  state.errors = [...errors, error]
}

export const hasRecentErrors = (): boolean => {
  const { errors } = state
  return errors.length > 0
}

export const getRecentError = (): any => {
  const { errors } = state
  return errors.at(-1)
}
