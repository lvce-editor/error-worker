import type { Node } from '@babel/types'
import type { Dependency } from '../Dependency/Dependency.ts'
import * as BabelNodeType from '../BabelNodeType/BabelNodeType.ts'

export const visitNode = (node: Node, dependencies: Dependency[]): void => {
  if ((node.type === BabelNodeType.ImportDeclaration || node.type === BabelNodeType.ExportAllDeclaration) && node.source.start && node.source.end) {
    const relativePath = node.source.value
    const { start } = node.source
    const { end } = node.source
    dependencies.push({ end, relativePath, start })
  }
  if (node.type !== BabelNodeType.ImportExpression || node.source.type !== BabelNodeType.StringLiteral || !node.source.start || !node.source.end) {
    return
  }
  const relativePath = node.source.value
  const { end, start } = node.source
  dependencies.push({ end, relativePath, start })
}
