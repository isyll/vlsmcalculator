const palette = [
  '#0e9aa7',
  '#f08a4b',
  '#6c7ee1',
  '#d65d8f',
  '#4caf7a',
  '#e3b23c',
  '#3b82c4',
  '#a46cd6',
  '#2bb3a0',
  '#d9534f',
  '#7f8c3a',
  '#c77d2a',
]

export function subnetColor(index: number): string {
  return palette[index % palette.length]
}
