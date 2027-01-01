/** Text that has to be read at a glance: 4.5:1 on its ground. */
export const LIMIT = 4.5

/** "#4a9eff" or "rgb(74, 158, 255)" as three numbers. */
function channels(colour: string): number[] {
  if (colour.startsWith('#')) return [1, 3, 5].map(i => parseInt(colour.slice(i, i + 2), 16))
  return (colour.match(/\d+/g) ?? []).slice(0, 3).map(Number)
}

function luminance(colour: string): number {
  const [r, g, b] = channels(colour)
    .map(c => c / 255)
    .map(c => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

export function contrast(a: string, b: string): number {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (light + 0.05) / (dark + 0.05)
}
