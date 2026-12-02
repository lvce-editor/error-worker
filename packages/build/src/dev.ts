import { execa } from 'execa'
import { root } from './root.ts'

const main = async () => {
  await execa('npm', ['run', 'build'], {
    cwd: root,
    stdio: 'inherit',
  })
  execa('npm', ['run', 'build:watch'], {
    cwd: root,
    stdio: 'inherit',
  })
  execa(
    'node',
    ['node_modules/@lvce-editor/server/bin/server.js', '--only-extension=packages/e2e/extension', '--test-path=packages/e2e', '--link=.tmp/dist'],
    {
      cwd: root,
      stdio: 'inherit',
    },
  )
}

main()
