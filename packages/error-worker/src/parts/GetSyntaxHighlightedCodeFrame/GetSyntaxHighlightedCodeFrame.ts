import { text, VirtualDomElements, type VirtualDomNode } from '@lvce-editor/virtual-dom-worker'

const getTokenDom = (tokenText: string, index: number, lineInfo: readonly string[]): readonly VirtualDomNode[] => {
  if (index % 2 !== 0) {
    return []
  }
  return [
    {
      childCount: 1,
      className: lineInfo[index + 1],
      type: VirtualDomElements.Span,
    },
    text(tokenText),
  ]
}

const getLineBreak = (index: number, lineCount: number): readonly VirtualDomNode[] => {
  return index < lineCount - 1 ? [text('\n')] : []
}

const getLineDom = (lineInfo: readonly string[], index: number, lineInfos: readonly (readonly string[])[]): readonly VirtualDomNode[] => {
  const lineBreak = getLineBreak(index, lineInfos.length)
  return [
    {
      childCount: lineInfo.length / 2 + lineBreak.length,
      className: 'SyntaxHighlightedCodeFrameLine',
      type: VirtualDomElements.Span,
    },
    ...lineInfo.flatMap(getTokenDom),
    ...lineBreak,
  ]
}

export const getSyntaxHighlightedCodeFrame = (lineInfos: readonly (readonly string[])[]): readonly VirtualDomNode[] => {
  return [
    {
      childCount: lineInfos.length,
      className: 'SyntaxHighlightedCodeFrame',
      type: VirtualDomElements.Pre,
    },
    ...lineInfos.flatMap(getLineDom),
  ]
}
