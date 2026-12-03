export const isFirefox = (): boolean => {
  if (typeof navigator === 'undefined') {
    return false
  }
  const { userAgentData } = navigator as Navigator & { readonly userAgentData?: { readonly brands?: readonly unknown[] } }
  if (userAgentData?.brands) {
    return userAgentData.brands.includes('Firefox')
  }
  return navigator.userAgent.toLowerCase().includes('firefox')
}
