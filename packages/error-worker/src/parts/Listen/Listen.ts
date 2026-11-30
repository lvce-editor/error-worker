import { WebWorkerRpcClient } from '@lvce-editor/rpc'
import * as CommandMapRef from '../CommandMapRef/CommandMapRef.ts'
import * as ParentRpc from '../ParentRpc/ParentRpc.ts'
import * as InitializeSyntaxHighlightingWorker from '../InitializeSyntaxHighlightingWorker/InitializeSyntaxHighlightingWorker.ts'

export const listen = async (): Promise<void> => {
  const rpc = await WebWorkerRpcClient.create({
    commandMap: CommandMapRef.commandMapRef,
  })
  ParentRpc.set(rpc)

  await InitializeSyntaxHighlightingWorker.initializeSyntaxHighlightingWorker()
}
