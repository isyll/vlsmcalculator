import { VLSMPlan } from './subnetting'

const header = [
  'Nom',
  'Hôtes demandés',
  'Hôtes disponibles',
  'Hôtes non utilisés',
  'Réseau',
  'Préfixe',
  'Masque',
  'Premier hôte',
  'Dernier hôte',
  'Diffusion',
  'Masque inverse',
]

export function planToRows(plan: VLSMPlan): string[][] {
  return [
    header,
    ...plan.allocations.map(({ name, size, network }) => [
      name,
      String(size),
      String(network.hostCount),
      String(network.hostCount - size),
      network.networkAddress.toString(),
      `/${network.mask}`,
      network.subnetMask.toString(),
      network.firstHost.toString(),
      network.lastHost.toString(),
      network.broadcastAddress.toString(),
      network.wildcardMask.toString(),
    ]),
  ]
}

const escapeCsv = (value: string) =>
  /[",\n;]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value

export function toCsv(rows: string[][]): string {
  return rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')
}

export function toTsv(rows: string[][]): string {
  return rows.map((row) => row.join('\t')).join('\n')
}

export function downloadFile(filename: string, content: string, type: string) {
  const url = URL.createObjectURL(new Blob([content], { type }))
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  link.remove()
  URL.revokeObjectURL(url)
}

export function exportFilename(plan: VLSMPlan): string {
  return `vlsm-${plan.network.networkAddress.toString().replace(/\./g, '-')}-${plan.network.mask}.csv`
}
