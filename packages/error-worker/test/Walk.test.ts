import * as Babel from '@babel/types'
import { expect, test, jest } from '@jest/globals'
import * as Walk from '../src/parts/Walk/Walk.ts'

test('walk - empty node', () => {
  const visitor = jest.fn()
  Walk.walk(null, visitor, [])
  expect(visitor).not.toHaveBeenCalled()
})

test('walk - array of nodes', () => {
  const nodes = [Babel.identifier('a'), Babel.identifier('b')]
  const visitor = jest.fn()
  Walk.walk(nodes, visitor, [])
  expect(visitor).toHaveBeenCalledTimes(2)
  expect(visitor).toHaveBeenNthCalledWith(1, nodes[0], [])
  expect(visitor).toHaveBeenNthCalledWith(2, nodes[1], [])
})

test('walk - file node', () => {
  const node = Babel.file(Babel.program([]))
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.program, [])
})

test('walk - program node', () => {
  const node = Babel.program([Babel.expressionStatement(Babel.identifier('test'))])
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.body[0], [])
})

test('walk - export named declaration', () => {
  const node = Babel.exportNamedDeclaration(Babel.variableDeclaration('const', []))
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.declaration, [])
})

test('walk - variable declaration', () => {
  const node = Babel.variableDeclaration('const', [Babel.variableDeclarator(Babel.identifier('x'))])
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.declarations[0], [])
})

test('walk - arrow function expression', () => {
  const node = Babel.arrowFunctionExpression([], Babel.blockStatement([]))
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.body, [])
})

test('walk - expression statement', () => {
  const node = Babel.expressionStatement(Babel.callExpression(Babel.identifier('test'), []))
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.expression, [])
})

test('walk - await expression', () => {
  const node = Babel.awaitExpression(Babel.callExpression(Babel.identifier('test'), []))
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.argument, [])
})

test('walk - call expression', () => {
  const node = Babel.callExpression(Babel.identifier('test'), [])
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
  expect(visitor).toHaveBeenCalledWith(node.callee, [])
})

test('walk - unknown node type', () => {
  const node = { type: 'UnknownType' } as unknown as Babel.Node
  const visitor = jest.fn()
  Walk.walk(node, visitor, [])
  expect(visitor).toHaveBeenCalledWith(node, [])
})
