import IPAddress from './IPAddress'

export default class Network {
  constructor(
    private readonly baseIP: IPAddress,
    private readonly prefix: number,
  ) {}

  get mask(): number {
    return this.prefix
  }

  /** Total number of addresses in the block, network and broadcast included. */
  get size(): number {
    return 2 ** (32 - this.prefix)
  }

  get subnetMask(): IPAddress {
    const mask = this.prefix === 0 ? 0 : (-1 << (32 - this.prefix)) >>> 0
    return IPAddress.fromInteger(mask)
  }

  get wildcardMask(): IPAddress {
    return IPAddress.fromInteger(~this.subnetMask.toInteger() >>> 0)
  }

  get networkAddress(): IPAddress {
    const networkAddress =
      (this.baseIP.toInteger() & this.subnetMask.toInteger()) >>> 0
    return IPAddress.fromInteger(networkAddress)
  }

  get broadcastAddress(): IPAddress {
    const broadcastAddress =
      (this.baseIP.toInteger() | (~this.subnetMask.toInteger() >>> 0)) >>> 0
    return IPAddress.fromInteger(broadcastAddress)
  }

  /** Usable host addresses (RFC 3021 for /31, a single host for /32). */
  get hostCount(): number {
    if (this.prefix === 32) return 1
    if (this.prefix === 31) return 2
    return this.size - 2
  }

  get firstHost(): IPAddress {
    const network = this.networkAddress.toInteger()
    return IPAddress.fromInteger(this.prefix >= 31 ? network : network + 1)
  }

  get lastHost(): IPAddress {
    const broadcast = this.broadcastAddress.toInteger()
    return IPAddress.fromInteger(this.prefix >= 31 ? broadcast : broadcast - 1)
  }

  get hasHostBitsSet(): boolean {
    return this.baseIP.toInteger() !== this.networkAddress.toInteger()
  }

  contains(ip: IPAddress): boolean {
    const value = ip.toInteger()
    return (
      value >= this.networkAddress.toInteger() &&
      value <= this.broadcastAddress.toInteger()
    )
  }

  equals(other: Network): boolean {
    return (
      this.networkAddress.toInteger() === other.networkAddress.toInteger() &&
      this.prefix === other.prefix
    )
  }

  toString(): string {
    return `${this.networkAddress}/${this.prefix}`
  }
}
