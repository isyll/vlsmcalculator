export enum ErrorType {
  NoSubnetsProvided = 'NoSubnetsProvided',
  NotEnoughIPs = 'NotEnoughIPs',
  SubnetsMustHaveAtLeast2Hosts = 'SubnetsMustHaveAtLeast2Hosts',
  SubnetSizeIsTooLarge = 'SubnetSizeIsTooLarge',
  AddressSpaceExhausted = 'AddressSpaceExhausted',
}

class DividingError extends Error {
  constructor(
    public readonly type: ErrorType,
    message?: string,
    public readonly required?: number,
  ) {
    super(message)
  }
}

export default DividingError
