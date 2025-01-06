import networkFormSchema, {
  NetworkFormData,
} from '@/validation/networkFormSchema'

// Names are percent-encoded one by one so that commas and colons in a name
// do not clash with the list separators.
export function encodeState(data: NetworkFormData): string {
  const subnets = data.subnets
    .map((subnet) => `${encodeURIComponent(subnet.name)}:${subnet.size}`)
    .join(',')
  return `?network=${data.address}/${data.mask}&subnets=${subnets}`
}

function rawParam(search: string, key: string): string | null {
  for (const part of search.replace(/^\?/, '').split('&')) {
    const separator = part.indexOf('=')
    if (separator > 0 && part.slice(0, separator) === key) {
      return part.slice(separator + 1)
    }
  }
  return null
}

export function decodeState(search: string): NetworkFormData | null {
  const network = rawParam(search, 'network')
  const subnets = rawParam(search, 'subnets')
  if (!network || !subnets) return null

  try {
    const [address, mask] = decodeURIComponent(network).split('/')
    const parsed = networkFormSchema.safeParse({
      address,
      mask,
      subnets: subnets.split(',').map((item) => {
        const separator = item.lastIndexOf(':')
        return {
          name: decodeURIComponent(item.slice(0, separator)),
          size: item.slice(separator + 1),
        }
      }),
    })
    return parsed.success ? parsed.data : null
  } catch {
    return null
  }
}
