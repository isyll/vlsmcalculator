import Network from '@/models/Network'
import { Subnet } from '@/validation/subnetSchema'
import IPAddress from '@/models/IPAddress.ts'
import DividingError, { ErrorType } from '@/exceptions/DividingError.ts'

export type divideNetworkWithVLSMOptions = {
  canUseNextNetwork?: boolean
}

export type Allocation = Subnet & {
  /** Position of the subnet in the list entered by the user. */
  index: number
  network: Network
}

export type VLSMPlan = {
  network: Network
  allocations: Allocation[]
  free: Network[]
  /** Addresses consumed by the allocated blocks. */
  allocated: number
  overflow: boolean
}

const ADDRESS_SPACE = 2 ** 32

/** Smallest block (a power of two, /30 at least) that fits `hosts` hosts. */
export function blockSizeFor(hosts: number): number {
  return 2 ** Math.max(2, Math.ceil(Math.log2(hosts + 2)))
}

export function prefixFor(hosts: number): number {
  return 32 - Math.log2(blockSizeFor(hosts))
}

/** Splits [start, end) into the largest aligned CIDR blocks. */
export function toCidrBlocks(start: number, end: number): Network[] {
  const blocks: Network[] = []
  let cursor = start

  while (cursor < end) {
    const alignment = cursor === 0 ? ADDRESS_SPACE : cursor & -cursor
    let block = alignment >>> 0 || ADDRESS_SPACE
    while (block > end - cursor) block /= 2
    blocks.push(
      new Network(IPAddress.fromInteger(cursor), 32 - Math.log2(block)),
    )
    cursor += block
  }

  return blocks
}

export function planVLSM(
  network: Network,
  subnets: Subnet[],
  options: divideNetworkWithVLSMOptions = { canUseNextNetwork: false },
): VLSMPlan {
  if (subnets.length === 0) {
    throw new DividingError(ErrorType.NoSubnetsProvided, 'No subnets provided.')
  }

  if (!subnets.every((subnet) => subnet.size >= 2)) {
    throw new DividingError(
      ErrorType.SubnetsMustHaveAtLeast2Hosts,
      'Subnets must have at least 2 hosts.',
    )
  }

  const start = network.networkAddress.toInteger()
  const end = start + network.size
  const required = subnets.reduce(
    (acc, subnet) => acc + blockSizeFor(subnet.size),
    0,
  )
  const hosts = subnets.reduce((acc, subnet) => acc + subnet.size, 0)

  if (!options.canUseNextNetwork) {
    if (hosts > network.hostCount) {
      throw new DividingError(
        ErrorType.NotEnoughIPs,
        `Not enough IP addresses: ${hosts} hosts requested, ${network.toString()} only has ${network.hostCount} usable addresses.`,
        required,
      )
    }

    if (required > network.size) {
      throw new DividingError(
        ErrorType.SubnetSizeIsTooLarge,
        `Subnets size is too large: once rounded to valid blocks they need ${required} addresses, ${network.toString()} has ${network.size}.`,
        required,
      )
    }
  }

  if (start + required > ADDRESS_SPACE) {
    throw new DividingError(
      ErrorType.AddressSpaceExhausted,
      'The subnets go beyond 255.255.255.255.',
      required,
    )
  }

  const ordered = subnets
    .map((subnet, index) => ({ ...subnet, index }))
    .sort((a, b) => b.size - a.size || a.index - b.index)

  let cursor = start
  const allocations: Allocation[] = ordered.map((subnet) => {
    const block = blockSizeFor(subnet.size)
    const allocation = {
      ...subnet,
      network: new Network(
        IPAddress.fromInteger(cursor),
        32 - Math.log2(block),
      ),
    }
    cursor += block
    return allocation
  })

  return {
    network,
    allocations,
    free: toCidrBlocks(Math.min(cursor, end), end),
    allocated: required,
    overflow: cursor > end,
  }
}

export function divideNetworkWithVLSM(
  network: Network,
  subnets: Subnet[],
  options: divideNetworkWithVLSMOptions = { canUseNextNetwork: false },
): Network[] {
  return planVLSM(network, subnets, options).allocations.map(
    (allocation) => allocation.network,
  )
}
