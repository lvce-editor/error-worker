import { measureMemory } from '@lvce-editor/measure-memory'
import { execa } from 'execa'
import { playwrightPath, threshold, workerPath, instantiations, instantiationsPath } from './config.ts'

const checkTypeScriptInstantiations = async (): Promise<void> => {
  // The regular typecheck checks declarations. The budget counts instantiations in worker code and tests.
  const { stdout } = await execa('tsc', ['--noEmit', '--extendedDiagnostics', '--skipLibCheck', '--incremental', 'false', '--composite', 'false'], {
    cwd: instantiationsPath,
    preferLocal: true,
  })
  const count = /^Instantiations:\s+(\d+)$/m.exec(stdout)
  if (!count) {
    throw new Error('TypeScript diagnostics did not report an instantiation count')
  }
  const actual = Number(count[1])
  if (actual >= instantiations) {
    throw new Error(`TypeScript reported ${actual} instantiations, exceeding the requirement to stay below ${instantiations}`)
  }
}

const main = async (): Promise<void> => {
  await checkTypeScriptInstantiations()
  await measureMemory({
    playwrightPath,
    workerPath,
    threshold,
  })
}

main()
