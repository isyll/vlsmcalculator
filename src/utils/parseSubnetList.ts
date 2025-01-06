import { Subnet } from '@/validation/subnetSchema'
import { defaultSubnetName } from './format'

export function parseSubnetList(text: string): {
  subnets: Subnet[]
  invalid: number
} {
  const subnets: Subnet[] = []
  let invalid = 0

  for (const raw of text.split(/\r?\n/)) {
    const line = raw.trim()
    if (!line || line.startsWith('#')) continue

    const named = line.match(/^(.+?)[\s,;:=]+(\d+)$/)
    const bare = line.match(/^(\d+)$/)

    if (named) {
      subnets.push({ name: named[1].trim(), size: Number(named[2]) })
    } else if (bare) {
      subnets.push({
        name: defaultSubnetName(subnets.length),
        size: Number(bare[1]),
      })
    } else {
      invalid++
    }
  }

  return { subnets, invalid }
}
