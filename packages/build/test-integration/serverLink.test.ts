import assert from 'node:assert/strict'
import { spawn } from 'node:child_process'
import { once } from 'node:events'
import { mkdtemp, readFile, rm } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import test from 'node:test'
import { pathToFileURL } from 'node:url'
import { root } from '../src/root.ts'

test('the server links the locally built error worker on app and test pages', { timeout: 30_000 }, async () => {
  const profile = await mkdtemp(join(tmpdir(), 'error-worker-server-'))
  const child = spawn(
    process.execPath,
    [join(root, 'node_modules/@lvce-editor/server/bin/server.js'), '--test-path=../e2e', '--link=../../.tmp/dist'],
    {
      cwd: join(root, 'packages/server'),
      env: {
        ...process.env,
        HOST: '127.0.0.1',
        PORT: '0',
        XDG_CONFIG_HOME: join(profile, 'config'),
        XDG_DATA_HOME: join(profile, 'data'),
        XDG_CACHE_HOME: join(profile, 'cache'),
        XDG_STATE_HOME: join(profile, 'state'),
      },
      stdio: ['ignore', 'pipe', 'inherit'],
      timeout: 25_000,
    },
  )
  const exited = once(child, 'close')
  try {
    let output = ''
    let origin = ''
    for await (const chunk of child.stdout.iterator({ destroyOnReturn: false })) {
      output += chunk
      origin = output.match(/listening on (http:\/\/127\.0\.0\.1:\d+)/)?.[1] || ''
      if (origin) {
        break
      }
    }
    child.stdout.resume()
    assert.ok(origin, output)

    const workerPath = join(root, '.tmp/dist/dist/errorWorkerMain.js')
    const workerUrl = `/remote${pathToFileURL(workerPath).pathname}`
    for (const route of ['/index.html', '/tests/_all.html']) {
      const response = await fetch(origin + route, { signal: AbortSignal.timeout(10_000) })
      assert.equal(response.status, 200, route)
      const html = await response.text()
      const linkedUrl = html.match(/"develop\.errorWorkerPath":\s*"([^"]+)"/)?.[1]
      assert.equal(linkedUrl, workerUrl, route)
    }
    const response = await fetch(origin + workerUrl, { signal: AbortSignal.timeout(10_000) })
    assert.equal(response.status, 200)
    assert.deepEqual(Buffer.from(await response.arrayBuffer()), await readFile(workerPath))
  } finally {
    child.kill()
    await exited
    await rm(profile, { recursive: true, force: true })
  }
})
