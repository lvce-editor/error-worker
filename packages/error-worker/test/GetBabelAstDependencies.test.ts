import { expect, test } from '@jest/globals'
import { parse } from '../src/parts/BabelParser/BabelParser.ts'
import { getBabelAstDependencies } from '../src/parts/GetBabelAstDependencies/GetBabelAstDependencies.ts'

test.each([
  {
    name: 'getBabelAstDependencies - dynamic import',
    text2: "export const activate = async () => {\n  const add = await import('./add.js')\n  add(1, 2)\n}\n",
    value: 75,
    value2: 65,
  },
  {
    name: 'getBabelAstDependencies - normal import',
    text2: "import { add }  from './add.js';\nexport const activate = async () => {\n  add(1, 2)\n}\n",
    value: 31,
    value2: 21,
  },
  {
    name: 'getBabelAstDependencies - toplevel await import',
    text2: "const add = await import('./add.js');\nexport const activate = async () => {\n  add(1, 2)\n}\n",
    value: 35,
    value2: 25,
  },
] as const)('$name', async ({ text2, value, value2 }) => {
  const text = text2
  const ast = await parse(text)
  const dependencies = getBabelAstDependencies(ast)
  expect(dependencies).toStrictEqual([
    {
      end: value,
      relativePath: './add.js',
      start: value2,
    },
  ])
})
