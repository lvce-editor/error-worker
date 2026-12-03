import { join } from 'node:path'
import { root } from './root.ts'

export const threshold = 1_600_000

export const instantiations = 12_000

export const instantiationsPath = join(root, 'packages', 'error-worker')

export const workerPath = join(root, '.tmp/dist/dist/errorWorkerMain.js')

export const playwrightPath = import.meta.resolve('playwright')
